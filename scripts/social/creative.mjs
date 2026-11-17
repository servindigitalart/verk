// VERK · autonomous art director (Lean). One creative system for both formats:
//   individual (08:00, 13:00): one image with its own concept · carrusel (19:00): five slides, one art direction.
// Flow: editor → art director (2 divergent treatments) → 2 low-cost sketches → pairwise selection → final(s) →
// official wordmark from SVG → objective gate (one vision call) → critic (one vision call) → ≤ N bounded
// refinements → publication rule. Every call goes through `ai` (usage and cost recorded by the caller).
// Direction, library of visual languages, signatures and rubric: docs/creative-prompts/08-DIRECCION-DE-ARTE.md.
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';
import { checkCopy, checkCaption, compareText, prepareForInstagram, checkImage } from './validate.mjs';

const ROOT = new URL('../../', import.meta.url);
const DOCS = new URL('docs/creative-prompts/', ROOT);
const readDoc = (file) => readFile(new URL(file, DOCS), 'utf8');
const section = (md, h) => { const i = md.indexOf(`## ${h}`); if (i < 0) throw new Error(`08: falta la sección «${h}»`); const e = md.indexOf('\n## ', i + 3); return md.slice(i, e < 0 ? md.length : e).trim(); };

export class PieceError extends Error {
  constructor(message, detail) { super(message); this.detail = detail; }
}

export const OBJETIVOS = ['conversión', 'reconocimiento del problema', 'posicionamiento', 'educativa'];
export const LENGUAJES = ['foto-intervenida', 'risografia', 'objeto-3d', 'interfaz', 'tipografia-experimental', 'diagrama-conceptual', 'editorial-asimetrica', 'pixel-sorting', 'generativo', 'collage'];
const FIRMAS = ['diagonal', 'paralelogramo-lima', 'tinta-unica', 'anotacion'];
const PAPELES = ['plano-general', 'primer-plano', 'detalle-macro', 'sistema', 'ruptura', 'transformacion', 'resolucion', 'tipografico'];
const TIEMPOS = ['Problema', 'Tensión', 'Sistema', 'Capacidad', 'Acción'];
export const CTA = 'Solicitar auditoría';
export const MICRO = 'Auditoría gratuita y personalizada · Por WhatsApp';
export const DIMS = { carrusel: ['idea', 'sofisticacion', 'originalidad', 'composicion', 'jerarquia', 'integracion', 'identidad', 'coherencia'], individual: ['idea', 'sofisticacion', 'originalidad', 'composicion', 'jerarquia', 'integracion', 'identidad'] };
export const SIZES = { sketch: '768x960', final: '1088x1360' };
/** Budget per piece (normal maximum) and the most refinements a piece may receive. */
export const BUDGET = { carrusel: { capUsd: 0.9, refinements: 2 }, individual: { capUsd: 0.25, refinements: 1 } };
// Planning estimates from the measured Lean run (2026-11-13): high image ≈ $0.060, terra review ≈ $0.003–0.013.
const EST = { image: 0.065, gate: 0.005, critic: 0.015 };
const INK = '#0F0F0F', CREAM = '#F0EEE9';

// ── strict JSON-schema helpers ──
const S = { str: { type: 'string' }, int: { type: 'integer' } };
const obj = (props) => ({ type: 'object', additionalProperties: false, required: Object.keys(props), properties: props });
const arr = (items) => ({ type: 'array', items });
const en = (values) => ({ type: 'string', enum: values });

const toPng = (buf, w = 768, h = 960) => sharp(buf).resize(w, h).png().toBuffer();
const toJpeg = (buf, width) => sharp(buf).resize({ width }).jpeg({ quality: 88 }).toBuffer();

/** Texts that must appear in an image, in reading order. */
export const imageTexts = (c) => [c.titular, c.secundario, c.microcopy, c.cta].filter(Boolean);

export function caption(type, editorial) {
  if (type === 'carrusel') return [editorial.hook, `${CTA} · ${MICRO}`].join('\n\n');
  const c = editorial.copy[0];
  return [c.titular, c.secundario, c.cta && `${c.cta} · ${c.microcopy}`].filter(Boolean).join('\n\n');
}

// ── Official wordmark (src/assets/brand/wordmark.svg), composited in code ────
const L = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const lum = ([r, g, b]) => 0.2126 * L(r) + 0.7152 * L(g) + 0.0722 * L(b);
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
/** A logo is not text: WCAG 1.4.3 exempts logotypes. 3:1 (graphical objects, 1.4.11) is our legibility floor. */
export const WORDMARK = { width: 220, margin: 48, centerY: 1257, minContrast: 3, maxBusy: 24 };
const otherCorner = (z) => (z === 'bottom-left' ? 'bottom-right' : 'bottom-left');
let svgCache;
export async function wordmarkPng(color, width = WORDMARK.width) {
  svgCache ??= await readFile(new URL('src/assets/brand/wordmark.svg', ROOT), 'utf8');
  return sharp(Buffer.from(svgCache.replace('fill="currentColor"', `fill="${color}"`))).resize({ width }).png().toBuffer();
}

/** Measures a corner of the 1080×1350 image BEFORE anything is placed: mean color, contrast of ink/cream, busyness. */
export async function measureCorner(jpg, zone) {
  const { width: W, margin, centerY } = WORDMARK;
  const H = Math.round(W * 217 / 902);
  const left = zone === 'bottom-right' ? 1080 - margin - W : margin, top = centerY - Math.round(H / 2);
  const crop = await sharp(jpg).extract({ left: left - 24, top: top - 24, width: W + 48, height: H + 48 }).toBuffer(); // materialized: stats() reads the input, not the pipeline
  const mean = (await sharp(crop).stats()).channels.slice(0, 3).map((c) => c.mean);
  const busy = Math.max(...(await sharp(await sharp(crop).blur(4).toBuffer()).stats()).channels.slice(0, 3).map((c) => c.stdev)); // blur removes paper grain, keeps objects
  // Brand rule: the wordmark is ink (on cream, violet, lime and mid tones); cream only where ink cannot reach the floor (dark grounds).
  const ink = contrast(mean, rgb(INK)), cream = contrast(mean, rgb(CREAM));
  const [color, ratio] = ink >= WORDMARK.minContrast || ink >= cream ? [INK, ink] : [CREAM, cream];
  return { zone, color, contrast: Number(ratio.toFixed(2)), busy: Number(busy.toFixed(1)), box: { left, top, width: W, height: H } };
}

/** Places the official wordmark in the planned corner (or the other bottom corner if the planned one fails). */
export async function placeWordmark(jpg, zone) {
  if (zone === 'none') return { buffer: jpg, logo: null, problem: null };
  const ok = (m) => m.contrast >= WORDMARK.minContrast && m.busy <= WORDMARK.maxBusy;
  let m = await measureCorner(jpg, zone);
  if (!ok(m)) { const alt = await measureCorner(jpg, otherCorner(zone)); if (ok(alt)) m = { ...alt, moved: true }; }
  if (!ok(m)) return { buffer: jpg, logo: m, problem: `zona del wordmark no apta (contraste ${m.contrast}, ocupación ${m.busy})` };
  const buffer = await sharp(jpg).composite([{ input: await wordmarkPng(m.color), left: m.box.left, top: m.box.top }])
    .jpeg({ quality: 95, chromaSubsampling: '4:4:4', mozjpeg: true }).toBuffer();
  return { buffer, logo: m, problem: null };
}

// ── Unrequested text (micro-headers, numbering, labels) without false positives ──
const fold = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const words = (s) => fold(s).match(/[\p{L}\p{N}]+/gu) ?? [];
function lev(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
/** A transcribed word belongs to the copy if it is a copy word, a fragment of one (hyphenation, line cut) or a near-miss (imperfect transcription). */
const known = (w, vocab) => w === 'verk' || vocab.has(w)
  || [...vocab].some((v) => (w.length >= 3 && (v.startsWith(w) || v.endsWith(w))) || (v.length >= 3 && lev(v, w) <= (v.length > 7 ? 2 : 1)));
/** Rejoins words hyphenated across lines («regis- trado» → «registrado»). */
export const dehyphen = (s) => s.replace(/(\p{L})[-‐]\s+(\p{L})/gu, '$1$2');

/**
 * Copy blocks never contain digits (enforced before any image), so a digit in the image is unrequested (01 / 05, counters).
 * A block reported by the vision model as unrequested counts only if it has a word outside the copy;
 * any other transcribed block needs two such words. Fragments and near-misses of copy words never count.
 */
export function unrequestedText(expected, blocks, reported) {
  const vocab = new Set(words(expected.join(' ')));
  const hits = [];
  for (const b of new Set([...blocks, ...reported])) {
    const unknown = words(b).filter((w) => !known(w, vocab));
    if (/\d/.test(b) || unknown.length >= (reported.includes(b) ? 1 : 2)) hits.push(b);
  }
  return hits;
}

// ── Prompts ──────────────────────────────────────────────────────────────────
const KERNEL = `- Palette: ink #0F0F0F, cream #F0EEE9, violet #6B6AF4, lime #BFEA00, warm cream #E6E1D5. Tonal ranges, gradients, depth, texture and photography are allowed, but every area is color-mapped into these hues (palette duotone/tritone, or desaturated with palette accents). No other hues. Never pure white.
- Text on violet or lime is ink #0F0F0F. Never cream text on lime.
- Brand geometry: 45 degrees (bottom-left to top-right), embodied in planes, cuts, perspective or motion; never a lone decorative line.
- Do not draw any logo, wordmark, monogram, app icon, badge or brand symbol (no arrangement of parallel bars that reads as a logo), and never write "VERK" or "Verk". No third-party logos, icons or trademarks.
- Screens, documents and devices show abstract placeholder lines or blocks, never legible words or numbers.
- People are allowed when they serve the story; no stock-photo clichés (smiling at laptops, handshakes), no emojis, no glowing network nodes, no upward arrows, no neon, no glassmorphism.`;

const NO_HEADERS = 'No eyebrow or header text of any kind: no slide or post numbers, page counters, section labels, category tags, kickers, running headers or technical captions, and nothing that stands in for them. Use the freed space as breathing room for the composition. This removes small labels only; keep the full richness of the image: graphic elements, textures, materials, depth and detail.';

function textLines(c, t) {
  const pill = t.firmas.includes('paralelogramo-lima') ? 'a lime #BFEA00 button shaped as a 45-degree parallelogram, ink text' : 'a lime #BFEA00 pill button, ink text';
  return [
    `Headline, bold neo-grotesque (Neue Haas Grotesk Display Bold style), tight tracking, sentence case, 110-160 px, dominant: "${c.titular}"`,
    `Body text, same family, medium weight, 40-46 px, short lines of at most 28 characters, high contrast: "${c.secundario}"`,
    c.microcopy && `Microcopy, monospace (Geist Mono style), at least 30 px: "${c.microcopy}"`,
    c.cta && `Call to action inside ${pill}, 36-40 px: "${c.cta}"`,
  ].filter(Boolean).map((l) => `- ${l}`).join('\n');
}

const logoArea = (zone) => (zone === 'none' ? '' : `\nLOGO AREA: keep the ${zone.replace('-', ' ')} corner (about 300 px wide from the side edge and 150 px tall from the bottom edge) calm, uncluttered and of one even tone, with no text and no objects. The official wordmark is added there afterwards.`);

export function imagePrompt({ type, t, plan, copy, n }) {
  const what = type === 'carrusel' ? `slide ${n} of 5 of an Instagram carousel` : 'a single Instagram post (one standalone image, not part of a series)';
  return `Create ${what} for VERK, a digital-infrastructure studio in Mexico. Finished editorial image, 4:5 vertical.

ART DIRECTION${type === 'carrusel' ? ' (shared by the whole carousel)' : ''}
Visual thesis: ${t.tesis_visual}
Graphic idea: ${t.metafora}
Visual language: ${t.lenguaje}${t.modificador !== 'ninguno' ? ` + ${t.modificador}` : ''}
Material and treatment: ${t.materia_y_tratamiento}
Palette: ${t.paleta}
Light and camera: ${t.luz_y_camara}
Composition logic: ${t.logica_composicion}

THIS ${type === 'carrusel' ? 'SLIDE' : 'IMAGE'} (${plan.papel})
Scene: ${plan.escena}
Text placement: ${plan.zona_texto}${logoArea(plan.zona_logo)}

TEXT — render exactly, letter by letter, in Spanish, with accents and punctuation; no other words anywhere in the image:
${textLines(copy, t)}
${NO_HEADERS}

BRAND KERNEL (invariable)
${KERNEL}`;
}

// ── Memory of recent pieces (Drive manifests) ───────────────────────────────
export function visualMemory(history) {
  const shown = history.filter((h) => h.artDirection && ['published', 'ready'].includes(h.status));
  const lines = shown.slice(0, 8).map((h) => `${h.date ?? '?'} ${h.type ?? '?'}: ${h.artDirection.lenguaje}${h.artDirection.modificador && h.artDirection.modificador !== 'ninguno' ? ` + ${h.artDirection.modificador}` : ''} · ${h.artDirection.metafora}${h.huella?.motivos?.length ? ` · motivos: ${h.huella.motivos.join(', ')}` : ''}`);
  const langs = shown.map((h) => h.artDirection.lenguaje);
  return {
    text: lines.length ? lines.join('\n') : 'Sin piezas con dirección de arte todavía. Evita lo que hacía el sistema anterior: tarjetas tipográficas planas, una diagonal aislada de 1 px y diagramas de tres nodos.',
    // recency, not rotation: the two latest languages are out for both treatments; the bold one also avoids the five latest.
    allowed: LENGUAJES.filter((l) => !langs.slice(0, 2).includes(l)),
    allowedBold: LENGUAJES.filter((l) => !langs.slice(0, 5).includes(l)),
    topics: history.map((h) => h.editorial?.tema ?? h.director?.tema).filter(Boolean).slice(0, 12),
  };
}

// ── Steps ──────────────────────────────────────────────────────────────────
async function editor(ai, models, { type, objetivo, memory }) {
  const [ctx, copyGuide] = await Promise.all([readDoc('00-VERK-MASTER-CONTEXT.md'), readDoc('05-ADVERTISING-COPY-GUIDELINES.md')]);
  const copyFields = { titular: S.str, secundario: S.str, microcopy: S.str, cta: S.str };
  const base = { tema: S.str, objetivo: en(objetivo ? [objetivo] : OBJETIVOS), segmento: S.str, insight: S.str };
  const schema = type === 'carrusel'
    ? obj({ ...base, hook: S.str, slides: arr(obj({ tiempo: en(TIEMPOS), ...copyFields })) })
    : obj({ ...base, ...copyFields });
  const shape = type === 'carrusel'
    ? `CARRUSEL de 5 slides. Narrativa: 1 Problema (hook) · 2 Tensión · 3 Sistema · 4 Capacidad · 5 Acción. Usa una fórmula de titular distinta (guía §4) en cada slide; como máximo dos titulares de «dos tiempos». Slide 5: cta exactamente «${CTA}» y microcopy exactamente «${MICRO}»; slides 1–4: cta y microcopy vacíos (""). hook: una frase para el texto del post, a partir del titular del slide 1.`
    : `IMAGEN INDIVIDUAL: una sola pieza que se sostiene sola. El titular carga Problema o Tensión; el texto secundario, Sistema y Capacidad. Si el objetivo es conversión: cta exactamente «${CTA}» y microcopy exactamente «${MICRO}»; en los demás objetivos puedes dejarlos vacíos (""), pero si pones uno pon ambos así.`;
  const prompt = `Eres el editor y redactor publicitario de VERK. Decide el TEMA de la próxima publicación de Instagram y escribe su copy completo. No decides nada visual: ignora las reglas visuales del contexto; otro paso dirige el arte.

FORMATO: ${shape}

REGLAS
- Tema concreto tomado de los problemas reales y del banco de situaciones; distinto de los temas recientes: ${memory.topics.length ? memory.topics.join(' | ') : 'ninguno'}.
- OBJETIVO: ${objetivo ? `«${objetivo}» (fijado)` : 'uno de los cuatro'}. SEGMENTO: vacío salvo que el tema pida un sector concreto.
- Titulares: 3–8 palabras, caja de oración. Cada frase es gramaticalmente completa: nunca separes con punto un sujeto de su verbo. Debe sonar a español mexicano natural leído en voz alta. Nada de juegos de palabras forzados.
- Texto secundario: 10–20 palabras, máximo 2 frases, concreto (nombra cosas reales: WhatsApp, cotización, agenda, CRM, hoja de cálculo).
- Sin microencabezados: no escribas etiquetas, numeración, categorías ni antetítulos de ningún tipo.
- Sin cifras ni números de ningún tipo, sin palabras prohibidas, sin promesas de resultados ni garantías.

=== CONTEXTO (00) ===
${ctx}

=== GUÍA DE COPY (05) ===
${copyGuide}`;
  const r = await ai.respond({ step: 'editor', model: models.text, effort: 'medium', parts: [prompt], schema });
  const copy = type === 'carrusel' ? r.slides : [{ titular: r.titular, secundario: r.secundario, microcopy: r.microcopy, cta: r.cta }];
  const editorial = { tema: r.tema, objetivo: r.objetivo, segmento: r.segmento, insight: r.insight, ...(r.hook && { hook: r.hook }), copy, ...(r.slides && { tiempos: r.slides.map((s) => s.tiempo) }) };
  const problems = [];
  if (type === 'carrusel') {
    if (copy.length !== 5) problems.push(`${copy.length} slides`);
    copy.forEach((s, i) => {
      if (s.tiempo !== TIEMPOS[i]) problems.push(`slide ${i + 1}: tiempo ${s.tiempo}`);
      if (i === 4 ? s.cta !== CTA || s.microcopy !== MICRO : s.cta || s.microcopy) problems.push(`slide ${i + 1}: CTA o microcopy`);
    });
  } else {
    const c = copy[0];
    const withCta = c.cta === CTA && c.microcopy === MICRO, without = !c.cta && !c.microcopy;
    if (!(withCta || without) || (r.objetivo === 'conversión' && !withCta)) problems.push('CTA o microcopy');
  }
  copy.forEach((c, i) => {
    if (!c.titular || !c.secundario) problems.push(`pieza ${i + 1}: falta titular o texto`);
    if (/\d/.test(imageTexts(c).join(' '))) problems.push(`pieza ${i + 1}: cifras`);
  });
  problems.push(...checkCopy(copy.flatMap(imageTexts)), ...checkCaption(caption(type, editorial)));
  if (problems.length) throw new PieceError('copy no válido', problems);
  return editorial;
}

async function artDirector(ai, models, { type, editorial, memory, direction }) {
  const planItem = (zones) => obj({ papel: en(PAPELES), escena: S.str, zona_texto: S.str, zona_logo: en(zones) });
  const treatment = (allowed) => obj({
    nombre: S.str, tesis_visual: S.str, metafora: S.str, lenguaje: en(allowed), modificador: en([...LENGUAJES, 'ninguno']),
    materia_y_tratamiento: S.str, paleta: S.str, luz_y_camara: S.str, logica_composicion: S.str, arco_visual: S.str,
    firmas: arr(en(FIRMAS)), prueba_del_silencio: S.str, riesgo: S.str,
    ...(type === 'carrusel' ? { slides: arr(planItem(['bottom-left', 'bottom-right', 'none'])) } : { imagen: planItem(['bottom-left', 'bottom-right']) }),
  });
  const format = type === 'carrusel'
    ? `- slides: exactamente 5, en orden. Para cada una: papel compositivo; escena en inglés, concreta y visual (objetos, materia, encuadre, escala, luz; 60–110 palabras); zona_texto en inglés (dónde vive el texto y cómo se integra, con espacio tranquilo y contraste alto para leerse en un teléfono); zona_logo (esquina inferior que queda libre y tranquila para el wordmark oficial, o none; las slides 1 y 5 lo llevan siempre).
- Las cinco slides comparten dirección artística pero NO plantilla: dos slides contiguas no repiten papel ni encuadre, y la zona del texto cambia a lo largo del carrusel. La slide 1 es la portada y servirá como imagen ancla de estilo (materia, luz, lenguaje) para las demás, sin imponerles su composición.
- arco_visual: cómo evoluciona la imagen de la slide 1 a la 5; el cierre resuelve, no repite la apertura.`
    : `- imagen: UNA sola imagen que se sostiene sola (no es una slide de carrusel): papel compositivo; escena en inglés, concreta y visual (objetos, materia, encuadre, escala, luz; 70–120 palabras); zona_texto en inglés (dónde vive el texto y cómo se integra, con espacio tranquilo y contraste alto); zona_logo (esquina inferior que queda libre y tranquila para el wordmark oficial).
- arco_visual: qué recorrido hace la mirada dentro de la imagen.`;
  const copyList = editorial.copy.map((c, i) => `${type === 'carrusel' ? `${i + 1} · ${editorial.tiempos[i]} · ` : ''}${c.titular} · ${c.secundario}${c.cta ? ` · CTA ${c.cta}` : ''}`).join('\n');
  const prompt = `Eres el director de arte de VERK. Interpretas una publicación ya escrita y decides su dirección visual. No escribes copy. No eliges plantillas: diriges. Cada publicación necesita su propia idea visual.

Entrega DOS tratamientos para el mismo copy:
- «encaje»: la dirección que mejor expresa la tensión del tema.
- «comodin»: una apuesta arriesgada y memorable, con OTRO lenguaje y OTRA metáfora.
Antes de decidir, piensa al menos cuatro ideas distintas y quédate con las dos más fuertes y más distintas entre sí. Lo correcto y limpio no basta: buscamos imágenes memorables, sofisticadas y reconocibles como VERK.

Cada tratamiento: tesis_visual (una frase: qué verdad del tema hace visible la imagen), metafora (la idea gráfica protagonista), lenguaje y modificador (ids de la biblioteca, o «ninguno»), materia_y_tratamiento, paleta (con proporciones aproximadas), luz_y_camara, logica_composicion, arco_visual, firmas (al menos 2 ids), prueba_del_silencio (qué entendería alguien al ver la imagen sin texto), riesgo. En inglés, salvo prueba_del_silencio y riesgo (en español).
${format}
- Las escenas no describen logos, marcas de terceros ni texto: el copy lo coloca el código. Sin microencabezados (numeración, categorías, etiquetas ni equivalentes): aprovecha ese aire en la composición, sin simplificar la imagen.

MEMORIA VISUAL (piezas recientes: no repitas su metáfora ni sus motivos; el lenguaje solo si la idea lo exige):
${memory.text}

TEMA: ${editorial.tema}
INSIGHT: ${editorial.insight}
COPY:
${copyList}

${direction.nucleo}

${direction.licencia}

${direction.firmas}

${direction.biblioteca}`;
  const allowedBold = memory.allowedBold.length ? memory.allowedBold : memory.allowed;
  const r = await ai.respond({ step: 'director de arte', model: models.text, effort: 'medium', parts: [prompt], schema: obj({ encaje: treatment(memory.allowed), comodin: treatment(allowedBold) }) });
  const problems = [];
  if (r.encaje.lenguaje === r.comodin.lenguaje) problems.push('los dos tratamientos usan el mismo lenguaje');
  const overrides = [];
  for (const [k, t] of Object.entries(r)) {
    if (new Set(t.firmas).size < 2) problems.push(`${k}: menos de 2 firmas`);
    if (type !== 'carrusel') continue;
    if (t.slides.length !== 5) { problems.push(`${k}: ${t.slides.length} slides`); continue; }
    t.slides.forEach((s, i) => {
      if (i && s.papel === t.slides[i - 1].papel) problems.push(`${k}: slides ${i} y ${i + 1} repiten papel`);
      if ((i === 0 || i === 4) && s.zona_logo === 'none') { s.zona_logo = 'bottom-left'; overrides.push(`${k} slide ${i + 1}: zona_logo none → bottom-left`); }
    });
  }
  if (problems.length) throw new PieceError('dirección de arte no válida', problems);
  return { treatments: r, overrides, prompt };
}

const plans = (type, t) => (type === 'carrusel' ? t.slides : [t.imagen]);

async function select(ai, models, { sketches, t2, rubric, first }) {
  const order = first === 'encaje' ? ['encaje', 'comodin'] : ['comodin', 'encaje'];
  const r = await ai.respond({
    step: 'selección', model: models.vision,
    schema: obj({ puntos: arr(obj({ criterio: en(['idea', 'sofisticacion', 'originalidad', 'composicion', 'integracion', 'identidad']), A: S.int, B: S.int, evidencia: S.str })), ganador: en(['A', 'B']), confianza: en(['alta', 'media', 'baja']), motivo: S.str }),
    parts: [
      `Eres el crítico de dirección de arte de VERK. Dos bocetos (calidad de borrador: no juzgues nitidez ni ortografía) para la misma publicación. Elige cuál desarrollar. Puntúa de 1 a 5 cada criterio para A y B con evidencia visible, siguiendo la rúbrica. Si la diferencia es pequeña, elige el más ambicioso y memorable: lo seguro y genérico no gana empates. Responde en español.
Tesis de A: ${t2[order[0]].tesis_visual} (${t2[order[0]].lenguaje})
Tesis de B: ${t2[order[1]].tesis_visual} (${t2[order[1]].lenguaje})

${rubric}`,
      'Boceto A:', await toJpeg(sketches[order[0]], 540), 'Boceto B:', await toJpeg(sketches[order[1]], 540),
    ],
  });
  return { ...r, order, elegido: r.ganador === 'A' ? order[0] : order[1] };
}

/** One vision call for every image at phone width: exact copy, unrequested text, logo-like marks, third-party brands. */
async function gate(ai, models, { finals, copies, label }) {
  const phone = await Promise.all(finals.map((f) => toJpeg(f, 390)));
  const r = await ai.respond({
    step: label, model: models.vision,
    schema: obj({ imagenes: arr(obj({ n: S.int, bloques: arr(S.str), texto_no_solicitado: arr(S.str), marcas_tipo_logo: arr(S.str), marcas_de_terceros: arr(S.str) })) }),
    parts: [
      `Control objetivo de VERK. Cada imagen se muestra al tamaño de un teléfono (390 px de ancho). Para cada imagen:
- bloques: transcribe exactamente todo el texto que puedas leer con certeza a este tamaño, un elemento por bloque, en orden de lectura, con acentos, mayúsculas y puntuación tal como se ven. No corrijas nada. No transcribas el wordmark «verk» de la esquina inferior. Si un texto es demasiado pequeño o borroso para leerlo con certeza, omítelo.
- texto_no_solicitado: los bloques que NO forman parte del texto esperado de esa imagen (numeración, contadores, etiquetas, categorías, antetítulos, pies técnicos, texto en pantallas o documentos). No incluyas partes del texto esperado aunque estén cortadas o en otra línea.
- marcas_tipo_logo: cualquier marca que se lea como logotipo o símbolo de marca (letras o monograma, insignia, icono de app, barras paralelas dispuestas como un logo), excepto el wordmark «verk» de la esquina inferior. Describe cada una brevemente.
- marcas_de_terceros: logos, iconos o nombres de marcas de terceros dibujados como marca (WhatsApp, Meta, Google, Apple…). El nombre escrito dentro del texto esperado no cuenta.
Listas vacías si no hay nada.`,
      ...phone.flatMap((p, i) => [`Imagen ${i + 1}. Texto esperado: ${imageTexts(copies[i]).map((t) => `«${t}»`).join(' ')}`, p]),
    ],
  });
  return copies.map((c, i) => {
    const g = r.imagenes.find((x) => x.n === i + 1) ?? { bloques: [], texto_no_solicitado: [], marcas_tipo_logo: [], marcas_de_terceros: [] };
    const blocks = g.bloques.map(dehyphen);
    const expected = imageTexts(c);
    return {
      missing: compareText(expected, blocks).missing,
      unrequested: unrequestedText(expected, blocks, g.texto_no_solicitado.map(dehyphen)),
      logoLike: g.marcas_tipo_logo, thirdParty: g.marcas_de_terceros,
    };
  });
}

const gateProblems = (g) => [
  ...g.missing.map((t) => `texto ausente o distinto: «${t}»`),
  ...g.unrequested.map((t) => `texto no solicitado: «${t}»`),
  ...g.logoLike.map((t) => `marca tipo logo: ${t}`),
  ...g.thirdParty.map((t) => `marca de terceros: ${t}`),
];

async function critic(ai, models, { type, finals, t, rubric, anchors }) {
  const dims = DIMS[type];
  const dim = obj({ nota: S.int, evidencia: S.str });
  return ai.respond({
    step: 'crítico', model: models.vision,
    schema: obj({
      dimensiones: obj(Object.fromEntries(dims.map((d) => [d, dim]))),
      imagenes: arr(obj({ n: S.int, problemas: arr(obj({ gravedad: en(['mayor', 'menor']), descripcion: S.str, correccion: S.str })) })),
      huella: obj({ lenguaje: S.str, motivos: arr(S.str), firmas: arr(S.str) }),
      veredicto: S.str,
    }),
    parts: [
      `Eres el crítico de dirección de arte de VERK. Evalúa la pieza NUEVA (${type === 'carrusel' ? 'carrusel de 5 slides, como pieza completa' : 'una imagen individual'}) con la rúbrica${type === 'carrusel' ? '' : ' (sin la dimensión «coherencia»)'}. Cada nota necesita evidencia visible concreta. No eres control de cumplimiento: copy, legibilidad y logo se miden aparte; tú juzgas la calidad creativa. Lo correcto y limpio no suma por sí mismo.
Anclas: el ANCLA BAJA es el nivel 2 (plano, plantilla). El ANCLA ALTA marca un nivel de calidad 4, NO un estilo: parecerse a ella en lenguaje, metáfora o materia no suma; la repetición de su estilo baja la originalidad.
Marca como «mayor» solo un problema que impediría publicar. «huella»: el lenguaje visual observado y sus motivos principales (para la memoria). Responde en español.
Dirección declarada: ${t.tesis_visual} · lenguaje ${t.lenguaje}${t.modificador !== 'ninguno' ? ` + ${t.modificador}` : ''} · firmas ${t.firmas.join(', ')}.

${rubric}`,
      ...(await Promise.all(finals.map((f) => toJpeg(f, 540)))).flatMap((f, i) => [`NUEVA · ${type === 'carrusel' ? `slide ${i + 1}` : 'imagen'}:`, f]),
      'ANCLA BAJA · carrusel de VERK hecho con el sistema anterior:', anchors.low,
      'ANCLA ALTA · carrusel de VERK del 13 de noviembre (nivel de calidad, no estilo):', anchors.high,
    ],
  });
}

/** Publication rule (code, explicit thresholds). */
export function decide(type, { gates, logos, critique }) {
  const reasons = [];
  gates.forEach((g, i) => gateProblems(g).forEach((p) => reasons.push(`imagen ${i + 1}: ${p}`)));
  logos.forEach((l, i) => l?.problem && reasons.push(`imagen ${i + 1}: ${l.problem}`));
  const dims = DIMS[type];
  const n = Object.fromEntries(dims.map((d) => [d, critique.dimensiones[d].nota]));
  const mean = dims.reduce((a, d) => a + n[d], 0) / dims.length;
  for (const d of dims) if (n[d] <= 2) reasons.push(`${d} = ${n[d]} (≤ 2)`);
  for (const d of ['idea', 'identidad', ...(type === 'carrusel' ? ['coherencia'] : [])]) if (n[d] < 4) reasons.push(`${d} = ${n[d]} (< 4)`);
  if (mean < 3.5) reasons.push(`media ${mean.toFixed(2)} (< 3.5)`);
  return { publishable: reasons.length === 0, reasons, notas: n, media: Number(mean.toFixed(2)) };
}

async function finish(original, zone) {
  const { buffer } = await prepareForInstagram(original);
  const placed = await placeWordmark(buffer, zone);
  const tech = await checkImage(placed.buffer);
  return { final: placed.buffer, logo: placed.logo ? { ...placed.logo, problem: placed.problem } : null, problem: [placed.problem, ...tech].filter(Boolean).join('; ') || null };
}

export async function loadDirection() {
  const md = await readDoc('08-DIRECCION-DE-ARTE.md');
  return { nucleo: section(md, 'NÚCLEO DE IDENTIDAD'), licencia: section(md, 'LICENCIA EDITORIAL'), firmas: section(md, 'FIRMAS'), biblioteca: section(md, 'BIBLIOTECA DE LENGUAJES'), rubrica: section(md, 'RÚBRICA DEL CRÍTICO') };
}

export async function loadAnchors() {
  const read = (f) => readFile(new URL(`scripts/social/anchors/${f}`, ROOT));
  return { low: await read('anterior.jpg'), high: await read('lean-2026-11-13.jpg') };
}

/**
 * Produces one piece. `spent()` = USD spent so far in this run (for the budget planner).
 * `store(kind, name, buffer)` keeps exploration and discarded versions (Drive). Throws PieceError on invalid
 * editorial/art-direction output; API errors propagate unchanged (they stop the run).
 */
export async function produce({ ai, models, type, history = [], objetivo, log = () => {}, spent = () => 0, store = async () => {}, random = Math.random, direction, anchors }) {
  direction ??= await loadDirection();
  anchors ??= await loadAnchors();
  const budget = BUDGET[type];
  const memory = visualMemory(history);

  const editorial = await editor(ai, models, { type, objetivo, memory });
  log(`editor: objetivo=${editorial.objetivo}`);
  const ad = await artDirector(ai, models, { type, editorial, memory, direction });
  const t2 = ad.treatments;
  log(`director de arte: ${t2.encaje.lenguaje} / ${t2.comodin.lenguaje}`);

  // Exploration: one low-cost sketch per treatment (its first image), then a pairwise choice.
  const prompts = {};
  const sketches = {};
  const results = await Promise.allSettled(['encaje', 'comodin'].map(async (k) => {
    prompts[`boceto-${k}`] = imagePrompt({ type, t: t2[k], plan: plans(type, t2[k])[0], copy: editorial.copy[0], n: 1 });
    sketches[k] = await ai.generateImage({ step: `boceto ${k}`, model: models.image, prompt: prompts[`boceto-${k}`], size: SIZES.sketch, quality: 'low' });
    await store('exploracion', `boceto-${k}.jpg`, sketches[k]);
  }));
  const failed = results.find((r) => r.status === 'rejected');
  if (failed) throw failed.reason;
  const first = random() < 0.5 ? 'encaje' : 'comodin';
  const rounds = [await select(ai, models, { sketches, t2, rubric: direction.rubrica, first })];
  if (rounds[0].confianza === 'baja') rounds.push(await select(ai, models, { sketches, t2, rubric: direction.rubrica, first: first === 'encaje' ? 'comodin' : 'encaje' }));
  const chosen = rounds.length === 2 && rounds[0].elegido !== rounds[1].elegido ? 'comodin' : rounds[0].elegido; // disagreement → the bolder one
  const t = t2[chosen];
  const plan = plans(type, t);
  log(`selección: ${chosen} (${t.lenguaje})`);

  // Final: the winning sketch re-rendered at final quality (keeps the chosen composition).
  prompts.final = [`Image 1 is the approved composition sketch of this ${type === 'carrusel' ? 'slide' : 'image'}. Re-render it as the finished, high-detail final image: keep its composition, framing, positions of every element, typographic layout and visual language; raise the detail, material fidelity and texture; make every text perfectly sharp and spelled exactly as below.

${imagePrompt({ type, t, plan: plan[0], copy: editorial.copy[0], n: 1 })}`];
  const originals = [await ai.generateImage({ step: 'final 1', model: models.image, prompt: prompts.final[0], references: [await toPng(sketches[chosen])] })];

  if (type === 'carrusel') {
    // Slides 2–5 in parallel; the cover is a STYLE reference only.
    const ref = await toPng(originals[0]);
    for (let n = 2; n <= 5; n++) {
      prompts.final.push(`Image 1 is the STYLE reference of this carousel (its cover). Match its visual language, material treatment, texture, palette mapping, lighting and typographic style. Do NOT copy its composition, layout, framing, object positions or any of its text: this slide has its own composition, described below.

${imagePrompt({ type, t, plan: plan[n - 1], copy: editorial.copy[n - 1], n })}`);
    }
    const rest = await Promise.allSettled(prompts.final.slice(1).map((p, i) => ai.generateImage({ step: `final ${i + 2}`, model: models.image, prompt: p, references: [ref] })));
    const bad = rest.find((r) => r.status === 'rejected');
    if (bad) throw bad.reason;
    originals.push(...rest.map((r) => r.value));
  }

  let images = await Promise.all(originals.map(async (o, i) => ({ original: o, ...(await finish(o, plan[i].zona_logo)) })));
  let gates = await gate(ai, models, { finals: images.map((im) => im.final), copies: editorial.copy, label: 'puerta' });
  let critique = await critic(ai, models, { type, finals: images.map((im) => im.final), t, rubric: direction.rubrica, anchors });

  // Bounded refinement: objective problems first, then «mayor» critic problems; only if the budget allows it.
  const refinements = [];
  const candidates = images.map((im, i) => {
    const objective = [...gateProblems(gates[i]), ...(im.problem ? [im.problem] : [])];
    const major = (critique.imagenes.find((x) => x.n === i + 1)?.problemas ?? []).filter((p) => p.gravedad === 'mayor');
    return { i, objective, major };
  }).filter((c) => c.objective.length || c.major.length).sort((a, b) => b.objective.length - a.objective.length);
  const todo = [];
  let planned = 0;
  for (const c of candidates) {
    if (todo.length >= budget.refinements) { refinements.push({ image: c.i + 1, skipped: 'límite de refinamientos' }); continue; }
    const cost = EST.image + EST.gate + (c.major.length ? EST.critic : 0);
    if (spent() + planned + cost > budget.capUsd) { refinements.push({ image: c.i + 1, skipped: 'presupuesto' }); continue; }
    planned += cost;
    todo.push(c);
  }
  if (todo.length) {
    const fixed = await Promise.allSettled(todo.map(async (c) => {
      const fixes = [...c.objective, ...c.major.map((p) => `${p.descripcion} → ${p.correccion}`)];
      const prompt = `Image 1 is the current version of this ${type === 'carrusel' ? `slide (${c.i + 1} of 5)` : 'image'}. Edit it to fix only these problems:
${fixes.map((f) => `- ${f}`).join('\n')}
Keep everything else exactly as it is: composition, framing, objects, materials, texture, palette, lighting and typography.

TEXT — the only words allowed in the image, exactly, letter by letter:
${textLines(editorial.copy[c.i], t)}
${NO_HEADERS}${logoArea(plan[c.i].zona_logo)}

BRAND KERNEL (invariable)
${KERNEL}`;
      const o = await ai.generateImage({ step: `refinamiento ${c.i + 1}`, model: models.image, prompt, references: [await toPng(images[c.i].original, 1088, 1360)] });
      await store('rechazos', `${String(c.i + 1).padStart(2, '0')}-antes-del-refinamiento.jpg`, images[c.i].final);
      return { c, fixes, im: { original: o, ...(await finish(o, plan[c.i].zona_logo)) } };
    }));
    const bad = fixed.find((r) => r.status === 'rejected');
    if (bad) throw bad.reason;
    const done = fixed.map((r) => r.value);
    for (const d of done) images[d.c.i] = d.im;
    const reGates = await gate(ai, models, { finals: done.map((d) => d.im.final), copies: done.map((d) => editorial.copy[d.c.i]), label: 'puerta (refinadas)' });
    done.forEach((d, k) => { gates[d.c.i] = reGates[k]; refinements.push({ image: d.c.i + 1, fixes: d.fixes }); });
    if (done.some((d) => d.c.major.length)) critique = await critic(ai, models, { type, finals: images.map((im) => im.final), t, rubric: direction.rubrica, anchors });
    log(`refinamiento: ${done.length} imagen(es)`);
  }

  const decision = decide(type, { gates, logos: images.map((im) => (im.problem ? { problem: im.problem } : null)), critique });
  log(`crítico: media ${decision.media} · ${decision.publishable ? 'publicable' : 'no publicable'}`);
  return {
    editorial, caption: caption(type, editorial),
    artDirection: { chosen, nombre: t.nombre, tesis: t.tesis_visual, metafora: t.metafora, lenguaje: t.lenguaje, modificador: t.modificador, firmas: t.firmas, treatments: t2, overrides: ad.overrides, selection: rounds.map((r) => ({ order: r.order, elegido: r.elegido, confianza: r.confianza, motivo: r.motivo, puntos: r.puntos })), prompts },
    images, gates, critique, huella: critique.huella, refinements, decision,
  };
}

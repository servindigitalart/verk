#!/usr/bin/env node
// VERK · Lean autonomous art director — ONE integral test run (lab only).
//   node --env-file=.env lab/social-lean/lean.mjs
// Never publishes: Instagram is not even imported. Drive is only read (recent manifests, for memory).
// No automatic retries anywhere: any error stops the run and leaves the ledger and every artifact in out/<stamp>/.
// Refinement is reported (what would be fixed) but not executed in this test.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { homedir } from 'node:os';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { request } from '../../scripts/social/http.mjs';
import { costUsd } from '../../scripts/social/openai.mjs';
import { checkCopy, checkCaption, compareText, prepareForInstagram, checkImage } from '../../scripts/social/validate.mjs';
import { readDoc } from '../../scripts/social/library.mjs';
import { createDrive } from '../../scripts/social/drive.mjs';
import { contactSheet } from '../../scripts/social/run.mjs';

const HERE = new URL('./', import.meta.url);
const ROOT = new URL('../../', import.meta.url);
export const M = { image: 'gpt-image-2.6-sunburst', text: 'gpt-6.1-sol', vision: 'gpt-6.1-terra' }; // = production repo variables
export const CAP_USD = 1.2;
const FINAL = '1088x1360', SKETCH = '768x960';
const LENGUAJES = ['foto-intervenida', 'risografia', 'objeto-3d', 'interfaz', 'tipografia-experimental', 'diagrama-conceptual', 'editorial-asimetrica', 'pixel-sorting', 'generativo', 'collage'];
const FIRMAS = ['diagonal', 'paralelogramo-lima', 'tinta-unica', 'anotacion'];
const PAPELES = ['plano-general', 'primer-plano', 'detalle-macro', 'sistema', 'ruptura', 'transformacion', 'resolucion', 'tipografico'];
const TIEMPOS = ['Problema', 'Tensión', 'Sistema', 'Capacidad', 'Acción'];
const CTA = 'Solicitar auditoría', MICRO = 'Auditoría gratuita y personalizada · Por WhatsApp';
const DIMS = ['idea', 'sofisticacion', 'originalidad', 'composicion', 'jerarquia', 'integracion', 'identidad', 'coherencia'];
const INK = '#0F0F0F', CREAM = '#F0EEE9';

// ── strict JSON-schema helpers ──
const S = { str: { type: 'string' }, int: { type: 'integer' } };
const obj = (props) => ({ type: 'object', additionalProperties: false, required: Object.keys(props), properties: props });
const arr = (items) => ({ type: 'array', items });
const en = (values) => ({ type: 'string', enum: values });

// ── OpenAI client: no retries, every call recorded with its real usage and cost ──
export function createClient({ apiKey, fetch, ledger, cap = CAP_USD }) {
  const call = (path, body) => request(fetch, `https://api.openai.com/v1${path}`, {
    method: 'POST', headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  }, { retries: 0, timeoutMs: 600_000, label: `openai ${path}` });
  const record = (entry) => {
    ledger.push(entry);
    const total = ledger.reduce((a, e) => a + (e.usd ?? 0), 0);
    if (total > cap) throw new Error(`tope de gasto superado: ${total.toFixed(4)} > ${cap} USD`);
  };
  return {
    async image(step, { prompt, size, quality, refs = [] }) {
      const t = Date.now();
      const base = { model: M.image, prompt, size, quality, output_format: 'jpeg', n: 1 };
      const path = refs.length ? '/images/edits' : '/images/generations';
      const r = await call(path, refs.length ? { ...base, images: refs.map((b) => ({ image_url: `data:image/png;base64,${b.toString('base64')}` })) } : base);
      record({ step, model: M.image, endpoint: path, size, quality, refs: refs.length, ms: Date.now() - t, usage: r.usage ?? null, usd: r.usage ? costUsd(M.image, r.usage) : null });
      const b64 = r.data?.[0]?.b64_json;
      if (!b64) throw new Error(`${step}: la API no devolvió imagen`);
      return Buffer.from(b64, 'base64');
    },
    /** parts: strings (input_text) and Buffers (JPEG input_image), in order. */
    async respond(step, { model, parts, schema, effort }) {
      const t = Date.now();
      const content = parts.map((p) => (Buffer.isBuffer(p)
        ? { type: 'input_image', image_url: `data:image/jpeg;base64,${p.toString('base64')}` }
        : { type: 'input_text', text: p }));
      const r = await call('/responses', {
        model, input: [{ role: 'user', content }],
        ...(effort && { reasoning: { effort } }),
        text: { format: { type: 'json_schema', name: step.replace(/\W/g, '_'), schema, strict: true } },
      });
      record({ step, model, endpoint: '/responses', effort: effort ?? null, images: parts.filter(Buffer.isBuffer).length, ms: Date.now() - t, usage: r.usage ?? null, usd: r.usage ? costUsd(model, r.usage) : null });
      const out = (r.output ?? []).flatMap((o) => o.content ?? []).filter((c) => c.type === 'output_text').map((c) => c.text).join('');
      if (!out) throw new Error(`${step}: sin texto de salida (${r.status ?? 'sin estado'})`);
      return JSON.parse(out);
    },
  };
}

// ── local helpers ──
const section = (md, h) => { const i = md.indexOf(`## ${h}`); if (i < 0) throw new Error(`direccion.md sin «${h}»`); const e = md.indexOf('\n## ', i + 3); return md.slice(i, e < 0 ? md.length : e).trim(); };
const jpeg = (buf, width) => sharp(buf).resize({ width }).jpeg({ quality: 88 }).toBuffer();
const png = (buf, width, height) => sharp(buf).resize(width, height).png().toBuffer();
const lum = ([r, g, b]) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

/** The slide's texts in reading order, exactly as they must appear. */
export const slideTexts = (s) => [s.titular, s.secundario, s.microcopy, s.cta].filter(Boolean);

/** The official wordmark (lab/brand/wordmark.svg) composited in the reserved zone, ink or cream by measured contrast. */
export async function compositeWordmark(jpg, zone) {
  if (zone === 'none') return { buffer: jpg, logo: null };
  const W = 220, H = Math.round(W * 217 / 902), left = zone === 'bottom-right' ? 1032 - W : 48, top = 1257 - Math.round(H / 2);
  const region = { left: left - 24, top: top - 24, width: W + 48, height: H + 48 };
  const st = await sharp(jpg).extract(region).stats();
  const bg = st.channels.slice(0, 3).map((c) => c.mean);
  const flat = Math.max(...st.channels.slice(0, 3).map((c) => c.stdev));
  const [color, ratio] = [[INK, contrast(bg, hexRgb(INK))], [CREAM, contrast(bg, hexRgb(CREAM))]].sort((a, b) => b[1] - a[1])[0];
  const svg = (await readFile(new URL('lab/brand/wordmark.svg', ROOT), 'utf8')).replace('fill="currentColor"', `fill="${color}"`);
  const mark = await sharp(Buffer.from(svg)).resize({ width: W }).png().toBuffer();
  const buffer = await sharp(jpg).composite([{ input: mark, left, top }]).jpeg({ quality: 95, chromaSubsampling: '4:4:4', mozjpeg: true }).toBuffer();
  return { buffer, logo: { zone, color, contrast: Number(ratio.toFixed(2)), zoneStdev: Number(flat.toFixed(1)), box: { left, top, width: W, height: H } } };
}

function slidePrompt(t, plan, s, n, { kernel }) {
  const cta = t.firmas.includes('paralelogramo-lima') ? 'a lime #BFEA00 button shaped as a 45-degree parallelogram, ink text' : 'a lime #BFEA00 pill button, ink text';
  const logo = plan.zona_logo === 'none' ? ''
    : `\nLOGO AREA: keep the ${plan.zona_logo.replace('-', ' ')} corner (about 300 px wide from the side edge and 150 px tall from the bottom edge) calm, uncluttered, one even tone, with no text and no objects. The official wordmark is added there afterwards.`;
  const lines = [
    `Headline, bold neo-grotesque (Neue Haas Grotesk Display Bold style), tight tracking, sentence case, 110-160 px, dominant: "${s.titular}"`,
    `Body text, same family, medium weight, 40-46 px, short lines of at most 28 characters, high contrast: "${s.secundario}"`,
    s.microcopy && `Microcopy, monospace, at least 30 px: "${s.microcopy}"`,
    s.cta && `Call to action inside ${cta}, 36-40 px: "${s.cta}"`,
  ].filter(Boolean);
  return `Create slide ${n} of 5 of an Instagram carousel for VERK, a digital-infrastructure studio in Mexico. Finished editorial image, 4:5 vertical.

ART DIRECTION (shared by the whole carousel)
Visual thesis: ${t.tesis_visual}
Graphic idea: ${t.metafora}
Visual language: ${t.lenguaje}${t.modificador !== 'ninguno' ? ` + ${t.modificador}` : ''}
Material and treatment: ${t.materia_y_tratamiento}
Palette: ${t.paleta}
Light and camera: ${t.luz_y_camara}
Composition logic: ${t.logica_composicion}

THIS SLIDE (${plan.papel})
Scene: ${plan.escena}
Text placement: ${plan.zona_texto}${logo}

TEXT — render exactly, letter by letter, in Spanish, with accents and punctuation; no other words anywhere in the image:
${lines.map((l) => `- ${l}`).join('\n')}
No eyebrow or header text of any kind: no slide numbers, page counters, section labels, category tags, kickers or running headers, and nothing that stands in for them. Use the freed space as breathing room for the composition. This removes small labels only; keep the full richness of the image: graphic elements, textures, materials, depth and detail.

BRAND KERNEL (invariable)
${kernel}`;
}

const KERNEL = `- Palette: ink #0F0F0F, cream #F0EEE9, violet #6B6AF4, lime #BFEA00, warm cream #E6E1D5. Tonal ranges, gradients, depth, texture and photography are allowed, but every area is color-mapped into these hues (palette duotone/tritone, or desaturated with palette accents). No other hues. Never pure white.
- Text on violet or lime is ink #0F0F0F. Never cream text on lime.
- Brand geometry: 45 degrees (bottom-left to top-right), embodied in planes, cuts, perspective or motion; never a lone decorative line.
- Do not draw any logo, wordmark, monogram, app icon or brand symbol, and never write "VERK" or "Verk". Generic interfaces and devices only: no third-party logos or trademarks.
- No recognizable faces, no stock-photo clichés, no emojis, no glowing network nodes, no upward arrows, no neon, no glassmorphism.`;

// ── the run ──
export async function main({ fetch = globalThis.fetch, env = process.env, mock = false, oldSlides, reference, log = console.log } = {}) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const out = new URL(`out/${mock ? 'mock-' : ''}${stamp}/`, HERE);
  await mkdir(out, { recursive: true });
  const save = (name, data) => writeFile(new URL(name, out), Buffer.isBuffer(data) || typeof data === 'string' ? data : JSON.stringify(data, null, 2));
  const ledger = [], state = { startedAt: new Date().toISOString(), models: M, capUsd: CAP_USD, mock };
  const total = () => Number(ledger.reduce((a, e) => a + (e.usd ?? 0), 0).toFixed(4));
  const finish = async (status, extra = {}) => {
    Object.assign(state, { status, finishedAt: new Date().toISOString(), totalUsd: total(), calls: ledger.length }, extra);
    await save('costs.json', { totalUsd: total(), calls: ledger });
    await save('report.json', state);
    log(`${status}: ${ledger.length} llamadas, ${total()} USD → ${out.pathname}`);
  };

  try {
    // 0 · Everything local and free first: nothing is paid if a file or asset is missing.
    if (!env.OPENAI_API_KEY) throw new Error('falta OPENAI_API_KEY');
    const dir = await readFile(new URL('direccion.md', HERE), 'utf8');
    const [ctx, copyGuide] = await Promise.all([readDoc('00-VERK-MASTER-CONTEXT.md'), readDoc('05-ADVERTISING-COPY-GUIDELINES.md')]);
    const nucleo = section(dir, 'NÚCLEO DE IDENTIDAD'), licencia = section(dir, 'LICENCIA EDITORIAL'), firmas = section(dir, 'FIRMAS');
    const biblioteca = section(dir, 'BIBLIOTECA DE LENGUAJES'), rubrica = section(dir, 'RÚBRICA DEL CRÍTICO');
    const oldBufs = await Promise.all(oldSlides.map((f) => readFile(f)));
    const oldTiles = await Promise.all(oldBufs.map((b) => sharp(b).extract({ left: 0, top: 502, width: 1290, height: 1612 }).jpeg().toBuffer())); // phone screenshots → the 4:5 slide
    const oldSheet = await contactSheet(oldTiles);
    const refJpg = await jpeg(await readFile(reference), 540);
    await save('anterior-hoja-de-contacto.jpg', oldSheet);
    await compositeWordmark(await sharp({ create: { width: 1080, height: 1350, channels: 3, background: CREAM } }).jpeg().toBuffer(), 'bottom-left'); // SVG renders

    let memory = 'Último carrusel (12-nov, «seguimiento»): tarjetas tipográficas planas, una línea diagonal aislada de 1 px en cada slide, diagrama de 3 nodos, misma plantilla en las 5.';
    let recent = [];
    if (!mock && env.GOOGLE_OAUTH_REFRESH_TOKEN) {
      const drive = createDrive({ clientId: env.GOOGLE_OAUTH_CLIENT_ID, clientSecret: env.GOOGLE_OAUTH_CLIENT_SECRET, refreshToken: env.GOOGLE_OAUTH_REFRESH_TOKEN });
      const hist = await drive.recentManifests(12); // read-only
      recent = hist.map((h) => h.director?.tema).filter(Boolean);
      const visual = hist.flatMap((h) => h.library?.visual ?? []).slice(0, 12);
      if (visual.length) memory += ` Territorios/superficies recientes: ${visual.join(', ')}.`;
    }
    state.memory = { recent, memory };
    const ai = createClient({ apiKey: env.OPENAI_API_KEY, fetch, ledger });

    // 1 · Editor + copywriter (one call, strict schema).
    const t1Prompt = `Eres el editor y redactor publicitario de VERK. Decide el TEMA del próximo carrusel de Instagram (5 slides) y escribe su copy completo. No decides nada visual: ignora las reglas visuales del contexto; otro paso dirige el arte.

REGLAS
- Tema concreto tomado de los problemas reales y del banco de situaciones; distinto de los temas recientes: ${recent.length ? recent.join(' | ') : 'seguimientos olvidados («lo pienso y te aviso»)'}.
- Narrativa: slide 1 Problema (hook) · 2 Tensión · 3 Sistema · 4 Capacidad · 5 Acción.
- Titulares: 3–8 palabras, caja de oración. Usa una fórmula distinta de la guía (§4) en cada slide; como máximo dos titulares de «dos tiempos». Cada frase es gramaticalmente completa: nunca separes con punto un sujeto de su verbo. Debe sonar a español mexicano natural leído en voz alta. Nada de juegos de palabras forzados.
- Texto secundario: 10–20 palabras, máximo 2 frases, concreto (nombra cosas reales: WhatsApp, cotización, agenda, CRM, hoja de cálculo).
- Sin microencabezados: no escribas etiquetas, numeración, categorías ni antetítulos de ningún tipo. Cada slide lleva solo titular, texto secundario y, en la slide 5, CTA y microcopy.
- Slide 5: cta exactamente «${CTA}» y microcopy exactamente «${MICRO}». Slides 1–4: cta y microcopy vacíos ("").
- Sin cifras ni números de ningún tipo, sin palabras prohibidas, sin promesas de resultados ni garantías.
- hook: una frase para el texto del post, a partir del titular del slide 1.

=== CONTEXTO (00) ===
${ctx}

=== GUÍA DE COPY (05) ===
${copyGuide}`;
    await save('prompt-1-editor.txt', t1Prompt);
    log('1 · editor y redactor');
    const t1 = await ai.respond('1-editor', {
      model: M.text, effort: 'medium', parts: [t1Prompt],
      schema: obj({
        tema: S.str, objetivo: en(['conversión', 'reconocimiento del problema', 'posicionamiento', 'educativa']), segmento: S.str, insight: S.str, hook: S.str,
        slides: arr(obj({ tiempo: en(TIEMPOS), titular: S.str, secundario: S.str, microcopy: S.str, cta: S.str })),
      }),
    });
    await save('1-editor.json', t1);
    const sl = t1.slides;
    const copyProblems = [];
    if (sl.length !== 5) copyProblems.push(`${sl.length} slides`);
    sl.forEach((s, i) => {
      if (s.tiempo !== TIEMPOS[i]) copyProblems.push(`slide ${i + 1}: tiempo ${s.tiempo}`);
      const last = i === 4;
      if (last ? s.cta !== CTA || s.microcopy !== MICRO : s.cta || s.microcopy) copyProblems.push(`slide ${i + 1}: CTA/microcopy`);
      if (/\d/.test([s.titular, s.secundario].join(' '))) copyProblems.push(`slide ${i + 1}: cifras`);
    });
    const caption = [t1.hook, `${CTA} · ${MICRO}`].join('\n\n');
    copyProblems.push(...checkCopy(sl.flatMap((s) => [s.titular, s.secundario])), ...checkCaption(caption));
    if (copyProblems.length) throw new Error(`copy no válido: ${copyProblems.join('; ')}`);
    state.copy = sl; state.caption = caption;

    // 2 · Art director: two divergent treatments with full 5-slide plans (one call).
    const treatment = obj({
      nombre: S.str, tesis_visual: S.str, metafora: S.str, lenguaje: en(LENGUAJES), modificador: en([...LENGUAJES, 'ninguno']),
      materia_y_tratamiento: S.str, paleta: S.str, luz_y_camara: S.str, logica_composicion: S.str, arco_visual: S.str,
      firmas: arr(en(FIRMAS)), prueba_del_silencio: S.str, riesgo: S.str,
      slides: arr(obj({ n: S.int, papel: en(PAPELES), escena: S.str, zona_texto: S.str, zona_logo: en(['bottom-left', 'bottom-right', 'none']) })),
    });
    const t2Prompt = `Eres el director de arte de VERK. Interpretas un carrusel ya escrito y decides su dirección visual. No escribes copy. No eliges plantillas: diriges.

Entrega DOS tratamientos para el mismo copy:
- «encaje»: la dirección que mejor expresa la tensión del tema.
- «comodin»: una apuesta arriesgada y memorable, con OTRO lenguaje y OTRA metáfora.
Antes de decidir, piensa al menos cuatro ideas distintas y quédate con las dos más fuertes y más distintas entre sí. Lo correcto y limpio no basta: buscamos imágenes memorables, sofisticadas y reconocibles como VERK.

Cada tratamiento:
- tesis_visual (una frase: qué verdad del tema hace visible la imagen), metafora (la idea gráfica protagonista), lenguaje (id de la biblioteca) y modificador (otro id o «ninguno»), materia_y_tratamiento, paleta (con proporciones aproximadas), luz_y_camara, logica_composicion, arco_visual (cómo evoluciona la imagen de la slide 1 a la 5), firmas (al menos 2 ids), prueba_del_silencio (qué entendería alguien al ver la portada sin texto), riesgo. Escribe estos campos en inglés, salvo prueba_del_silencio y riesgo (en español).
- slides: exactamente 5, n = 1…5. Para cada una: papel compositivo; escena en inglés, concreta y visual (objetos, materia, encuadre, escala, luz; 60–110 palabras); zona_texto en inglés (dónde vive el texto y cómo se integra con la imagen, con espacio tranquilo y contraste alto para que se lea en un teléfono); zona_logo (dónde queda libre la zona plana del wordmark oficial: bottom-left, bottom-right o none; las slides 1 y 5 la llevan siempre).
- Las cinco slides comparten dirección artística pero NO plantilla: dos slides contiguas no repiten papel ni encuadre. La slide 1 es la portada y servirá como imagen ancla de estilo (materia, luz, lenguaje) para las demás, sin imponerles su composición.
- Las escenas no describen logos, marcas de terceros ni texto adicional: el copy lo coloca el código. Las slides no llevan microencabezados (numeración, categorías, etiquetas ni equivalentes): aprovecha ese aire en la composición, sin simplificar la imagen.

MEMORIA VISUAL (evitar repetir): ${memory}

TEMA: ${t1.tema}
INSIGHT: ${t1.insight}
COPY (slide · tiempo · titular · texto secundario):
${sl.map((s, i) => `${i + 1} · ${s.tiempo} · ${s.titular} · ${s.secundario}${s.cta ? ` · CTA ${s.cta}` : ''}`).join('\n')}

${nucleo}

${licencia}

${firmas}

${biblioteca}`;
    await save('prompt-2-director-de-arte.txt', t2Prompt);
    log('2 · director de arte');
    const t2 = await ai.respond('2-director-de-arte', { model: M.text, effort: 'medium', parts: [t2Prompt], schema: obj({ encaje: treatment, comodin: treatment }) });
    await save('2-director-de-arte.json', t2);
    const adProblems = [];
    if (t2.encaje.lenguaje === t2.comodin.lenguaje) adProblems.push('los dos tratamientos usan el mismo lenguaje');
    state.overrides = [];
    for (const [k, t] of Object.entries(t2)) {
      if (t.slides.length !== 5 || t.slides.some((s, i) => s.n !== i + 1)) adProblems.push(`${k}: slides no son 1…5`);
      if (new Set(t.firmas).size < 2) adProblems.push(`${k}: menos de 2 firmas`);
      t.slides.forEach((s, i) => {
        if (i && s.papel === t.slides[i - 1].papel) adProblems.push(`${k}: slides ${i} y ${i + 1} repiten papel ${s.papel}`);
        if ((i === 0 || i === 4) && s.zona_logo === 'none') { s.zona_logo = 'bottom-left'; state.overrides.push(`${k} slide ${i + 1}: zona_logo none → bottom-left`); }
      });
    }
    if (adProblems.length) throw new Error(`dirección de arte no válida: ${adProblems.join('; ')}`);

    // 3 · Two cheap cover sketches (low quality, reduced size).
    const prompts = {};
    for (const k of ['encaje', 'comodin']) prompts[`boceto-${k}`] = slidePrompt(t2[k], t2[k].slides[0], sl[0], 1, { kernel: KERNEL });
    await save('prompts-bocetos.json', prompts);
    log('3 · bocetos de portada');
    const [bEncaje, bComodin] = await settle([
      ai.image('3-boceto-encaje', { prompt: prompts['boceto-encaje'], size: SKETCH, quality: 'low' }),
      ai.image('3-boceto-comodin', { prompt: prompts['boceto-comodin'], size: SKETCH, quality: 'low' }),
    ]);
    await save('3-boceto-encaje.jpg', bEncaje); await save('3-boceto-comodin.jpg', bComodin);

    // 4 · Selection critic: pairwise; a second call with the order swapped only if confidence is low.
    const select = async (step, first) => {
      const [A, B] = first === 'encaje' ? ['encaje', 'comodin'] : ['comodin', 'encaje'];
      const img = { encaje: bEncaje, comodin: bComodin };
      const r = await ai.respond(step, {
        model: M.vision, // terra: the vision model production already uses with images
        schema: obj({ puntos: arr(obj({ criterio: en(['idea', 'sofisticacion', 'originalidad', 'composicion', 'integracion', 'identidad']), A: S.int, B: S.int, evidencia: S.str })), ganador: en(['A', 'B']), confianza: en(['alta', 'media', 'baja']), motivo: S.str }),
        parts: [
          `Eres el crítico de dirección de arte de VERK. Dos bocetos de portada (calidad de borrador: no juzgues nitidez ni ortografía) para el mismo carrusel. Elige cuál desarrollar. Puntúa de 1 a 5 cada criterio para A y B con evidencia visible, siguiendo la rúbrica. Si la diferencia es pequeña, elige el más ambicioso y memorable: lo seguro y genérico no gana empates.
Tesis de A: ${t2[A].tesis_visual} (${t2[A].lenguaje})
Tesis de B: ${t2[B].tesis_visual} (${t2[B].lenguaje})

${rubrica}`,
          'Boceto A:', await jpeg(img[A], 540), 'Boceto B:', await jpeg(img[B], 540),
        ],
      });
      return { ...r, A, B, elegido: r.ganador === 'A' ? A : B };
    };
    log('4 · selección');
    const first = Math.random() < 0.5 ? 'encaje' : 'comodin';
    const sel = [await select('4-seleccion', first)];
    if (sel[0].confianza === 'baja') sel.push(await select('4-seleccion-invertida', first === 'encaje' ? 'comodin' : 'encaje'));
    const chosen = sel.length === 2 && sel[0].elegido !== sel[1].elegido ? 'comodin' : sel[0].elegido; // disagreement → the bolder one
    await save('4-seleccion.json', { rondas: sel, elegido: chosen });
    const T = t2[chosen];
    state.selection = { chosen, rounds: sel.map((s) => ({ order: [s.A, s.B], winner: s.elegido, confianza: s.confianza, motivo: s.motivo })) };

    // 5 · Anchor: the winning sketch re-rendered at final quality, keeping its composition.
    const anchorPrompt = `Image 1 is the approved composition sketch of this slide. Re-render it as the finished, high-detail final image: keep its composition, framing, positions of every element, typographic layout and visual language; raise the detail, material fidelity and texture; make every text perfectly sharp and spelled exactly as below.

${slidePrompt(T, T.slides[0], sl[0], 1, { kernel: KERNEL })}`;
    await save('prompt-5-ancla.txt', anchorPrompt);
    log('5 · ancla');
    const anchor = await ai.image('5-ancla', { prompt: anchorPrompt, size: FINAL, quality: 'high', refs: [await png(chosen === 'encaje' ? bEncaje : bComodin, 768, 960)] });
    await save('5-ancla-original.jpg', anchor);

    // 6 · Slides 2–5 in parallel, anchor as STYLE reference only.
    const anchorRef = await png(anchor, 768, 960);
    const slidePrompts = [2, 3, 4, 5].map((n) => `Image 1 is the STYLE reference of this carousel (its cover). Match its visual language, material treatment, texture, palette mapping, lighting and typographic style. Do NOT copy its composition, layout, framing, object positions or any of its text: this slide has its own composition, described below.

${slidePrompt(T, T.slides[n - 1], sl[n - 1], n, { kernel: KERNEL })}`);
    await save('prompts-slides.json', slidePrompts);
    log('6 · slides 2–5');
    const rest = await settle(slidePrompts.map((p, i) => ai.image(`6-slide-${i + 2}`, { prompt: p, size: FINAL, quality: 'high', refs: [anchorRef] })));
    const originals = [anchor, ...rest];
    for (const [i, b] of rest.entries()) await save(`6-slide-${i + 2}-original.jpg`, b);

    // 7 · Deterministic finishing: 1080×1350 + official wordmark from SVG (free).
    const finals = [], logos = [], tech = [];
    for (const [i, o] of originals.entries()) {
      const { buffer } = await prepareForInstagram(o);
      const c = await compositeWordmark(buffer, T.slides[i].zona_logo);
      finals.push(c.buffer); logos.push(c.logo);
      tech.push(...(await checkImage(c.buffer)).map((p) => `slide ${i + 1}: ${p}`));
      if (c.logo && c.logo.contrast < 4.5) tech.push(`slide ${i + 1}: contraste del wordmark ${c.logo.contrast} < 4.5`);
      await save(`final-0${i + 1}.jpg`, c.buffer);
    }
    const sheet = await contactSheet(finals);
    await save('hoja-de-contacto.jpg', sheet);

    // 8 · Objective gate in ONE call: the five slides at phone width (390 px) → exact copy + mobile legibility.
    log('8 · puerta objetiva (copy y legibilidad a 390 px)');
    const phone = await Promise.all(finals.map((f) => jpeg(f, 390)));
    const gate = await ai.respond('8-puerta-390px', {
      model: M.vision,
      schema: obj({ slides: arr(obj({ n: S.int, blocks: arr(S.str) })) }),
      parts: ['These are 5 carousel slides shown at phone size (390 px wide). For each slide, transcribe exactly every text you can read with certainty, one entry per text block, in reading order, keeping accents, capitalization and punctuation as rendered. Do not correct anything. Do not transcribe the "verk" wordmark. If a text is too small or blurry to read with certainty at this size, leave it out.',
        ...phone.flatMap((p, i) => [`Slide ${i + 1}:`, p])],
    });
    await save('8-puerta.json', gate);
    const gateResult = sl.map((s, i) => {
      const blocks = gate.slides.find((g) => g.n === i + 1)?.blocks ?? [];
      const cmp = compareText(slideTexts(s), blocks);
      return { n: i + 1, missing: cmp.missing, extra: cmp.extra }; // extra = words outside the copy (e.g. a stray header): blocking
    });

    // 9 · Carousel critic: the five finals together, anchored on the previous carousel (low) and the ChatGPT reference (high).
    log('9 · crítico de carrusel');
    const dim = obj({ nota: S.int, evidencia: S.str });
    const critic = await ai.respond('9-critico-carrusel', {
      model: M.vision,
      schema: obj({
        dimensiones: obj(Object.fromEntries(DIMS.map((d) => [d, dim]))),
        slides: arr(obj({ n: S.int, problemas: arr(obj({ gravedad: en(['mayor', 'menor']), descripcion: S.str, correccion: S.str })) })),
        huella: obj({ lenguaje: S.str, motivos: arr(S.str), firmas: arr(S.str) }),
        frente_al_anterior: S.str, frente_a_la_referencia: S.str, veredicto: S.str,
      }),
      parts: [
        `Eres el crítico de dirección de arte de VERK. Evalúa el carrusel NUEVO (5 slides finales) como pieza completa, con la rúbrica. Cada nota necesita evidencia visible concreta. No eres control de cumplimiento: la legibilidad, el copy y el logo se miden aparte; tú juzgas la calidad creativa. Lo correcto y limpio no suma por sí mismo; parecerse al carrusel anterior baja la nota. Marca como «mayor» solo un problema que impediría publicar. Responde en español.
Dirección declarada: ${T.tesis_visual} · lenguaje ${T.lenguaje}${T.modificador !== 'ninguno' ? ` + ${T.modificador}` : ''} · firmas ${T.firmas.join(', ')}.

${rubrica}`,
        ...(await Promise.all(finals.map((f) => jpeg(f, 540)))).flatMap((f, i) => [`NUEVO · slide ${i + 1}:`, f]),
        'ANCLA BAJA · carrusel anterior de VERK (hoja de contacto hecha con capturas de Instagram: el indicador «1/5» de la esquina es de la app, no del diseño):', await jpeg(oldSheet, 1400),
        'ANCLA ALTA · referencia generada en ChatGPT:', refJpg,
      ],
    });
    await save('9-critico.json', critic);

    // 10 · Publication rule (code). Nothing is published in this test.
    const n = Object.fromEntries(DIMS.map((d) => [d, critic.dimensiones[d].nota]));
    const mean = DIMS.reduce((a, d) => a + n[d], 0) / DIMS.length;
    const gatesOk = !tech.length && gateResult.every((g) => !g.missing.length && !g.extra.length);
    const rule = { gatesOk, ningunaMenorOIgualA2: DIMS.every((d) => n[d] > 2), idea: n.idea >= 4, identidad: n.identidad >= 4, coherencia: n.coherencia >= 4, media: Number(mean.toFixed(2)), mediaOk: mean >= 3.5 };
    const publishable = gatesOk && rule.ningunaMenorOIgualA2 && rule.idea && rule.identidad && rule.coherencia && rule.mediaOk;
    const wouldRefine = critic.slides.filter((s) => s.problemas.some((p) => p.gravedad === 'mayor')).map((s) => s.n);
    await finish('completado', { treatment: { chosen, ...T }, logos, tech, gate: gateResult, critic: { notas: n, ...rule }, publishable, wouldRefine, published: false });
    return { out, publishable };
  } catch (e) {
    await finish('detenido', { error: e.message }).catch(() => {});
    throw e;
  }
}

/** Waits for every call (so every cost is recorded), then fails if any failed. */
async function settle(promises) {
  const r = await Promise.allSettled(promises);
  const bad = r.find((x) => x.status === 'rejected');
  if (bad) throw bad.reason;
  return r.map((x) => x.value);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dl = `${homedir()}/Downloads`;
  main({ oldSlides: [11, 12, 13, 14, 15].map((k) => `${dl}/IMG_87${k}.PNG`), reference: `${dl}/test-verk-1.png` })
    .catch((e) => { console.error(`error: ${e.message}`); process.exitCode = 1; });
}

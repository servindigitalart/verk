// Zero-cost check: the whole run against a fake OpenAI (no network). node lab/social-lean/lean.test.mjs
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import sharp from 'sharp';
import { main, slideTexts, compositeWordmark } from './lean.mjs';

const CTA = 'Solicitar auditoría', MICRO = 'Auditoría gratuita y personalizada · Por WhatsApp';
const t1 = {
  tema: 'cotizaciones pendientes', objetivo: 'reconocimiento del problema', segmento: '', insight: 'x', hook: 'La cotización salió tarde.',
  slides: ['Problema', 'Tensión', 'Sistema', 'Capacidad', 'Acción'].map((tiempo, i) => ({
    tiempo, titular: `Titular número ${'uno dos tres cuatro cinco'.split(' ')[i]}.`, secundario: 'Texto secundario concreto sobre WhatsApp y la agenda del negocio.',
    microcopy: i === 4 ? MICRO : '', cta: i === 4 ? CTA : '',
  })),
};
const plan = (papeles) => papeles.map((papel, i) => ({ n: i + 1, papel, escena: 'scene', zona_texto: 'left', zona_logo: i === 2 ? 'none' : i === 4 ? 'none' : 'bottom-left' }));
const tr = (lenguaje, firmas) => ({ nombre: 'n', tesis_visual: 't', metafora: 'm', lenguaje, modificador: 'ninguno', materia_y_tratamiento: 'm', paleta: 'p', luz_y_camara: 'l', logica_composicion: 'c', arco_visual: 'a', firmas, prueba_del_silencio: 's', riesgo: 'r', slides: plan(['plano-general', 'detalle-macro', 'sistema', 'ruptura', 'resolucion']) });
const answers = {
  '1_editor': t1,
  '2_director_de_arte': { encaje: tr('interfaz', ['diagonal', 'anotacion']), comodin: tr('risografia', ['paralelogramo-lima', 'tinta-unica']) },
  '4_seleccion': { puntos: [], ganador: 'B', confianza: 'baja', motivo: 'm' },
  '4_seleccion_invertida': { puntos: [], ganador: 'B', confianza: 'alta', motivo: 'm' },
  '8_puerta_390px': { slides: t1.slides.map((s, i) => ({ n: i + 1, blocks: slideTexts(s) })) },
  '9_critico_carrusel': {
    dimensiones: Object.fromEntries(['idea', 'sofisticacion', 'originalidad', 'composicion', 'jerarquia', 'integracion', 'identidad', 'coherencia'].map((d) => [d, { nota: 4, evidencia: 'e' }])),
    slides: [{ n: 3, problemas: [{ gravedad: 'mayor', descripcion: 'd', correccion: 'c' }] }], huella: { lenguaje: 'l', motivos: [], firmas: [] }, frente_al_anterior: 'a', frente_a_la_referencia: 'r', veredicto: 'v',
  },
};
const calls = [];
const usage = { input_tokens: 1000, output_tokens: 500, input_tokens_details: { cached_tokens: 0 } };
async function fetch(url, init) {
  const body = JSON.parse(init.body); calls.push({ url, body });
  const json = (o) => new Response(JSON.stringify(o), { status: 200 });
  if (url.includes('/images/')) {
    const [w, h] = body.size.split('x').map(Number);
    const img = await sharp({ create: { width: w, height: h, channels: 3, background: '#F0EEE9' } }).jpeg().toBuffer();
    return json({ data: [{ b64_json: img.toString('base64') }], usage: { input_tokens: 800, output_tokens: 1500, input_tokens_details: { text_tokens: 600, image_tokens: 200 } } });
  }
  const name = body.text.format.name;
  assert.ok(answers[name], `respuesta simulada para ${name}`);
  return json({ output: [{ content: [{ type: 'output_text', text: JSON.stringify(answers[name]) }] }], usage });
}

const dl = `${homedir()}/Downloads`;
const r = await main({ fetch, env: { OPENAI_API_KEY: 'test' }, mock: true, oldSlides: [11, 12, 13, 14, 15].map((k) => `${dl}/IMG_87${k}.PNG`), reference: `${dl}/test-verk-1.png`, log: () => {} });
const report = JSON.parse(await readFile(new URL('report.json', r.out), 'utf8'));

assert.equal(report.status, 'completado');
assert.equal(report.published, false);
// T1, T2, 2 sketches, 2 selections (low confidence → swapped order), anchor, 4 slides, gate, critic
assert.deepEqual(calls.map((c) => c.url.split('/v1')[1]), ['/responses', '/responses', '/images/generations', '/images/generations', '/responses', '/responses',
  '/images/edits', '/images/edits', '/images/edits', '/images/edits', '/images/edits', '/responses', '/responses']);
assert.equal(report.calls, 13);
assert.equal(report.selection.chosen, 'comodin');
assert.ok(report.overrides.includes('comodin slide 5: zona_logo none → bottom-left'));
assert.ok(report.gate.every((g) => !g.missing.length && !g.extra.length));
assert.equal(report.logos[2], null, 'slide 3 sin logo');
assert.equal(report.logos[0].color, '#0F0F0F', 'ink sobre cream');
assert.ok(report.logos[0].contrast >= 4.5);
assert.deepEqual(report.wouldRefine, [3]);
assert.equal(report.publishable, true);
assert.ok(calls.every((c) => !c.url.includes('graph.facebook') && !c.url.includes('instagram')));
const slide2 = calls.find((c) => c.url.endsWith('/images/edits') && c.body.prompt.startsWith('Image 1 is the STYLE'));
assert.doesNotMatch(slide2.body.prompt, /0\d \/ 05|Spine label/, 'sin microencabezado');
assert.match(slide2.body.prompt, /No eyebrow or header text of any kind/);
assert.match(slide2.body.prompt, /keep the full richness of the image/);
const slide5 = calls.find((c) => c.url.endsWith('/images/edits') && c.body.prompt.includes('slide 5 of 5'));
assert.match(slide5.body.prompt, /parallelogram, ink text, 36-40 px: "Solicitar auditoría"/, 'comodín lleva la firma paralelogramo-lima');
assert.match(slide5.body.prompt, /LOGO AREA: keep the bottom left/, 'override de la zona del logo');

const dark = await sharp({ create: { width: 1080, height: 1350, channels: 3, background: '#0F0F0F' } }).jpeg().toBuffer();
assert.equal((await compositeWordmark(dark, 'bottom-right')).logo.color, '#F0EEE9', 'cream sobre ink');
console.log(`ok · ${calls.length} llamadas simuladas · ${report.totalUsd} USD simulados · ${r.out.pathname}`);

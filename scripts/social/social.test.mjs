// node --test scripts/social/*.test.mjs — no network: every external service is simulated.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { createInstagram } from './instagram.mjs';
import { createOpenAI, costUsd } from './openai.mjs';
import { HttpError } from './http.mjs';
import { compareText, verifyPublicUrl, prepareForInstagram, IG_SIZE } from './validate.mjs';
import { runSlot, localDate, slotTime, contactSheet } from './run.mjs';
import { produce, decide, unrequestedText, dehyphen, placeWordmark, measureCorner, visualMemory, imageTexts, caption, PieceError, CTA, MICRO, LENGUAJES, BUDGET } from './creative.mjs';

const TOKENS = { ink: '#0F0F0F', cream: '#F0EEE9', violet: '#6B6AF4', lime: '#BFEA00', 'cream-warm': '#E6E1D5' };
const noWait = async () => {};
const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

/** fetch mock: handlers [(url, init) => Response | undefined], records every call. */
function mockFetch(handler) {
  const calls = [];
  const fn = async (url, init = {}) => {
    const call = { url: String(url), method: init.method ?? 'GET', body: init.body ? String(init.body) : '', headers: init.headers ?? {} };
    calls.push(call);
    const r = await handler(call, calls);
    if (!r) throw new Error(`unmocked ${call.method} ${call.url}`);
    return r;
  };
  fn.calls = calls;
  return fn;
}

const params = (c) => Object.fromEntries(new URLSearchParams(c.body));

// Simulated Graph API. statuses: container id → list of status_code answers.
function graph({ statuses = {}, publish = () => json(200, { id: 'MEDIA1' }), media = [], info } = {}) {
  let n = 0;
  return mockFetch((c) => {
    if (c.method === 'POST' && c.url.endsWith('/media')) return json(200, { id: `C${++n}` });
    if (c.method === 'POST' && c.url.endsWith('/media_publish')) return publish(c);
    const st = c.url.match(/\/(C\d+)\?fields=status_code/);
    if (st) return json(200, { status_code: (statuses[st[1]] ?? ['FINISHED']).shift() ?? 'FINISHED' });
    if (c.url.includes('/IGU/media?fields=')) return json(200, { data: media });
    if (c.url.includes('?fields=id,media_type')) {
      if (info instanceof Response) return info;
      const kids = n > 1 ? n - 1 : 0;
      return json(200, info ?? { id: 'MEDIA1', media_type: kids ? 'CAROUSEL_ALBUM' : 'IMAGE', permalink: 'https://www.instagram.com/p/TEST/', timestamp: '2026-11-12T01:00:00+0000', ...(kids && { children: { data: Array.from({ length: kids }, (_, i) => ({ id: `K${i}` })) } }) });
    }
    if (c.url.includes('/IGU?fields=id,username')) return json(200, { id: 'IGU', username: 'verk.digital' });
  });
}
const ig = (fetch, extra) => createInstagram({ token: 'SECRET', userId: 'IGU', fetch, wait: noWait, ...extra });

const flat = (hex, draw = []) => sharp({ create: { width: 1080, height: 1350, channels: 3, background: hex } })
  .composite(draw).jpeg({ quality: 95 }).toBuffer();
const rect = (x, y, w, h, color) => ({ input: { create: { width: w, height: h, channels: 3, background: color } }, left: x, top: y });

// ── Slot run fixtures ──
function fakeDrive(manifest, history = []) {
  const files = new Map(manifest ? [['M', structuredClone(manifest)]] : []);
  const uploads = [];
  return {
    files, uploads,
    ensurePath: async () => 'F', folder: async (n) => `F/${n}`,
    findFile: async () => (files.has('M') ? 'M' : null),
    readJson: async (id) => structuredClone(files.get(id)),
    writeJson: async (id, d) => files.set(id, structuredClone(d)),
    upload: async (name, p, buf) => { if (name !== 'manifest.json') { uploads.push(`${p}/${name}`); return `${p}/${name}`; } files.set('M', JSON.parse(buf)); return 'M'; },
    recentManifests: async () => structuredClone(history),
    share: async () => 'P', unshare: async () => {},
  };
}
const boom = new Proxy({}, { get: () => () => { throw new Error('must not be called'); } });
const at = (iso) => () => new Date(iso);

test('single: container → polling until FINISHED → media_publish; token only in headers', async () => {
  const f = graph({ statuses: { C1: ['IN_PROGRESS', 'IN_PROGRESS', 'FINISHED'] } });
  const r = await ig(f).publishSingle({ imageUrl: 'https://x/a.jpg', caption: 'Hola.' });
  assert.equal(r.mediaId, 'MEDIA1');
  assert.deepEqual(r.containerIds, ['C1']);
  assert.equal(r.verification.ok, true);
  assert.equal(r.verification.mediaType, 'IMAGE');
  assert.deepEqual(params(f.calls[0]), { image_url: 'https://x/a.jpg', caption: 'Hola.' });
  assert.equal(f.calls.filter((c) => c.url.includes('status_code')).length, 3);
  assert.equal(params(f.calls.find((c) => c.url.endsWith('/media_publish'))).creation_id, 'C1');
  for (const c of f.calls) {
    assert.ok(!c.url.includes('SECRET') && !c.body.includes('SECRET'));
    assert.equal(c.headers.Authorization, 'Bearer SECRET');
  }
});

test('carousel: children first, parent only after every child is FINISHED, then publish', async () => {
  const f = graph({ statuses: { C2: ['IN_PROGRESS', 'FINISHED'] } });
  const urls = [1, 2, 3, 4, 5].map((i) => `https://x/${i}.jpg`);
  const r = await ig(f).publishCarousel({ imageUrls: urls, caption: 'Hook.' });
  assert.deepEqual(r.containerIds, ['C1', 'C2', 'C3', 'C4', 'C5', 'C6']);
  const creates = f.calls.filter((c) => c.url.endsWith('/media'));
  creates.slice(0, 5).forEach((c, i) => assert.deepEqual(params(c), { image_url: urls[i], is_carousel_item: 'true' }));
  assert.deepEqual(params(creates[5]), { media_type: 'CAROUSEL', children: 'C1,C2,C3,C4,C5', caption: 'Hook.' });
  const parentAt = f.calls.indexOf(creates[5]);
  assert.ok(f.calls.slice(0, parentAt).filter((c) => c.url.includes('status_code')).length >= 5);
  assert.equal(params(f.calls.find((c) => c.url.endsWith('/media_publish'))).creation_id, 'C6');
  assert.deepEqual([r.verification.ok, r.verification.mediaType, r.verification.children, r.verification.permalink], [true, 'CAROUSEL_ALBUM', 5, 'https://www.instagram.com/p/TEST/']);
});

test('partial publish protection: a child in ERROR → no parent, no media_publish', async () => {
  const f = graph({ statuses: { C3: ['ERROR'] } });
  await assert.rejects(ig(f).publishCarousel({ imageUrls: ['a', 'b', 'c', 'd', 'e'], caption: 'x' }), /C3 en ERROR/);
  assert.equal(f.calls.filter((c) => c.url.endsWith('/media')).length, 5);
  assert.ok(!f.calls.some((c) => c.url.endsWith('/media_publish')));
});

test('carousel size and polling timeout are enforced', async () => {
  await assert.rejects(ig(graph()).publishCarousel({ imageUrls: ['a'], caption: 'x' }), /2 a 10/);
  const f = graph({ statuses: { C1: Array(10).fill('IN_PROGRESS') } });
  await assert.rejects(ig(f, { maxPolls: 3 }).publishSingle({ imageUrl: 'a', caption: 'x' }), /no llegó a FINISHED/);
  assert.ok(!f.calls.some((c) => c.url.endsWith('/media_publish')));
});

test('dry run creates and checks containers but never publishes', async () => {
  const f = graph();
  const r = await ig(f).publishSingle({ imageUrl: 'a', caption: 'x', dryRun: true });
  assert.equal(r.dryRun, true);
  assert.ok(!f.calls.some((c) => c.url.endsWith('/media_publish')));
});

test('retries: 5xx/429 are retried, 4xx is not', async () => {
  let fails = 2;
  const f = mockFetch((c) => {
    if (c.url.endsWith('/media')) return fails-- > 0 ? json(fails ? 500 : 429, { error: { message: 'busy' } }) : json(200, { id: 'C1' });
    if (c.url.includes('status_code')) return json(200, { status_code: 'FINISHED' });
    if (c.url.endsWith('/media_publish')) return json(200, { id: 'M' });
  });
  assert.equal((await ig(f).publishSingle({ imageUrl: 'a', caption: 'x' })).mediaId, 'M');
  assert.equal(f.calls.filter((c) => c.url.endsWith('/media')).length, 3);

  const bad = mockFetch(() => json(400, { error: { message: 'Invalid image', code: 9004 } }));
  await assert.rejects(ig(bad).publishSingle({ imageUrl: 'a', caption: 'x' }), /HTTP 400 9004 — Invalid image/);
  assert.equal(bad.calls.length, 1);
});

test('media_publish: rejection is final, ambiguous failure is reconciled, never retried', async () => {
  const rejected = graph({ publish: () => json(400, { error: { message: 'limit' } }) });
  await assert.rejects(ig(rejected).publishSingle({ imageUrl: 'a', caption: 'x' }), /HTTP 400/);
  assert.equal(rejected.calls.filter((c) => c.url.endsWith('/media_publish')).length, 1);

  const t0 = Date.parse('2026-11-10T14:00:00Z');
  const found = graph({
    publish: () => json(502, {}),
    media: [{ id: 'OLD', caption: 'x', timestamp: '2026-11-09T14:00:00+0000' }, { id: 'NEW', caption: 'x', timestamp: '2026-11-10T14:00:30+0000' }],
  });
  assert.equal((await ig(found).publishSingle({ imageUrl: 'a', caption: 'x', startedAt: t0 })).mediaId, 'NEW');
  assert.equal(found.calls.filter((c) => c.url.endsWith('/media_publish')).length, 1);

  const lost = graph({ publish: () => { throw new TypeError('socket hang up'); } });
  await assert.rejects(ig(lost).publishSingle({ imageUrl: 'a', caption: 'x' }), (e) => e.code === 'UNCONFIRMED');
  assert.equal(lost.calls.filter((c) => c.url.endsWith('/media_publish')).length, 1);
});

test('openai: spend-limit 429 fails fast; usage is priced per call', async () => {
  const f = mockFetch(() => json(429, { error: { message: 'limit', code: 'project_spend_limit_exceeded' } }));
  const ai = createOpenAI({ apiKey: 'K', fetch: f, wait: noWait });
  await assert.rejects(ai.respond({ step: 's', model: 'gpt-6.1-sol', parts: ['x'] }), /project_spend_limit_exceeded/);
  assert.equal(f.calls.length, 1);

  assert.equal(costUsd('gpt-6.1-sol', { input_tokens: 1e6, output_tokens: 1e6, input_tokens_details: { cached_tokens: 0 } }), 12);
  assert.equal(costUsd('gpt-image-2.6-sunburst', { input_tokens: 2000, output_tokens: 10000, input_tokens_details: { image_tokens: 1000, text_tokens: 1000 } }), (1000 * 5 + 1000 * 8 + 10000 * 30) / 1e6);
  assert.equal(costUsd('unknown-model', { input_tokens: 1 }), null);
});

test('openai: image edit sends the literal prompt + references; usage reaches onUsage', async () => {
  const seen = [];
  const f = mockFetch((c) => (c.url.endsWith('/images/edits') ? json(200, { data: [{ b64_json: Buffer.from('img').toString('base64') }], usage: { input_tokens: 10, output_tokens: 20 } }) : undefined));
  const ai = createOpenAI({ apiKey: 'K', fetch: f, wait: noWait, onUsage: (u) => seen.push(u) });
  const out = await ai.generateImage({ step: 'i', model: 'gpt-image-2.6-sunburst', prompt: 'P', references: [Buffer.from('png')] });
  assert.equal(out.toString(), 'img');
  const body = JSON.parse(f.calls[0].body);
  assert.equal(body.prompt, 'P');
  assert.equal(body.size, '1088x1360');
  assert.equal(body.output_format, 'jpeg');
  assert.match(body.images[0].image_url, /^data:image\/png;base64,/);
  assert.equal(seen[0].usage.output_tokens, 20);
  assert.ok(seen[0].costUsd > 0);
});

test('text check: exact accents and punctuation; line breaks and labels tolerated', () => {
  const copy = ['Te escribieron. Nadie contestó.', 'SITIO · WHATSAPP · CRM'];
  assert.deepEqual(compareText(copy, ['Te escribieron.\nNadie contestó.', 'CRM', 'SITIO', 'WHATSAPP', 'verk']).missing, []);
  assert.deepEqual(compareText(copy, ['Te escribieron. Nadie contesto.', 'SITIO WHATSAPP CRM']).missing, ['Te escribieron. Nadie contestó.']);
  assert.deepEqual(compareText(copy, ['Te escribieron. Nadie contestó.', 'SITIO WHATSAPP CRM', 'Gratis']).extra, ['gratis']);
});

test('public URL check: HTML (login/viewer page with 200) is rejected, JPEG bytes accepted', async () => {
  const html = mockFetch(() => new Response('<!doctype html><title>Sign in</title>', { status: 200 }));
  assert.deepEqual(await verifyPublicUrl('https://u', { fetch: html, wait: noWait, attempts: 2 }), ['la URL pública no devuelve bytes JPEG']);
  const jpg = await flat(TOKENS.cream);
  const ok = mockFetch(() => new Response(jpg, { status: 200, headers: { 'Content-Type': 'application/octet-stream' } }));
  assert.deepEqual(await verifyPublicUrl('https://u', { fetch: ok, wait: noWait }), []);
});

test('duplicate prevention: a published slot does nothing (no generation, no Instagram)', async () => {
  const drive = fakeDrive({ status: 'published', key: '2026-11-10-0800' });
  const r = await runSlot({ slot: '0800', now: at('2026-11-10T13:20:00Z') }, { drive, ai: boom, ig: boom, models: {}, log: () => {} });
  assert.deepEqual(r, { status: 'skipped' });
});

test('interrupted publication is reconciled, never re-published', async () => {
  const m = { status: 'publishing', caption: 'C', errors: [], publication: { startedAt: '2026-11-10T14:00:00Z' } };
  const found = fakeDrive(m);
  const r = await runSlot({ slot: '0800', now: at('2026-11-10T14:05:00Z') }, { drive: found, ai: boom, ig: { findPublished: async () => 'MEDIA9' }, models: {}, log: () => {} });
  assert.deepEqual(r, { status: 'published', mediaId: 'MEDIA9' });
  assert.equal(found.files.get('M').status, 'published');

  const lost = fakeDrive(m);
  await assert.rejects(runSlot({ slot: '0800', now: at('2026-11-10T14:05:00Z') }, { drive: lost, ai: boom, ig: { findPublished: async () => null }, models: {}, log: () => {} }), /interrumpida/);
  assert.equal(lost.files.get('M').status, 'failed');
});

test('ready piece: shares, verifies, publishes at the slot and always removes public access', async () => {
  const jpg = await flat(TOKENS.cream);
  const drive = fakeDrive({ status: 'ready', type: 'individual', caption: 'C', errors: [], files: { final: ['F1'] } });
  const unshared = [];
  drive.unshare = async (id, p) => unshared.push([id, p]);
  const waits = [];
  const igCalls = [];
  const r = await runSlot({ slot: '0800', now: at('2026-11-10T13:30:00Z') }, {
    drive, ai: boom, models: {}, log: () => {}, wait: async (ms) => waits.push(ms),
    fetch: mockFetch(() => new Response(jpg)),
    ig: { publishSingle: async (o) => { igCalls.push(o); return { mediaId: 'M1', containerIds: ['C1'] }; } },
  });
  assert.equal(r.mediaId, 'M1');
  assert.deepEqual(waits, [30 * 60 * 1000]); // 13:30Z = 07:30 León → waits until 08:00
  assert.equal(igCalls[0].imageUrl, 'https://drive.usercontent.google.com/download?id=F1&export=download');
  assert.deepEqual(unshared, [['F1', 'P']]);
  assert.equal(drive.files.get('M').status, 'published');

  const failing = fakeDrive({ status: 'ready', type: 'individual', caption: 'C', errors: [], files: { final: ['F1'] } });
  const un2 = [];
  failing.unshare = async (id) => un2.push(id);
  await assert.rejects(runSlot({ slot: '0800', now: at('2026-11-10T15:00:00Z') }, {
    drive: failing, ai: boom, models: {}, log: () => {}, wait: noWait,
    fetch: mockFetch(() => new Response('<html>')), ig: boom,
  }), /no es un JPEG válido/);
  assert.deepEqual(un2, ['F1']);
  assert.equal(failing.files.get('M').status, 'ready'); // kept for a publish-only retry
});

test('dry run never shares or publishes', async () => {
  const drive = fakeDrive({ status: 'ready', type: 'individual', caption: 'C', errors: [], files: { final: ['F1'] } });
  drive.share = () => { throw new Error('must not share'); };
  assert.deepEqual(await runSlot({ slot: '1300', dryRun: true, now: at('2026-11-10T18:20:00Z') }, { drive, ai: boom, ig: boom, models: {}, log: () => {} }), { status: 'ready' });
});

test('local date and slot time use León time (UTC−6)', () => {
  assert.equal(localDate(new Date('2026-11-11T00:15:00Z')), '2026-11-10'); // 19:00 cron fires next UTC day
  assert.equal(slotTime('2026-11-10', '1900').toISOString(), '2026-11-11T01:00:00.000Z');
  assert.equal(slotTime('2026-07-01', '0800').toISOString(), '2026-07-01T14:00:00.000Z');
});

test('instagram: account preflight; a failed post-publish verification never throws (no re-publish)', async () => {
  assert.deepEqual(await ig(graph()).account(), { id: 'IGU', username: 'verk.digital' });
  const wrongType = graph({ info: { id: 'MEDIA1', media_type: 'CAROUSEL_ALBUM', children: { data: [{ id: 'a' }, { id: 'b' }] } } });
  const r = await ig(wrongType).publishCarousel({ imageUrls: ['a', 'b', 'c'], caption: 'x' });
  assert.equal(r.mediaId, 'MEDIA1');
  assert.equal(r.verification.ok, false); // 2 children instead of 3
  const down = graph({ info: json(500, { error: { message: 'down' } }) });
  const r2 = await ig(down).publishSingle({ imageUrl: 'a', caption: 'x' });
  assert.equal(r2.mediaId, 'MEDIA1');
  assert.equal(r2.verification.ok, false);
  assert.equal(down.calls.filter((c) => c.url.endsWith('/media_publish')).length, 1);
});

test('contact sheet (04 §5): five slides in a row, unmodified order', async () => {
  const colors = ['cream', 'ink', 'violet', 'cream-warm', 'lime'].map((t) => TOKENS[t]);
  const sheet = await contactSheet(await Promise.all(colors.map((c) => flat(c))));
  const m = await sharp(sheet).metadata();
  assert.deepEqual([m.format, m.width, m.height], ['jpeg', 48 * 2 + 5 * 432 + 4 * 24, 540 + 96]);
  const { data } = await sharp(sheet).raw().toBuffer({ resolveWithObject: true });
  const mid = (i) => { const x = 48 + i * 456 + 216, y = 318, k = (y * m.width + x) * 3; return [data[k], data[k + 1], data[k + 2]]; };
  assert.ok(mid(1).every((v) => v < 40) && mid(4)[1] > 200 && mid(4)[2] < 60); // slide 2 ink, slide 5 lime
});

test('publish-ready: only a «ready» piece of the given date, published now, never generated', async () => {
  for (const pre of [null, { status: 'generating', errors: [] }, { status: 'failed', errors: [] }]) {
    await assert.rejects(runSlot({ slot: '1900', publishOnly: true, date: '2026-11-11', now: at('2026-11-12T15:00:00Z') }, { drive: fakeDrive(pre), ai: boom, ig: boom, models: {}, log: () => {} }), /no hay una pieza «ready»/);
  }
  await assert.rejects(runSlot({ slot: '1900', publishOnly: true, date: '11/11/2026' }, { drive: fakeDrive(null), ai: boom, ig: boom, models: {}, log: () => {} }), /fecha inválida/);

  const jpg = await flat(TOKENS.cream);
  const drive = fakeDrive({ status: 'ready', type: 'carrusel', caption: 'C', errors: [], copy: [{}, {}, {}, {}, {}], files: { final: ['F1', 'F2', 'F3', 'F4', 'F5'] } });
  const paths = [];
  const ens = drive.ensurePath; drive.ensurePath = async (p) => { paths.push(p); return ens(p); };
  const waits = [];
  const r = await runSlot({ slot: '1900', publishOnly: true, date: '2026-11-11', now: at('2026-11-12T15:00:00Z') }, {
    drive, ai: boom, models: {}, log: () => {}, wait: async (ms) => waits.push(ms), fetch: mockFetch(() => new Response(jpg)),
    ig: { publishCarousel: async ({ imageUrls }) => ({ mediaId: 'M5', containerIds: imageUrls.map((_, i) => `C${i}`), verification: { ok: true, permalink: 'https://www.instagram.com/p/TEST/' } }) },
  });
  assert.deepEqual(r, { status: 'published', mediaId: 'M5', verified: true, permalink: 'https://www.instagram.com/p/TEST/' });
  assert.deepEqual(paths[0], ['2026', '11', '2026-11-11', '1900-carrusel']);
  assert.deepEqual(waits.filter((ms) => ms > 60_000), []); // no waiting for the slot
  assert.equal(drive.files.get('M').publication.permalink, 'https://www.instagram.com/p/TEST/');
});

test('cron (UTC) → León slot on the same local date, 90 min ahead', () => {
  for (const [cron, slot] of [['2026-11-12T12:30:00Z', '0800'], ['2026-11-12T17:30:00Z', '1300'], ['2026-11-12T23:30:00Z', '1900']]) {
    const date = localDate(new Date(cron));
    assert.equal(date, '2026-11-12');
    assert.equal(slotTime(date, slot).getTime() - Date.parse(cron), 90 * 60 * 1000);
  }
});

test('backup trigger (--only-if-missing): any existing manifest → nothing; no manifest → normal run', async () => {
  for (const status of ['published', 'failed', 'generating', 'ready', 'publishing']) {
    const drive = fakeDrive({ status, key: '2026-11-12-1900', errors: [], caption: 'C', publication: { startedAt: '2026-11-12T01:00:00Z' } });
    const before = JSON.stringify(drive.files.get('M'));
    const r = await runSlot({ slot: '1900', onlyIfMissing: true, now: at('2026-11-13T00:05:00Z') }, { drive, ai: boom, ig: boom, models: {}, log: () => {} });
    assert.deepEqual(r, { status: 'skipped' }, status);
    assert.equal(JSON.stringify(drive.files.get('M')), before, `${status} untouched`);
  }
  // no manifest: the backup does the slot's normal work (here it reaches generation)
  await assert.rejects(runSlot({ slot: '1900', onlyIfMissing: true, now: at('2026-11-13T00:05:00Z') }, { drive: fakeDrive(null), ai: boom, ig: boom, models: {}, log: () => {} }), /must not be called/);
});

test('backup crons map to the same León date and slot, before the publication time', () => {
  for (const [cron, slot] of [['2026-11-12T13:00:00Z', '0800'], ['2026-11-12T18:00:00Z', '1300'], ['2026-11-13T00:00:00Z', '1900']]) {
    const date = localDate(new Date(cron));
    assert.equal(date, '2026-11-12', cron); // 00:00 UTC is still 18:00 of the previous day in León
    assert.equal(slotTime(date, slot).getTime() - Date.parse(cron), 60 * 60 * 1000);
  }
});

test('sequence integrity: a carousel missing an image is never shared or published', async () => {
  const drive = fakeDrive({ status: 'ready', type: 'carrusel', caption: 'C', errors: [], copy: [{}, {}, {}, {}, {}], files: { final: ['F1', 'F2', 'F3', 'F4'] } });
  drive.share = () => { throw new Error('must not share'); };
  await assert.rejects(runSlot({ slot: '1900', publishOnly: true, date: '2026-11-11', now: at('2026-11-12T03:00:00Z') }, { drive, ai: boom, ig: boom, models: {}, log: () => {} }), /secuencia incompleta: 4 imágenes para 5 esperadas/);
});

// ── Autonomous art director (creative.mjs) ────────────────────────────────
const SLIDES = ['Problema', 'Tensión', 'Sistema', 'Capacidad', 'Acción'].map((tiempo, i) => ({
  tiempo, titular: ['Tu equipo vuelve a pedir los datos.', '¿Qué pasó en WhatsApp?', 'Tienes chats. Falta un historial compartido.', 'Lo acordado queda registrado en el CRM.', 'Ubicaste la desconexión. Revisemos tu operación.'][i],
  secundario: 'El cliente ya los mandó por WhatsApp, pero quien lo atiende ahora no los encuentra en el CRM.',
  microcopy: i === 4 ? MICRO : '', cta: i === 4 ? CTA : '',
}));
const EDITOR = {
  carrusel: { tema: 'Datos repetidos', objetivo: 'conversión', segmento: '', insight: 'x', hook: 'Tu equipo vuelve a pedir los datos.', slides: SLIDES },
  individual: { tema: 'Mensajes sin respuesta', objetivo: 'conversión', segmento: '', insight: 'x', titular: 'Te escribieron. Nadie contestó.', secundario: 'Conectamos tu WhatsApp y tu CRM para que cada mensaje tenga un siguiente paso.', microcopy: MICRO, cta: CTA },
};
const PAPEL = ['plano-general', 'detalle-macro', 'sistema', 'ruptura', 'resolucion'];
const treatment = (type, lenguaje, firmas) => ({
  nombre: 'n', tesis_visual: 't', metafora: 'm', lenguaje, modificador: 'ninguno', materia_y_tratamiento: 'm', paleta: 'p', luz_y_camara: 'l', logica_composicion: 'c', arco_visual: 'a', firmas, prueba_del_silencio: 's', riesgo: 'r',
  ...(type === 'carrusel'
    ? { slides: PAPEL.map((papel, i) => ({ papel, escena: `scene ${i + 1}`, zona_texto: 'top', zona_logo: i === 4 ? 'none' : i % 2 ? 'none' : 'bottom-left' })) }
    : { imagen: { papel: 'primer-plano', escena: 'scene', zona_texto: 'left', zona_logo: 'bottom-right' } }),
});
const DIR = (type) => ({ encaje: treatment(type, 'objeto-3d', ['diagonal', 'tinta-unica']), comodin: treatment(type, 'risografia', ['paralelogramo-lima', 'diagonal']) });
const notas = (type, n = 4) => Object.fromEntries((type === 'carrusel' ? ['idea', 'sofisticacion', 'originalidad', 'composicion', 'jerarquia', 'integracion', 'identidad', 'coherencia'] : ['idea', 'sofisticacion', 'originalidad', 'composicion', 'jerarquia', 'integracion', 'identidad']).map((d) => [d, { nota: n, evidencia: 'e' }]));
const copies = (type) => (type === 'carrusel' ? SLIDES : [EDITOR.individual]);
const cleanGate = (type, n) => ({ imagenes: Array.from({ length: n }, (_, i) => ({ n: i + 1, bloques: imageTexts(copies(type)[i]), texto_no_solicitado: [], marcas_tipo_logo: [], marcas_de_terceros: [] })) });

/** A clean gate answer: each image transcribed exactly as the gate prompt expects it. */
const gateFromPrompt = (parts) => ({ imagenes: parts.filter((x) => typeof x === 'string' && /^Imagen \d+\. Texto esperado:/.test(x)).map((x, i) => ({ n: i + 1, bloques: [...x.matchAll(/«([^»]*)»/g)].map((m) => m[1]), texto_no_solicitado: [], marcas_tipo_logo: [], marcas_de_terceros: [] })) });

/** Simulated OpenAI client for produce()/runSlot(): answers by step, images are flat violet; records every call and its cost. */
function fakeAI(type, over = {}) {
  const calls = [];
  const img = (size) => { const [w, h] = size.split('x').map(Number); return sharp({ create: { width: w, height: h, channels: 3, background: TOKENS.violet } }).jpeg({ quality: 95 }).toBuffer(); };
  return {
    calls,
    async respond({ step, parts, schema, model }) {
      calls.push({ kind: 'respond', step, parts, schema, model });
      this.onUsage?.({ step, costUsd: 0.01 });
      if (over[step]) return over[step](calls);
      if (step === 'editor') return structuredClone(EDITOR[type]);
      if (step === 'director de arte') return structuredClone(DIR(type));
      if (step === 'selección') return { puntos: [], ganador: 'A', confianza: 'alta', motivo: 'm' };
      if (step.startsWith('puerta')) return gateFromPrompt(parts);
      if (step === 'crítico') return { dimensiones: notas(type), imagenes: [], huella: { lenguaje: 'risografía textil', motivos: ['cintas'], firmas: [] }, veredicto: 'v' };
      throw new Error(step);
    },
    async generateImage({ step, size = '1088x1360', quality = 'high', references = [], prompt }) {
      calls.push({ kind: 'image', step, size, quality, refs: references.length, prompt });
      this.onUsage?.({ step, costUsd: quality === 'low' ? 0.023 : 0.06 });
      return img(size);
    },
  };
}
const MODELS = { image: 'gpt-image-2.6-sunburst', text: 'gpt-6.1-sol', vision: 'gpt-6.1-terra' };

test('carousel: editor → art director → 2 sketches → selection → cover from sketch → 4 slides styled by the cover → gate → critic', async () => {
  const ai = fakeAI('carrusel');
  const stored = [];
  const p = await produce({ ai, models: MODELS, type: 'carrusel', random: () => 0, store: async (k, n) => stored.push(`${k}/${n}`) });
  assert.deepEqual(ai.calls.map((c) => c.step), ['editor', 'director de arte', 'boceto encaje', 'boceto comodin', 'selección', 'final 1', 'final 2', 'final 3', 'final 4', 'final 5', 'puerta', 'crítico']);
  const imgs = ai.calls.filter((c) => c.kind === 'image');
  assert.deepEqual(imgs.slice(0, 2).map((c) => [c.size, c.quality, c.refs]), [['768x960', 'low', 0], ['768x960', 'low', 0]]);
  assert.deepEqual(imgs.slice(2).map((c) => [c.size, c.quality, c.refs]), Array(5).fill(['1088x1360', 'high', 1]));
  assert.match(imgs[2].prompt, /^Image 1 is the approved composition sketch/);
  for (const c of imgs.slice(3)) assert.match(c.prompt, /^Image 1 is the STYLE reference of this carousel[\s\S]*Do NOT copy its composition/);
  assert.equal(p.artDirection.chosen, 'encaje'); // random 0 → encaje is A; the critic picked A
  assert.deepEqual(stored, ['exploracion/boceto-encaje.jpg', 'exploracion/boceto-comodin.jpg']);
  assert.equal(p.images.length, 5);
  for (const im of p.images) assert.deepEqual(await sharp(im.final).metadata().then((m) => [m.format, m.width, m.height]), ['jpeg', 1080, 1350]);
  assert.deepEqual(p.images.map((im) => im.logo && im.logo.color), [TOKENS.ink, null, TOKENS.ink, null, TOKENS.ink]); // slides 1 and 5 always carry it
  assert.equal(p.artDirection.overrides[0], 'encaje slide 5: zona_logo none → bottom-left');
  assert.equal(p.decision.publishable, true);
  assert.equal(p.caption, `Tu equipo vuelve a pedir los datos.\n\n${CTA} · ${MICRO}`);
  assert.deepEqual(p.refinements, []);
});

test('no micro-headers: editor schema has no label field; every image prompt forbids headers and keeps the image rich', async () => {
  for (const type of ['carrusel', 'individual']) {
    const ai = fakeAI(type);
    await produce({ ai, models: MODELS, type, random: () => 0 });
    const editor = ai.calls.find((c) => c.step === 'editor');
    assert.doesNotMatch(JSON.stringify(editor.schema), /etiqueta/);
    assert.match(editor.parts[0], /Sin microencabezados/);
    assert.match(ai.calls.find((c) => c.step === 'director de arte').parts[0], /Sin microencabezados[\s\S]*sin simplificar la imagen/);
    for (const c of ai.calls.filter((x) => x.kind === 'image')) {
      assert.match(c.prompt, /No eyebrow or header text of any kind[\s\S]*keep the full richness of the image/);
      assert.doesNotMatch(c.prompt, /\b0\d \/ 0\d\b|Spine label|label, top-left/);
    }
  }
});

test('individual: its own single-image concept (not a carousel slide), 3 images, no «coherencia», within the $0.25 budget', async () => {
  const ai = fakeAI('individual');
  let spent = 0;
  ai.onUsage = (u) => { spent += u.costUsd; };
  const p = await produce({ ai, models: MODELS, type: 'individual', random: () => 0.9, spent: () => spent });
  assert.deepEqual(ai.calls.map((c) => c.step), ['editor', 'director de arte', 'boceto encaje', 'boceto comodin', 'selección', 'final 1', 'puerta', 'crítico']);
  const ad = ai.calls.find((c) => c.step === 'director de arte');
  assert.ok(ad.schema.properties.encaje.properties.imagen && !ad.schema.properties.encaje.properties.slides);
  assert.match(ad.parts[0], /UNA sola imagen que se sostiene sola \(no es una slide de carrusel\)/);
  const finalPrompt = ai.calls.find((c) => c.step === 'final 1').prompt;
  assert.match(finalPrompt, /a single Instagram post \(one standalone image, not part of a series\)/);
  assert.doesNotMatch(finalPrompt, /slide \d of 5|carousel/);
  assert.equal(p.artDirection.chosen, 'comodin'); // random 0.9 → comodín is A
  assert.equal(p.images.length, 1);
  assert.equal(p.images[0].logo.zone, 'bottom-right');
  assert.equal('coherencia' in p.decision.notas, false);
  assert.equal(p.decision.publishable, true);
  assert.equal(p.caption, `Te escribieron. Nadie contestó.\n\nConectamos tu WhatsApp y tu CRM para que cada mensaje tenga un siguiente paso.\n\n${CTA} · ${MICRO}`);
  assert.ok(spent <= BUDGET.individual.capUsd, `${spent}`);
});

test('unrequested text: headers and counters are caught; hyphen cuts, line breaks and imperfect transcriptions are not', () => {
  const expected = imageTexts(SLIDES[3]);
  assert.deepEqual(unrequestedText(expected, ['04 / 05 · REGISTRO CONECTADO', ...expected], []), ['04 / 05 · REGISTRO CONECTADO']);
  assert.deepEqual(unrequestedText(expected, [...expected, 'REGISTRO CONECTADO'], ['REGISTRO CONECTADO']), ['REGISTRO CONECTADO']); // reported label
  assert.deepEqual(unrequestedText(expected, ['Lo acordado queda regis-', 'trado en el CRM.'], ['regis-', 'trado en el CRM.']), []); // hyphen cut
  assert.deepEqual(unrequestedText(expected, ['Lo acordado queda', 'registrado en el CRM.', 'El cliente ya los mandó por'], []), []); // line breaks
  assert.deepEqual(unrequestedText(expected, ['Lo acordado queda registrado en el CRN.'], ['CRN']), []); // near-miss of a copy word
  assert.deepEqual(unrequestedText(expected, ['Nuevo'], []), []); // one stray word not reported: tolerated
  assert.deepEqual(unrequestedText(expected, ['SECCIÓN SISTEMAS'], []), ['SECCIÓN SISTEMAS']); // two unknown words
  assert.equal(dehyphen('regis- trado'), 'registrado');
});

test('wordmark from the official SVG: logo threshold 3:1 (not WCAG text 4.5), measured on the corner itself, other corner if busy', async () => {
  const violet = await flat('#5F5EE0'); // a slightly darker generated violet: ink ≈ 3.9:1
  const v = await placeWordmark(violet, 'bottom-left');
  assert.equal(v.problem, null);
  assert.deepEqual([v.logo.color, v.logo.zone], [TOKENS.ink, 'bottom-left']);
  assert.ok(v.logo.contrast >= 3 && v.logo.contrast < 4.5, `${v.logo.contrast}`);
  assert.equal((await placeWordmark(await flat(TOKENS.ink), 'bottom-right')).logo.color, TOKENS.cream);
  // the measurement reads the corner, not the whole image (a dark block elsewhere does not change it)
  const cornerOnly = await measureCorner(await flat(TOKENS.cream, [rect(0, 0, 1080, 900, TOKENS.ink)]), 'bottom-left');
  assert.deepEqual([cornerOnly.color, cornerOnly.busy < 5], [TOKENS.ink, true]);
  // a busy planned corner → the other bottom corner; both busy → objective problem, nothing placed
  const stripes = (x0) => Array.from({ length: 8 }, (_, i) => rect(x0 + i * 40, 1180, 20, 160, TOKENS.ink));
  const moved = await placeWordmark(await flat(TOKENS.cream, stripes(20)), 'bottom-left');
  assert.deepEqual([moved.logo.zone, moved.logo.moved, moved.problem], ['bottom-right', true, null]);
  const blocked = await placeWordmark(await flat(TOKENS.cream, [...stripes(20), ...stripes(780)]), 'bottom-left');
  assert.match(blocked.problem, /zona del wordmark no apta/);
  assert.equal((await placeWordmark(await flat(TOKENS.cream), 'none')).logo, null);
});

test('publication rule: explicit thresholds per format', () => {
  const ok = { imagenes: [] };
  const gates = (n) => Array.from({ length: n }, () => ({ missing: [], unrequested: [], logoLike: [], thirdParty: [] }));
  assert.equal(decide('carrusel', { gates: gates(5), logos: [], critique: { ...ok, dimensiones: notas('carrusel') } }).publishable, true);
  const low = notas('carrusel'); low.coherencia.nota = 3;
  assert.deepEqual(decide('carrusel', { gates: gates(5), logos: [], critique: { ...ok, dimensiones: low } }).reasons, ['coherencia = 3 (< 4)']);
  const two = notas('individual'); two.originalidad.nota = 2;
  assert.match(decide('individual', { gates: gates(1), logos: [], critique: { ...ok, dimensiones: two } }).reasons[0], /originalidad = 2/);
  const g = gates(1); g[0].logoLike = ['tres barras paralelas'];
  assert.deepEqual(decide('individual', { gates: g, logos: [], critique: { ...ok, dimensiones: notas('individual') } }).reasons, ['imagen 1: marca tipo logo: tres barras paralelas']);
  assert.equal(decide('individual', { gates: gates(1), logos: [{ problem: 'zona del wordmark no apta' }], critique: { ...ok, dimensiones: notas('individual') } }).publishable, false);
});

test('bounded refinement: an unrequested header is fixed once, re-checked, and the old version is kept in rechazos/', async () => {
  let gates = 0;
  const ai = fakeAI('individual', {
    puerta: () => { gates++; const g = cleanGate('individual', 1); g.imagenes[0].bloques.unshift('MENSAJES SIN RESPUESTA'); g.imagenes[0].texto_no_solicitado = ['MENSAJES SIN RESPUESTA']; return g; },
  });
  const stored = [];
  const p = await produce({ ai, models: MODELS, type: 'individual', random: () => 0, store: async (k, n) => stored.push(`${k}/${n}`) });
  const steps = ai.calls.map((c) => c.step);
  assert.deepEqual(steps.slice(-3), ['crítico', 'refinamiento 1', 'puerta (refinadas)']); // no second critic: objective-only fix
  assert.match(ai.calls.find((c) => c.step === 'refinamiento 1').prompt, /texto no solicitado: «MENSAJES SIN RESPUESTA»[\s\S]*Keep everything else exactly as it is/);
  assert.ok(stored.includes('rechazos/01-antes-del-refinamiento.jpg'));
  assert.equal(p.refinements[0].image, 1);
  assert.equal(p.decision.publishable, true);
  assert.equal(gates, 1);
});

test('refinement respects the budget and the per-format limit; a «mayor» critic problem triggers one edit and a second critic', async () => {
  const header = () => { const g = cleanGate('individual', 1); g.imagenes[0].texto_no_solicitado = ['01 / 01']; g.imagenes[0].bloques.push('01 / 01'); return g; };
  const poor = fakeAI('individual', { puerta: header });
  const p = await produce({ ai: poor, models: MODELS, type: 'individual', random: () => 0, spent: () => 0.2 });
  assert.deepEqual(p.refinements, [{ image: 1, skipped: 'presupuesto' }]);
  assert.equal(p.decision.publishable, false);
  assert.ok(!poor.calls.some((c) => c.step.startsWith('refinamiento')));

  let critics = 0;
  const major = fakeAI('carrusel', {
    'crítico': () => ({ dimensiones: notas('carrusel', critics++ ? 4 : 3), imagenes: [2, 3, 4].map((n) => ({ n, problemas: [{ gravedad: 'mayor', descripcion: 'd', correccion: 'c' }] })), huella: { lenguaje: 'l', motivos: [], firmas: [] }, veredicto: 'v' }),
  });
  const q = await produce({ ai: major, models: MODELS, type: 'carrusel', random: () => 0 });
  assert.deepEqual(major.calls.filter((c) => c.step.startsWith('refinamiento')).map((c) => c.step), ['refinamiento 2', 'refinamiento 3']); // 2 per carousel
  assert.deepEqual(q.refinements.find((r) => r.skipped), { image: 4, skipped: 'límite de refinamientos' });
  assert.equal(critics, 2);
  assert.equal(q.decision.publishable, true); // scores of the second critic
});

test('visual memory: recent languages are out (2 for both, 5 for the bold treatment); topics reach the editor', async () => {
  const h = (lenguaje, tema) => ({ status: 'published', type: 'carrusel', date: '2026-11-1x', editorial: { tema }, artDirection: { lenguaje, modificador: 'ninguno', metafora: 'm' }, huella: { motivos: ['cintas'] } });
  const history = [h('risografia', 'A'), h('objeto-3d', 'B'), h('collage', 'C'), h('interfaz', 'D'), h('generativo', 'E'), h('pixel-sorting', 'F'), { status: 'failed', artDirection: { lenguaje: 'foto-intervenida' } }];
  const m = visualMemory(history);
  assert.deepEqual(LENGUAJES.filter((l) => !m.allowed.includes(l)), ['risografia', 'objeto-3d']);
  assert.ok(['collage', 'interfaz', 'generativo'].every((l) => !m.allowedBold.includes(l)) && m.allowedBold.includes('pixel-sorting') && m.allowedBold.includes('foto-intervenida'));
  const ai = fakeAI('carrusel', { 'director de arte': () => { const d = DIR('carrusel'); d.encaje.lenguaje = 'interfaz'; d.comodin.lenguaje = 'pixel-sorting'; return d; } });
  await produce({ ai, models: MODELS, type: 'carrusel', history, random: () => 0 });
  const ad = ai.calls.find((c) => c.step === 'director de arte');
  assert.ok(!ad.schema.properties.encaje.properties.lenguaje.enum.includes('risografia'));
  assert.ok(!ad.schema.properties.comodin.properties.lenguaje.enum.includes('collage'));
  assert.match(ad.parts[0], /risografia · m · motivos: cintas/);
  assert.match(ai.calls[0].parts[0], /temas recientes: A \| B \| C/);
});

test('invalid editorial or art direction stops before any image is paid for', async () => {
  const digits = fakeAI('carrusel', { editor: () => { const e = structuredClone(EDITOR.carrusel); e.slides[1].secundario = 'Responde en 5 minutos.'; return e; } });
  await assert.rejects(produce({ ai: digits, models: MODELS, type: 'carrusel' }), (e) => e instanceof PieceError && e.detail.includes('pieza 2: cifras'));
  const sameLang = fakeAI('carrusel', { 'director de arte': () => { const d = DIR('carrusel'); d.comodin.lenguaje = d.encaje.lenguaje; return d; } });
  await assert.rejects(produce({ ai: sameLang, models: MODELS, type: 'carrusel' }), /dirección de arte no válida/);
  for (const ai of [digits, sameLang]) assert.ok(!ai.calls.some((c) => c.kind === 'image'));
});

// ── The new system inside the slot run ────────────────────────────────────
test('scheduled path (individual): Lean piece generated, stored, waits for the slot, publishes once and verifies', async () => {
  const ai = fakeAI('individual');
  const drive = fakeDrive(null);
  const order = [];
  const jpg = await flat(TOKENS.violet);
  const r = await runSlot({ slot: '0800', now: at('2026-11-12T12:35:00Z') }, {
    drive, ai, models: MODELS, log: () => {}, wait: async () => order.push('espera'), fetch: mockFetch(() => new Response(jpg)),
    ig: { publishSingle: async ({ caption: c }) => { order.push('publica'); assert.equal(c, caption('individual', { copy: [EDITOR.individual] })); return { mediaId: 'M8', containerIds: ['C1'], verification: { ok: true, permalink: 'https://www.instagram.com/p/A/' } }; } },
  });
  assert.deepEqual(r, { status: 'published', mediaId: 'M8', verified: true, permalink: 'https://www.instagram.com/p/A/' });
  assert.deepEqual(order, ['espera', 'publica']);
  const m = drive.files.get('M');
  assert.equal(m.status, 'published');
  assert.equal(m.version, 2);
  assert.ok(m.artDirection.lenguaje && m.huella.lenguaje && m.validation.decision.publishable);
  assert.equal(m.usage.length, 8);
  assert.ok(m.cost.usd > 0 && m.cost.usd <= BUDGET.individual.capUsd);
  assert.deepEqual(drive.uploads.sort(), ['F/exploracion/boceto-comodin.jpg', 'F/exploracion/boceto-encaje.jpg', 'F/final/01.jpg', 'F/original/01-original.jpg']);
});

test('below the quality rule: stored as «failed» with every image, never published, no fallback, no retry by the backup', async () => {
  const ai = fakeAI('carrusel', { 'crítico': () => ({ dimensiones: notas('carrusel', 3), imagenes: [], huella: { lenguaje: 'l', motivos: [], firmas: [] }, veredicto: 'v' }) });
  const drive = fakeDrive(null);
  await assert.rejects(runSlot({ slot: '1900', now: at('2026-11-12T23:35:00Z') }, { drive, ai, ig: boom, models: MODELS, log: () => {}, wait: noWait }), /calidad insuficiente/);
  const m = drive.files.get('M');
  assert.equal(m.status, 'failed');
  assert.ok(m.errors.at(-1).detail.includes('idea = 3 (< 4)'));
  assert.equal(m.files.final.length, 5); // kept in Drive for review
  assert.ok(drive.uploads.includes('F/hoja-de-contacto.jpg'));
  assert.deepEqual(await runSlot({ slot: '1900', onlyIfMissing: true, now: at('2026-11-13T00:05:00Z') }, { drive, ai: boom, ig: boom, models: MODELS, log: () => {} }), { status: 'skipped' });
});

test('API and billing errors stop the run at once: no refinement, no retry, not a quality failure', async () => {
  const ai = fakeAI('individual', { puerta: () => { throw new HttpError('openai /responses: HTTP 429 credit_balance_exhausted', { status: 429, code: 'credit_balance_exhausted' }); } });
  const drive = fakeDrive(null);
  await assert.rejects(runSlot({ slot: '1300', dryRun: true, now: at('2026-11-12T17:35:00Z') }, { drive, ai, ig: boom, models: MODELS, log: () => {} }), /credit_balance_exhausted/);
  assert.ok(!ai.calls.some((c) => c.step.startsWith('refinamiento') || c.step === 'crítico'));
  const m = drive.files.get('M');
  assert.equal(m.status, 'failed');
  assert.equal(m.validation, undefined);

  const f = mockFetch(() => json(429, { error: { message: 'You have no credits remaining.', code: 'credit_balance_exhausted' } }));
  const real = createOpenAI({ apiKey: 'K', fetch: f, wait: noWait });
  await assert.rejects(real.respond({ step: 'editor', model: 'gpt-6.1-sol', parts: ['x'] }), /credit_balance_exhausted/);
  assert.equal(f.calls.length, 1);
});

test('hard spending stop per run (safety net above the planner)', async () => {
  const ai = fakeAI('individual');
  const gen = ai.generateImage.bind(ai);
  ai.generateImage = async function (o) { this.onUsage?.({ step: o.step, costUsd: 5 }); return gen(o); };
  const drive = fakeDrive(null);
  await assert.rejects(runSlot({ slot: '0800', dryRun: true, now: at('2026-11-12T12:35:00Z') }, { drive, ai, ig: boom, models: MODELS, log: () => {} }), /límite de gasto por pieza superado/);
  assert.equal(drive.files.get('M').status, 'failed');
});

test('prepareForInstagram: uniform resize keeping 4:5, no crop or deformation; a compliant image is left untouched', async () => {
  const src = await sharp({ create: { width: 1088, height: 1360, channels: 3, background: TOKENS.cream } }).composite([rect(48, 1200, 220, 53, TOKENS.ink)]).jpeg().toBuffer();
  const { buffer, changed } = await prepareForInstagram(src);
  const m = await sharp(buffer).metadata();
  assert.deepEqual([m.format, m.width, m.height, changed], ['jpeg', 1080, 1350, true]);
  const big = await sharp({ create: { width: 2160, height: 2700, channels: 3, background: TOKENS.ink } }).png().toBuffer();
  assert.deepEqual(await sharp((await prepareForInstagram(big)).buffer).metadata().then((x) => [x.width, x.height]), [IG_SIZE.width, IG_SIZE.height]);
  const again = await prepareForInstagram(buffer);
  assert.ok(again.changed === false && again.buffer === buffer); // byte for byte
  await assert.rejects(prepareForInstagram(await sharp({ create: { width: 1024, height: 1536, channels: 3, background: '#000' } }).png().toBuffer()), /no se recorta ni se deforma/);
  await assert.rejects(prepareForInstagram(Buffer.from('<!doctype html>')), /ilegible/);
});

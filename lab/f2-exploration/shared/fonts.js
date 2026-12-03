// F2 · comprueba que las caras local() de Neue Haas cargaron de verdad. Si no, lo dice en pantalla:
// nunca se presenta el respaldo (Helvetica Neue / Arial) como si fuera NHG.
const faces = ['250 1em "NHG Display"', '300 1em "NHG Display"', '450 1em "NHG Display"', '400 1em "NHG Text"', '500 1em "NHG Text"', '700 1em "NHG Text"'];
const res = await Promise.all(faces.map((f) => document.fonts.load(f).then((l) => [f, l.length > 0 && l.every((x) => x.status === 'loaded')]).catch(() => [f, false])));
window.__fonts = Object.fromEntries(res);
const missing = res.filter(([, ok]) => !ok).map(([f]) => f.replace(' 1em', ''));
if (missing.length) {
  const n = document.createElement('p');
  n.className = 'font-warning'; n.setAttribute('role', 'status');
  n.textContent = `Neue Haas no está instalada en este equipo (${missing.join(', ')}). Se ve la fuente de respaldo, no NHG.`;
  document.body.append(n);
}

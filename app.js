{
const $ = id => document.getElementById(id);
const INK = '#2a2226';
const PALETTES = [
  { n: 'Полин, мідь і слива', c: ['#88a0a2', '#b8774a', '#735352'] },
  { n: 'Синь і малина', c: ['#2d637c', '#8e4659'] },
  { n: 'Ніч і вишня', c: ['#304268', '#803652'] },
  { n: 'Полин і слива', c: ['#8da5a7', '#705050'] },
  { n: 'Небо і мед', c: ['#99aec3', '#c99556'] },
  { n: 'Барвінок і глина', c: ['#677da5', '#926864'] },
  { n: 'Ялина і слива', c: ['#4c7861', '#755354'] },
  { n: 'Синь і пшениця', c: ['#325f77', '#ad825e'] },
];
const PAPERS = [{ n: 'Рожевий, як на листівках', c: [237, 210, 184] }, { n: 'Крафт', c: [214, 182, 144] }, { n: 'Світлий', c: [245, 236, 217] }];
const FRAMES = [{ id: 'B', n: 'Свічки та ялина' }, { id: 'A', n: 'Квіти й листя' }];
const GREET = ['Веселих свят!', 'З Різдвом Христовим!', 'Христос народився! Славімо Його!', 'Щедрий вечір, добрий вечір!', 'Миру вашому дому'];
const CARDS = [
  ['veselyh', 'Веселих свят!', 'Втеча до Єгипту: вохра, блакить і чорнило.'],
  ['vyfleyem', 'У Вифлеємі нині новина', 'Звідси прийшла рамка «Квіти й листя».'],
  ['koliada', 'З колядою', 'Колядники з козою. Звідси рамка «Свічки та ялина».'],
  ['nebo', 'Небо і земля нині торжествують', 'Просфора в староукраїнському домі.'],
  ['hospodar', 'Вийди, вийди, господарю, подивися на отарю', 'Поруч із підписом цифри 46.'],
  ['hlian', 'Глянь оком світлим, о Божий Сину', 'Святвечір за столом, поруч сніп-дідух.'],
  ['zori', 'Ой на Україні зорі засвітили…', 'Ангел над дерев’яною церквою.'],
];
const LIFE = [
  ['1913', 'Народився у Львові 14 жовтня.'],
  ['1931–34', 'Вчився в мистецькій школі Олекси Новаківського, потім у Краківській академії мистецтв.'],
  ['1935–39', 'Працював графіком у львівських видавництвах, видавав та ілюстрував журнал «Ми і світ».'],
  ['1939–44', 'Художник археологічного відділу Академії наук та Історичного музею у Львові, далі — «Українського видавництва». У 1943–44 роках військовий кореспондент газети дивізії «Галичина».'],
  ['1945–49', 'Жив в Інсбруку, викладав рисунок в українській гімназії.'],
  ['1949', 'Переїхав до Канади. У Вінніпезі був художнім редактором видавництва Івана Тиктора й редагував гумористичний журнал «Комар».'],
  ['1954', 'Оселився в Торонто.'],
  ['1958', 'Перша персональна виставка в Парижі.'],
  ['1991–92', 'Виставки у Львові та Києві.'],
  ['1993', 'Помер у Торонто 17 липня.'],
];

/* ---------- стан ---------- */
const st = { msg: 'Веселих свят!', sign: '', frame: 'B', pal: 0, rot: 0, ink: 'two', paper: 0, size: 100 };
const load = s => { if (s && typeof s === 'object') for (const k in st) if (typeof s[k] === typeof st[k]) st[k] = s[k];
  st.pal = PALETTES[st.pal] ? st.pal : 0; st.paper = PAPERS[st.paper] ? st.paper : 0; if (!PATTERNS[st.frame]) st.frame = 'B'; };
try { load(JSON.parse(localStorage.getItem('lystivka') || 'null')); } catch (e) {}
const keep = () => { try { localStorage.setItem('lystivka', JSON.stringify(st)); } catch (e) {} };
window.claude?.hot?.snapshot?.(() => st);

const cols = () => { const c = PALETTES[st.pal].c; return c.map((_, i) => c[(i + st.rot) % c.length]); };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const lum = c => { const [r, g, b] = c.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
const roles = () => { const o = cols(); return { teal: o[0], rust: o[1], plum: o[2] || o[1] }; };
const darkFirst = () => [...PALETTES[st.pal].c].sort((a, b) => lum(rgb(a)) - lum(rgb(b)));

/* ---------- шум ---------- */
const N = 256, seed = s => () => (s = Math.imul(s ^ s >>> 15, 1 | s), s ^= s + Math.imul(s ^ s >>> 7, 61 | s), ((s ^ s >>> 14) >>> 0) / 4294967296);
const noise = (sd, cell) => { // плавний безшовний шум −1…1
  const r = seed(sd), g = N / cell, a = Array.from({ length: g * g }, () => r() * 2 - 1), o = new Float32Array(N * N), f = t => t * t * (3 - 2 * t);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const X = x / cell, Y = y / cell, i = X | 0, j = Y | 0, u = f(X - i), v = f(Y - j), p = (m, n) => a[(n % g) * g + m % g];
    o[y * N + x] = (p(i, j) * (1 - u) + p(i + 1, j) * u) * (1 - v) + (p(i, j + 1) * (1 - u) + p(i + 1, j + 1) * u) * v;
  } return o; };
const nA = noise(11, 8), nB = noise(23, 8), nC = noise(37, 2), nD = noise(41, 32), nE = noise(53, 1);
const at = (n, x, y) => n[((y | 0) & 255) * N + ((x | 0) & 255)];

const sm = (n, x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j; return (at(n, i, j) * (1 - u) + at(n, i + 1, j) * u) * (1 - v) + (at(n, i, j + 1) * (1 - u) + at(n, i + 1, j + 1) * u) * v; };

/* ---------- папір ---------- */
let paperKey = '', paperData = null;
const paper = (W, H, s) => {
  const key = [W, H, st.paper].join(); if (key === paperKey) return paperData;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }), b = PAPERS[st.paper].c;
  x.fillStyle = `rgb(${b})`; x.fillRect(0, 0, W, H);
  const r = seed(77); x.lineCap = 'round';
  for (let i = 0; i < 2600; i++) { let px = r() * W, py = r() * H, t = r() * 6.3; const L = (20 + r() * 90) * s, q = (r() - .5) * .5;
    x.strokeStyle = i % 3 ? `rgba(255,246,228,${.1 + r() * .22})` : `rgba(96,60,36,${.08 + r() * .2})`; x.lineWidth = Math.max(.5, (1.6 + r() * 2.4) * s);
    x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 4; k++) { t += q; px += Math.cos(t) * L / 4; py += Math.sin(t) * L / 4; x.lineTo(px, py); } x.stroke(); }
  const im = x.getImageData(0, 0, W, H), d = im.data;
  for (let y = 0, p = 0; y < H; y++) for (let X = 0; X < W; X++, p += 4) { const u = X / s, v = y / s, k = at(nD, u / 9, v / 9) * 6 + at(nA, u / 7, v / 7) * 3 + sm(nE, u / 3.1, v / 3.1) * 7;
    d[p] += k; d[p + 1] += k; d[p + 2] += k * 1.1; }
  paperKey = key; return paperData = im; };

/* ---------- напис ---------- */
const OK = /[абвгґдеєжзиіїйклмнопрстуфхцчшщьюя .,:;!?\-–—'’ʼ"“”„…\n]/i;
const clean = t => [...t.replace(/«/g, '„').replace(/»/g, '”').replace(/\r/g, '')].filter(c => OK.test(c)).join('');
const wrap = (x, t, w) => { const out = []; for (const para of t.split('\n')) { let l = ''; for (const word of para.split(/\s+/).filter(Boolean)) { const n = l ? l + ' ' + word : word; if (l && x.measureText(n).width > w) { out.push(l); l = word; } else l = n; } out.push(l); }
  while (out.length && !out[0]) out.shift(); while (out.length && !out.at(-1)) out.pop(); return out; };
const LH = 1.2;
const fit = (x, t, w, h, max) => { let lo = 20, hi = max, best = null; for (let i = 0; i < 14; i++) { const f = (lo + hi) / 2; x.font = `${f}px Myron`; const L = wrap(x, t, w), wide = Math.max(0, ...L.map(l => x.measureText(l).width)), tall = ((L.length - 1) * LH + 1) * f; if (wide <= w && tall <= h) { best = { f, L }; lo = f; } else hi = f; }
  if (!best) { x.font = '20px Myron'; best = { f: 20, L: wrap(x, t, w) }; } return best; };
const line = (x, t, cx, y) => { const m = x.measureText(t); x.fillText(t, cx - (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2, y); };

const drawInk = (x, P) => {
  const c = roles(); x.lineWidth = 11; x.lineJoin = 'round'; x.lineCap = 'round';
  for (const k in P.p) { const q = new Path2D(P.p[k]), col = c[k.replace('F', '')]; x.strokeStyle = x.fillStyle = col; if (k.endsWith('F')) x.fill(q); x.stroke(q); }
  const [x0, y0, x1, y1] = P.box, w = x1 - x0, cx = (x0 + x1) / 2, msg = clean(st.msg), sg = clean(st.sign).replace(/\n/g, ' ').trim();
  const df = darkFirst(), two = st.ink === 'two', c1 = two ? df[0] : st.ink === 'ink' ? INK : PALETTES[st.pal].c[+st.ink] || df[0], c2 = two ? df[1] : c1;
  x.textAlign = 'left'; x.textBaseline = 'alphabetic';
  let bottom = y1;
  if (sg) { let s = 92; x.font = `${s}px Myron`; const m = x.measureText(sg).width; if (m > w * .92) s *= w * .92 / m; x.font = `${s}px Myron`; x.fillStyle = c2; line(x, sg, cx, y1 - 20); bottom = y1 - 220; }
  const { f, L } = fit(x, msg, w, bottom - y0, 420); const F = f * st.size / 100; x.font = `${F}px Myron`;
  let y = (y0 + bottom) / 2 - ((L.length - 1) * LH * F) / 2 + F * .35;
  L.forEach((l, i) => { x.fillStyle = i % 2 ? c2 : c1; line(x, l, cx, y); y += LH * F; }); };

/* ---------- друк: рве краї фарби й додає пропуски, як у плаского друку ---------- */
const print = (cv, long) => {
  const P = PATTERNS[st.frame], s = long / Math.max(P.w, P.h), W = Math.round(P.w * s), H = Math.round(P.h * s);
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.scale(s, s); drawInk(x, P);
  const a = x.getImageData(0, 0, W, H).data, pp = paper(W, H, s), out = new ImageData(new Uint8ClampedArray(pp.data), W, H), o = out.data;
  for (let y = 0, p = 0; y < H; y++) for (let X = 0; X < W; X++, p += 4) {
    const u = X / s, v = y / s;
    const dx = (sm(nA, u / 3.4, v / 3.4) * 3.6 + sm(nC, u / 3.7, v / 3.7) * 1.8) * s, dy = (sm(nB, u / 3.4, v / 3.4) * 3.6 + sm(nC, v / 3.7 + 90, u / 3.7) * 1.8) * s;
    const sx = Math.round(X + dx), sy = Math.round(y + dy); if (sx < 0 || sy < 0 || sx >= W || sy >= H) continue;
    const q = (sy * W + sx) * 4, al = a[q + 3]; if (!al) continue;
    const g = sm(nE, u / 4.6, v / 4.6) + at(nD, u / 5, v / 5) * .4 + sm(nC, u / 4.1, v / 4.1) * .5; // зерно
    let k = al / 255 * (.95 - .62 * Math.min(1, Math.max(0, (g - .62) * 3.2)));
    const t = 1 + at(nD, u / 11, v / 11) * .05;
    for (let i = 0; i < 3; i++) o[p + i] = o[p + i] * (1 - k) + a[q + i] * t * k;
  }
  cv.width = W; cv.height = H; cv.getContext('2d').putImageData(out, 0, 0); };

let pend = 0;
const draw = () => { cancelAnimationFrame(pend); pend = requestAnimationFrame(() => { print($('card'), 1160); $('card').setAttribute('aria-label', 'Ваша листівка: ' + clean(st.msg)); }); };

/* ---------- керування ---------- */
const esc = s => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const thumb = id => { const P = PATTERNS[id], c = roles(); return `<svg viewBox="0 0 ${P.w} ${P.h}" aria-hidden="true">${Object.entries(P.p).map(([k, d]) => { const v = c[k.replace('F', '')]; return `<path d="${d}" fill="${k.endsWith('F') ? v : 'none'}" stroke="${v}" stroke-width="22"/>`; }).join('')}</svg>`; };
const ui = () => {
  const c = PALETTES[st.pal].c;
  $('frames').innerHTML = FRAMES.map(f => `<button type="button" id="fr-${f.id}" data-frame="${f.id}" aria-pressed="${st.frame === f.id}" aria-label="${f.n}" title="${f.n}">${thumb(f.id)}</button>`).join('') + '<div>Скоро</div><div>Скоро</div>';
  $('pals').innerHTML = PALETTES.map((p, i) => `<button type="button" id="pal-${i}" data-pal="${i}" aria-pressed="${st.pal === i}" aria-label="${p.n}" title="${p.n}">${p.c.map(k => `<i style="background:${k}"></i>`).join('')}</button>`).join('');
  $('inks').innerHTML = [['two', 'Рядки у два кольори', ''], ...c.map((k, i) => ['' + i, '', k]), ['ink', 'Чорнило', INK]].map(([v, n, k], i) => `<button type="button" class="opt" id="ink-${v}" data-ink="${v}" aria-pressed="${st.ink === v}" ${n ? '' : `aria-label="Колір ${i}"`}>${k ? `<i style="background:${k}"></i>` : ''}${n}</button>`).join('');
  $('papers').innerHTML = PAPERS.map((p, i) => `<button type="button" class="opt" id="pap-${i}" data-paper="${i}" aria-pressed="${st.paper === i}"><i style="background:rgb(${p.c});box-shadow:0 0 0 1px #2a222666"></i>${p.n}</button>`).join('');
  const bad = [...new Set([...(st.msg + st.sign).replace(/[«»\r]/g, '')].filter(ch => !OK.test(ch)))];
  $('note').textContent = bad.length ? `Цих знаків у шрифті ще немає, тож на листівці їх не буде: ${bad.slice(0, 8).join(' ')}. Рік можна написати словами.` : '';
};
const up = () => { const id = document.activeElement?.id; ui(); if (id && document.activeElement?.id !== id) $(id)?.focus({ preventScroll: true }); draw(); keep(); };
const sync = () => { $('msg').value = st.msg; $('sign').value = st.sign; $('size').value = st.size; };

$('chips').innerHTML = GREET.map(g => `<button type="button" data-g="${esc(g)}">${esc(g)}</button>`).join('');
$('form').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.g) { st.msg = d.g; sync(); } else if (d.frame) st.frame = d.frame; else if (d.pal) { st.pal = +d.pal; st.rot = 0; if (st.ink !== 'ink') st.ink = 'two'; } else if (d.ink) st.ink = d.ink; else if (d.paper) st.paper = +d.paper;
  else if (b.id === 'swap') st.rot = (st.rot + 1) % PALETTES[st.pal].c.length;
  else if (b.id === 'lucky') { const r = n => Math.random() * n | 0; let p; do p = r(PALETTES.length); while (p === st.pal); st.pal = p; st.rot = r(PALETTES[p].c.length); st.frame = FRAMES[r(FRAMES.length)].id; st.paper = r(PAPERS.length); st.ink = 'two'; } else return;
  up(); });
$('msg').addEventListener('input', e => { st.msg = e.target.value; up(); });
$('sign').addEventListener('input', e => { st.sign = e.target.value; up(); });
$('size').addEventListener('input', e => { st.size = +e.target.value; draw(); keep(); });

/* ---------- збереження ---------- */
let dl; // undefined: звичайний сайт; null: недоступно; об'єкт: Claude
if (window.claude?.use) { dl = null; window.claude.use('downloads').then(d => { dl = d; }, () => {}); }
const give = async (blob, name) => {
  if (dl) { try { await dl.save({ filename: name, data: blob }); return 'ok'; } catch (e) { return e?.code === 'declined' ? 'no' : 'fail'; } }
  if (dl === null) return 'fail';
  const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 9e3); return 'ok'; };
let shown = '';
$('form').addEventListener('submit', async e => { e.preventDefault(); const b = $('save'); b.disabled = true; $('saved').textContent = 'Друкуємо…';
  await new Promise(r => setTimeout(r, 30));
  const c = document.createElement('canvas'); print(c, 2480);
  const blob = await new Promise(r => c.toBlob(r, 'image/png')); const res = await give(blob, 'Різдвяна листівка.png');
  $('saved').textContent = res === 'ok' ? 'Готово. Картинка вистачить для друку на аркуші А5.' : '';
  if (res === 'fail') { if (shown) URL.revokeObjectURL(shown); shown = URL.createObjectURL(blob); $('dimg').src = shown; $('dtext').textContent = 'Натисніть на картинку правою кнопкою миші або утримуйте її пальцем, щоб зберегти.'; $('dlg').showModal(); }
  b.disabled = false; });
$('dclose').addEventListener('click', () => $('dlg').close());
$('fonts').addEventListener('click', async e => { const a = e.target.closest('a'); if (!a || dl === undefined) return; e.preventDefault();
  try { const r = await fetch(a.getAttribute('href')); if (!r.ok) throw 0; const res = await give(await r.blob(), a.getAttribute('href').split('/').pop()); $('fnote').textContent = res === 'ok' ? 'Шрифт збережено. Відкрийте файл, щоб установити його.' : res === 'fail' ? 'У цьому перегляді файл зберегти не можна.' : ''; }
  catch (x) { $('fnote').textContent = 'Не вдалося завантажити шрифт. Спробуйте ще раз.'; } });

/* ---------- галерея й біографія ---------- */
$('reel').innerHTML = CARDS.map(([f, t, d]) => `<figure><img src="img/${f}.jpg" width="720" height="1005" alt="Листівка Мирона Левицького «${t}»"><figcaption><b>${t}</b>${d}</figcaption></figure>`).join('');
$('life').innerHTML = LIFE.map(([y, t]) => `<li><b>${y}</b><span>${t}</span></li>`).join('');
const go = n => $('reel').scrollBy({ left: n * 326 * Math.max(1, Math.floor(innerWidth / 420)), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
$('prev').addEventListener('click', () => go(-1)); $('next').addEventListener('click', () => go(1));
$('reel').addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); go(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); } });

const start = d => { load(d); sync(); ui(); draw(); document.fonts.load('60px Myron', 'Веселих').then(draw, draw); };
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data);
}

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
const PAPERS = [[237, 210, 184], [245, 236, 217]];
const FRAMES = [{ id: 'B', n: 'Свічки та ялина' }, { id: 'A', n: 'Квіти й листя' }]; // нову рамку додати в patterns.js і сюди
const CARDS = [
  ['veselyh', 'Веселих свят!', 'Втеча до Єгипту: вохра, блакить і чорнило.'],
  ['vyfleyem', 'У Вифлеємі нині новина', 'Звідси рамка «Квіти й листя».'],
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
const st = { msg: 'Веселих свят!', frame: 'B', pal: 0, rot: 0, paper: 0 };
const load = s => { if (s && typeof s === 'object') for (const k in st) if (typeof s[k] === typeof st[k]) st[k] = s[k];
  st.pal = PALETTES[st.pal] ? st.pal : 0; st.paper = PAPERS[st.paper] ? st.paper : 0; if (!FRAMES.some(f => f.id === st.frame)) st.frame = 'B'; st.msg = clean(st.msg); };
const keep = () => { try { localStorage.setItem('lystivka', JSON.stringify(st)); } catch (e) {} };

const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const lum = c => { const [r, g, b] = c.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
const roles = () => { const c = PALETTES[st.pal].c, o = c.map((_, i) => c[(i + st.rot) % c.length]); return { teal: o[0], rust: o[1], plum: o[2] || o[1] }; };
// два кольори напису: темніші з палітри; заблідий на цьому папері замінює чорнило
const textInks = () => { const bg = lum(PAPERS[st.paper]) + .05, o = [...PALETTES[st.pal].c].sort((a, b) => lum(rgb(a)) - lum(rgb(b))).slice(0, 2).map(h => bg / (lum(rgb(h)) + .05) < 2.2 ? INK : h); return o; };

/* ---------- шум ---------- */
const N = 256, seed = s => () => (s = Math.imul(s ^ s >>> 15, 1 | s), s ^= s + Math.imul(s ^ s >>> 7, 61 | s), ((s ^ s >>> 14) >>> 0) / 4294967296);
const noise = (sd, cell) => { // плавний безшовний шум −1…1
  const r = seed(sd), g = N / cell, a = Array.from({ length: g * g }, () => r() * 2 - 1), o = new Float32Array(N * N), f = t => t * t * (3 - 2 * t);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const X = x / cell, Y = y / cell, i = X | 0, j = Y | 0, u = f(X - i), v = f(Y - j), p = (m, n) => a[(n % g) * g + m % g];
    o[y * N + x] = (p(i, j) * (1 - u) + p(i + 1, j) * u) * (1 - v) + (p(i, j + 1) * (1 - u) + p(i + 1, j + 1) * u) * v;
  } return o; };
const nA = noise(11, 8), nB = noise(23, 8), nC = noise(37, 2), nD = noise(41, 32);
const at = (n, x, y) => n[((y | 0) & 255) * N + ((x | 0) & 255)];

const sm = (n, x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j; return (at(n, i, j) * (1 - u) + at(n, i + 1, j) * u) * (1 - v) + (at(n, i, j + 1) * (1 - u) + at(n, i + 1, j + 1) * u) * v; };

/* ---------- напис ---------- */
const OK = /[абвгґдеєжзиіїйклмнопрстуфхцчшщьюя .,:;!?\-–—'’ʼ"“”„…\n]/i;
function clean(t) { return [...t.replace(/«/g, '„').replace(/»/g, '”').replace(/\r/g, '')].filter(c => OK.test(c)).join('').replace(/ {2,}/g, ' '); }
const LH = 1.2, meas = document.createElement('canvas').getContext('2d');
const setFont = (x, f) => { x.font = `${f}px Myron`; x.fontKerning = 'normal'; };
const lines = (t, f, w) => { setFont(meas, f); const out = []; for (const para of t.split('\n')) { let l = ''; for (const word of para.split(/ +/).filter(Boolean)) { const n = l ? l + ' ' + word : word; if (l && meas.measureText(n).width > w) { out.push(l); l = word; } else l = n; } if (l && para.endsWith(' ')) l += ' '; out.push(l); } return out; };
// найбільший кегль, з яким текст уміщається в рамку; ті самі числа отримує поле вводу
const layout = () => { const [x0, y0, x1, y1] = PATTERNS[st.frame].box, w = x1 - x0, h = y1 - y0, t = st.msg || $('msg').placeholder; let lo = 20, hi = 400, L = lines(t, lo, w);
  for (let i = 0; i < 13; i++) { const f = (lo + hi) / 2, l = lines(t, f, w); if (l.length * LH * f <= h && l.every(v => meas.measureText(v).width <= w * .985)) { lo = f; L = l; } else hi = f; }
  const f = Math.floor(lo); return { f, L: lines(t, f, w), top: (h - L.length * LH * f) / 2 - .06 * f, x0, y0, w, h }; };

/* ---------- друк: ледь нерівні краї, фарба суцільна ---------- */
const press = (out, W, H, s, [x0, y0, x1, y1], paint) => {
  const X0 = Math.max(0, x0 * s | 0), Y0 = Math.max(0, y0 * s | 0), w = Math.min(W, Math.ceil(x1 * s)) - X0, h = Math.min(H, Math.ceil(y1 * s)) - Y0;
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.setTransform(s, 0, 0, s, -X0, -Y0); paint(x);
  const a = x.getImageData(0, 0, w, h).data, o = out.data;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const u = (i + X0) / s, v = (j + Y0) / s;
    const sx = Math.round(i + (sm(nA, u / 3.4, v / 3.4) * 3.6 + sm(nC, u / 3.7, v / 3.7) * 1.8) * s), sy = Math.round(j + (sm(nB, u / 3.4, v / 3.4) * 3.6 + sm(nC, v / 3.7 + 90, u / 3.7) * 1.8) * s);
    if (sx < 0 || sy < 0 || sx >= w || sy >= h) continue; const q = (sy * w + sx) * 4, k = a[q + 3] / 255; if (!k) continue;
    const p = ((j + Y0) * W + i + X0) * 4; for (let n = 0; n < 3; n++) o[p + n] = o[p + n] * (1 - k) + a[q + n] * k; } };
const paintFrame = x => { const c = roles(), P = PATTERNS[st.frame]; x.lineWidth = 11; x.lineJoin = x.lineCap = 'round';
  for (const k in P.p) { const q = new Path2D(P.p[k]); x.strokeStyle = x.fillStyle = c[k.replace('F', '')]; if (k.endsWith('F')) x.fill(q); x.stroke(q); } };
const paintText = g => x => { setFont(x, g.f); x.textAlign = 'center'; const c = textInks(); let n = 0; g.L.forEach((l, i) => { if (!l) return; x.fillStyle = c[n++ % 2]; x.fillText(l, g.x0 + g.w / 2, g.y0 + g.top + (1.01 + i * LH) * g.f); }); };
let baseKey = '', base = null; // папір із рамкою не перемальовуємо на кожну літеру
const print = (cv, W) => { const P = PATTERNS[st.frame], s = W / P.w, H = Math.round(P.h * s), key = [W, st.frame, st.pal, st.rot, st.paper].join();
  if (key !== baseKey) { base = new ImageData(W, H); const b = PAPERS[st.paper]; new Uint32Array(base.data.buffer).fill(255 << 24 | b[2] << 16 | b[1] << 8 | b[0]); press(base, W, H, s, [0, 0, P.w, P.h], paintFrame); baseKey = key; }
  const out = new ImageData(new Uint8ClampedArray(base.data), W, H), g = layout(), m = 90; if (st.msg.trim()) press(out, W, H, s, [g.x0 - m, g.y0 - m, g.x0 + g.w + m, g.y0 + g.h + m], paintText(g));
  cv.width = W; cv.height = H; cv.getContext('2d').putImageData(out, 0, 0); return g; };

/* ---------- екран ---------- */
let pend = 0;
const draw = () => { cancelAnimationFrame(pend); pend = requestAnimationFrame(() => {
  const P = PATTERNS[st.frame], r = $('stage').getBoundingClientRect(); if (r.width < 40 || r.height < 40) return;
  const cw = Math.floor(Math.min(r.width, r.height * P.w / P.h)), k = cw / P.w; $('wrap').style.width = cw + 'px'; $('wrap').style.height = Math.round(P.h * k) + 'px';
  const g = print($('card'), Math.round(cw * Math.min(2, devicePixelRatio || 1))), t = $('msg').style, c = textInks()[0];
  t.left = g.x0 * k + 'px'; t.width = g.w * k + 'px'; t.top = g.y0 * k + 'px'; t.height = g.h * k + 'px'; t.paddingTop = Math.max(0, g.top * k) + 'px'; t.fontSize = g.f * k + 'px'; t.caretColor = c; t.setProperty('--ph', c + '70'); }); };
const HINT = $('hint').textContent; let ht = 0;
const say = (t, ms = 5000) => { $('hint').textContent = t; clearTimeout(ht); if (ms) ht = setTimeout(() => { $('hint').textContent = HINT; }, ms); };
const change = () => { draw(); keep(); };

$('msg').addEventListener('input', e => { const el = e.target, v = el.value; if (e.isComposing && clean(v) === v) { st.msg = v; return change(); }
  const c = clean(v); if (c !== v) { const p = clean(v.slice(0, el.selectionStart)).length; el.value = c; el.setSelectionRange(p, p); if ([...v].some(ch => !OK.test(ch) && !'«»\r'.includes(ch))) say('Цей шрифт знає лише українські літери й розділові знаки'); }
  st.msg = c; change(); });
let fresh = true; $('msg').addEventListener('focus', e => { if (fresh && st.msg === 'Веселих свят!') setTimeout(() => e.target.select()); fresh = false; });
$('msg').addEventListener('blur', e => { const t = st.msg.replace(/ +(?=\n|$)/g, ''); if (t !== st.msg) { e.target.value = st.msg = t; change(); } });
$('wrap').addEventListener('click', e => { if (e.target !== $('msg')) $('msg').focus({ preventScroll: true }); });
const turn = d => { const i = FRAMES.findIndex(f => f.id === st.frame); const f = FRAMES[(i + d + FRAMES.length) % FRAMES.length]; st.frame = f.id; say('Рамка „' + f.n + '”', 2500); change(); };
$('prev').addEventListener('click', () => turn(-1)); $('next').addEventListener('click', () => turn(1));
$('lucky').addEventListener('click', () => { const r = n => Math.random() * n | 0; let p; do p = r(PALETTES.length); while (p === st.pal); st.pal = p; st.rot = r(PALETTES[p].c.length); st.paper = r(PAPERS.length); change(); });
addEventListener('keydown', e => { if ($('home').hidden || e.target === $('msg') || e.altKey || e.ctrlKey || e.metaKey) return; if (e.key === 'ArrowLeft') turn(-1); if (e.key === 'ArrowRight') turn(1); });

/* ---------- збереження ---------- */
let dl; // undefined: звичайний сайт; null: недоступно; об'єкт: Claude
if (window.claude?.use) { dl = null; window.claude.use('downloads').then(d => { dl = d; }, () => {}); }
const give = async (blob, name) => {
  if (dl) { try { await dl.save({ filename: name, data: blob }); return 'ok'; } catch (e) { return e?.code === 'declined' ? 'no' : 'fail'; } }
  if (dl === null) return 'fail';
  const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 9e3); return 'ok'; };
let shown = '';
$('save').addEventListener('click', async () => { const b = $('save'); b.disabled = true; say('Друкуємо…', 0); await new Promise(r => setTimeout(r, 30));
  const P = PATTERNS[st.frame], c = document.createElement('canvas'); print(c, Math.round(2480 * P.w / Math.max(P.w, P.h))); baseKey = '';
  const blob = await new Promise(r => c.toBlob(r, 'image/png')), res = await give(blob, 'Різдвяна листівка.png');
  say(res === 'ok' ? 'Готово. Можна друкувати до формату А5' : HINT);
  if (res === 'fail') { if (shown) URL.revokeObjectURL(shown); $('dimg').src = shown = URL.createObjectURL(blob); $('dlg').showModal(); }
  b.disabled = false; });
$('dclose').addEventListener('click', () => $('dlg').close());
$('shryft').addEventListener('click', async e => { const a = e.target.closest('a[download]'); if (!a || dl === undefined) return; e.preventDefault(); const h = a.getAttribute('href');
  try { const r = await fetch(h); if (!r.ok) throw 0; const res = await give(await r.blob(), h.split('/').pop()); $('fnote').textContent = res === 'ok' ? 'Шрифт збережено. Відкрийте файл, щоб установити його.' : res === 'fail' ? 'У цьому перегляді файл зберегти не можна.' : ''; }
  catch (x) { $('fnote').textContent = 'Не вдалося завантажити шрифт. Спробуйте ще раз.'; } });

/* ---------- сторінка шрифту ---------- */
const ABC = 'АБВГҐДЕЄЖЗИІЇЙКЛМНОПРСТУФХЦЧШЩЬЮЯ!?;';
$('glyphs').innerHTML = [...ABC].map(c => `<button type="button" aria-pressed="${c === 'Ж'}" aria-label="${c}">${c}</button>`).join('');
const pick = e => { const b = e.target.closest('button'); if (!b) return; for (const x of $('glyphs').children) x.setAttribute('aria-pressed', x === b); $('big').textContent = b.textContent; };
$('glyphs').addEventListener('click', pick); $('glyphs').addEventListener('pointerover', e => { if (e.pointerType === 'mouse') pick(e); });
$('try').addEventListener('input', e => { const c = clean(e.target.value); if (c !== e.target.value) e.target.value = c; });
const fitLines = () => { for (const el of document.querySelectorAll('#shryft .fit')) { const w = el.clientWidth * .97; if (!w) return; setFont(meas, 100); const m = meas.measureText(el.textContent); el.style.fontSize = w / Math.max(m.width, m.actualBoundingBoxLeft + m.actualBoundingBoxRight) * 100 + 'px'; } };
const SAMPLES = [{ msg: 'Миру вашому дому', frame: 'B', pal: 6, rot: 0, paper: 1 }, { msg: 'З Різдвом Христовим!', frame: 'A', pal: 0, rot: 0, paper: 0 }, { msg: 'Добрий вечір тобі', frame: 'B', pal: 2, rot: 1, paper: 0 }];
let used = false; // зразки малює той самий друк, що й редактор
const showUse = () => { fitLines(); if (used) return; used = true; const mine = { ...st }; SAMPLES.forEach((v, i) => { Object.assign(st, v); print($('u' + i), 760); }); Object.assign(st, mine); baseKey = ''; };
const rf = new ResizeObserver(fitLines); rf.observe($('shryft'));

/* ---------- сторінки ---------- */
$('cards').innerHTML = CARDS.map(([f, t, d]) => `<figure><img src="img/${f}.jpg" width="720" alt="Листівка Мирона Левицького «${t}»"><figcaption>${t}<span>${d}</span></figcaption></figure>`).join('');
$('life').innerHTML = LIFE.map(([y, t]) => `<li><span>${y}</span><span>${t}</span></li>`).join('');
const TITLES = { home: 'Різдвяна листівка', lystivky: 'Листівки Мирона Левицького', shryft: 'Шрифт „Мирон”' };
const route = () => { if (location.hash === '#dyzainer') return location.replace('#lystivky'); const id = TITLES[location.hash.slice(1)] ? location.hash.slice(1) : 'home'; for (const p of document.querySelectorAll('.page')) p.hidden = p.id !== id;
  $('nav-home').hidden = id === 'home'; for (const a of document.querySelectorAll('nav a')) a.getAttribute('href') === '#' + id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  document.title = TITLES[id]; scrollTo(0, 0); if (id === 'home') draw(); if (id === 'shryft') document.fonts.load('60px Myron', 'Мирон').then(showUse, showUse); };
addEventListener('hashchange', route);
const ro = new ResizeObserver(draw); ro.observe($('stage'));

const start = d => { try { load(JSON.parse(localStorage.getItem('lystivka') || 'null')); } catch (e) {} load(d); $('msg').value = st.msg; route(); document.fonts.load('60px Myron', 'Веселих').then(draw, draw); };
window.claude?.hot?.snapshot?.(() => st);
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data);
}

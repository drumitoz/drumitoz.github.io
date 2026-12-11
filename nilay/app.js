'use strict';
/* Nilay's study site. Plain JS, no build step.
   data/index.js  -> window.NILAY_INDEX : course list with lesson titles
   data/cN.js     -> window.NILAY_FULL[N] : full lessons, loaded only when needed
   Progress lives only in this browser (localStorage key nilay.study.v2). */

const COURSES = window.NILAY_INDEX;
const FULL = (window.NILAY_FULL = window.NILAY_FULL || {});
const META = new Map(COURSES.flatMap(c => c.lessons.map(l => [l.id, { ...l, c }])));
const TOTAL_EX = COURSES.reduce((n, c) => n + c.lessons.reduce((m, l) => m + l.n, 0), 0);
const KEY = 'nilay.study.v2', OLD_KEY = 'nilay.study.v1';
const LEVELS = ['آسان', 'متوسط', 'چالش'];

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const fa = n => Number(n).toLocaleString('fa-IR', { useGrouping: false });
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const I = (name, cls = '') => `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true">${iconPaths[name] || iconPaths.book}</svg>`;
const courseOf = id => COURSES.find(c => c.id === Number(String(id).split('-')[0]));
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- state ---------- */
const blank = () => ({ v: 2, name: 'نیلای', theme: 'auto', calm: false, ans: {}, wrong: {}, notes: {}, free: [], marks: [], days: {}, last: null });
let state = blank(), storageOK = true;

function clean(raw) {
  const s = blank();
  if (!raw || typeof raw !== 'object') throw Error('bad');
  if (typeof raw.name === 'string' && raw.name.trim()) s.name = raw.name.trim().slice(0, 24);
  if (['auto', 'light', 'dark'].includes(raw.theme)) s.theme = raw.theme;
  s.calm = raw.calm === true;
  for (const [k, v] of Object.entries(raw.notes || {})) if (META.has(k) && typeof v === 'string' && v) s.notes[k] = v.slice(0, 20000);
  for (const [lid, qs] of Object.entries(raw.ans || {})) {
    const m = META.get(lid); if (!m || typeof qs !== 'object') continue;
    for (const [q, n] of Object.entries(qs || {})) if (/^q\d$/.test(q) && Number(q.slice(1)) <= m.n && Number.isFinite(n)) (s.ans[lid] ??= {})[q] = Math.max(1, Math.min(99, n | 0));
  }
  for (const [k, n] of Object.entries(raw.wrong || {})) { const [lid, q] = k.split('/'); if (META.has(lid) && /^q\d$/.test(q || '')) s.wrong[k] = Math.max(1, Math.min(99, n | 0)); }
  if (Array.isArray(raw.free)) s.free = raw.free.filter(x => x && typeof x.t === 'string' && x.t.trim()).slice(0, 500).map(x => ({ id: String(x.id || Date.now() + Math.random()).slice(0, 40), t: x.t.slice(0, 20000), d: Number(x.d) || Date.now() }));
  const marks = Array.isArray(raw.marks) ? raw.marks : Array.isArray(raw.bookmarks) ? raw.bookmarks : [];
  s.marks = [...new Set(marks.filter(x => META.has(x)))];
  for (const [d, n] of Object.entries(raw.days || {})) if (/^\d{4}-\d\d-\d\d$/.test(d)) s.days[d] = Math.max(0, Math.min(999, n | 0));
  if (META.has(raw.last)) s.last = raw.last;
  return s;
}
try {
  const now = localStorage.getItem(KEY), old = localStorage.getItem(OLD_KEY);
  if (now) state = clean(JSON.parse(now));
  else if (old) { const o = JSON.parse(old); state = clean({ name: o.name, notes: o.notes, bookmarks: o.bookmarks }); }
} catch { storageOK = false; }
function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); storageOK = true; } catch { storageOK = false; } return storageOK; }

const solvedIn = lid => Object.keys(state.ans[lid] || {}).length;
const isDone = lid => solvedIn(lid) >= META.get(lid).n;
const courseStats = c => { const n = c.lessons.reduce((a, l) => a + l.n, 0), s = c.lessons.reduce((a, l) => a + solvedIn(l.id), 0); return { n, s, p: n ? s / n : 0, done: c.lessons.filter(l => isDone(l.id)).length }; };
const totals = () => { let s = 0, d = 0; for (const c of COURSES) { const t = courseStats(c); s += t.s; d += t.done; } return { s, d, p: s / TOTAL_EX }; };
const nextIn = c => c.lessons.find(l => !isDone(l.id)) || c.lessons[0];
const after = m => { const a = m.c.lessons, i = a.findIndex(l => l.id === m.id); return a.slice(i).find(l => !isDone(l.id)) || nextIn(m.c); };
function streak() { let n = 0; const d = new Date(); const k = x => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; if (!state.days[k(d)]) d.setDate(d.getDate() - 1); while (state.days[k(d)]) { n++; d.setDate(d.getDate() - 1); } return n; }
const pct = p => fa(p > 0 && p < .01 ? 1 : Math.floor(p * 100)) + '٪';

/* ---------- text: keep maths and English in the right direction ---------- */
const DIG = '0-9۰-۹', SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿ';
const OP = /[=×÷≠≤≥≈≅↔→/^√+\-−<>،,]/, EDGE = /[\s.:|=×÷≠≤≥≈≅↔→/^<>+\-−]/;
const INB = '(?:[^()\\u0621-\\u064a\\u067e-\\u06cc،,]|\\([^()،,\\u0621-\\u064a\\u067e-\\u06cc]{1,8}\\)){1,16}', PAIR = `\\(${INB}[،,]${INB}\\)`;
const RUN = new RegExp(`[ .:]*(?:[A-Za-z]{1,2}[′']?(?: *[=:])? *)?${PAIR}(?: *= *${PAIR})*|[A-Za-z]?\\([^()\\u0621-\\u064a\\u067e-\\u06cc]{1,12}[،,][^()\\u0621-\\u064a\\u067e-\\u06cc]{1,12}\\)|[${DIG}${SUP}+\\-−×÷=≠<>≤≥≈≅↔→/^√π□A-Za-z′.٫٬:()\\[\\]|°\\u00a0 ]+`, 'g');
const SIGN = new RegExp(`^[+\\-−][${DIG}A-Za-z(]`);
const ltr = t => `<bdi class="m${t.length < 26 ? ' nb' : ''}" dir="ltr">${esc(t)}</bdi>`;
function mathRun(run) {
  if (!OP.test(run) || !new RegExp(`[${DIG}A-Za-z□]`).test(run) || /[A-Za-z]{4}/.test(run)) return esc(run);
  // a full stop or colon followed by a space ends one formula and starts the next
  for (let i = 1; i < run.length - 1; i++) if ((run[i] === '.' || run[i] === ':') && /\s/.test(run[i + 1]) && !/[.\s]/.test(run[i - 1])) return mathRun(run.slice(0, i)) + run[i] + mathRun(run.slice(i + 1));
  let a = 0, b = run.length;
  const trim = () => { while (b > a && EDGE.test(run[b - 1])) b--; while (a < b && EDGE.test(run[a]) && !SIGN.test(run.slice(a))) a++; };
  trim();
  for (let g = 0; g < 6; g++) {
    const st = []; let bad = -1;
    for (let i = a; i < b && bad < 0; i++) { if ('(['.includes(run[i])) st.push(i); else if (')]'.includes(run[i])) { if (st.length) st.pop(); else bad = i; } }
    if (bad < 0 && !st.length) break;
    if (bad >= 0) { if (bad < b - 1) a = bad + 1; else b = bad; } else if (st[0] > a) b = st[0]; else a = st[0] + 1;
    trim();
  }
  const core = run.slice(a, b);
  return OP.test(core) ? esc(run.slice(0, a)) + ltr(core) + esc(run.slice(b)) : esc(run);
}
function isolate(s) {
  if (/[\u2066\u2067\u200e]/.test(s)) return s.split(/(\u2066[^\u2069]*\u2069)/).map(t => t.charCodeAt(0) === 0x2066 ? esc(t) : mathIn(t)).join('');
  if (!/[\u0600-\u06ef\u06fa-\u06ff]/.test(s) && /[A-Za-z]/.test(s)) return `<bdi dir="ltr" class="en">${esc(s)}</bdi>`;
  return mathIn(s);
}
function mathIn(s) {
  let out = '', last = 0;
  for (const m of s.matchAll(RUN)) { out += esc(s.slice(last, m.index)) + mathRun(m[0]); last = m.index + m[0].length; }
  return out + esc(s.slice(last));
}
let speakable = false, code = false;
function rich(s) {
  let h = isolate(String(s ?? ''));
  h = h.replace(/\u2066([^\u2069]*)\u2069/g, (_, t) => speakable && /[A-Za-z]{2}/.test(t)
    ? `<bdi dir="ltr" lang="en" class="en" data-act="say" title="گوش بده">${t}</bdi>` : `<bdi dir="ltr" class="${code ? 'code' : 'en'}">${t}</bdi>`);
  return h;
}
const voice = lid => { const c = courseOf(lid).id; speakable = c === 7 || c === 8; code = c === 17; };
const plain = s => String(s ?? '').replace(/[\u2066-\u2069]/g, '');

/* answers: Persian digits, harakat, ZWNJ, hamza forms, spaces and final punctuation are ignored */
function norm(s) {
  s = String(s).normalize('NFC').trim().toLowerCase();
  s = s.replace(/[۰-۹]/g, d => d.charCodeAt(0) - 1776).replace(/[٠-٩]/g, d => d.charCodeAt(0) - 1632);
  s = s.replace(/[\u200b-\u200f\u2060-\u2069\u061c\ufeff]/g, '').replace(/[\u064b-\u065f\u0670\u0640]/g, '');
  s = s.replace(/[يىئ]/g, 'ی').replace(/ك/g, 'ک').replace(/[أإٱ]/g, 'ا').replace(/ؤ/g, 'و').replace(/ۀ/g, 'ه');
  s = s.replace(/[−–—]/g, '-').replace(/٫/g, '.').replace(/(\d)[٬,](?=\d{3}(\D|$))/g, '$1').replace(/[’‘`]/g, "'").replace(/[×*]/g, '×');
  s = s.replace(/\s*([+\-×÷/=:^(),])\s*/g, '$1').replace(/\s+/g, ' ');
  return s.replace(/^[«"'(\s]+(?=[^\d(]*$)|[\s.،,!؟?؛»"']+$/g, '').replace(/^\+(?=\d)/, '');
}
const isRight = (q, v) => q.type === 'choice' ? v === q.correct : (n => !!n && q.answers.some(a => { const t = norm(a); return t === n || t.replace(/ /g, '') === n.replace(/ /g, ''); }))(norm(v));

/* ---------- little moon (ماهک): Nilay's name holds «ay», moon ---------- */
function moon(mood = 'happy', cls = '') {
  const eyes = {
    happy: '<g class="blink"><circle cx="78" cy="104" r="7"/><circle cx="122" cy="104" r="7"/><circle cx="80.5" cy="101" r="2.4" fill="#fff"/><circle cx="124.500" cy="101" r="2.400" fill="#fff"/></g>',
    cheer: '<path d="M69 106q9-12 18 0M113 106q9-12 18 0" class="ln"/>',
    think: '<g class="blink"><circle cx="80" cy="101" r="7"/><circle cx="124" cy="101" r="7"/><circle cx="83" cy="97.500" r="2.400" fill="#fff"/><circle cx="127" cy="97.500" r="2.400" fill="#fff"/></g>',
    sad: '<circle cx="78" cy="106" r="6.500"/><circle cx="122" cy="106" r="6.500"/><path d="M68 95l14-4M132 95l-14-4" class="ln"/>',
    sleep: '<path d="M69 104q9 8 18 0M113 104q9 8 18 0" class="ln"/>'
  }[mood];
  const mouth = {
    happy: '<path d="M90 118q10 10 20 0" class="ln"/>',
    cheer: '<path d="M87 116h26q-2 17-13 17t-13-17Z" fill="#b02a63"/><path d="M93 128q7-5 14 0-3 5-7 5t-7-5Z" fill="#ff9cc0"/>',
    think: '<path d="M93 119q6 6 13 0" class="ln"/>',
    sad: '<path d="M91 124q9-8 18 0" class="ln"/>',
    sleep: '<ellipse cx="100" cy="120" rx="4" ry="5" fill="#b02a63"/>'
  }[mood];
  return `<svg class="moon ${mood} ${cls}" viewBox="0 0 200 200" role="img" aria-label="ماهک، دوست درس‌خوان تو">
<circle class="halo" cx="100" cy="106" r="84" fill="url(#g-halo)"/>
<g class="body"><path class="arm l" d="M42 124q-18 4-20 20" /><path class="arm r" d="M158 124q18 4 20 20"/>
<ellipse cx="82" cy="172" rx="13" ry="8" fill="#f2a6c4"/><ellipse cx="118" cy="172" rx="13" ry="8" fill="#f2a6c4"/>
<circle cx="100" cy="108" r="64" fill="url(#g-moon)"/><path d="M100 172a64 64 0 0 0 56-95 64 64 0 0 1-88 82 64 64 0 0 0 32 13Z" fill="#f3a9cb" opacity=".35"/>
<circle cx="66" cy="76" r="6" fill="#f6bfd6" opacity=".7"/><circle cx="138" cy="140" r="8" fill="#f1acc9" opacity=".6"/><circle cx="125" cy="66" r="4" fill="#f6bfd6" opacity=".7"/>
<g fill="#4b2341">${eyes}${mouth}</g><ellipse cx="62" cy="118" rx="10" ry="6" fill="#ff8fb8" opacity=".65"/><ellipse cx="138" cy="118" rx="10" ry="6" fill="#ff8fb8" opacity=".65"/>
<g class="bow" transform="translate(136 50) rotate(24)"><path d="M0 0C-10-18-34-20-32 0c-2 20 22 18 32 0ZM0 0c10-18 34-20 32 0 2 20-22 18-32 0Z" fill="#ec4d8d"/><path d="M-8 0q-10-6-16-4M8 0q10-6 16-4" stroke="#b92a67" stroke-width="2.500" fill="none" stroke-linecap="round"/><circle r="8" fill="#ff86b4"/></g></g>
${mood === 'sleep' ? '<g class="zz" fill="#c98bd0" font-weight="800"><text x="160" y="60" font-size="20">z</text><text x="174" y="42" font-size="15">z</text></g>' : ''}</svg>`;
}
/* a moon that fills up with progress */
function phase(p, size = 44, label = '') {
  p = p > 0 ? Math.max(.07, Math.min(1, p)) : 0; const r = 20, rx = Math.abs(1 - 2 * p) * r;
  const lit = p <= 0 ? '' : p >= 1 ? `<circle cx="24" cy="24" r="${r}" class="lit"/>` : `<path class="lit" d="M24 4A20 20 0 0 1 24 44A${rx.toFixed(2)} 20 0 0 ${p < .5 ? 0 : 1} 24 4Z"/>`;
  return `<svg class="phase" viewBox="0 0 48 48" width="${size}" height="${size}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}><circle cx="24" cy="24" r="${r}" class="dark"/>${lit}${p >= 1 ? '<path d="m15 25 6 6 12-13" class="tick"/>' : ''}</svg>`;
}
const bar = (p, label) => `<div class="bar" role="progressbar" aria-label="${label}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(p * 100)}"><i style="--p:${(p * 100).toFixed(2)}%"><svg viewBox="0 0 24 24" aria-hidden="true">${iconPaths.heart}</svg></i></div>`;
const bubble = (mood, html, cls = '') => `<div class="say ${cls}">${moon(mood)}<div class="balloon">${html}</div></div>`;

/* ---------- motion ---------- */
const reduced = () => state.calm || matchMedia('(prefers-reduced-motion: reduce)').matches;
const SHAPES = ['<path d="M20 5c-3-3-7-1-8 2-1-3-5-5-8-2s-1 7 2 10l6 6 6-6c3-3 5-7 2-10Z"/>', '<path d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1 3-6Z"/>', '<path d="M12 1c1 7 4 10 11 11-7 1-10 4-11 11-1-7-4-10-11-11 7-1 10-4 11-11Z"/>'];
const TINTS = ['#f277a8', '#c79cf0', '#ffb48a', '#ffd36b', '#ff9fc6', '#9fd8c4'];
function sky() {
  const n = innerWidth < 700 ? 8 : 18; let h = '';
  for (let i = 0; i < n; i++) { const x = (i * 61.8 + 7) % 100, s = 10 + (i * 7) % 16; h += `<svg viewBox="0 0 24 24" style="left:${x.toFixed(1)}%;width:${s}px;color:${TINTS[i % 6]};--d:${18 + (i * 5) % 17}s;--w:${-((i * 4.3) % 30).toFixed(1)}s;--x:${(i % 2 ? 1 : -1) * (14 + i % 5 * 9)}px">${SHAPES[i % 3]}</svg>`; }
  $('#sky').innerHTML = h;
}
function burst(el, big = false) {
  if (reduced() || !el?.getBoundingClientRect) return;
  const r = el.getBoundingClientRect(), box = document.createElement('div'); box.className = 'burst'; box.setAttribute('aria-hidden', 'true');
  const n = big ? 46 : 20, cx = big ? innerWidth / 2 : r.left + r.width / 2, cy = big ? innerHeight * .35 : r.top + Math.min(r.height / 2, 60);
  for (let i = 0; i < n; i++) {
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); p.setAttribute('viewBox', '0 0 24 24'); p.innerHTML = SHAPES[i % 3];
    const s = 9 + Math.random() * 14; p.style.cssText = `left:${cx}px;top:${cy}px;width:${s}px;height:${s}px;color:${TINTS[i % 6]}`; box.append(p);
    const a = Math.PI * 2 * i / n + Math.random() * .5, d = (big ? 170 : 70) + Math.random() * (big ? 260 : 90), dx = Math.cos(a) * d, dy = Math.sin(a) * d;
    p.animate([{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 1 }, { transform: `translate(${dx}px,${dy}px) scale(1) rotate(${Math.random() * 220 - 110}deg)`, opacity: 1, offset: .55, easing: 'ease-in' }, { transform: `translate(${dx * 1.1}px,${dy + 130}px) scale(.7) rotate(${Math.random() * 400 - 200}deg)`, opacity: 0 }], { duration: (big ? 1900 : 1150) + Math.random() * 400, easing: 'cubic-bezier(.15,.8,.35,1)', fill: 'forwards' });
  }
  document.body.append(box); setTimeout(() => box.remove(), 2500);
}
let toastT; function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 3000); }
function applyTheme() { const d = state.theme === 'dark' || (state.theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches); document.documentElement.dataset.theme = d ? 'dark' : 'light'; document.documentElement.classList.toggle('calm', state.calm); $('meta[name=theme-color]').content = d ? '#24142c' : '#ffeef5'; }

/* ---------- loading course files ---------- */
const loading = {};
function loadCourse(id) {
  if (FULL[id]) return Promise.resolve(FULL[id]);
  return loading[id] ??= new Promise((ok, no) => { const s = document.createElement('script'); s.src = `./data/c${id}.js?v=${window.NILAY_V}`; s.onload = () => FULL[id] ? ok(FULL[id]) : no(Error('empty')); s.onerror = () => { delete loading[id]; s.remove(); no(Error('network')); }; document.head.append(s); });
}
const lessonOf = lid => FULL[courseOf(lid).id]?.lessons.find(l => l.id === lid);

/* ---------- shell ---------- */
const NAV = [['home', 'خانه', 'home'], ['courses', 'درس‌ها', 'book'], ['practice', 'تمرین', 'spark'], ['review', 'مرور', 'heart'], ['notes', 'دفترچه', 'notebook']];
function shell(route, body, cls = '') {
  const w = Object.keys(state.wrong).length;
  const active = { c: 'courses', l: 'courses' }[route] || route;
  const link = ([r, t, ic]) => `<a href="#${r}" ${active === r ? 'aria-current="page"' : ''}>${I(ic)}<span>${t}</span>${r === 'review' && w ? `<b class="badge">${fa(Math.min(w, 99))}</b>` : ''}</a>`;
  return `<header class="top"><a class="brand" href="#home" aria-label="نیلای، خانه">${phase(Math.max(totals().p, .12), 40)}<span>نیلای<small>ماهِ کوچک هفتمی</small></span></a>
<nav class="links" aria-label="منوی اصلی">${NAV.map(link).join('')}</nav>
<div class="tools"><button class="round" data-act="theme" aria-label="روشن یا تاریک">${document.documentElement.dataset.theme === 'dark' ? '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/></svg>' : '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14A9 9 0 1 1 10 3a7 7 0 0 0 10 11Z"/></svg>'}</button><a class="round" href="#settings" aria-label="تنظیمات">${I('settings')}</a></div></header>
${storageOK ? '' : '<p class="warn" role="alert">این مرورگر اجازهٔ ذخیره نمی‌دهد؛ پیشرفتت بعد از بستن صفحه پاک می‌شود.</p>'}
<main id="main" class="page ${cls}" tabindex="-1">${body}</main>
<footer class="foot">هر روز یک قدم کوچک؛ تو بهترینی، نیلای 🤩 <svg viewBox="0 0 24 24" aria-hidden="true">${SHAPES[0]}</svg></footer>
<nav class="dock" aria-label="منوی پایین">${NAV.map(link).join('')}</nav>`;
}

/* ---------- home ---------- */
function greeting() { const h = new Date().getHours(); return h < 5 ? 'شب به‌خیر' : h < 12 ? 'صبح به‌خیر' : h < 17 ? 'ظهر به‌خیر' : h < 20 ? 'عصر به‌خیر' : 'شب به‌خیر'; }
function courseCard(c, i) {
  const t = courseStats(c);
  return `<a class="card course ${c.color}" href="#c/${c.id}" style="--i:${i}"><span class="tile">${I(c.icon)}</span><span class="ct"><strong>${esc(c.title)}</strong><small>${fa(c.lessons.length)} درس · ${fa(t.n)} تمرین</small></span>${phase(t.p, 38, 'پیشرفت ' + pct(t.p))}<span class="cp"><i style="--p:${t.p * 100}%"></i></span></a>`;
}
const GROUPS = [['درس‌های اصلی', [1, 2, 3, 4, 5]], ['زبان‌ها', [6, 7, 8]], ['قرآن و دینی', [9, 10, 15]], ['هنر، مهارت و زندگی', [11, 17, 12, 13, 14, 16]]];
function courseGroups() { let i = 0; return GROUPS.map(([t, ids]) => `<section class="grp"><h2>${t}</h2><div class="grid">${ids.map(id => COURSES.find(c => c.id === id)).filter(Boolean).map(c => courseCard(c, i++)).join('')}</div></section>`).join(''); }
function week() {
  const names = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'], d = new Date(), idx = (d.getDay() + 1) % 7; let h = '';
  for (let i = 0; i < 7; i++) { const x = new Date(d); x.setDate(d.getDate() - idx + i); const k = `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`, n = state.days[k] || 0; h += `<li class="${n ? 'on' : ''} ${i === idx ? 'now' : ''}"><svg viewBox="0 0 24 24" aria-hidden="true">${SHAPES[1]}</svg><span>${names[i]}</span></li>`; }
  return `<ul class="week" aria-label="روزهای این هفته">${h}</ul>`;
}
function home() {
  const t = totals(), last = state.last && META.get(state.last), todayN = state.days[today()] || 0, w = Object.keys(state.wrong).length;
  const go = last ? (isDone(last.id) ? META.get(after(last).id) : last) : META.get('1-10') || META.get(COURSES[0].lessons[0].id);
  const line = t.s === 0 ? 'هر تمرینی که حل کنی، یک تکه از ماه روشن می‌شود. از هر درسی که دوست داری شروع کن.' : t.p >= 1 ? 'ماهت کاملِ کامل شد! تو فوق‌العاده‌ای.' : `تا الان ${fa(t.s)} تمرین حل کرده‌ای و ${pct(t.p)} ماهت روشن شده.`;
  return `<section class="hero"><div class="scene" aria-hidden="true"><svg class="cloud a" viewBox="0 0 200 80"><path d="M30 70a24 24 0 0 1 2-48 38 38 0 0 1 70-8 30 30 0 0 1 50 14 21 21 0 0 1 14 42Z"/></svg><svg class="cloud b" viewBox="0 0 200 80"><path d="M30 70a24 24 0 0 1 2-48 38 38 0 0 1 70-8 30 30 0 0 1 50 14 21 21 0 0 1 14 42Z"/></svg><svg class="cloud c" viewBox="0 0 200 80"><path d="M30 70a24 24 0 0 1 2-48 38 38 0 0 1 70-8 30 30 0 0 1 50 14 21 21 0 0 1 14 42Z"/></svg>${[...Array(9)].map((_, i) => `<svg class="tw" viewBox="0 0 24 24" style="left:${(i * 41 + 6) % 96}%;top:${(i * 29 + 8) % 62}%;--w:${(i * .7).toFixed(1)}s;width:${9 + i % 4 * 5}px">${SHAPES[2]}</svg>`).join('')}</div>
<div class="htext"><h1>${greeting()}، ${esc(state.name)}!</h1><p>${line}</p>
<div class="acts"><a class="btn big" href="#l/${go.id}">${last ? 'ادامه بده' : 'شروع کنیم'}<small>${esc(go.c.title)}: ${esc(go.title)}</small></a><button class="btn soft" data-act="quick">${I('spark')} ۵ تمرین سریع</button></div></div>
<button class="pet" data-act="pet" aria-label="ماهک را نوازش کن">${moon(todayN >= 5 ? 'cheer' : new Date().getHours() >= 23 || new Date().getHours() < 5 ? 'sleep' : 'happy', 'xl')}</button></section>
<section class="today"><div class="panel full"><div class="ph">${phase(t.p, 64, 'پیشرفت کل')}</div><div><h2>ماهِ من</h2>${bar(t.p, 'پیشرفت کل')}<p>${fa(t.d)} درس کامل از ${fa(META.size)} درس · ${fa(t.s)} تمرین از ${fa(TOTAL_EX)}</p></div></div>
<div class="panel"><div><h2>این هفته</h2>${week()}<p>${todayN ? `امروز ${fa(todayN)} تمرین حل کردی.` : 'امروز هنوز ستاره‌ای روشن نشده.'}${streak() > 1 ? ` ${fa(streak())} روز پشت‌سرهم!` : ''}</p></div></div>
<a class="panel link" href="#review"><div><h2>${w ? `${fa(w)} تمرین برای مرور` : 'چیزی برای مرور نیست'}</h2><p>${w ? 'اشتباه‌ها را دوباره حل کن تا از این فهرست پاک شوند.' : 'هر تمرینی که اول غلط جواب بدهی، برای مرور اینجا می‌آید.'}</p></div></a></section>
${courseGroups()}`;
}
function coursesPage() {
  return `<div class="head"><h1>درس‌ها</h1><label class="find">${I('search')}<input id="find" type="search" placeholder="دنبال چه درسی می‌گردی؟ مثلاً کسر، یاخته، فعل" aria-label="جست‌وجو در درس‌ها" autocomplete="off"></label></div><div id="found">${courseGroups()}</div>`;
}
function found(q) {
  const t = norm(q); if (t.length < 2) return courseGroups();
  const hits = [...META.values()].filter(l => norm(l.title + ' ' + l.chapter + ' ' + l.c.title).includes(t)).slice(0, 60);
  return hits.length ? `<div class="list">${hits.map(l => lessonRow(l, true)).join('')}</div>` : bubble('think', `<p>با «${esc(q)}» درسی پیدا نکردم. یک کلمهٔ کوتاه‌تر بنویس.</p>`);
}

/* ---------- course ---------- */
const lessonRow = (l, showC) => { const m = META.get(l.id), s = solvedIn(l.id); return `<a class="row ${m.c.color} ${isDone(l.id) ? 'done' : ''}" href="#l/${l.id}">${phase(s / m.n, 40, `${fa(s)} از ${fa(m.n)} تمرین`)}<span><strong>${rich(l.title)}</strong><small>${showC ? esc(m.c.title) + ' · ' : ''}${s ? `${fa(s)} از ${fa(m.n)} تمرین` : `${fa(m.n)} تمرین`}</small></span>${state.marks.includes(l.id) ? I('bookmark', 'mk') : ''}${I('chevron', 'go')}</a>`; };
function coursePage(c, full) {
  const t = courseStats(c), n = nextIn(c), ch = []; for (const l of c.lessons) { const x = ch.at(-1); x && x[0] === l.chapter ? x[1].push(l) : ch.push([l.chapter, [l]]); }
  return `<nav class="crumb"><a href="#courses">درس‌ها</a></nav>
<section class="chead ${c.color}"><span class="tile xl">${I(c.icon)}</span><div><h1>${esc(c.title)}</h1><p>${esc(c.description)}</p>${bar(t.p, 'پیشرفت ' + c.title)}<p class="sm">${fa(t.done)} از ${fa(c.lessons.length)} درس کامل شده</p><div class="acts"><a class="btn" href="#l/${n.id}">${t.s ? 'ادامهٔ درس' : 'اولین درس'}</a><button class="btn soft" data-act="quick" data-c="${c.id}">${I('spark')} تمرین از این کتاب</button></div></div></section>
<div class="path ${c.color}">${ch.map(([title, ls]) => `<section class="chap"><h2>${rich(title)}</h2><div class="list">${ls.map(l => lessonRow(l)).join('')}</div></section>`).join('')}</div>
<details class="map"><summary>${I('book')} این درس‌ها کجای کتاب مدرسه‌اند؟</summary><p>«${esc(c.sourceBook)}»؛ شماره‌ها، صفحهٔ چاپ‌شده روی کتاب خودت هستند.</p><div class="scroll"><table><thead><tr><th>بخش کتاب</th><th>صفحه</th><th>درس‌های سایت</th></tr></thead><tbody>${full.units.filter(u => u.lessonIds?.length).map(u => `<tr><td>${rich(u.title)}</td><td>${fa(u.bookPages[0])} تا ${fa(u.bookPages[1])}</td><td>${u.lessonIds.map(i => META.has(i) ? `<a href="#l/${i}">${rich(META.get(i).title)}</a>` : '').join('، ')}</td></tr>`).join('')}</tbody></table></div></details>`;
}

/* ---------- lesson ---------- */
const STEPS = [['learn', 'یاد بگیر', 'bulb'], ['example', 'با هم حل کنیم', 'pen'], ['drill', 'تمرین کن', 'star'], ['self', 'خودت را بسنج', 'flower']];
function visual(v) {
  if (!v) return '';
  const it = v.items.map((x, i) => `<li style="--i:${i}">${v.kind === 'flow' || v.kind === 'cycle' ? `<b class="num">${fa(i + 1)}</b>` : ''}<strong>${rich(x.label)}</strong><span>${rich(x.text)}</span></li>`).join('');
  return `<figure class="vis ${v.kind}"><h3>${rich(v.title)}</h3><ul>${it}</ul>${v.kind === 'cycle' ? '<p class="loop">و دوباره از شمارهٔ ۱</p>' : ''}${v.caption ? `<figcaption>${rich(v.caption)}</figcaption>` : ''}</figure>`;
}
function tabLearn(l) {
  const half = Math.min(2, l.body.length), para = a => a.map(p => `<p>${rich(p)}</p>`).join('');
  return `${bubble('think', `<p class="hook">${rich(l.hook)}</p>`)}<article class="text">${para(l.body.slice(0, half))}${l.visualSVG ? `<figure class="pic">${l.visualSVG}</figure>` : ''}${l.visualSVG2 ? `${para(l.body.slice(half, -1))}<figure class="pic">${l.visualSVG2}</figure>${para(l.body.slice(-1))}` : para(l.body.slice(half))}</article>${visual(l.visual)}${l.lab ? labHTML(l.lab) : ''}
<section class="keys"><h3>یادت بماند</h3><ul>${(l.keyPoints || []).map(k => `<li>${rich(k)}</li>`).join('')}</ul></section>
<section class="trap"><h3>اشتباه رایج</h3><p class="no">${rich(l.misconception.wrong)}</p><p>${rich(l.misconception.why)}</p><p class="yes">${rich(l.misconception.right)}</p></section>`;
}
let shown = {};
function tabExample(l) {
  return `<p class="lead">اول خودت فکر کن، بعد قدم بعدی را باز کن.</p>${l.workedExamples.map((w, i) => { const k = shown[l.id + i] ?? 1, n = w.steps.length, all = k > n; return `<section class="we" id="we${i}"><h3>${rich(w.title)}</h3><ol>${w.steps.slice(0, k).map(s => `<li>${rich(s)}</li>`).join('')}</ol>${all ? `<p class="ans"><b>جواب</b>${rich(w.answer)}</p>` : `<div class="acts"><button class="btn" data-act="step" data-i="${i}">${k === n ? 'جواب را ببین' : 'قدم بعدی'}</button><button class="btn soft" data-act="stepall" data-i="${i}">همه را نشان بده</button></div>`}</section>`; }).join('')}`;
}
function tabDrill(l) {
  return `<p class="lead">${fa(l.exercises.length)} تمرین، از آسان تا چالش. اگر گیر کردی، راهنما را بزن.</p>${l.exercises.map((q, i) => exHTML('L', l.id, q, i)).join('')}<div id="fin">${isDone(l.id) ? finish(l) : ''}</div>`;
}
const around = lid => { const c = courseOf(lid), i = c.lessons.findIndex(l => l.id === lid); return { c, i, prev: c.lessons[i - 1], next: c.lessons[i + 1] }; };
function finish(l) { const { c, next } = around(l.id); return `<section class="fin ${c.color}">${moon('cheer')}<div><h3>این درس کامل شد!</h3><p>همهٔ تمرین‌های «${rich(l.title)}» را حل کردی.</p>${next ? `<a class="btn" href="#l/${next.id}">درس بعدی: ${rich(next.title)}</a>` : `<a class="btn" href="#c/${c.id}">برگشت به ${esc(c.title)}</a>`}</div></section>`; }
function tabSelf(l) {
  return `<section class="self"><h3>روی کاغذ یا با صدای بلند انجام بده</h3><p>${rich(l.task)}</p><label for="note">یادداشت من</label><textarea id="note" data-note="${l.id}" rows="5" dir="auto" placeholder="جواب یا نکته‌هایت را اینجا بنویس؛ خودش ذخیره می‌شود.">${esc(state.notes[l.id] || '')}</textarea><small id="saved" role="status"></small>
<details class="model"><summary>حالا با جواب نمونه مقایسه کن</summary><p>${rich(l.modelAnswer)}</p></details></section>
<p class="src">${I('book')} در کتاب مدرسه: «${rich(l.source.unit)}»، صفحهٔ ${fa(l.source.bookPages[0])}${l.source.bookPages[1] !== l.source.bookPages[0] ? ' تا ' + fa(l.source.bookPages[1]) : ''}. تمرین‌های خود کتاب را هم حل کن.</p>`;
}
function lessonPage(l, tab) {
  const { c, i, prev, next } = around(l.id), ti = STEPS.findIndex(s => s[0] === tab);
  voice(l.id);
  const marked = state.marks.includes(l.id);
  const body = [tabLearn, tabExample, tabDrill, tabSelf][ti](l);
  const fwd = ti < 3 ? `<a class="btn" href="#l/${l.id}/${STEPS[ti + 1][0]}">${STEPS[ti + 1][1]}</a>` : next ? `<a class="btn" href="#l/${next.id}">درس بعدی</a>` : `<a class="btn" href="#c/${c.id}">پایان کتاب</a>`;
  const back = ti > 0 ? `<a class="btn soft" href="#l/${l.id}/${STEPS[ti - 1][0]}">${STEPS[ti - 1][1]}</a>` : prev ? `<a class="btn soft" href="#l/${prev.id}">درس قبلی</a>` : '<span></span>';
  return `<div class="lesson ${c.color}"><nav class="crumb"><a href="#courses">درس‌ها</a><a href="#c/${c.id}">${esc(c.title)}</a><span>${rich(l.chapter)}</span></nav>
<header class="lhead"><div><h1>${rich(l.title)}</h1><p>${rich(l.goal)}</p></div><button class="round ${marked ? 'on' : ''}" data-act="mark" data-id="${l.id}" aria-pressed="${marked}" aria-label="نشان کردن این درس">${I('bookmark')}</button></header>
<nav class="steps" aria-label="مرحله‌های درس">${STEPS.map(([k, t, ic], j) => `<a href="#l/${l.id}/${k}" ${j === ti ? 'aria-current="step"' : ''}>${I(ic)}<span>${t}</span>${k === 'drill' ? `<small id="cnt">${fa(solvedIn(l.id))}/${fa(l.exercises.length)}</small>` : ''}</a>`).join('')}</nav>
<div class="tab">${body}</div><div class="nextbar">${back}${fwd}</div></div>`;
}

/* ---------- exercises ---------- */
const ES = {}; // live state of each exercise card
const keyOf = (mode, lid, qid) => `${mode}_${lid}_${qid}`;
function est(mode, lid, q) {
  const k = keyOf(mode, lid, q.id);
  return ES[k] ??= { tries: 0, picked: [], val: '', hint: false, shown: false, solved: mode === 'L' && !!state.ans[lid]?.[q.id] };
}
const CHEERS = ['آفرین!', 'درخشیدی!', 'عالی بود!', 'همینه!', 'چه دقتی!', 'ماهی تو!'];
function exHTML(mode, lid, q, i) {
  const s = est(mode, lid, q), k = keyOf(mode, lid, q.id), end = s.solved || s.shown;
  const num = q.type === 'input' && q.answers.some(a => /^[\d۰-۹]+$/.test(a.trim()));
  const ar = q.type === 'input' ? ['ة', 'أ', 'إ', 'ؤ', 'ئ', 'ى', 'ء'].filter(ch => q.answers.some(a => a.includes(ch))) : [];
  let mid;
  if (q.type === 'choice') mid = `<div class="opts">${q.options.map((o, j) => { const cls = end && j === q.correct ? 'right' : s.picked.includes(j) ? 'wrong' : ''; return `<button class="opt ${cls}" data-act="pick" data-k="${k}" data-j="${j}" ${end || s.picked.includes(j) ? 'disabled' : ''}><span class="dot">${cls === 'right' ? '✓' : cls === 'wrong' ? '✕' : fa(j + 1)}</span><span>${rich(o)}</span></button>`; }).join('')}</div>`;
  else mid = `<form class="inp" data-k="${k}"><input name="v" dir="auto" autocomplete="off" autocapitalize="off" spellcheck="false" ${num ? 'inputmode="text"' : ''} aria-label="جواب تو" placeholder="جواب را بنویس" value="${esc(end ? (s.solved && s.val) || plain(q.answers[0]) : s.val)}" ${end ? 'disabled' : ''}>${end ? '' : '<button class="btn" type="submit">بررسی</button>'}${!end && ar.length ? `<div class="keysx">${ar.map(ch => `<button type="button" data-act="chr" data-ch="${ch}">${ch}</button>`).join('')}</div>` : ''}</form>`;
  let fb = '';
  if (s.solved) fb = `<div class="fb ok" role="status"><b>${s.fresh ? CHEERS[(lid.length + q.id.charCodeAt(1) + s.tries) % CHEERS.length] : 'این را قبلاً حل کرده‌ای.'}</b><p>${rich(q.explanation)}</p></div>`;
  else if (s.shown) fb = `<div class="fb see" role="status"><b>جواب این است${q.type === 'input' ? `: ${rich(q.answers[0])}` : ''}</b><p>${rich(q.explanation)}</p></div>`;
  else if (s.tries) fb = `<div class="fb no" role="status"><b>هنوز نه؛ یک بار دیگر نگاه کن.</b><p>${rich(q.hint)}</p></div>`;
  else if (s.hint) fb = `<div class="fb hint" role="status"><b>راهنما</b><p>${rich(q.hint)}</p></div>`;
  const acts = end ? (mode === 'L' ? `<button class="lnk" data-act="again" data-k="${k}">دوباره حل می‌کنم</button>` : '') : `${s.hint || s.tries ? '' : `<button class="lnk" data-act="hint" data-k="${k}">${I('bulb')} راهنما می‌خواهم</button>`}${s.tries > 1 ? `<button class="lnk" data-act="show" data-k="${k}">جواب را نشان بده</button>` : ''}`;
  return `<section class="ex" id="${k}"><div class="exh"><b>${fa(i + 1)}</b><span class="lv lv${LEVELS.indexOf(q.level)}">${q.level}</span></div><h3>${rich(q.prompt)}</h3>${mid}${fb}<div class="exa">${acts}</div></section>`;
}
const findQ = k => { const [mode, lid, qid] = k.split('_'); const l = lessonOf(lid); return { mode, lid, l, q: l.exercises.find(x => x.id === qid), i: mode === 'L' ? l.exercises.findIndex(x => x.id === qid) : sess.i }; };
function redraw(k, anim) {
  const { mode, lid, l, q, i } = findQ(k); voice(lid);
  const old = document.getElementById(k); if (!old) return; old.outerHTML = exHTML(mode, lid, q, i);
  const el = document.getElementById(k); if (anim) el.classList.add(anim);
  if (mode === 'L') { const c = $('#cnt'); if (c) c.textContent = `${fa(solvedIn(lid))}/${fa(l.exercises.length)}`; } else sessBar();
  return el;
}
function answer(k, v) {
  const { mode, lid, l, q } = findQ(k), s = est(mode, lid, q), wk = `${lid}/${q.id}`;
  s.val = typeof v === 'string' ? v : '';
  if (isRight(q, v)) {
    const was = isDone(lid), first = s.tries === 0;
    s.solved = s.fresh = true; state.days[today()] = (state.days[today()] || 0) + 1;
    (state.ans[lid] ??= {})[q.id] = s.tries + 1;
    if (mode !== 'L' && first && !s.hint) delete state.wrong[wk]; if (mode !== 'L') delete ES[keyOf('L', lid, q.id)];
    save(); if (mode !== 'L') sess.ok[sess.i] = first;
    const el = redraw(k, 'pop'); burst(el?.querySelector('.right, .inp'));
    if (mode === 'L' && !was && isDone(lid)) { const f = $('#fin'); f.innerHTML = finish(l); setTimeout(() => { burst(f, true); f.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'center' }); }, 900); }
  } else {
    s.tries++; if (typeof v === 'number') s.picked.push(v);
    state.wrong[wk] = (state.wrong[wk] || 0) + 1; save(); if (mode !== 'L') sess.ok[sess.i] = false;
    if (q.type === 'choice' && s.picked.length >= q.options.length - 1) s.shown = true;
    const el = redraw(k, 'wob'); el?.querySelector('input:not([disabled])')?.focus();
  }
}

/* ---------- practice + review sessions ---------- */
let sess = null; const pick = { c: new Set(), lv: 'all', n: 10 };
function practicePage() {
  if (!pick.c.size) pick.c.add(state.last ? courseOf(state.last).id : 1);
  return `<div class="head"><h1>اتاق تمرین</h1></div>${bubble('happy', '<p>چند کتاب را انتخاب کن تا از همه‌شان قاطی تمرین بسازم.</p>')}
<section class="set"><h2>از کدام کتاب‌ها؟</h2><div class="chips">${COURSES.map(c => `<button class="chip ${c.color}" data-act="pc" data-c="${c.id}" aria-pressed="${pick.c.has(c.id)}">${I(c.icon)}${esc(c.title)}</button>`).join('')}</div>
<h2>چقدر سخت؟</h2><div class="chips">${[['all', 'قاطی'], ...LEVELS.map(x => [x, x])].map(([v, t]) => `<button class="chip" data-act="pl" data-v="${v}" aria-pressed="${pick.lv === v}">${t}</button>`).join('')}</div>
<h2>چند تا؟</h2><div class="chips">${[5, 10, 20].map(n => `<button class="chip" data-act="pn" data-v="${n}" aria-pressed="${pick.n === n}">${fa(n)} تمرین</button>`).join('')}</div><button class="btn big" data-act="start">شروع تمرین</button></section>`;
}
async function startPractice(cids, lv, n, title) {
  await Promise.all(cids.map(loadCourse));
  let pool = cids.flatMap(id => FULL[id].lessons.flatMap(l => l.exercises.filter(q => lv === 'all' || q.level === lv).map(q => [l.id, q.id])));
  const fresh = pool.filter(([l, q]) => !state.ans[l]?.[q]), old = pool.filter(([l, q]) => state.ans[l]?.[q]);
  let items = [...shuffle(fresh), ...shuffle(old)].slice(0, n);
  if (lv === 'all') items.sort((a, b) => LEVELS.indexOf(lessonOf(a[0]).exercises.find(q => q.id === a[1]).level) - LEVELS.indexOf(lessonOf(b[0]).exercises.find(q => q.id === b[1]).level));
  begin('P', items, title);
}
function begin(mode, items, title) { if (!items.length) return toast('تمرینی پیدا نشد.'); for (const k of Object.keys(ES)) if (!k.startsWith('L_')) delete ES[k]; sess = { mode, items, title, i: 0, ok: [] }; if (location.hash === '#play') render(); else location.hash = 'play'; }
function sessBar() { const n = sess.items.length, s = est(sess.mode, sess.items[sess.i][0], currentQ()), e = s.solved || s.shown; const b = $('#nx'); if (b) { b.disabled = !e; b.textContent = sess.i + 1 < n ? 'تمرین بعدی' : 'دیدن نتیجه'; } const d = $('#dots'); if (d) d.innerHTML = dots(); }
const currentQ = () => lessonOf(sess.items[sess.i][0]).exercises.find(q => q.id === sess.items[sess.i][1]);
const dots = () => sess.items.map((_, j) => `<i class="${sess.ok[j] === true ? 'y' : sess.ok[j] === false ? 'n' : ''} ${j === sess.i ? 'now' : ''}"></i>`).join('');
function playPage() {
  if (!sess) return practicePage();
  const n = sess.items.length;
  if (sess.i >= n) {
    const ok = sess.ok.filter(x => x === true).length, p = ok / n;
    return `<section class="result">${moon(p >= .6 ? 'cheer' : 'happy', 'xl')}<h1>${fa(ok)} از ${fa(n)} در اولین تلاش</h1><p>${p >= .9 ? 'فوق‌العاده! این بخش را خیلی خوب بلدی.' : p >= .6 ? 'خیلی خوب بود. آن چند تای سخت را یک بار دیگر مرور کن.' : 'شروع خوبی بود. درسش را یک بار بخوان و دوباره امتحان کن؛ همین‌طور یاد می‌گیریم.'}</p><div class="dots">${dots()}</div><div class="acts"><button class="btn" data-act="replay">یک دور دیگر</button><a class="btn soft" href="#review">مرور اشتباه‌ها</a><a class="btn soft" href="#home">خانه</a></div></section>`;
  }
  const [lid] = sess.items[sess.i], m = META.get(lid), q = currentQ(), s = est(sess.mode, lid, q); voice(lid);
  return `<div class="play ${m.c.color}"><div class="head"><h1>${esc(sess.title)}</h1><a class="lnk" href="#${sess.mode === 'R' ? 'review' : 'practice'}">پایان</a></div><div class="dots" id="dots">${dots()}</div><p class="from">${esc(m.c.title)} · <a href="#l/${lid}">${rich(m.title)}</a></p>${exHTML(sess.mode, lid, q, sess.i)}<div class="nextbar"><span></span><button class="btn" id="nx" data-act="next" ${s.solved || s.shown ? '' : 'disabled'}>${sess.i + 1 < n ? 'تمرین بعدی' : 'دیدن نتیجه'}</button></div></div>`;
}
function reviewPage() {
  const ks = Object.keys(state.wrong), by = {}; for (const k of ks) (by[k.split('/')[0]] ??= []).push(k);
  if (!ks.length) return `<div class="head"><h1>مرور اشتباه‌ها</h1></div>${bubble('cheer', '<p>هیچ اشتباهی برای مرور نداری! هر تمرینی که اول غلط جواب بدهی، اینجا می‌آید تا دوباره حلش کنی.</p><a class="btn" href="#practice">برو به اتاق تمرین</a>', 'col')}`;
  return `<div class="head"><h1>مرور اشتباه‌ها</h1><button class="btn" data-act="rev">مرور ${fa(Math.min(ks.length, 15))} تمرین</button></div>${bubble('happy', '<p>اشتباه‌ها بهترین معلم‌اند. هر کدام را اینجا در اولین تلاش درست حل کنی، از فهرست پاک می‌شود.</p>')}
<div class="list">${Object.entries(by).map(([lid, a]) => { const m = META.get(lid); return `<div class="row ${m.c.color}"><span class="tile">${I(m.c.icon)}</span><span><strong>${rich(m.title)}</strong><small>${esc(m.c.title)} · ${fa(a.length)} تمرین</small></span><button class="btn soft sm" data-act="rev" data-l="${lid}">حل کن</button></div>`; }).join('')}</div>`;
}
async function startReview(lid) {
  let items = Object.entries(state.wrong).filter(([k]) => !lid || k.startsWith(lid + '/')).sort((a, b) => b[1] - a[1]).slice(0, 15).map(([k]) => k.split('/'));
  await Promise.all([...new Set(items.map(([l]) => courseOf(l).id))].map(loadCourse));
  items = items.filter(([l, q]) => lessonOf(l)?.exercises.some(x => x.id === q)); begin('R', items, 'مرور اشتباه‌ها');
}

/* ---------- notebook, settings ---------- */
function notesPage() {
  const n = Object.entries(state.notes).filter(([, v]) => v.trim()), mk = state.marks, fr = state.free;
  const when = d => { try { return new Date(d).toLocaleDateString('fa-IR', { month: 'long', day: 'numeric' }); } catch { return ''; } };
  return `<div class="head"><h1>دفترچهٔ من</h1></div>
<section class="grp freebox"><h2>یادداشت تازه</h2><textarea id="freenew" class="note" rows="4" dir="auto" placeholder="هر چیزی دوست داری اینجا بنویس: یک نکته، یک سؤال، یک برنامه…"></textarea>
<div class="acts"><button class="btn" data-act="freeadd">ذخیرهٔ یادداشت</button></div></section>
${fr.length ? `<section class="grp"><h2>یادداشت‌های من</h2><div class="frees">${fr.map(x => `<div class="free card"><small>${esc(when(x.d))}</small><textarea class="note" data-free="${esc(x.id)}" rows="3" dir="auto">${esc(x.t)}</textarea><button class="round sm" data-act="freedel" data-id="${esc(x.id)}" aria-label="پاک کردن این یادداشت">${I('close') || '×'}</button></div>`).join('')}</div><small id="saved" role="status"></small></section>` : ''}
${!n.length && !mk.length && !fr.length ? bubble('think', '<p>اینجا دفترچهٔ خودت است. بالا هر چیزی خواستی بنویس. یادداشت‌هایی که توی درس‌ها (بخش «خودت را بسنج») می‌نویسی و درس‌هایی که نشان می‌کنی هم همین‌جا می‌آیند.</p>') : ''}
${mk.length ? `<section class="grp"><h2>درس‌های نشان‌شده</h2><div class="list">${mk.map(i => lessonRow(META.get(i), true)).join('')}</div></section>` : ''}
${n.length ? `<section class="grp"><h2>یادداشت‌های درس‌ها</h2><div class="notes">${n.map(([i, v]) => `<a class="note ${META.get(i).c.color}" href="#l/${i}/self"><strong>${rich(META.get(i).title)}</strong><p>${esc(v.slice(0, 220))}${v.length > 220 ? '…' : ''}</p></a>`).join('')}</div></section>` : ''}`;
}
function settingsPage() {
  const opt = (a, v, t, on) => `<button class="chip" data-act="${a}" data-v="${v}" aria-pressed="${on}">${t}</button>`;
  return `<div class="head"><h1>تنظیمات</h1></div><section class="set"><label for="nm"><h2>صدایت کنم...</h2></label><input id="nm" class="txt" maxlength="24" value="${esc(state.name)}" autocomplete="off">
<h2>رنگ صفحه</h2><div class="chips">${opt('th', 'auto', 'مثل گوشی', state.theme === 'auto')}${opt('th', 'light', 'روشن', state.theme === 'light')}${opt('th', 'dark', 'تاریک', state.theme === 'dark')}</div>
<h2>حرکت‌ها</h2><div class="chips">${opt('calm', '0', 'قلب و ستارهٔ متحرک', !state.calm)}${opt('calm', '1', 'آرام و بی‌حرکت', state.calm)}</div>
<h2>نسخهٔ پشتیبان</h2><p>پیشرفت تو فقط در همین مرورگر است. برای بردن آن به دستگاه دیگر، فایل را ذخیره و آنجا باز کن.</p><div class="acts"><button class="btn soft" data-act="export">${I('download')} ذخیرهٔ فایل</button><label class="btn soft">${I('upload')} باز کردن فایل<input id="imp" type="file" accept="application/json,.json" hidden></label></div>
<h2>شروع از صفر</h2><details class="model"><summary>پاک کردن همهٔ پیشرفت</summary><p>همهٔ تمرین‌های حل‌شده، یادداشت‌ها و نشان‌ها پاک می‌شوند و برنمی‌گردند.</p><button class="btn danger" data-act="wipe">بله، همه را پاک کن</button></details></section>`;
}

/* ---------- router ---------- */
let token = 0, lastRoute = '';
async function render() {
  const my = ++token; let h = decodeURIComponent(location.hash.slice(1)) || 'home';
  let m = h.match(/^course\/(\d+)(?:\/(\d+))?$/); // links of the first version
  if (m) { const id = `${m[1]}-${m[2] || 1}`; history.replaceState(null, '', '#' + (h = META.has(id) && m[2] ? `l/${id}` : `c/${m[1]}`)); }
  const [r, a, b] = h.split('/'); let body, cls = '', route = r, title = 'نیلای';
  speakable = code = false;
  try {
    if (r === 'c' || r === 'l') {
      const c = r === 'c' ? COURSES.find(x => x.id === Number(a)) : META.get(a)?.c;
      if (!c || (r === 'l' && !META.has(a))) { location.replace('#courses'); return; }
      if (!FULL[c.id]) paint(route, `<div class="load">${moon('happy')}<p>دارم کتاب «${esc(c.title)}» را می‌آورم...</p></div>`);
      const full = await loadCourse(c.id); if (my !== token) return;
      if (r === 'c') { body = coursePage(c, full); title = c.title; }
      else { const tab = STEPS.some(s => s[0] === b) ? b : 'learn'; state.last = a; save(); body = lessonPage(lessonOf(a), tab); title = META.get(a).title; }
    } else if (r === 'courses') { body = coursesPage(); title = 'درس‌ها'; }
    else if (r === 'practice') { body = practicePage(); title = 'تمرین'; }
    else if (r === 'play') { body = playPage(); route = sess?.mode === 'R' ? 'review' : 'practice'; title = 'تمرین'; }
    else if (r === 'review') { body = reviewPage(); title = 'مرور'; }
    else if (r === 'notes') { body = notesPage(); title = 'دفترچه'; }
    else if (r === 'settings') { body = settingsPage(); title = 'تنظیمات'; }
    else { body = home(); route = 'home'; }
  } catch (err) {
    if (my !== token) return; console.error(err);
    body = bubble('sad', `<p>این صفحه باز نشد. اینترنت را نگاه کن و دوباره بزن.</p><button class="btn" data-act="retry">دوباره</button>`);
  }
  document.title = title === 'نیلای' ? 'نیلای | ماهِ کوچک هفتمی' : `${plain(title)} | نیلای`;
  const same = r === 'l' && lastRoute.startsWith(`l/${a}`), keep = h === lastRoute, go = () => {
    paint(route, body, cls);
    if (r === 'l') initLabs();
    if (!keep) { if (same) { const s = $('.steps'); if (scrollY > s.offsetTop - 70) scrollTo(0, s.offsetTop - 70); } else scrollTo(0, 0); }
  };
  if (document.startViewTransition && !reduced() && !keep && !document.hidden) { const t = document.startViewTransition(go); for (const x of [t.ready, t.finished, t.updateCallbackDone]) x.catch(() => {}); } else go();
  lastRoute = h;
}
function paint(route, body, cls) { $('#app').innerHTML = shell(route, body, cls); }

/* ---------- events ---------- */
document.addEventListener('click', async ev => {
  const b = ev.target.closest('[data-act],[data-action]'); if (!b) return;
  if (b.dataset.action) return labAction(b.dataset.action, b);
  const d = b.dataset, keep = () => { lastRoute = decodeURIComponent(location.hash.slice(1)) || 'home'; render(); };
  switch (d.act) {
    case 'theme': state.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; save(); applyTheme(); keep(); break;
    case 'th': state.theme = d.v; save(); applyTheme(); keep(); break;
    case 'calm': state.calm = d.v === '1'; save(); applyTheme(); keep(); break;
    case 'pet': { const s = b.querySelector('.moon'); b.innerHTML = moon('cheer', 'xl hop'); burst(b); if (s) setTimeout(() => { if (b.isConnected) b.innerHTML = moon('happy', 'xl'); }, 2200); break; }
    case 'pick': answer(d.k, Number(d.j)); break;
    case 'hint': { const { mode, lid, q } = findQ(d.k); est(mode, lid, q).hint = true; redraw(d.k); break; }
    case 'show': { const { mode, lid, q } = findQ(d.k); est(mode, lid, q).shown = true; redraw(d.k); break; }
    case 'again': { const { mode, lid, q } = findQ(d.k); ES[d.k] = { tries: 0, picked: [], val: '', hint: false, shown: false, solved: false }; est(mode, lid, q); redraw(d.k); break; }
    case 'chr': { const i = b.closest('form').v, p = i.selectionStart ?? i.value.length; i.setRangeText(d.ch, p, i.selectionEnd ?? p, 'end'); i.focus(); break; }
    case 'step': case 'stepall': { const lid = location.hash.split('/')[1], l = lessonOf(lid), k = lid + d.i; shown[k] = d.act === 'step' ? (shown[k] ?? 1) + 1 : 99; voice(lid); $('.tab').innerHTML = tabExample(l); $(`#we${d.i} li:last-child`)?.classList.add('rise'); break; }
    case 'freeadd': { const t = $('#freenew'); const v = t && t.value.trim(); if (!v) { toast('اول چیزی بنویس.'); break; } state.free.unshift({ id: String(Date.now()), t: v, d: Date.now() }); toast(save() ? 'یادداشت ذخیره شد.' : 'ذخیره نشد.'); burst(b); keep(); break; }
    case 'freedel': { if (!confirm('این یادداشت پاک شود؟')) break; state.free = state.free.filter(x => x.id !== d.id); save(); keep(); break; }
    case 'mark': { const on = state.marks.includes(d.id); state.marks = on ? state.marks.filter(x => x !== d.id) : [...state.marks, d.id]; save(); b.classList.toggle('on', !on); b.setAttribute('aria-pressed', !on); if (!on) burst(b); toast(on ? 'نشان برداشته شد.' : 'به دفترچه‌ات اضافه شد.'); break; }
    case 'say': if ('speechSynthesis' in window) { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(b.textContent); u.lang = 'en-US'; u.rate = .85; speechSynthesis.speak(u); } break;
    case 'pc': { const c = Number(d.c); pick.c.has(c) ? pick.c.size > 1 && pick.c.delete(c) : pick.c.add(c); b.setAttribute('aria-pressed', pick.c.has(c)); break; }
    case 'pl': pick.lv = d.v; $$('[data-act=pl]').forEach(x => x.setAttribute('aria-pressed', x === b)); break;
    case 'pn': pick.n = Number(d.v); $$('[data-act=pn]').forEach(x => x.setAttribute('aria-pressed', x === b)); break;
    case 'start': case 'quick': case 'rev': case 'replay': b.disabled = true;
      try {
        if (d.act === 'start') await startPractice([...pick.c], pick.lv, pick.n, 'تمرین');
        else if (d.act === 'quick') { const c = Number(d.c) || (state.last ? courseOf(state.last).id : 1); await startPractice([c], 'all', d.c ? 10 : 5, courseOf(c).title); }
        else if (d.act === 'rev') await startReview(d.l);
        else if (sess.mode === 'R') Object.keys(state.wrong).length ? await startReview() : (location.hash = 'review');
        else begin('P', shuffle(sess.items), sess.title);
      } catch (e) { console.error(e); toast('اینترنت وصل نیست؟ دوباره امتحان کن.'); } finally { b.disabled = false; } break;
    case 'next': sess.i++; keep(); scrollTo(0, 0); if (sess.i >= sess.items.length && sess.ok.filter(Boolean).length / sess.items.length >= .6) setTimeout(() => burst($('.result'), true), 350); break;
    case 'retry': keep(); break;
    case 'export': { const u = URL.createObjectURL(new Blob([JSON.stringify(state)], { type: 'application/json' })), l = document.createElement('a'); l.href = u; l.download = `nilay-${today()}.json`; l.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); break; }
    case 'wipe': state = { ...blank(), name: state.name, theme: state.theme, calm: state.calm }; for (const k in ES) delete ES[k]; save(); toast('همه‌چیز از نو شروع شد.'); location.hash = 'home'; break;
  }
});
document.addEventListener('submit', ev => { const f = ev.target.closest('.inp'); if (!f) return; ev.preventDefault(); const v = f.v.value; if (!v.trim()) return f.v.focus(); answer(f.dataset.k, v); });
let noteT = 0; document.addEventListener('input', ev => {
  const t = ev.target;
  if (t.dataset.free) { const x = state.free.find(y => y.id === t.dataset.free); if (x) { x.t = t.value; clearTimeout(noteT); noteT = setTimeout(() => { noteT = 0; const s = $('#saved'); const ok = save(); if (s) s.textContent = ok ? 'ذخیره شد' : 'ذخیره نشد'; }, 400); } }
  else if (t.dataset.note) { state.notes[t.dataset.note] = t.value; if (!t.value.trim()) delete state.notes[t.dataset.note]; clearTimeout(noteT); noteT = setTimeout(() => { noteT = 0; const s = $('#saved'); const ok = save(); if (s) s.textContent = ok ? 'ذخیره شد' : 'ذخیره نشد'; }, 400); }
  else if (t.id === 'find') $('#found').innerHTML = found(t.value);
  else if (t.id === 'nm') { state.name = t.value.trim() || 'نیلای'; save(); }
  else if (t.type === 'range') initLabs();
});
document.addEventListener('change', async ev => {
  if (ev.target.id !== 'imp') return; const f = ev.target.files[0]; if (!f) return;
  try { if (f.size > 6e6) throw 0; state = clean(JSON.parse(await f.text())); for (const k in ES) delete ES[k]; save(); applyTheme(); toast('پیشرفتت برگشت.'); location.hash = 'home'; } catch { toast('این فایل را نشناختم؛ فایل پشتیبان همین سایت را بده.'); }
});
addEventListener('hashchange', render);
addEventListener('pagehide', () => { if (noteT) save(); });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (state.theme === 'auto') { applyTheme(); } });
document.addEventListener('visibilitychange', () => document.documentElement.classList.toggle('hid', document.hidden));
applyTheme(); sky(); render();

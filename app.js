// Opening screen, a company's printers, settings and moving between screens. printers.json lists the printers; viewer.js shows one of them.
const $ = (id) => document.getElementById(id), KEY = 'ebl-hidden', body = document.body;
const list = await fetch('printers.json').then((r) => r.json());
// first: the big picture of a company, then the small ones
const BRANDS = [{ id: 'bambu', name: 'Bambu Lab', first: ['a1mini', 'h2c', 'a1', 'p2s', 'x1c', 'p1p', 'p3c'] }, { id: 'prusa', name: 'Prusa', first: ['mk4s', 'core1p', 'mini', 'xl', 'ht90', 'sl1s', 'oak'] }, { id: 'nostalgia', name: 'פינת הנוסטלגיה', first: [], corner: true }]
  .map((b) => ({ ...b, all: list.filter((p) => (p.brand || 'bambu') === b.id) })).filter((b) => b.all.length);
let hidden = new Set(); try { hidden = new Set(JSON.parse(localStorage.getItem(KEY)) || []); } catch { /* first visit */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify([...hidden])); } catch { /* private window */ } };
const el = (tag, o = {}, ...kids) => { const e = Object.assign(document.createElement(tag), o); e.append(...kids); return e; };
const paint = (e, t) => { for (const k of ['c', 'e', 'a']) e.style.setProperty('--' + k, t[k]); };
const pic = (id, o = {}) => el("img", { className: /^(pi3|mk|mini$|core|xl|sl)/.test(id) ? "or" : "", src: `thumbs/${id}.webp`, alt: '', draggable: false, ...o }), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let co = BRANDS[0];
// our own small emblems: a filament spool, and a nozzle laying glowing layers
const MARK = {
  bambu: '<svg class="mark" viewBox="0 0 64 44" aria-hidden="true"><path class="g" d="M42 33.5C50 35.5 55 31 60 34"/><circle cx="29" cy="22" r="18.5"/><g class="spin"><circle class="d" cx="29" cy="22" r="13.2"/><circle class="d" cx="29" cy="22" r="10.3"/><circle cx="29" cy="22" r="5.4"/><path d="M29 16.6v-3.2M33.7 24.7l2.8 1.6M24.3 24.7l-2.8 1.6"/></g></svg>',
  prusa: '<svg class="mark" viewBox="0 0 64 44" aria-hidden="true"><path class="g" d="M12 41h40"/><path class="g b" d="M14 36.5h36"/><path class="g c" d="M16 32h32"/><g class="noz"><path d="M25 3.5h14v8.5l3 0v5h-20v-5h3zM25 17v4.5l4.5 5.5h5l4.5-5.5V17"/><path class="d" d="M29 3.5v8.5M35 3.5v8.5"/></g></svg>'
};

const mark = (id) => { const t = document.createElement('template'); t.innerHTML = MARK[id] || ''; return t.content; };
function opening() {
  $('tape').hidden = !BRANDS.some((b) => b.corner); $('cos').replaceChildren(...BRANDS.filter((b) => !b.corner).map((b) => {
    const has = (id) => b.all.some((p) => p.id === id), ids = [...new Set([...b.first.filter(has), ...b.all.map((p) => p.id)])], n = b.all.filter((p) => !hidden.has(p.id)).length;
    return el('a', { className: 'co ' + b.id, href: '#' + b.id }, el('div', { className: 'in' }, el('b', { className: 'l' + b.id, textContent: b.name }), mark(b.id), el('span', { textContent: n > 1 ? `${n} מדפסות` : n ? 'מדפסת אחת' : 'לא נבחרו מדפסות' }), pic(ids[0], { className: 'hero' }), el('div', { className: 'minis' }, ...ids.slice(1, 7).map((id) => pic(id)))));
  }));
}
function home() {
  const show = co.all.filter((p) => !hidden.has(p.id)), g = $('grid'); g.toggleAttribute('data-few', show.length > 0 && show.length < 3); $('coname').textContent = co.name; $('coname').className = 'l' + co.id; $('cosm').hidden = !!co.corner; $('up').hidden = BRANDS.length < 2;
  g.replaceChildren(...show.map((p) => { const a = el('a', { className: 'card', href: '#' + p.id }, pic(p.id, { loading: 'lazy' }), el('div', {}, el('b', { textContent: p.name }), el('span', { textContent: `${p.items} פריטים` }))); paint(a, p.theme); return a; }));
  if (!show.length) g.append(el('div', { className: 'empty' }, el('p', { textContent: 'לא נבחרה אף מדפסת להצגה.' }), el('button', { type: 'button', textContent: 'לבחור מדפסות', onclick: openCfg })));
}
const draw = () => { opening(); home(); };

const cfg = $('settings'), every = (l, h) => { for (const p of l) hidden[h ? 'add' : 'delete'](p.id); save(); draw(); const y = $('picks').scrollTop; picks(); $('picks').scrollTop = y; };
function picks() {
  $('picks').replaceChildren(...BRANDS.map((b) => el('section', { id: 'pick-' + b.id }, ...(BRANDS.length < 2 ? [] : [el('div', { className: 'gh' }, el('h3', { className: 'l' + b.id, textContent: b.name }), el('button', { type: 'button', textContent: 'הכול', ariaLabel: 'להציג את כל המדפסות של ' + b.name, onclick: () => every(b.all, false) }), el('button', { type: 'button', textContent: 'אף אחת', ariaLabel: 'להסתיר את כל המדפסות של ' + b.name, onclick: () => every(b.all, true) }))]),
    ...b.all.map((p) => el('label', {}, pic(p.id, { loading: 'lazy' }), el('b', { textContent: p.name }), el('input', { type: 'checkbox', checked: !hidden.has(p.id), onchange: (e) => { hidden[e.target.checked ? 'delete' : 'add'](p.id); save(); draw(); } }))))));
}
let from = null;
function openCfg(e) { from = e?.currentTarget; picks(); cfg.hidden = false; $('picks').scrollTop = 0; if (body.dataset.screen === 'home' && co !== BRANDS[0]) $('picks').scrollTop = $('pick-' + co.id).offsetTop - $('picks').offsetTop; $('done').focus({ preventScroll: true }); }
const closeCfg = () => { cfg.hidden = true; from?.focus?.(); };
for (const b of document.querySelectorAll('.cfg')) b.onclick = openCfg;
$('done').onclick = closeCfg; $('all').onclick = () => every(list, false); $('none').onclick = () => every(list, true);
cfg.onclick = (e) => { if (e.target === cfg) closeCfg(); }; addEventListener('keydown', (e) => { if (e.key === 'Escape' && !cfg.hidden) closeCfg(); });

// sparks fall from the laser cut between the two companies
const sk = $('sparks'), sx = sk.getContext('2d'), sp = []; let raf = 0, last = 0;
function sparks(t) {
  raf = 0; if (body.dataset.screen !== 'open' || document.hidden) return; raf = requestAnimationFrame(sparks); if (t - last < 30) return; const dt = Math.min(.06, (t - last) / 1000); last = t;
  const d = Math.min(2, devicePixelRatio || 1), w = sk.clientWidth, h = sk.clientHeight; if (sk.width !== Math.round(w * d) || sk.height !== Math.round(h * d)) { sk.width = Math.round(w * d); sk.height = Math.round(h * d); }
  const head = (Math.sin(t / 2600) * .5 + .5) * h, at = (y) => w * (.54 - .08 * y / h), birth = (y, v) => sp.push({ x: at(y), y, vx: (Math.random() - .5) * v, vy: (Math.random() - .75) * v * .8, l: .5 + Math.random() * .8, a: 0 });
  if (sp.length < 150) { for (let i = 0; i < 3; i++) birth(head + (Math.random() - .5) * 8, 190); if (Math.random() < .5) birth(Math.random() * h, 60); }
  sx.setTransform(d, 0, 0, d, 0, 0); sx.clearRect(0, 0, w, h); sx.globalCompositeOperation = 'lighter';
  const g = sx.createRadialGradient(at(head), head, 0, at(head), head, 46); g.addColorStop(0, '#fffbe0'); g.addColorStop(.12, '#ffdb70cc'); g.addColorStop(.45, '#ffb02a40'); g.addColorStop(1, '#ffb02a00'); sx.fillStyle = g; sx.fillRect(at(head) - 46, head - 46, 92, 92);
  sx.lineCap = 'round'; for (let i = sp.length; i--;) { const s = sp[i]; s.a += dt; if (s.a > s.l) { sp.splice(i, 1); continue; } s.vy += 230 * dt; s.x += s.vx * dt; s.y += s.vy * dt; const k = 1 - s.a / s.l; sx.strokeStyle = `rgba(255,${190 + 60 * k | 0},${80 + 130 * k | 0},${k * (.65 + .35 * Math.random())})`; sx.lineWidth = .7 + 1.3 * k; sx.beginPath(); sx.moveTo(s.x, s.y); sx.lineTo(s.x - s.vx * .024, s.y - s.vy * .024); sx.stroke(); }
}
const spark = () => { if (!calm && !raf) { last = performance.now(); raf = requestAnimationFrame(sparks); } }; addEventListener('visibilitychange', spark);

// the hash holds the open company or printer, so the phone's Back button walks back through the screens
// every history entry remembers which screen led to it, so the buttons go back when that is where they lead
let mod = null, now = null; const tops = {}, at = () => location.hash.slice(1);
const many = BRANDS.length > 1, title = 'Exploded 3D';
async function route() {
  const h = at(); try { if (!history.state?.ebl) history.replaceState({ ebl: 1, prev: now }, ''); } catch { /* embedded page */ } now = h;
  const p = list.find((q) => q.id === h), was = body.dataset.screen; if (was === 'home') tops[co.id] = $('homes').scrollTop; delete $('open').dataset.go;
  const b = p ? BRANDS.find((q) => q.all.includes(p)) : BRANDS.find((q) => q.id === h) || (many ? null : BRANDS[0]); if (b && b !== co) { co = b; home(); }
  if (p) { paint($('app'), p.theme); for (const s of ['about', 'plist', 'tasks']) paint($(s), p.theme); cfg.hidden = true; body.dataset.screen = 'printer'; body.dataset.mode = 'load'; mod ||= import('./viewer.js'); (await mod).open(p); return; }
  body.dataset.screen = b ? 'home' : 'open'; document.title = b ? b.name + ' · Exploded 3D' : title; if (b) $('homes').scrollTop = was === 'open' ? 0 : tops[b.id] || 0; else spark(); (await mod)?.close();
}
$('cos').addEventListener('click', (e) => { // the cut sweeps aside, then the company opens
  const a = e.target.closest('a'); if (!a || e.ctrlKey || e.metaKey || e.button) return; e.preventDefault(); if ($('open').dataset.go) return; const go = () => { location.hash = a.hash; }; if (calm) return go(); $('open').dataset.go = a.hash.slice(1); setTimeout(go, 430);
});
const back = (to) => { if (history.state?.prev === to) { const h = at(); history.back(); setTimeout(() => { if (at() === h) location.hash = to; }, 350); } else location.hash = to; };
$('back').onclick = () => back(many ? co.id : ''); $('up').onclick = () => back('');
addEventListener('hashchange', route); draw(); route();

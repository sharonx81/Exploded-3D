// Repair guides and maintenance of one printer: the card of a chosen part, the list of parts and the maintenance list. The data is `care` in the printer's file.
const $ = (id) => document.getElementById(id), KEY = 'ebl-hours';
const el = (tag, o = {}, ...kids) => { const e = Object.assign(document.createElement(tag), o); e.append(...kids); return e; };
// The official marks, unchanged: YouTube's icon and Wikipedia's globe (see THIRD-PARTY-LICENSES.md). The globe is a picture because its drawing weighs 165 KB.
const MARK = { video: '<svg viewBox="0 0 313.233 216.023" aria-hidden="true"><path fill="#f03" d="M156.452 216.023s98.125 0 122.465-6.481c13.704-3.672 24.011-14.257 27.628-27.327 6.688-23.978 6.688-74.42 6.688-74.42s0-50.117-6.688-73.88C302.928 20.522 292.621 10.153 278.917 6.589 254.578 0 156.452 0 156.452 0S58.546 0 34.316 6.589C20.831 10.153 10.306 20.522 6.469 33.916 0 57.678 0 107.795 0 107.795s0 50.442 6.469 74.42c3.837 13.07 14.362 23.655 27.847 27.327 24.23 6.481 122.136 6.481 122.136 6.481z"/><path fill="#fff" d="M205.222 108.011 124.213 62.107v91.809z"/></svg>', page: '<img alt="" src="data:image/webp;base64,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">' };
const icon = (k) => { const t = document.createElement('template'); t.innerHTML = `<span class="ofc">${MARK[k]}</span>`; return t.content; };
let hours = 5; try { hours = Math.min(24, Math.max(1, parseInt(localStorage.getItem(KEY), 10) || 5)); } catch { /* private window */ }

const link = (kind, href, title, sub) => el('a', { className: 'lk ' + kind, href, target: '_blank', rel: 'noopener' }, icon(kind), el('span', {}, el('b', { textContent: title }), el('small', { textContent: sub })));
// Nothing opens at one touch: first two buttons, videos or wiki pages, then the list of the chosen kind, and only there the links.
function menu(c, w, v, sized) {
  const pages = w.map((k) => { const [u, t, scope, film] = c.wiki[k]; return link('page', u, t, 'ה-wiki של Bambu Lab' + (scope ? ` · ${scope}` : '') + (film ? ' · כולל סרטון בדף' : '')); });
  const films = v.map((k) => { const [id, title, who, lang, own, about] = c.video[k]; return link('video', 'https://www.youtube.com/watch?v=' + id, about || title, `${own ? 'סרטון רשמי' : 'סרטון של מייקר'} · ${who} · ${lang}`); });
  const list = el('div', { className: 'list', hidden: true }), bs = [];
  const add = (kind, one, many, kids) => { const b = el('button', { type: 'button' }, icon(kind), el('span', { textContent: kids.length > 1 ? `${many} (${kids.length})` : one })); b.setAttribute('aria-expanded', 'false');
    b.onclick = () => { const on = b.getAttribute('aria-expanded') !== 'true'; for (const x of bs) x.setAttribute('aria-expanded', String(on && x === b)); list.hidden = !on; list.replaceChildren(...(on ? kids : [])); sized?.(); }; bs.push(b); };
  if (films.length) add('video', 'סרטון', 'סרטונים', films); add('page', 'דף ה-wiki', 'דפי wiki', pages);
  return el('div', { className: 'menu' }, el('div', { className: 'kinds' }, ...bs), ...(films.length || w.some((k) => c.wiki[k][3]) ? [] : [el('p', { className: 'nb', textContent: 'לא נמצא סרטון מתאים.' })]), list);
}

export function makeCare(d, view) {
  const c = d.care, asm = Object.fromEntries(d.asm.map((a) => [a.id, a.he])), count = (p) => p.at.length;
  const sheets = [$('plist'), $('tasks')], shutSheets = () => sheets.forEach((s) => { s.hidden = true; });
  const show = (s, from) => { s.hidden = false; s.from = from; s.firstElementChild.scrollTop = 0; s.querySelector('.shut').focus({ preventScroll: true }); };

  // ---------- the bubble of a part ----------
  const part = $('part'), tail = $('tail'); let rect = null;
  const sized = () => { rect = { x: part.offsetLeft, y: part.offsetTop, w: part.offsetWidth }; view.room(part.parentElement.clientHeight - rect.y + 34); };
  function bubble(name, sub, kids) { $('ptn').textContent = name; $('ptw').textContent = sub; $('ptl').replaceChildren(...kids); part.hidden = false; tail.style.display = ''; part.scrollTop = 0; part.parentElement.classList.add('chosen'); sized(); }
  function shut() { if (part.hidden) return; part.hidden = true; tail.style.display = 'none'; part.parentElement.classList.remove('chosen'); view.room(0); view.release(); }
  function open(p, it) {
    const [i, own] = c.parts[p.id], g = c.guides[i], n = count(p);
    bubble(p.he, `\u2067${asm[p.asm]}\u2069` + (n > 1 ? ` · ${n} יחידות` : ''), [...(own ? [] : [el('p', { className: 'nb', textContent: `אין מדריך נפרד לחלק הזה. המדריכים כאן הם של ${g.t}.` })]), menu(c, g.w, g.v, sized)]); view.choose([p.id], it);
  }
  // the tail of the bubble: from its top edge towards the part, up to the part's own edge
  function point(x, y, r) {
    if (!rect) return; const bxx = Math.min(rect.x + rect.w - 40, Math.max(rect.x + 40, x)), by = rect.y + 3, dx = x - bxx, dy = y - by, L = Math.hypot(dx, dy), n = Math.max(20, L - r * .6 - 4); if (y > by - 14) { tail.style.display = 'none'; return; } tail.style.display = '';
    tail.firstElementChild.setAttribute('d', `M${bxx - 13} ${by}L${(bxx + dx / L * n).toFixed(1)} ${(by + dy / L * n).toFixed(1)}L${bxx + 13} ${by}z`);
  }

  // ---------- all the parts ----------
  const groups = d.asm.map((a) => {
    const rows = d.parts.filter((p) => p.asm === a.id).sort((x, y) => (x.sc || 0) - (y.sc || 0)).map((p) => {
      const b = el('button', { type: 'button', onclick: () => { shutSheets(); open(p); } }, el('span', { textContent: p.he }), el('small', { textContent: count(p) > 1 ? `×${count(p)}` : '' })); return { b, he: p.he }; });
    const n = el('small'); return { rows, n, box: el('details', {}, el('summary', {}, el('b', { textContent: a.he }), n), ...rows.map((r) => r.b)) };
  });
  const none = el('p', { className: 'nb', textContent: 'לא נמצא חלק בשם הזה.' });
  function find() {
    const words = $('plq').value.trim().split(/\s+/).filter(Boolean); let any = 0;
    for (const g of groups) { let k = 0; for (const r of g.rows) { const hit = words.every((w) => r.he.includes(w)); r.b.hidden = !hit; if (hit) k++; } g.n.textContent = k; g.box.hidden = !k; g.box.open = words.length > 0; any += k; }
    none.hidden = any > 0;
  }
  $('pll').replaceChildren(...groups.map((g) => g.box), none); $('plq').value = ''; $('plq').oninput = find; find();

  // ---------- maintenance: the shortest interval first ----------
  const by = (k) => c.tasks.filter((t) => t[k]).sort((x, y) => x[k] - y[k]);
  const row = (t, badge) => el('details', { className: 'task' }, el('summary', {}, el('span', { className: 'when' }, ...badge), el('span', { className: 'what' }, el('b', { textContent: t.t }), el('small', { textContent: badge.length ? `ההנחיה: ${t.say}` : t.say }))),
    el('p', { textContent: t.how }), menu(c, t.w, t.v), el('button', { type: 'button', className: 'see', textContent: 'להראות במודל', onclick: () => { shutSheets(); bubble(t.t, t.say, [menu(c, t.w, t.v, sized)]); view.choose(t.show); } }));
  const hourEls = [], timed = by('days').map((t) => { const b = el('b'); hourEls.push([b, t.days]); return row(t, [b, el('small', { textContent: 'שעות' })]); });
  const rolls = by('spools').map((t) => row(t, [el('b', { textContent: t.spools }), el('small', { textContent: 'גלילים' })])), rest = c.tasks.filter((t) => !t.days && !t.spools).map((t) => row(t, []));
  $('tsl').replaceChildren(el('h3', { textContent: 'לפי שעות הדפסה' }), ...timed, el('h3', { textContent: 'לפי גלילים' }), ...rolls, el('h3', { textContent: 'כשיש צורך' }), ...rest);
  function setHours(h) { hours = Math.min(24, Math.max(1, h)); $('hday').textContent = hours; for (const [b, n] of hourEls) b.textContent = n * hours; $('hless').disabled = hours === 1; $('hmore').disabled = hours === 24; try { localStorage.setItem(KEY, hours); } catch { /* private window */ } }
  $('hless').onclick = () => setHours(hours - 1); $('hmore').onclick = () => setHours(hours + 1); setHours(hours);

  $('guides').onclick = () => show($('plist'), $('guides')); $('care').onclick = () => show($('tasks'), $('care')); $('ptx').onclick = shut; $('helps').hidden = false; part.hidden = true;
  return { open, shut, point, dispose() { shutSheets(); part.hidden = $('helps').hidden = true; tail.style.display = 'none'; part.parentElement.classList.remove('chosen'); for (const k of ['pll', 'tsl', 'ptl']) $(k).replaceChildren(); } };
}

const close = (s) => { s.hidden = true; s.from?.focus?.({ preventScroll: true }); };
for (const s of [$('plist'), $('tasks')]) { s.onclick = (e) => { if (e.target === s || e.target.closest('.shut')) close(s); }; addEventListener('keydown', (e) => { if (e.key === 'Escape' && !s.hidden) close(s); }); }

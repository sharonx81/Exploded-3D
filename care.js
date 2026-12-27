// Repair guides and maintenance of one printer: the card of a chosen part, the list of parts and the maintenance list. The data is `care` in the printer's file.
const $ = (id) => document.getElementById(id), KEY = 'ebl-hours';
const el = (tag, o = {}, ...kids) => { const e = Object.assign(document.createElement(tag), o); e.append(...kids); return e; };
const ICON = { page: '<path d="M7 3.500h7l4 4v13H7z"/><path d="M14 3.500v4h4M10 12h5M10 16h5"/>', video: '<rect x="3" y="6" width="18" height="12" rx="3"/><path d="M10.500 9.500l4 2.500-4 2.500z" fill="currentColor"/>' };
const icon = (k) => { const t = document.createElement('template'); t.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`; return t.content; };
let hours = 5; try { hours = Math.min(24, Math.max(1, parseInt(localStorage.getItem(KEY), 10) || 5)); } catch { /* private window */ }

const link = (kind, href, title, sub) => el('a', { className: 'lk ' + kind, href, target: '_blank', rel: 'noopener' }, icon(kind), el('span', {}, el('b', { textContent: title }), el('small', { textContent: sub })));
// Nothing opens at one touch: first two buttons, videos or wiki pages, then the list of the chosen kind, and only there the links.
function menu(c, w, v, sized) {
  const pages = w.map((k) => { const [u, t, scope, film] = c.wiki[k]; return link('page', u, t, 'הוויקי של Bambu Lab' + (scope ? ` · ${scope}` : '') + (film ? ' · כולל סרטון בדף' : '')); });
  const films = v.map((k) => { const [id, title, who, lang, own, about] = c.video[k]; return link('video', 'https://www.youtube.com/watch?v=' + id, about || title, `${own ? 'סרטון רשמי' : 'סרטון של מייקר'} · ${who} · ${lang}`); });
  const list = el('div', { className: 'list', hidden: true }), bs = [];
  const add = (kind, one, many, kids) => { const b = el('button', { type: 'button' }, icon(kind), el('span', { textContent: kids.length > 1 ? `${many} (${kids.length})` : one })); b.setAttribute('aria-expanded', 'false');
    b.onclick = () => { const on = b.getAttribute('aria-expanded') !== 'true'; for (const x of bs) x.setAttribute('aria-expanded', String(on && x === b)); list.hidden = !on; list.replaceChildren(...(on ? kids : [])); sized?.(); }; bs.push(b); };
  if (films.length) add('video', 'סרטון', 'סרטונים', films); add('page', 'דף הוויקי', 'דפי ויקי', pages);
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

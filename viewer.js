// The printer screen: exploded view, assembly and laser cut. open(printer) loads one printer, close() frees all of it.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { MeshoptDecoder } from './meshopt.js';
import { makeLaser } from './laser.js';
import { makeCare } from './care.js';

const $ = (id) => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const STAG = .55, FLY = 16, STILLS = window.eblStills || 28; // eblStills: fewer averaged frames for test pictures
const ease = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private window */ } } };
let rd = null, live = null, ticket = 0;

function renderer() {
  if (rd) return rd;
  rd = new THREE.WebGLRenderer({ canvas: $('view'), antialias: true, alpha: true, powerPreference: 'high-performance' });
  rd.toneMapping = THREE.ACESFilmicToneMapping; rd.toneMappingExposure = 1.06; rd.shadowMap.enabled = true; rd.shadowMap.type = THREE.PCFSoftShadowMap; rd.shadowMap.autoUpdate = false; return rd;
}

async function load(p, signal, tick) {
  const r = await fetch(`data/${p.id}.json`, { signal }); if (!r.ok) throw new Error(r.status);
  if (!r.body) return r.json();
  const rdr = r.body.getReader(), parts = []; let got = 0;
  for (;;) { const { done, value } = await rdr.read(); if (done) break; parts.push(value); got += value.length; tick(Math.min(.97, got / p.bytes)); }
  return JSON.parse(await new Blob(parts).text());
}

// ---------- one merged mesh; every vertex knows its item, and a texture holds each item's motion ----------
function assemble(d) {
  const raw = Uint8Array.from(atob(d.bin), (c) => c.charCodeAt(0)); d.bin = null;
  const asmIx = Object.fromEntries(d.asm.map((a, i) => [a.id, i])), items = [];
  d.parts.forEach((p, pi) => p.at.forEach((m, i) => items.push({ p, pi, i, m, off: p.off[i], wb: p.wb[i], a: asmIx[p.asm] })));
  // assembly order: by step, inner parts first; the very first item is one screw
  const first = items.find((t) => t.p.id === d.first);
  const ord = [...items].sort((x, y) => (y === first) - (x === first) || x.p.step - y.p.step || x.a - y.a || x.p.rk - y.p.rk || x.pi - y.pi || x.i - y.i);
  ord.forEach((t, k) => { t.t = k || -FLY; }); // the first screw is already in place
  const nr = d.asm.map((a, i) => { const ks = [...new Set(items.filter((t) => t.a === i).map((t) => t.p.rk))].sort((x, y) => x - y); return new Map(ks.map((k, j) => [k, ks.length > 1 ? j / (ks.length - 1) : 0])); });
  const W = items.length, tex = new Float32Array(W * 4 * 4); // the fourth row: how far a chosen part steps out, and 1 if it is chosen
  items.forEach((t, id) => {
    t.id = id; t.s = 1 - nr[t.a].get(t.p.rk); // outer parts leave first
    const o = t.off, L = Math.hypot(...o), out = t.p.sc ? [t.m[3], t.m[4], t.m[5]] : L > 1 ? o.map((v) => v / L) : [0, 1, 0];
    tex.set([...o, t.s], id * 4); tex.set([...d.asm[t.a].off, t.a], (W + id) * 4); tex.set([...out, t.t], (2 * W + id) * 4);
  });
  const dec = new Map(), geom = (p) => { // unpack a part once, on first use
    let g = dec.get(p); if (g) return g; const { v, i, V, I } = p.g, vb = new Uint8Array(v * 8), ib = new Uint8Array(i * 4);
    MeshoptDecoder.decodeVertexBuffer(vb, v, 8, raw.slice(V[0], V[0] + V[1])); MeshoptDecoder.decodeIndexBuffer(ib, i, 4, raw.slice(I[0], I[0] + I[1]));
    dec.set(p, g = { q: new Int16Array(vb.buffer), o: new Int8Array(vb.buffer), x: new Uint32Array(ib.buffer) }); return g; };
  const geo = (list) => {
    let nv = 0, ni = 0; for (const t of list) { nv += t.p.g.v; ni += t.p.g.i; }
    const P = new Float32Array(nv * 3), N = new Int8Array(nv * 4), I = new Float32Array(nv), M = new Uint8Array(nv), X = new Uint32Array(ni); let v0 = 0, i0 = 0;
    for (const t of list) {
      const { q, o: on, x: ix } = geom(t.p), g = t.p.g, b = g.b, m = t.m, sx = (b[3] - b[0]) / 65535, sy = (b[4] - b[1]) / 65535, sz = (b[5] - b[2]) / 65535;
      for (let k = 0; k < g.v; k++) {
        const x = (q[k * 4] + 32768) * sx + b[0], y = (q[k * 4 + 1] + 32768) * sy + b[1], z = (q[k * 4 + 2] + 32768) * sz + b[2], o = (v0 + k) * 3;
        P[o] = m[0] * x + m[3] * y + m[6] * z + m[9]; P[o + 1] = m[1] * x + m[4] * y + m[7] * z + m[10]; P[o + 2] = m[2] * x + m[5] * y + m[8] * z + m[11];
        let a = on[k * 8 + 6] / 127, c = on[k * 8 + 7] / 127; const w = 1 - Math.abs(a) - Math.abs(c); if (w < 0) { const a0 = a; a = (1 - Math.abs(c)) * (a0 >= 0 ? 1 : -1); c = (1 - Math.abs(a0)) * (c >= 0 ? 1 : -1); }
        const l = 127 / Math.hypot(a, c, w), n = (v0 + k) * 4;
        N[n] = (m[0] * a + m[3] * c + m[6] * w) * l; N[n + 1] = (m[1] * a + m[4] * c + m[7] * w) * l; N[n + 2] = (m[2] * a + m[5] * c + m[8] * w) * l; I[v0 + k] = t.id;
      }
      for (let k = 0, v = v0; k < g.m.length; k += 2) { M.fill(g.m[k], v, v + g.m[k + 1]); v += g.m[k + 1]; }
      for (let k = 0; k < g.i; k++) X[i0 + k] = ix[k] + v0; v0 += g.v; i0 += g.i;
    }
    const G = new THREE.BufferGeometry();
    G.setAttribute('position', new THREE.BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.BufferAttribute(N, 4, true));
    G.setAttribute('aId', new THREE.BufferAttribute(I, 1)); G.setAttribute('aM', new THREE.BufferAttribute(M, 1)); G.setIndex(new THREE.BufferAttribute(X, 1)); return G;
  };
  return { items, ord, tex, W, solid: geo(items.filter((t) => !t.p.tr)), clear: geo(items.filter((t) => t.p.tr)) };
}

const ICON = { play: '<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z" fill="currentColor"/></svg>', pause: '<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14" stroke-width="3.4"/></svg>' };

function start(d, info) {
  const A = assemble(d), N = A.items.length, NA = d.asm.length, STEPS = d.steps, LAST = STEPS.length - 1, trash = [];
  const canvas = $('view'), stage = $('stage'), gl = renderer(), keep = (x) => { trash.push(x); return x; };
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 5, 20000);
  const pm = new THREE.PMREMGenerator(gl), room = new RoomEnvironment(), env = keep(pm.fromScene(room, .04)); room.dispose?.(); pm.dispose(); scene.environment = env.texture; scene.environmentIntensity = .42;
  const lamp = (c, i, n) => { const l = new THREE.DirectionalLight(c, i); l.castShadow = true; l.shadow.mapSize.set(n, n); l.shadow.radius = 3; scene.add(l, l.target); trash.push(l); return l; };
  const SUN = 2.15, SKY = .85, sun = lamp('#fff4e6', SUN, 2048), dome = lamp('#e4eefa', 0, 1024); dome.shadow.intensity = 0;
  const hemi = new THREE.HemisphereLight('#e4eefa', '#000000', SKY); scene.add(hemi); // the open sky while moving; at rest the dome lamp samples it with shadows
  const rim = new THREE.DirectionalLight('#cfe6ff', .8); rim.position.set(-1, .6, -1.2); scene.add(rim);

  // ---------- materials ----------
  const tx = keep(new THREE.DataTexture(A.tex, A.W, 4, THREE.RGBAFormat, THREE.FloatType)); tx.needsUpdate = true;
  const NM = d.mats.length, U = {
    uD: { value: tx }, uE: { value: 0 }, uA: { value: 0 }, uT: { value: N + FLY }, uF: { value: FLY }, uVis: { value: new Array(NA).fill(1) },
    uC: { value: d.mats.map((m) => new THREE.Color(m[0])) }, uR: { value: d.mats.map((m) => new THREE.Vector3(m[1], m[2], m[3] || 1)) }, uP: { value: new THREE.Vector4(1, 0, 0, 0) }, uCut: { value: 0 }, uSel: { value: 0 }, uPop: { value: 0 }, uHole: { value: new THREE.Vector4(0, 0, 1, 0) }, uSeed: { value: 0 },
  };
  const VH = `attribute float aId; attribute float aM; uniform sampler2D uD; uniform float uE,uA,uT,uF,uPop; uniform float uVis[${NA}]; varying vec3 vHome;
    float ez(float x){x=clamp(x,0.,1.);return x*x*(3.-2.*x);}
    vec3 mv(vec3 p){ int i=int(aId+.5); vec4 a=texelFetch(uD,ivec2(i,0),0),b=texelFetch(uD,ivec2(i,1),0),c=texelFetch(uD,ivec2(i,2),0); vHome=p;
      float f=(uT-c.w)/uF; if(f<=0.||uVis[int(b.w+.5)]<.5) return vec3(0.); f=ez(f);
      return p+a.xyz*ez((uE*(1.+${STAG})-(1.-a.w)*${STAG}))+b.xyz*ez(uA)+c.xyz*(1.-f)*(1.-f)*90.+texelFetch(uD,ivec2(i,3),0).xyz*ez(uPop); }\n`;
  const FH = `uniform vec4 uP; uniform float uCut; varying vec3 vHome;\n`;
  const FC = `if(uCut>.5&&dot(vHome,uP.xyz)>uP.w) discard;\n`;
  // whatever stands between the eye and the chosen part fades away around it. uHole: centre and radius in pixels, distance from the eye
  const HOLE = `if(uSel>.5&&vS<.5&&1./gl_FragCoord.w<uHole.w){ float q=distance(gl_FragCoord.xy,uHole.xy)/uHole.z, h=fract(sin(dot(gl_FragCoord.xy+uSeed*7.3,vec2(12.9898,78.233)))*43758.5453); if(h>=smoothstep(.7,1.15,q)) discard; }\n`;
  const hook = (mat, main) => { keep(mat); mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = VH + (main ? `uniform vec3 uC[${NM}]; uniform vec3 uR[${NM}]; varying vec3 vC; varying vec3 vR; varying float vS;\n` : '') + s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed=mv(position);${main ? 'int mi=int(aM+.5); vC=uC[mi]; vR=uR[mi]; vS=texelFetch(uD,ivec2(int(aId+.5),3),0).w;' : ''}`);
    s.fragmentShader = FH + (main ? 'varying vec3 vC; varying vec3 vR; varying float vS; uniform float uSel,uSeed; uniform vec4 uHole;\n' : '') + s.fragmentShader.replace('void main() {', 'void main() {\n' + FC + (main ? HOLE : ''));
    if (main) s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb=vC; diffuseColor.a*=vR.z;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vR.x;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vR.y;')
      .replace('#include <opaque_fragment>', `#include <opaque_fragment>
        if(uCut>.5&&!gl_FrontFacing){ float h=smoothstep(.36,.5,abs(fract((gl_FragCoord.x+gl_FragCoord.y)/14.)-.5)); float lu=dot(vC,vec3(.3,.6,.1)); vec3 k=mix(vC,vec3(.95,.62,.34),.2)*(.62+.5*(1.-lu))+vec3(.045,.03,.02); gl_FragColor=vec4(mix(k,k*.66,h),max(vR.z,.55)); }
        if(uSel>.5) gl_FragColor=vS>.5?vec4(vec3(1.,.2,.02)*(.34+.7*min(1.,dot(gl_FragColor.rgb,vec3(.3,.6,.1)))),1.):vec4(mix(gl_FragColor.rgb,vec3(dot(gl_FragColor.rgb,vec3(.3,.6,.1))),.5)*.6,gl_FragColor.a);`);
  }; mat.customProgramCacheKey = () => `${NA}:${NM}:${main}`; return mat; };
  const solidM = hook(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide }), true);
  const clearM = hook(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false }), true);
  const depthM = hook(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }), false);
  const solid = new THREE.Mesh(keep(A.solid), solidM), clear = new THREE.Mesh(keep(A.clear), clearM);
  solid.customDepthMaterial = depthM; solid.castShadow = solid.receiveShadow = true; solid.frustumCulled = clear.frustumCulled = false; clear.renderOrder = 2; scene.add(solid, clear);
  const floor = new THREE.Mesh(keep(new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2)), keep(new THREE.ShadowMaterial({ opacity: .4 }))); floor.receiveShadow = true; scene.add(floor);
  const laser = keep(makeLaser(gl, [A.solid, A.clear], A.items, calm));

  // ---------- state ----------
  const CUT0 = d.cut || [.5, .5, .5];
  const S = { mode: 'explode', e: 0, asm: 1, t: N + FLY, focus: -1, cut: 0, fw: FLY, ax: 0, pos: [...CUT0], flip: [0, 0, 0], play: null, enter: 0 };
  const ctl = new OrbitControls(cam, canvas); ctl.enableDamping = true; ctl.dampingFactor = .09; ctl.zoomSpeed = .9; ctl.rotateSpeed = .8;
  let dirty = 3, shadow = true, still = 0, contour = true; const wake = (s) => { dirty = Math.max(dirty, 2); still = 0; if (s) shadow = true; };
  ctl.addEventListener('change', () => wake());
  let touched = false; ctl.addEventListener('start', () => { touched = true; });

  // where every visible item is now
  const bmin = new THREE.Vector3(), bmax = new THREE.Vector3();
  const boxes = new Float32Array(N * 6); let nb = 0;
  function layout() {
    nb = 0; bmin.setScalar(1e9); bmax.setScalar(-1e9);
    const ea = ease(U.uA.value), t0 = U.uT.value, e = U.uE.value;
    for (const it of A.items) {
      if (!U.uVis.value[it.a] || t0 <= it.t) continue; const k = ease(e * (1 + STAG) - (1 - it.s) * STAG), ao = d.asm[it.a].off, w = it.wb.slice(), o = nb * 6;
      if (S.cut) { const a = S.ax, at = U.uP.value.w; if (S.flip[a]) { if (w[a + 3] <= -at) continue; w[a] = Math.max(w[a], -at); } else { if (w[a] >= at) continue; w[a + 3] = Math.min(w[a + 3], at); } }
      for (let c = 0; c < 3; c++) { const q = it.off[c] * k + ao[c] * ea; const lo = w[c] + q, hi = w[c + 3] + q; boxes[o + c] = lo; boxes[o + 3 + c] = hi; if (lo < bmin.getComponent(c)) bmin.setComponent(c, lo); if (hi > bmax.getComponent(c)) bmax.setComponent(c, hi); }
      nb++;
    }
    if (!nb) { bmin.setScalar(-50); bmax.setScalar(50); }
  }
  const R = new THREE.Vector3(), Up = new THREE.Vector3(), F = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  // smallest distance and best centre from which all of it is in view, looking along -dir
  function fit(dir, out) {
    F.copy(dir).normalize(); R.crossVectors(Y, F).normalize(); Up.crossVectors(F, R); const th = Math.tan(cam.fov * Math.PI / 360) * .9, tw = th * cam.aspect;
    let l = -1e9, r = -1e9, b = -1e9, t = -1e9; const cx = (bmin.x + bmax.x) / 2, cy = (bmin.y + bmax.y) / 2, cz = (bmin.z + bmax.z) / 2;
    for (let i = 0; i < nb; i++) for (let k = 0; k < 8; k++) { const o = i * 6, x = boxes[o + (k & 1 ? 3 : 0)] - cx, y = boxes[o + (k & 2 ? 4 : 1)] - cy, z = boxes[o + (k & 4 ? 5 : 2)] - cz;
      const u = R.x * x + R.y * y + R.z * z, v = Up.x * x + Up.y * y + Up.z * z, w = F.x * x + F.y * y + F.z * z;
      const pu = u + w * tw, mu = -u + w * tw, pv = v + w * th, mv = -v + w * th; if (pu > r) r = pu; if (mu > l) l = mu; if (pv > t) t = pv; if (mv > b) b = mv; }
    const D = Math.max((r + l) / 2 / tw, (t + b) / 2 / th, 30); out.c.set(cx, cy, cz).addScaledVector(R, (r - l) / 2).addScaledVector(Up, (t - b) / 2); out.d = D; return out;
  }
  const f0 = { c: new THREE.Vector3(), d: 1 }, f1 = { c: new THREE.Vector3(), d: 1 }, dv = new THREE.Vector3();
  const HOME = new THREE.Vector3(...(d.view || [-.62, .44, 1])).normalize();
  let glide = null;
  const goHome = (dir = HOME, ms = 700) => { layout(); fit(dir, f1); glide = { t: 0, ms: calm ? 1 : ms, p: cam.position.clone().sub(ctl.target), c: ctl.target.clone(), d1: dir.clone(), D: f1.d, c1: f1.c.clone() }; wake(true); };
  // run a change of the model and keep the user's own angle and zoom relative to it
  function change(fn) { layout(); dv.copy(cam.position).sub(ctl.target); fit(dv, f0); const c0 = f0.c.clone(), d0 = f0.d; fn(); apply(); layout(); fit(dv, f1);
    if (!glide) { const L = dv.length() * f1.d / d0; ctl.target.add(f1.c.clone().sub(c0)); cam.position.copy(ctl.target).addScaledVector(dv.normalize(), L); } wake(true); }
  function apply() {
    U.uE.value = S.e; U.uA.value = S.focus < 0 ? S.e * S.asm : 0; U.uT.value = S.t; U.uF.value = S.fw; for (let i = 0; i < NA; i++) U.uVis.value[i] = S.focus < 0 || S.focus === i ? 1 : 0;
    U.uCut.value = S.cut; const a = S.ax, s = S.flip[a] ? -1 : 1; let lo = 1e9, hi = -1e9; for (const it of A.items) if (S.focus < 0 || it.a === S.focus) { lo = Math.min(lo, it.wb[a]); hi = Math.max(hi, it.wb[a + 3]); }
    const k = S.enter > 0 ? S.pos[a] + ((s > 0 ? 1.02 : -.02) - S.pos[a]) * ease(S.enter) : S.pos[a], at = lo + (hi - lo) * k; U.uP.value.set(a === 0 ? s : 0, a === 1 ? s : 0, a === 2 ? s : 0, at * s);
    Object.assign(laser.st, { ax: a, w: at, side: s }); contour = true;
  }
  const sunDir = new THREE.Vector3(-.55, 1.15, .75).normalize(), mid = new THREE.Vector3(); let rad = 100;
  const aim = (l, v) => { l.target.position.copy(mid); l.position.copy(mid).addScaledVector(v, rad * 2.4); };
  function lights() {
    mid.copy(bmin).add(bmax).multiplyScalar(.5); rad = Math.max(60, bmax.distanceTo(bmin) / 2); aim(sun, sunDir); aim(dome, Y);
    for (const l of [sun, dome]) { const k = l.shadow.camera; k.left = k.bottom = -rad; k.right = k.top = rad; k.near = rad * .8; k.far = rad * 4.2; k.updateProjectionMatrix(); l.shadow.normalBias = rad / (l === sun ? 260 : 130); l.shadow.bias = -.0005; }
    floor.position.set(mid.x, bmin.y - Math.max(.4, rad * .004), mid.z); floor.scale.setScalar(rad * 4); cam.near = Math.max(1, rad / 60); cam.far = rad * 40; cam.updateProjectionMatrix();
  }

  // ---------- interface ----------
  const nEl = $('n'), ofEl = $('of');
  const setR = (el, v) => { el.value = v; el.style.setProperty('--v', (v - el.min) / (el.max - el.min) * 100 + '%'); };
  const stepStart = []; A.ord.forEach((t, k) => { if (k && stepStart[t.p.step] === undefined) stepStart[t.p.step] = k; }); stepStart[1] = 0;
  const br = $('br'); br.max = N;
  function text() {
    const all = S.focus < 0 ? A.items : A.items.filter((t) => t.a === S.focus);
    if (S.mode === 'tour' || S.mode === 'build') {
      const k = Math.max(1, Math.min(N, Math.ceil(S.t))), st = A.ord[k - 1].p.step; nEl.textContent = k; ofEl.textContent = `מתוך ${N} פריטים`;
      const cap = k === 1 ? 'מתחילים מבורג אחד' : STEPS[st], of = `שלב ${st} מתוך ${LAST}`; $('tcap').textContent = cap; $('tnum').textContent = of; $('bcap').replaceChildren(cap, Object.assign(document.createElement('span'), { textContent: ' · ' + of })); setR(br, k);
    } else { nEl.textContent = all.length; ofEl.textContent = ((k) => k ? `פריטים, מהם ${k} ברגים` : 'פריטים, בלי ברגים')(all.filter((t) => t.p.sc).length); }
    setR($('xr'), Math.round(S.e * 1000)); setR($('sr'), Math.round((S.flip[S.ax] ? 1 - S.pos[S.ax] : S.pos[S.ax]) * 1000));
    $('xplay').innerHTML = S.play?.k === 'e' ? ICON.pause : ICON.play; $('bplay').innerHTML = S.play?.k === 't' ? ICON.pause : ICON.play;
    $('xplay').setAttribute('aria-label', S.play?.k === 'e' ? 'עצירה' : S.e > .5 ? 'הרכבה חזרה' : 'הפעלת הפיצוץ'); $('bplay').setAttribute('aria-label', S.play?.k === 't' ? 'עצירה' : 'הפעלת ההרכבה');
    document.querySelectorAll('nav button').forEach((b) => b.setAttribute('aria-selected', b.dataset.m === S.mode));
    document.querySelectorAll('.seg button').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.ax === S.ax));
    document.querySelectorAll('#chips button').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.f === S.focus));
  }
  const secDir = () => { const s = S.flip[S.ax] ? -1 : 1; return [new THREE.Vector3(1.0 * s, .3, .5), new THREE.Vector3(-.4, 1.1 * s, .75), new THREE.Vector3(-.45, .32, 1 * s)][S.ax].normalize(); };
  const slice = () => { if (!calm) { S.enter = 1; laser.heat(1); } }; // the plane travels in from outside, cutting as it goes
  function mode(m) {
    S.play = null; S.mode = m; document.body.dataset.mode = m; S.enter = 0;
    S.cut = m === 'section' ? 1 : 0; if (m === 'section') { S.e = 0; slice(); } // the cut opens on the assembled machine
    if (m === 'build') { S.focus = -1; S.e = 0; if (S.t >= N) S.t = N + FLY; } else S.t = N + FLY;
    apply(); goHome(m === 'section' ? secDir() : HOME, m === 'section' ? 1100 : 700); text();
  }
  document.querySelector('nav').onclick = (e) => { const b = e.target.closest('button'); if (b) { care?.shut(); mode(b.dataset.m); } };
  $('xr').oninput = (e) => { S.play = null; change(() => { S.e = e.target.value / 1000; }); text(); };
  $('xplay').onclick = () => { S.play = S.play ? null : { k: 'e', to: S.e > .5 ? 0 : 1 }; text(); wake(); };
  br.oninput = (e) => { S.play = null; S.t = +e.target.value >= N ? N + FLY : +e.target.value - .001; apply(); follow(); text(); };
  const toStep = (dlt) => { S.play = null; const k = Math.min(N, Math.ceil(S.t)), cur = A.ord[Math.max(0, k - 1)].p.step; let s = cur + dlt; if (dlt < 0 && k - stepStart[cur] > 8) s = cur; const end = s >= LAST && dlt > 0 && cur === LAST; S.t = end ? N + FLY : (stepStart[Math.max(1, Math.min(LAST, s))] || 0) + .999; if (dlt > 0 && !end) S.play = { k: 't', stop: stepStart[Math.min(LAST + 1, s + 1)] ?? N + FLY }; apply(); follow(); text(); wake(true); };
  $('bprev').onclick = () => toStep(-1); $('bnext').onclick = () => toStep(1);
  $('bplay').onclick = () => { if (S.play) S.play = null; else { if (S.t >= N) S.t = .999; touched = false; S.play = { k: 't', stop: N + FLY }; } text(); wake(true); };
  $('sr').oninput = (e) => { const v = e.target.value / 1000; S.enter = 0; S.pos[S.ax] = S.flip[S.ax] ? 1 - v : v; laser.heat(.8); apply(); text(); wake(true); };
  document.querySelector('.seg').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; S.ax = +b.dataset.ax; slice(); apply(); goHome(secDir(), 1100); text(); };
  $('flip').onclick = () => { S.flip[S.ax] ^= 1; slice(); apply(); goHome(secDir(), 1100); text(); };
  $('home').onclick = () => goHome(S.mode === 'section' ? secDir() : HOME);
  $('chips').replaceChildren(...[{ he: 'הכול' }, ...d.asm].map((a, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = a.he; b.dataset.f = i - 1; return b; })); $('chips').scrollLeft = 0;
  $('chips').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; care?.shut(); S.focus = +b.dataset.f; S.pos = S.focus < 0 ? [...CUT0] : [.5, .5, .5]; if (S.mode === 'section') slice(); apply(); goHome(S.mode === 'section' ? secDir() : HOME); text(); b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); };
  $('skip').onclick = () => finish();
  let nudge = 0;
  function finish() { store.set('ebl-seen-' + info.id, '1'); S.t = N + FLY; S.play = null; mode('explode'); if (!calm) nudge = setTimeout(() => { if (S.mode === 'explode' && S.e === 0 && !S.play && !touched) { S.play = { k: 'e', to: .45 }; text(); wake(); } }, 900); }

  const ab = d.about; $('abt').textContent = info.name; $('facts').textContent = `${ab.doc} פריטים מופיעים בשמם במקורות הכתובים, ${ab.photo} זוהו בתמונות הרשמיות, ו-${ab.est} הם הערכה. המידה של ${ab.scrDoc} מתוך ${ab.scr} הברגים מתועדת, והשאר מוערכת.${ab.geo ? ` המידות של ${ab.geo} פריטים נלקחו משרטוטים ומקבצים שהיצרן פרסם.` : ''}`;
  $('note').textContent = `${ab.geo ? 'שאר הצורות והמידות נבנו לפי תמונות.' : 'הצורות והמידות של החלקים נבנו לפי תמונות, והן לא שרטוטי יצרן.'} ${ab.note || ''} האפליקציה אינה רשמית ואינה קשורה ל-${{ prusa: 'Prusa Research', nostalgia: 'Anet' }[info.brand] || 'Bambu Lab'}.`;
  $('srcs').replaceChildren(...ab.src.map(([u, t]) => { const li = document.createElement('li'), a = document.createElement('a'); a.href = u; a.textContent = t; a.target = '_blank'; a.rel = 'noopener'; li.append(a); return li; }));

  // camera that follows the build
  const cs = { c: new THREE.Vector3(), d: 0 };
  function follow(k = 1) { if (touched && S.mode !== 'tour') { wake(true); return; } glide = null; layout(); dv.copy(cam.position).sub(ctl.target).normalize(); fit(dv, f1); const D = Math.max(f1.d, 90); if (!cs.d) { cs.d = D; cs.c.copy(f1.c); } cs.d += (D - cs.d) * k; cs.c.lerp(f1.c, k); ctl.target.copy(cs.c); cam.position.copy(cs.c).addScaledVector(dv, cs.d); wake(true); }

  // ---------- choosing a part: the items are drawn as numbers into a few pixels around the finger, and the nearest one counts ----------
  const PK = 13, pickT = keep(new THREE.WebGLRenderTarget(PK, PK, { magFilter: THREE.NearestFilter, minFilter: THREE.NearestFilter })), pickB = new Uint8Array(PK * PK * 4);
  const pickM = keep(new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, vertexShader: VH + 'varying float vI; void main(){ vI=aId+1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(mv(position),1.); }', fragmentShader: FH + 'varying float vI; void main(){ ' + FC + ' float n=floor(vI+.5); gl_FragColor=vec4(mod(n,256.)/255.,floor(n/256.)/255.,0.,1.); }' }));
  function pick(x, y) {
    const mats = [solid.material, clear.material], h = (PK - 1) / 2; solid.material = clear.material = pickM; floor.visible = false; cam.setViewOffset(vw, vh - vt - vb, x - h, y - vt - h, PK, PK);
    gl.setRenderTarget(pickT); gl.clear(); gl.render(scene, cam); gl.readRenderTargetPixels(pickT, 0, 0, PK, PK, pickB); gl.setRenderTarget(null); [solid.material, clear.material] = mats; floor.visible = true; jitter(0, 0);
    let best = -1, bd = 1e9; for (let j = 0; j < PK; j++) for (let i = 0; i < PK; i++) { const o = (j * PK + i) * 4, n = pickB[o] + pickB[o + 1] * 256, q = (i - h) ** 2 + (j - h) ** 2; if (n && q < bd) { bd = q; best = n - 1; } }
    return best < 0 ? null : A.items[best];
  }
  // ---------- the chosen part: it steps out a little, the camera comes closer, and a bubble points at it ----------
  let sel = null, before = null, popTo = 0; const box = new THREE.Box3(), bx = new THREE.Box3(), mv = new THREE.Vector3(), pc = new THREE.Vector3(), pr = new THREE.Vector3();
  const outOf = (t) => { const o = A.ord.indexOf(t), r = 2 * A.W + t.id; return o < 0 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(A.tex[r * 4], A.tex[r * 4 + 1], A.tex[r * 4 + 2]); };
  function where(list) { // the box around some items as they stand now
    box.makeEmpty(); const ea = ease(U.uA.value), e = U.uE.value, pk = ease(U.uPop.value);
    for (const t of list) { const k = ease(e * (1 + STAG) - (1 - t.s) * STAG), ao = d.asm[t.a].off, o = (3 * A.W + t.id) * 4; mv.set(t.off[0] * k + ao[0] * ea + A.tex[o] * pk, t.off[1] * k + ao[1] * ea + A.tex[o + 1] * pk, t.off[2] * k + ao[2] * ea + A.tex[o + 2] * pk); bx.min.fromArray(t.wb); bx.max.fromArray(t.wb, 3); box.union(bx.translate(mv)); }
    return box;
  }
  function zoom(ms = 850) {
    const keepPop = U.uPop.value; U.uPop.value = 1; const b = where(sel.near), c = b.getCenter(new THREE.Vector3()), r = b.min.distanceTo(b.max) / 2; U.uPop.value = keepPop;
    const half = Math.max(1.3 * r, Math.min(2.6 * r, r + 70), 42), dir = sel.dir || cam.position.clone().sub(ctl.target).normalize(); sel.dir = dir;
    glide = { t: 0, ms: calm ? 1 : ms, p: cam.position.clone().sub(ctl.target), c: ctl.target.clone(), d1: dir, D: half / Math.tan(cam.fov * Math.PI / 360) / Math.min(1, cam.aspect), c1: c }; wake();
  }
  // ids: the parts; it: the item under the finger. From a list the printer is put together first, so that the part is seen in its place
  function choose(ids, it) {
    if (!before) before = { p: cam.position.clone().sub(ctl.target), c: ctl.target.clone(), e: S.e, focus: S.focus, mode: S.mode };
    const all = A.items.filter((t) => ids.includes(t.p.id)), near = it ? [it] : ids.length > 1 ? all : [all[0]]; S.play = null; clearTimeout(nudge); touched = true;
    if (!it) { if (S.mode !== 'explode') { S.mode = document.body.dataset.mode = 'explode'; S.cut = 0; S.enter = 0; S.t = N + FLY; } S.e = 0; S.focus = -1; apply(); text(); $('chips').scrollLeft = 0; }
    for (let i = 3 * A.W * 4; i < A.tex.length; i++) A.tex[i] = 0;
    let dir = null; for (const t of all) { const v = outOf(t), w = t.wb, r = Math.hypot(w[3] - w[0], w[4] - w[1], w[5] - w[2]) / 2; if (t === near[0]) dir = v.clone(); v.multiplyScalar(Math.min(46, Math.max(9, r * .7))); A.tex.set([v.x, v.y, v.z, 1], (3 * A.W + t.id) * 4); }
    if (it) dir = null; else dir = dir.multiplyScalar(.8).add(HOME).add(new THREE.Vector3(0, .12, 0)); if (dir) { dir.y = Math.max(-.3, dir.y); dir.normalize(); } // seen from the side it leaves by
    U.uSel.value = 1; U.uPop.value = calm ? 1 : 0; popTo = 1; tx.needsUpdate = true; sel = { near, dir }; zoom(); wake(true);
  }
  function release() {
    if (!sel) return; sel = null; popTo = 0; if (calm) U.uPop.value = 0; U.uSel.value = 0; for (let i = 3 * A.W * 4 + 3; i < A.tex.length; i += 4) A.tex[i] = 0; tx.needsUpdate = true; const b = before; before = null;
    if (b.mode === S.mode && b.focus === S.focus && b.e === S.e) glide = { t: 0, ms: calm ? 1 : 700, p: cam.position.clone().sub(ctl.target), c: ctl.target.clone(), d1: b.p.clone().normalize(), D: b.p.length(), c1: b.c }; else goHome(S.mode === 'section' ? secDir() : HOME);
    wake(true);
  }
  function follow1() { // every frame: where the part is on the screen, for the opening around it and for the bubble
    const b = where(sel.near), r = b.min.distanceTo(b.max) / 2; b.getCenter(pc); cam.updateMatrixWorld(); const dist = pr.copy(pc).applyMatrix4(cam.matrixWorldInverse).z * -1; pr.copy(pc).project(cam);
    const x = (pr.x + 1) / 2 * vw, y = (1 - pr.y) / 2 * vh, R = r / dist / Math.tan(cam.fov * Math.PI / 360) * (vh - vt - vb) / 2, k = canvas.width / vw; U.uHole.value.set(x * k, (vh - y) * k, (R * 1.15 + 16) * k, dist); sel.at = [x, y, R]; care.point(x, y, R);
  }
  const spare = (px) => { const v = Math.min(px, vh * .62); if (Math.abs(v - vb) < 2) return; vb = v; cam.aspect = vw / (vh - vt - vb); jitter(0, 0); if (sel) zoom(400); wake(); }; // the bubble never covers the part
  const care = d.care ? makeCare(d, { choose, release, room: spare }) : null; let from = null;
  const down = (e) => { from = e.isPrimary && care && S.mode !== 'tour' ? { x: e.clientX, y: e.clientY, t: e.timeStamp } : null; };
  // on click and not on pointerup: a bubble opened earlier would lie under the finger and take the click itself
  const up = (e) => { const f = from; from = null; if (!f || Math.hypot(e.clientX - f.x, e.clientY - f.y) > 8 || e.timeStamp - f.t > 500) return; const b = canvas.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
    if (sel?.at && Math.hypot(x - sel.at[0], y - sel.at[1]) < sel.at[2] * .6) return; const it = pick(x, y); if (it) care.open(it.p, it); else care.shut(); };
  canvas.addEventListener('pointerdown', down); canvas.addEventListener('click', up);

  // ---------- resting picture: many frames with moved lamps, averaged: soft shadows, shade in the gaps, smooth edges ----------
  const half = !!gl.getContext().getExtension('EXT_color_buffer_float') || !!gl.getContext().getExtension('EXT_color_buffer_half_float');
  const acc = keep(new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false, magFilter: THREE.NearestFilter, minFilter: THREE.NearestFilter })); let grab = null;
  const oc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsq = new THREE.Mesh(keep(new THREE.PlaneGeometry(2, 2))), fss = new THREE.Scene(); fsq.frustumCulled = false; fss.add(fsq);
  const copyM = (o) => keep(new THREE.ShaderMaterial({ uniforms: { t: { value: null } }, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'uniform sampler2D t; varying vec2 vUv; void main(){ gl_FragColor=texture2D(t,vUv); }', depthTest: false, depthWrite: false, ...o }));
  const addM = copyM({ transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.ConstantAlphaFactor, blendDst: THREE.OneMinusConstantAlphaFactor, blendSrcAlpha: THREE.ConstantAlphaFactor, blendDstAlpha: THREE.OneMinusConstantAlphaFactor }), showM = copyM({ blending: THREE.NoBlending });
  const pass = (m, t, target) => { const ac = gl.autoClear; gl.autoClear = false; m.uniforms.t.value = t; fsq.material = m; gl.setRenderTarget(target); gl.render(fss, oc); gl.setRenderTarget(null); gl.autoClear = ac; };
  const hal = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; }, tmp = new THREE.Vector3();
  let vw = 1, vh = 1, vt = 0, vb = 0; // vt, vb: what the title above and the card of a part below keep free
  const jitter = (x, y) => cam.setViewOffset(vw, vh - vt - vb, x, -vt + y, vw, vh);
  function sample(i) { // one of the averaged frames
    const a = hal(i, 3) * 2 * Math.PI, r = Math.sqrt(hal(i, 2)) * .13; tmp.copy(sunDir).add(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r)).normalize(); aim(sun, tmp);
    const y = hal(i, 5) * .97 + .03, q = hal(i, 7) * 2 * Math.PI, s = Math.sqrt(1 - y * y); aim(dome, tmp.set(Math.cos(q) * s, y, Math.sin(q) * s));
    U.uSeed.value = i; hemi.intensity = 0; dome.intensity = SKY * 2; dome.shadow.intensity = 1; jitter((hal(i, 2) - .5) / dpr * 1.2, (hal(i, 3) - .5) / dpr * 1.2);
    gl.shadowMap.needsUpdate = true; gl.render(scene, cam); hemi.intensity = SKY; dome.intensity = 0; dome.shadow.intensity = 0; jitter(0, 0);
  }

  // ---------- size and loop ----------
  let dpr = Math.min(devicePixelRatio || 1, 2);
  const size = () => { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; gl.setPixelRatio(dpr); gl.setSize(w, h, false); const old = cam.aspect; vw = w; vh = h; vt = Math.min(92, h * .17); cam.aspect = w / (h - vt - vb); jitter(0, 0);
    const bw = canvas.width, bh = canvas.height; acc.setSize(bw, bh); grab?.dispose(); grab = new THREE.FramebufferTexture(bw, bh); laser.size(bw, bh, dpr);
    if (sel) zoom(1); else if (S.mode !== 'tour' && Math.abs(old - cam.aspect) > .02) goHome(S.mode === 'section' ? secDir() : HOME, 1); wake(); };
  const ro = new ResizeObserver(size); ro.observe(stage);
  let last = 0, slow = 0, stop = false, cost = 0; const TOUR = 15; // seconds
  const rate = (t) => t < 1.4 ? .5 : N / TOUR * (t < 6 ? .1 + t * .05 : t < 40 ? .5 : 1.12); // slow at the first screws
  function frame(now) {
    if (stop) return; requestAnimationFrame(frame); const raw = now - last; last = now; const dt = Math.min(.1, raw / 1000);
    if (S.play?.k === 't') { S.t += rate(S.t) * dt * (S.mode === 'build' ? .5 : 1); if (S.t >= S.play.stop) { S.t = Math.min(S.play.stop, N + FLY); S.play = null; }
      if (S.mode === 'tour' || !touched) { dv.copy(cam.position).sub(ctl.target).applyAxisAngle(Y, dt * (S.mode === 'tour' ? .17 : .06)); cam.position.copy(ctl.target).add(dv); }
      apply(); follow(1 - Math.exp(-dt * 3)); text(); if (S.mode === 'tour' && !S.play) finish(); }
    const fw = S.play?.k === 't' ? FLY : .9; // resting items sit still; playing ones fly in
    if (S.fw !== fw && S.t < N) { S.fw = calm || Math.abs(fw - S.fw) < .3 ? fw : S.fw + (fw - S.fw) * (1 - Math.exp(-dt * 5)); apply(); wake(true); }
    if (S.play?.k === 'e') { const s = Math.sign(S.play.to - S.e); change(() => { S.e += s * dt / 4.2; if ((S.play.to - S.e) * s <= 0) { S.e = S.play.to; S.play = null; } }); text(); }
    if (U.uPop.value !== popTo) { const q = dt / .7; U.uPop.value = popTo ? Math.min(1, U.uPop.value + q) : Math.max(0, U.uPop.value - q); wake(true); }
    if (S.enter > 0) { S.enter = Math.max(0, S.enter - dt / 1.7); laser.heat(.9); apply(); wake(true); }
    if (glide) { glide.t += dt * 1000 / glide.ms; const k = ease(glide.t), a = new THREE.Spherical().setFromVector3(glide.p), b = new THREE.Spherical().setFromVector3(glide.d1); let dth = b.theta - a.theta; dth -= Math.round(dth / (2 * Math.PI)) * 2 * Math.PI;
      const sp = new THREE.Spherical(a.radius + (glide.D - a.radius) * k, a.phi + (b.phi - a.phi) * k, a.theta + dth * k); ctl.target.lerpVectors(glide.c, glide.c1, k); cam.position.setFromSpherical(sp).add(ctl.target); if (glide.t >= 1) glide = null; wake(); }
    ctl.enabled = !glide && S.mode !== 'tour'; ctl.update();
    if (sel) follow1();
    const busy = dirty > 0; let drawn = false;
    if (busy) {
      dirty--; if (shadow) { layout(); lights(); gl.shadowMap.needsUpdate = true; shadow = false; } else if (!dirty) { aim(sun, sunDir); }
      gl.render(scene, cam); drawn = true;
      if (raw > 45 && raw < 400 && (S.play || S.cut)) { if (++slow > 14 && dpr > 1) { dpr = Math.max(1, dpr - .35); slow = 0; size(); } } else slow = Math.max(0, slow - 1);
    } else if (half && still < STILLS) { // at rest: refine one frame at a time, so a touch is answered at once
      still++; if (still > 6) cost += (raw - cost) * .2; if (cost > 90 && still > 12) still = STILLS; // a slow phone settles for fewer
      sample(still); gl.copyFramebufferToTexture(grab); addM.blendAlpha = 1 / still; pass(addM, grab, acc); pass(showM, acc.texture, null); drawn = true;
      if (still === STILLS) { gl.shadowMap.needsUpdate = true; aim(sun, sunDir); }
    }
    if (S.cut) {
      if (contour) { laser.cut(S.ax, laser.st.w, (it) => S.focus < 0 || it.a === S.focus); contour = false; }
      if (!calm || drawn) { if (!drawn) pass(showM, acc.texture, null); laser.step(dt, now); laser.draw(cam); }
    }
  }
  // ---------- go ----------
  size();
  if (calm || store.get('ebl-seen-' + info.id)) { cam.position.copy(HOME).multiplyScalar(2000); S.mode = 'explode'; document.body.dataset.mode = 'explode'; apply(); layout(); fit(HOME, f1); ctl.target.copy(f1.c); cam.position.copy(f1.c).addScaledVector(HOME, f1.d); wake(true); text(); }
  else { S.mode = document.body.dataset.mode = 'tour'; S.t = .999; S.play = { k: 't', stop: N + FLY }; cam.position.copy(HOME).applyAxisAngle(Y, -2.6).multiplyScalar(100); apply(); follow(); text(); }
  requestAnimationFrame(frame);
  const dispose = () => { stop = true; clearTimeout(nudge); ro.disconnect(); ctl.dispose(); care?.dispose(); canvas.removeEventListener('pointerdown', down); canvas.removeEventListener('click', up); grab?.dispose(); trash.forEach((x) => x.dispose()); gl.setRenderTarget(null); gl.clear(); gl.renderLists.dispose(); };
  return { dispose, api: { S, care, pick, sel: () => sel, mode, goHome, apply, text, change, wake, A, laser, rd: gl, still: () => still, set: (o) => { Object.assign(S, o); apply(); goHome(o.dir ? new THREE.Vector3(...o.dir).normalize() : S.cut ? secDir() : HOME, 1); text(); } } };
}

const sheet = $('about'), hideSheet = () => { sheet.hidden = true; };
$('info').onclick = () => { sheet.hidden = false; sheet.firstElementChild.scrollTop = 0; $('close').focus({ preventScroll: true }); };
$('close').onclick = () => { hideSheet(); $('info').focus(); };
sheet.onclick = (e) => { if (e.target === sheet) $('close').click(); };
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !sheet.hidden) $('close').click(); });

export function close() { ticket++; live?.abort?.abort(); live?.view?.dispose(); live = null; hideSheet(); delete window.viewer; document.body.dataset.mode = 'load'; }
export async function open(p) {
  close(); const me = ticket, abort = new AbortController(); live = { abort };
  document.title = p.name; $('pname').textContent = p.name; $('sub').textContent = p.sub; $('n').textContent = ''; $('of').textContent = '';
  const ld = $('load'), bar = $('bar'); ld.hidden = false; $('loadimg').src = `thumbs/${p.id}.webp`; $('loadt').textContent = 'טוען את הדגם'; bar.parentElement.hidden = false; bar.style.width = '0'; $('retry').hidden = true;
  try {
    const d = await load(p, abort.signal, (k) => { bar.style.width = k * 100 + '%'; }); if (me !== ticket) return;
    await new Promise((r) => setTimeout(r, 30)); if (me !== ticket) return; // let the full bar show before the heavy work
    const v = start(d, p); live = { abort, view: v }; window.viewer = v.api; ld.hidden = true;
  } catch (e) { if (me !== ticket || e.name === 'AbortError') return; console.error(e); $('loadt').textContent = 'הדגם לא נטען.'; bar.parentElement.hidden = true; $('retry').hidden = false; $('retry').onclick = () => open(p); }
}

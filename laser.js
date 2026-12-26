// The glowing cut: finds where the cut plane meets every part, and draws that contour as a hot laser line with sparks.
import * as THREE from 'three';

const MAXS = 60000, SPARKS = 260;
const FS_QUAD = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';

export function makeLaser(rd, geos, items, calm) {
  // index ranges per item, so that only parts the plane really touches are walked
  const src = geos.map((g) => {
    const X = g.index.array, I = g.attributes.aId.array, R = new Map(); let s = 0;
    for (let i = 3; i <= X.length; i += 3) if (i === X.length || I[X[i]] !== I[X[s]]) { R.set(I[X[s]], [s, i]); s = i; }
    return { X, P: g.attributes.position.array, R };
  });
  const seg = new Float32Array(MAXS * 7); let n = 0; const box = { u0: 0, u1: 1, v0: 0, v1: 1 };
  const spk = new Float32Array(SPARKS * 7), sp = Array.from({ length: SPARKS }, () => ({ l: 0, m: 1, p: [0, 0, 0], v: [0, 0, 0] }));

  function cut(ax, w, seen) { // contour in the assembled pose
    n = 0; const u = (ax + 1) % 3, v = (ax + 2) % 3; box.u0 = box.v0 = 1e9; box.u1 = box.v1 = -1e9;
    for (const it of items) {
      if (!seen(it) || it.wb[ax] >= w || it.wb[ax + 3] <= w) continue;
      for (const { X, P, R } of src) {
        const r = R.get(it.id); if (!r) continue;
        for (let i = r[0]; i < r[1] && n < MAXS; i += 3) {
          const a = X[i] * 3, b = X[i + 1] * 3, c = X[i + 2] * 3, da = P[a + ax] - w, db = P[b + ax] - w, dc = P[c + ax] - w;
          const sa = da > 0, sb = db > 0, sc = dc > 0; if (sa === sb && sb === sc) continue;
          const [o, p, q, e, f, g] = sa === sb ? [c, a, b, dc, da, db] : sa === sc ? [b, a, c, db, da, dc] : [a, b, c, da, db, dc];
          const s = e / (e - f), t = e / (e - g), k = n * 7;
          for (let j = 0; j < 3; j++) { seg[k + j] = P[o + j] + (P[p + j] - P[o + j]) * s; seg[k + 3 + j] = P[o + j] + (P[q + j] - P[o + j]) * t; }
          seg[k + 6] = 1; n++;
          const x = seg[k + u], y = seg[k + v]; if (x < box.u0) box.u0 = x; if (x > box.u1) box.u1 = x; if (y < box.v0) box.v0 = y; if (y > box.v1) box.v1 = y;
        }
      }
    }
    const b = mesh.geometry.attributes.aA.data; b.clearUpdateRanges(); b.addUpdateRange(0, n * 7); b.needsUpdate = true; mesh.geometry.instanceCount = n;
  }

  const quad = new Float32Array([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0]);
  const strip = (arr, max) => {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(quad, 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    const b = new THREE.InstancedInterleavedBuffer(arr, 7); b.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('aA', new THREE.InterleavedBufferAttribute(b, 3, 0)); g.setAttribute('aB', new THREE.InterleavedBufferAttribute(b, 3, 3)); g.setAttribute('aI', new THREE.InterleavedBufferAttribute(b, 1, 6)); g.instanceCount = max; return g;
  };
  const UN = { uRes: { value: new THREE.Vector2(1, 1) }, uW: { value: 10 }, uTime: { value: 0 }, uSw: { value: new THREE.Vector4(0, 1, 0, 1) }, uSwW: { value: 30 }, uHeat: { value: 0 }, uDim: { value: 1 }, uSpark: { value: 0 } };
  const mk = (spark) => new THREE.ShaderMaterial({
    uniforms: { ...UN, uSpark: { value: spark } }, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
    vertexShader: `attribute vec3 aA,aB; attribute float aI; uniform vec2 uRes; uniform float uW,uTime,uSwW,uHeat,uSpark; uniform vec4 uSw; varying vec2 vP; varying float vL,vI;
      float h(vec3 p){ return fract(sin(dot(floor(p*.7),vec3(12.99,78.23,37.72)))*43758.5453); }
      void main(){ vec4 a=projectionMatrix*modelViewMatrix*vec4(aA,1.), b=projectionMatrix*modelViewMatrix*vec4(aB,1.);
        if(a.w<.1||b.w<.1||aI<=0.){ gl_Position=vec4(2.,2.,2.,1.); return; }
        vec2 A=a.xy/a.w*uRes*.5, B=b.xy/b.w*uRes*.5, d=B-A; float L=length(d); d=L>.001?d/L:vec2(1.,0.); vec2 m=vec2(-d.y,d.x);
        float W=uSpark>.5?uW*.5:uW; float x=mix(-W,L+W,position.x), y=position.y*W; vec2 q=A+d*x+m*y;
        vP=vec2(x,y); vL=L;
        if(uSpark>.5) vI=aI; else { vec3 c=(aA+aB)*.5; float s=dot(c,uSw.xyz)-uSw.w; float hot=exp(-s*s/(uSwW*uSwW)), r=h(c), tw=pow(.5+.5*sin(uTime*(2.+r*5.)+r*60.),10.);
          vI=.62+.75*hot+.5*tw*r+uHeat*.7; }
        gl_Position=vec4(q/(uRes*.5),0.,1.); }`,
    fragmentShader: `uniform float uW,uDim,uSpark; varying vec2 vP; varying float vL,vI;
      void main(){ float x=vP.x-clamp(vP.x,0.,vL); float d=length(vec2(x,vP.y))/(uSpark>.5?uW*.5:uW); if(d>1.) discard;
        float k=uW/11.; float core=1.-smoothstep(.07,.17,d), glow=pow(1.-d,3.); float i=vI*uDim;
        vec3 c=vec3(1.,.74,.12)*glow*.62*i+vec3(1.,.93,.6)*core*i; c=min(c,vec3(1.));
        gl_FragColor=vec4(c,min(1.,max(c.r,core*i))); }`,
  });
  const lineM = mk(0), sparkM = mk(1), scene = new THREE.Scene(), gS = strip(spk, SPARKS), mesh = new THREE.Mesh(strip(seg, 0), lineM), sm = new THREE.Mesh(gS, sparkM);
  mesh.frustumCulled = sm.frustumCulled = false; scene.add(mesh, sm);
  // the sheet of light the cut plane rides on, and the bright line where the beam is now
  const beamA = new Float32Array(7 * 2), bm = new THREE.Mesh(strip(beamA, 2), sparkM); bm.frustumCulled = false; scene.add(bm);
  const rt = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter, generateMipmaps: false }), rb = [0, 1].map(() => new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter }));
  const oc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), full = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), fs = new THREE.Scene(); full.frustumCulled = false; fs.add(full);
  const blurM = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, d: { value: new THREE.Vector2() } }, vertexShader: FS_QUAD, depthTest: false, depthWrite: false, blending: THREE.NoBlending, fragmentShader: `uniform sampler2D t; uniform vec2 d; varying vec2 vUv; void main(){ vec4 c=texture2D(t,vUv)*.2; for(int i=1;i<6;i++){ float w=.16*exp(-float(i*i)/9.); c+=(texture2D(t,vUv+d*float(i))+texture2D(t,vUv-d*float(i)))*w; } gl_FragColor=c; }` });
  // over white plastic a purely added glow would vanish, so the picture under the line is held back a little
  const mixM = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, b: { value: null } }, vertexShader: FS_QUAD, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    fragmentShader: `uniform sampler2D t,b; varying vec2 vUv; void main(){ vec4 l=texture2D(t,vUv), g=texture2D(b,vUv); vec3 c=l.rgb+g.rgb*vec3(1.,.72,.2)*.85*(1.-l.a); float a=max(max(c.r,c.g),l.a); gl_FragColor=vec4(min(c,vec3(1.)),min(1.,a*.92)); }` });

  const st = { ax: 0, w: 0, side: 1, sweep: 0, emit: 0 };
  const size = (w, h, dpr) => { rt.setSize(w, h); rb.forEach((r) => r.setSize(Math.ceil(w / 4), Math.ceil(h / 4))); UN.uRes.value.set(w, h); UN.uW.value = 8.5 * dpr; };
  function step(dt, now) {
    const ax = st.ax, u = (ax + 1) % 3, v = (ax + 2) % 3, vert = ax === 1 ? v : 1; // the beam sweeps up and down, or front to back in a level cut
    const lo = vert === u ? box.u0 : box.v0, hi = vert === u ? box.u1 : box.v1, len = Math.max(1, hi - lo);
    st.sweep = (st.sweep + dt / 5.2) % 2; const k = st.sweep < 1 ? st.sweep : 2 - st.sweep, at = lo + len * (k * k * (3 - 2 * k)); const dir = [0, 0, 0]; dir[vert] = 1;
    UN.uSw.value.set(dir[0], dir[1], dir[2], at); UN.uSwW.value = len * .07; UN.uTime.value = now / 1000; UN.uHeat.value *= Math.exp(-dt * 1.6);
    const other = vert === u ? v : u, o0 = other === u ? box.u0 : box.v0, o1 = other === u ? box.u1 : box.v1, pad = (o1 - o0) * .06;
    for (const [j, x] of [[0, o0 - pad], [3, o1 + pad]]) { beamA[j + ax] = st.w; beamA[j + vert] = at; beamA[j + other] = x; } beamA[6] = n ? .34 : 0; beamA[13] = 0; bm.geometry.attributes.aA.data.needsUpdate = true;
    // sparks: born on the contour near the beam, or anywhere while the plane is being moved
    st.emit += dt * (calm ? 0 : 26 + UN.uHeat.value * 420); const g = len * .55;
    for (const s of sp) {
      if (s.l <= 0 && st.emit >= 1 && n) {
        st.emit -= 1; let best = -1, bd = 1e9; const tries = UN.uHeat.value > .25 ? 1 : 14; for (let q = 0; q < tries; q++) { const i = (Math.random() * n) | 0, d = Math.abs(seg[i * 7 + vert] - at); if (d < bd) { bd = d; best = i; } }
        const i = best * 7, f = Math.random(); for (let j = 0; j < 3; j++) { s.p[j] = seg[i + j] + (seg[i + 3 + j] - seg[i + j]) * f; s.v[j] = (Math.random() - .5) * len * .5; } s.v[ax] = st.side * (.1 + Math.random() * .55) * len; s.v[1] += Math.random() * len * .35; s.m = s.l = .35 + Math.random() * .6;
      }
      if (s.l > 0) { s.l -= dt; s.v[1] -= g * dt * 2.2; for (let j = 0; j < 3; j++) s.p[j] += s.v[j] * dt; }
    }
    if (st.emit > 40) st.emit = 0;
    sp.forEach((s, i) => { const k7 = i * 7; for (let j = 0; j < 3; j++) { spk[k7 + j] = s.p[j]; spk[k7 + 3 + j] = s.p[j] - s.v[j] * .022; } spk[k7 + 6] = s.l > 0 ? 1.5 * s.l / s.m : 0; }); gS.attributes.aA.data.needsUpdate = true;
  }
  function draw(cam) { // on top of what the canvas already shows
    const ac = rd.autoClear, cc = rd.getClearAlpha(); rd.autoClear = false; UN.uDim.value = (cam.position.getComponent(st.ax) - st.w) * st.side > 0 ? 1 : .22;
    rd.setRenderTarget(rt); rd.setClearAlpha(0); rd.clear(); rd.render(scene, cam);
    const w = rb[0].width, h = rb[0].height; full.material = blurM; blurM.uniforms.t.value = rt.texture; blurM.uniforms.d.value.set(1.4 / w, 0); rd.setRenderTarget(rb[0]); rd.render(fs, oc); blurM.uniforms.t.value = rb[0].texture; blurM.uniforms.d.value.set(0, 1.4 / h); rd.setRenderTarget(rb[1]); rd.render(fs, oc);
    rd.setRenderTarget(null); full.material = mixM; mixM.uniforms.t.value = rt.texture; mixM.uniforms.b.value = rb[1].texture; rd.render(fs, oc); rd.autoClear = ac; rd.setClearAlpha(cc);
  }
  const heat = (h) => { UN.uHeat.value = Math.min(1, Math.max(UN.uHeat.value, h)); };
  const dispose = () => { [rt, ...rb, lineM, sparkM, blurM, mixM, mesh.geometry, gS, bm.geometry, full.geometry].forEach((x) => x.dispose()); };
  return { rt, rb, mesh, cut, size, step, draw, heat, st, dispose, count: () => n };
}

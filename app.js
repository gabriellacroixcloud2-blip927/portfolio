// Portfolio motion: a WebGL particle scene, signal waves, and scroll effects. No libraries.
(() => {
const root = document.documentElement, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TAU = Math.PI * 2, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
let seed = 7;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

/* ---------- Career map ---------- */
const cells = $$('.map button'), detail = $('#detail');
function pick(x) {
  cells.forEach(y => y.setAttribute('aria-pressed', y === x));
  const h = document.createElement('b'); h.textContent = x.dataset.h; detail.replaceChildren(h, x.dataset.t);
}
cells.forEach(x => x.addEventListener('click', () => pick(x)));
if (cells.length) pick(cells[cells.length - 2]);

/* ---------- Shapes: points are [x, y, z, brightness]; brightness 2 means "hot" ---------- */
const N = 4200;
const hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
function noise(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), f = t => t * t * (3 - 2 * t), u = f(x - X), v = f(y - Y), w = f(z - Z);
  let r = 0;
  for (let i = 0; i < 8; i++) { const a = i & 1, b = i >> 1 & 1, c = i >> 2; r += hash(X + a, Y + b, Z + c) * (a ? u : 1 - u) * (b ? v : 1 - v) * (c ? w : 1 - w); }
  return r;
}
class Shape {
  constructor() { this.p = []; this.e = []; this.paths = []; }
  add(x, y, z, b = .6) { return this.p.push([x, y, z, b]) - 1; }
  // Closed loop of points, optionally stitched to the previous loop
  ring(pts, b, prev, stitch = 1) {
    const ids = pts.map(q => this.add(q[0], q[1], q[2], q[3] ?? b));
    ids.forEach((id, i) => { this.e.push([id, ids[(i + 1) % ids.length]]); if (prev && i % stitch === 0) this.e.push([prev[i], id]); });
    return ids;
  }
  near(from, to, k, max) {
    for (let i = from; i < to; i++) {
      const a = this.p[i], best = [];
      for (let j = from; j < to; j++) {
        if (j === i) continue;
        const q = this.p[j], d = (a[0] - q[0]) ** 2 + (a[1] - q[1]) ** 2 + (a[2] - q[2]) ** 2;
        if (d < max * max && (best.length < k || d < best[best.length - 1][0])) { best.push([d, j]); best.sort((m, n) => m[0] - n[0]); if (best.length > k) best.pop(); }
      }
      best.forEach(([, j]) => { if (i < j || !best.length) this.e.push([i, j]); });
    }
  }
  // Signals follow walks through the edges that keep their heading, so they read as travel
  walks(count, len) {
    const adj = this.p.map(() => []);
    this.e.forEach(([a, b]) => { adj[a].push(b); adj[b].push(a); });
    for (let n = 0, tries = 0; n < count && tries < count * 8; tries++) {
      let c = this.e[Math.floor(rnd() * this.e.length)][0], dir = [rnd() - .5, rnd() - .5, rnd() - .5];
      const path = [c], seen = new Set(path);
      while (path.length <= len) {
        let best = -1, top = -9, bd;
        for (const j of adj[c]) {
          if (seen.has(j)) continue;
          const d = [0, 1, 2].map(k => this.p[j][k] - this.p[c][k]), l = Math.hypot(...d) || 1;
          const s = (d[0] * dir[0] + d[1] * dir[1] + d[2] * dir[2]) / l + rnd() * .12;
          if (s > top) { top = s; best = j; bd = d.map(v => v / l); }
        }
        if (best < 0) break;
        path.push(best); seen.add(best); c = best; dir = dir.map((v, k) => v * .5 + bd[k] * .5);
      }
      if (path.length > 6) { this.paths.push(path); n++; }
    }
  }
  done(count = 80, len = 22) {
    if (count) this.walks(count, len);
    while (this.p.length < N) { // drifting dust fills the remainder
      const a = rnd() * TAU, y = rnd() * 2 - 1, r = 1.15 + rnd() * .55, s = Math.sqrt(1 - y * y);
      this.add(Math.cos(a) * s * r, y * r * .85, Math.sin(a) * s * r, .22);
    }
    if (this.p.length > N) throw Error('Shape has too many points: ' + this.p.length);
    return this;
  }
}
function brainInto(S, count, sc, cx, cy, cz, gain = 1) {
  const start = S.p.length, put = (x, y, z, b) => S.add(x * sc + cx, y * sc + cy, z * sc + cz, b * gain);
  const main = Math.floor(count * .83), cere = Math.floor(count * .12);
  for (let n = 0; n < main;) {
    const y = rnd() * 2 - 1, a = rnd() * TAU, s = Math.sqrt(1 - y * y), d = [Math.cos(a) * s, y, Math.sin(a) * s];
    // Bands of a smooth noise field wind like the folds of a cortex
    const f = noise(d[0] * 2.3 + 9, d[1] * 2.3 + 4, d[2] * 2.3 + 7) + .35 * noise(d[0] * 5 + 3, d[1] * 5, d[2] * 5);
    const ridge = Math.abs(Math.sin(f * 12.5));
    if (rnd() > ridge ** 11) continue;
    // The groove that separates the temporal lobe, seen from the side
    const gz = clamp((d[2] + .45) / 1.1, 0, 1), gy = .16 - gz * .42;
    if (Math.abs(d[0]) > .3 && d[2] > -.45 && d[2] < .75 && Math.abs(y - gy) < .06) continue;
    const lobe = .2 * Math.exp(-((Math.abs(d[0]) - .75) ** 2 + (y + .5) ** 2 + (d[2] - .3) ** 2) * 5);
    const r = (.93 + .08 * ridge + lobe) * (1 - .2 * Math.exp(-((d[0] / .09) ** 2)) * (y > -.3 ? 1 : 0));
    put(d[0] * r * .7, (y < 0 ? y * (d[2] > .45 ? .5 : .68) : y * (.76 - .1 * d[2])) * r + .14, d[2] * r * .98, .4 + .6 * ridge); n++;
  }
  const a0 = S.p.length;
  for (let i = 0; i < cere; i++) {
    const row = i % 9, v = (row + .5) / 9 * 2 - 1, a = rnd() * TAU, s = Math.sqrt(1 - v * v);
    put(Math.cos(a) * s * .42, v * .2 - .46, Math.sin(a) * s * .28 - .56, .8);
  }
  const b0 = S.p.length;
  for (let i = start; i < start + count - (b0 - start); i++) {
    const t = rnd(), a = rnd() * TAU, r = .13 - .04 * t;
    put(Math.cos(a) * r, -.4 - t * .55, Math.sin(a) * r - .2 - t * .14, .7);
  }
  S.near(start, a0, 4, .1 * sc); S.near(a0, b0, 3, .16 * sc); S.near(b0, S.p.length, 3, .2 * sc);
}
function brain() { const S = new Shape(); brainInto(S, 3950, 1.05, 0, .04, 0); return S.done(120, 24); }

function head() {
  const S = new Shape();
  // height, front, back, half width: a side profile swept into a head
  const K = [[1, .0, -.14, .06], [.95, .25, -.42, .28], [.85, .43, -.62, .43], [.7, .55, -.74, .52], [.5, .61, -.8, .56], [.32, .63, -.79, .56], [.2, .57, -.76, .55], [.05, .59, -.7, .54], [-.1, .59, -.6, .51], [-.25, .57, -.5, .46], [-.42, .57, -.42, .36], [-.52, .44, -.38, .29], [-.59, .14, -.37, .26], [-.75, .06, -.39, .25], [-.88, .1, -.44, .33], [-1, .18, -.5, .58]];
  const at = y => { let i = 0; while (i < K.length - 2 && K[i + 1][0] > y) i++; const a = K[i], b = K[i + 1], t = clamp((a[0] - y) / (a[0] - b[0]), 0, 1), s = t * t * (3 - 2 * t) * .4 + t * .6; return [1, 2, 3].map(k => a[k] + (b[k] - a[k]) * s); };
  const g = (v, c, w) => Math.exp(-(((v - c) / w) ** 2));
  let prev;
  for (let i = 0; i < 48; i++) {
    const y = .99 - i / 47 * 1.99, [f, b, w] = at(y), mid = -.08, pts = [];
    for (let j = 0; j < 42; j++) {
      const u = j / 42 * TAU, th = u - .5 * Math.sin(u), c = Math.cos(th), x = Math.sin(th) * w;
      let z = mid + (c > 0 ? f - mid : mid - b) * c;
      if (c > 0) {
        const nose = y < .24 && y > -.16 ? (y > -.07 ? (.24 - y) / .31 : (y + .16) / .09) : 0;
        z += .15 * nose * g(x, 0, .075 + .03 * nose) + .045 * (g(y, -.21, .03) + g(y, -.3, .035)) * g(x, 0, .15);
        z -= .085 * g(y, .16, .07) * g(Math.abs(x), .21, .1);
        z += .03 * g(y, .3, .05) * g(Math.abs(x), .2, .16);
      }
      pts.push([x, y, z, c > 0 ? .75 : .42]);
    }
    prev = S.ring(pts, .6, prev, 2);
  }
  for (const s of [-1, 1]) for (const r of [.13, .08]) S.ring(Array.from({ length: 16 }, (_, j) => { const a = j / 16 * TAU; return [s * (.57 + (r < .1 ? .03 : 0)), .06 + Math.sin(a) * r, -.1 + Math.cos(a) * r * .7]; }), 1);
  brainInto(S, 1000, .47, 0, .46, -.1, 1.6);
  return S.done(85, 26);
}

function bot() {
  const S = new Shape();
  const box = (cx, cy, cz, w, h, d, r, levels, per, b) => {
    let prev;
    for (let i = 0; i < levels; i++) {
      const y = -h + 2 * h * i / (levels - 1), over = Math.max(0, Math.abs(y) - (h - r)), inset = r - Math.sqrt(Math.max(0, r * r - over * over));
      const pts = Array.from({ length: per }, (_, j) => { const a = j / per * TAU, c = Math.cos(a), s = Math.sin(a), n = 5, k = (Math.abs(c) ** n + Math.abs(s) ** n) ** (-1 / n); return [cx + s * k * (w - inset), cy + y, cz + c * k * (d - inset)]; });
      prev = S.ring(pts, b, prev, 4);
    }
  };
  const loop = (n, f, b, prev, st) => S.ring(Array.from({ length: n }, (_, j) => f(j / n * TAU)), b, prev, st);
  box(0, .4, 0, .54, .36, .4, .16, 15, 48, .6);
  let p;
  for (const k of [1, .94]) p = loop(60, a => { const c = Math.cos(a), s = Math.sin(a), q = (Math.abs(c) ** 5 + Math.abs(s) ** 5) ** -.2 * k; return [c * q * .42, .42 + s * q * .23, .43]; }, 1, p, 60);
  for (const s of [-1, 1]) {
    for (const r of [.1, .07, .035]) loop(18, a => [s * .19 + Math.cos(a) * r, .47 + Math.sin(a) * r, .45], 2);
    p = null; for (const x of [.55, .62, .66]) p = loop(18, a => [s * x, .4 + Math.sin(a) * .13, Math.cos(a) * .13], .9, p, 3);
    p = null; for (let i = 0; i < 6; i++) { const v = -1 + 2 * (i + .5) / 6, q = Math.sqrt(1 - v * v) * .13; p = loop(14, a => [s * .6 + Math.cos(a) * q, -.24 + v * .13, Math.sin(a) * q], .7, p, 2); }
    p = null; for (let i = 0; i < 9; i++) p = loop(12, a => [s * (.62 + i * .006) + Math.cos(a) * .085, -.38 - i * .05, Math.sin(a) * .085 + i * i * .003], .6, p, 3);
    p = null; for (const r of [.05, .11, .1]) p = loop(12, a => [s * .67 + Math.cos(a) * r, -.82 - (r > .1 ? .05 : r < .06 ? 0 : .1), .24 + Math.sin(a) * r], .9, p, 3);
  }
  let last; for (let i = 0; i < 26; i++) { const id = S.add(-.15 + i * .012, .28 + Math.sin(i * .95) * .022, .45, 2); if (last !== undefined) S.e.push([last, id]); last = id; }
  last = undefined; for (let i = 0; i < 10; i++) { const id = S.add(0, .76 + i * .017, 0, .9); if (last !== undefined) S.e.push([last, id]); last = id; }
  p = null; for (let i = 0; i < 5; i++) { const v = -.9 + i * .45, q = Math.sqrt(1 - v * v) * .06; p = loop(10, a => [Math.cos(a) * q, .98 + v * .06, Math.sin(a) * q], 2, p, 2); }
  p = null; for (const y of [.03, -.02, -.07]) p = loop(24, a => [Math.cos(a) * .17, y, Math.sin(a) * .17], .7, p, 2);
  box(0, -.42, 0, .44, .33, .3, .14, 13, 44, .55);
  for (const r of [.13, .09, .04]) loop(20, a => [Math.cos(a) * r, -.36 + Math.sin(a) * r, .33], 2);
  p = null; for (const r of [.5, .72, .95]) p = loop(56, a => [Math.cos(a) * r, -.98, Math.sin(a) * r], .35, p, 7);
  return S.done(85, 24);
}

function network() {
  const S = new Shape(), counts = [6, 9, 12, 9, 4], radii = [.46, .7, .86, .66, .34], layers = [];
  counts.forEach((c, l) => {
    const x = (l - 2) * .56;
    layers.push(Array.from({ length: c }, (_, i) => {
      const inner = c > 8 && i % 3 === 2, a = i / c * TAU + l * .4, r = radii[l] * (inner ? .42 : 1), y = Math.sin(a) * r, z = Math.cos(a) * r, id = S.add(x, y, z, 2);
      let p; for (let k = 0; k < 4; k++) { const v = -.75 + k * .5, q = Math.sqrt(1 - v * v) * .062; p = S.ring(Array.from({ length: 10 }, (_, j) => { const t = j / 10 * TAU; return [x + Math.cos(t) * q, y + v * .062, z + Math.sin(t) * q]; }), .95, p, 2); }
      return id;
    }));
  });
  const next = new Map();
  for (let l = 0; l < 4; l++) for (const a of layers[l]) {
    const to = [...layers[l + 1]].sort(() => rnd() - .5).slice(0, 3), A = S.p[a];
    next.set(a, to.map(b => {
      const B = S.p[b], chain = [a];
      for (let i = 1; i < 7; i++) chain.push(S.add(A[0] + (B[0] - A[0]) * i / 7, A[1] + (B[1] - A[1]) * i / 7, A[2] + (B[2] - A[2]) * i / 7, .5));
      chain.push(b); chain.forEach((c, i) => i && S.e.push([chain[i - 1], c])); return chain;
    }));
  }
  for (let n = 0; n < 90; n++) {
    let c = layers[0][Math.floor(rnd() * 6)]; const path = [c];
    while (next.has(c)) { const o = next.get(c), ch = o[Math.floor(rnd() * o.length)]; path.push(...ch.slice(1)); c = path[path.length - 1]; }
    S.paths.push(path);
  }
  return S.done(0);
}

/* ---------- WebGL scene ---------- */
const common = `precision highp float;
attribute vec4 a,b; attribute float s; uniform float m,t,yaw,pitch,asp,zoom; varying vec3 vc; varying float va;
float K(){return smoothstep(0.,1.,clamp(m*1.6-s*.6,0.,1.));}
vec4 place(out float br,out float dep){float k=K();vec3 p=mix(a.xyz,b.xyz,k);br=mix(a.w,b.w,k);
 vec3 dir=normalize(vec3(sin(s*91.),cos(s*57.),sin(s*133.+1.))); p+=dir*sin(k*3.14159)*.42; p+=.008*sin(t*1.4+s*vec3(60.,90.,40.));
 float c=cos(yaw),n=sin(yaw);p=vec3(c*p.x+n*p.z,p.y,-n*p.x+c*p.z);c=cos(pitch);n=sin(pitch);p=vec3(p.x,c*p.y-n*p.z,n*p.y+c*p.z);
 dep=clamp((p.z+1.1)/2.2,0.,1.);float w=3.6-p.z;return vec4(p.x*zoom/asp,p.y*zoom,0.,w);}
vec3 tint(vec3 p){float g=.5+.5*sin(p.y*2.2+p.x*1.6-t*.7);return mix(vec3(.18,.42,1.),vec3(.25,.95,.86),g);}
`;
const progs = {
  dots: [common + `uniform float dpr;void main(){float br,d;gl_Position=place(br,d);float hot=clamp(br-1.,0.,1.);vc=mix(tint(mix(a.xyz,b.xyz,K())),vec3(1.,.6,.28),hot);
 va=min(br,1.)*(.12+1.*d*d)*(1.+hot*.5*sin(t*4.+s*3.));gl_PointSize=dpr*(1.6+2.2*d+hot*1.6)*(.8+.5*br);}`,
    `precision highp float;varying vec3 vc;varying float va;void main(){float r=length(gl_PointCoord-.5)*2.;float g=smoothstep(1.,.15,r)*va;gl_FragColor=vec4(vc*g,g);}`],
  web: [common + `uniform float al;void main(){float br,d;gl_Position=place(br,d);vc=tint(mix(a.xyz,b.xyz,K()));va=al*(.05+.55*d*d*d);}`,
    `precision highp float;varying vec3 vc;varying float va;void main(){gl_FragColor=vec4(vc*va,va);}`],
  // Each signal is a comet: a hot head with a cooling tail that moves along its path
  sig: [common + `attribute vec2 q;uniform float al,dpr,spark;void main(){float br,d;gl_Position=place(br,d);float h=fract(t*(.16+.1*fract(q.y*7.))+q.y)*46.;float k=h-q.x;
 float tail=k<0.?exp(k*2.2):exp(-k*.32);vc=mix(vec3(.3,.8,1.),vec3(1.,.66,.32),exp(-abs(k)*.35));va=al*tail*(.35+.65*d);
 if(spark>.5){va=al*exp(-k*k*1.6)*(.4+.6*d);gl_PointSize=dpr*(5.+13.*d);}}`,
    `precision highp float;varying vec3 vc;varying float va;uniform float spark;void main(){float g=va;if(spark>.5){float r=length(gl_PointCoord-.5)*2.;g*=smoothstep(1.,0.,r)*.35+smoothstep(.3,0.,r);}gl_FragColor=vec4(min(vc*g,1.),min(g,1.));}`]
};
function scene(cv) {
  const gl = cv.getContext('webgl', { antialias: true, premultipliedAlpha: true });
  if (!gl) return null;
  const P = {};
  for (const [k, [v, f]] of Object.entries(progs)) {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(k + ': ' + gl.getShaderInfoLog(s)); gl.attachShader(p, s); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(k + ': ' + gl.getProgramInfoLog(p));
    P[k] = { p, u: new Proxy({}, { get: (o, n) => o[n] ??= gl.getUniformLocation(p, n) }), a: Object.fromEntries(['a', 'b', 's', 'q'].map(n => [n, gl.getAttribLocation(p, n)])) };
  }
  const shapes = [brain(), head(), bot(), network()], seeds = Array.from({ length: N }, rnd);
  const all = seeds.map((_, i) => i), web = shapes.map(s => s.e.flat()), sig = [], sigQ = [];
  shapes.forEach(s => { const ids = [], q = []; s.paths.forEach(path => { const ph = rnd(); for (let i = 1; i < path.length; i++) { ids.push(path[i - 1], path[i]); q.push(i - 1, ph, i, ph); } }); sig.push(ids); sigQ.push(q); });
  const store = new Map();
  const buf = (key, make) => { if (!store.has(key)) { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(make()), gl.STATIC_DRAW); store.set(key, b); } return store.get(key); };
  const bind = (loc, b, n) => { if (loc < 0) return; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 0, 0); };
  const draw = (prog, name, ids, A, B, mode) => {
    bind(prog.a.a, buf(name + A, () => ids.flatMap(i => shapes[A].p[i])), 4); bind(prog.a.b, buf(name + B, () => ids.flatMap(i => shapes[B].p[i])), 4);
    bind(prog.a.s, buf(name + 's', () => ids.map(i => seeds[i])), 1); gl.drawArrays(mode, 0, ids.length);
  };
  let dpr = 1, asp = 1;
  const size = () => { dpr = Math.min(devicePixelRatio || 1, 2); const w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } asp = w / h || 1; gl.viewport(0, 0, w, h); };
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
  return { size, frame(A, B, m, t, yaw, pitch) {
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    const zoom = 2.8 * Math.min(1, asp), use = k => { const g = P[k]; gl.useProgram(g.p); for (let i = 0; i < 4; i++) gl.disableVertexAttribArray(i); gl.uniform1f(g.u.m, m); gl.uniform1f(g.u.t, t); gl.uniform1f(g.u.yaw, yaw); gl.uniform1f(g.u.pitch, pitch); gl.uniform1f(g.u.asp, asp); gl.uniform1f(g.u.zoom, zoom); return g; };
    const fades = A === B ? [[A, 1]] : [[A, clamp(1 - m * 2.4, 0, 1)], [B, clamp(m * 2.4 - 1.4, 0, 1)]];
    let g = use('web'); for (const [s, al] of fades) if (al) { gl.uniform1f(g.u.al, al); draw(g, 'w' + s, web[s], A, B, gl.LINES); }
    g = use('dots'); gl.uniform1f(g.u.dpr, dpr); draw(g, 'd', all, A, B, gl.POINTS);
    g = use('sig'); gl.uniform1f(g.u.dpr, dpr);
    for (const [s, al] of fades) if (al) { gl.uniform1f(g.u.al, al); bind(g.a.q, buf('q' + s, () => sigQ[s]), 2); gl.uniform1f(g.u.spark, 0); draw(g, 'g' + s, sig[s], A, B, gl.LINES); gl.uniform1f(g.u.spark, 1); draw(g, 'g' + s, sig[s], A, B, gl.POINTS); }
  } };
}

/* ---------- Signal waves ---------- */
function waves(cv) {
  const c = cv.getContext('2d'); let w, h, grad;
  const L = Array.from({ length: 13 }, (_, i) => ({ f: .0028 + rnd() * .003, p: rnd() * TAU, v: .25 + rnd() * .4, k: rnd(), sp: .05 + rnd() * .07, i }));
  return { size() { const d = Math.min(devicePixelRatio || 1, 2); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * d; cv.height = h * d; c.setTransform(d, 0, 0, d, 0, 0); grad = c.createLinearGradient(0, 0, w, 0); [[0, '#2f6bff00'], [.2, '#2f6bff'], [.55, '#40f2db'], [.8, '#ff9a48'], [1, '#ff9a4800']].forEach(([o, k]) => grad.addColorStop(o, k)); },
    frame(t) {
      c.clearRect(0, 0, w, h); c.globalCompositeOperation = 'lighter';
      for (const l of L) {
        const head = ((t * l.sp + l.k) % 1) * (w + 300) - 150, spread = (l.i - 6) / 6;
        const y = x => { const e = Math.sin(Math.PI * clamp(x / w, 0, 1)), d = (x - head) / 15; return h / 2 + e * (Math.sin(x * l.f + l.p + t * l.v) * h * .22 + spread * h * .16 * Math.sin(x * .002 + t * .2)) - (l.i % 3 ? 0 : Math.exp(-d * d * .5) * Math.cos(d * 2.6) * h * .24 * e); };
        c.beginPath(); for (let x = 0; x <= w; x += Math.abs(x - head) < 60 ? 3 : 10) x ? c.lineTo(x, y(x)) : c.moveTo(x, y(x));
        c.strokeStyle = grad; c.globalAlpha = l.i % 3 ? .3 : .8; c.lineWidth = l.i % 3 ? 1 : 1.6; c.stroke();
        if (head > 0 && head < w) { const Y = y(head), e = Math.sin(Math.PI * head / w), g = c.createRadialGradient(head, Y, 0, head, Y, 13); g.addColorStop(0, '#fff2df'); g.addColorStop(.25, '#ffa75a'); g.addColorStop(1, '#ffa75a00'); c.globalAlpha = e; c.fillStyle = g; c.fillRect(head - 13, Y - 13, 26, 26); }
      }
      c.globalAlpha = 1;
    } };
}

/* ---------- Run ---------- */
const items = [], stage = $('#stage'), tabs = $$('.forms button'), poses = [-1.25, .72, .42, .5];
const start = (cv, thing, frame) => { const it = { cv, thing, frame, on: true }; thing.size(); items.push(it); new ResizeObserver(() => { thing.size(); frame(clock); }).observe(cv); new IntersectionObserver(([e]) => { it.on = e.isIntersecting; }, { rootMargin: '80px' }).observe(cv); };
let clock = 2.5, from = 0, to = 0, begun = -9, changed = 2.5, mx = 0, my = 0, ex = 0, ey = 0, yaw = poses[0], redraw = null;
function show(i) {
  if (i === to) return;
  if (clock - begun < 2) from = to; else from = to;
  to = i; begun = changed = clock; tabs.forEach((b, j) => b.setAttribute('aria-pressed', j === i));
  if (paused) { from = to; yaw = poses[to]; redraw?.(clock); }
}
tabs.forEach((b, i) => b.addEventListener('click', () => { show(i); changed = clock + 8; }));
try {
  const s = scene($('#mind'));
  if (s) {
    redraw = t => {
      const m = from === to ? 1 : clamp((t - begun) / 2, 0, 1); if (m === 1) from = to;
      ex += (mx - ex) * .06; ey += (my - ey) * .06; yaw += (poses[to] - yaw) * .03;
      s.frame(from, to, m, t, yaw + Math.sin(t * .32) * .42 + ex * .6, .1 + Math.sin(t * .23) * .06 + ey * .3);
      if (!paused && t - changed > 7.5) show((to + 1) % 4);
    };
    start($('#mind'), s, redraw); root.classList.add('gl');
    addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
  }
} catch (e) { console.error(e); }
$$('.waves').forEach(cv => { const w = waves(cv); start(cv, w, w.frame); });

const toggle = $('#motion');
const label = () => { toggle.textContent = paused ? 'Play motion' : 'Pause motion'; root.classList.toggle('paused', paused); };
let prev = 0;
function tick(now) {
  if (paused) return;
  clock += Math.min(.05, (now - prev) / 1000); prev = now;
  if (!document.hidden) items.forEach(i => i.on && i.frame(clock));
  requestAnimationFrame(tick);
}
toggle.addEventListener('click', () => { paused = !paused; label(); if (!paused) { changed = clock; prev = performance.now(); requestAnimationFrame(tick); } });
label(); items.forEach(i => i.frame(clock));
if (!paused) { prev = performance.now(); requestAnimationFrame(tick); }

/* ---------- Scroll: charge the timeline as it is read ---------- */
const line = $('.jobs'), jobs = $$('.job');
if (line) {
  const charge = () => { const r = line.getBoundingClientRect(), y = clamp(innerHeight * .62 - r.top, 0, r.height); line.style.setProperty('--charge', y + 'px'); jobs.forEach(j => j.classList.toggle('lit', j.offsetTop < y)); };
  addEventListener('scroll', charge, { passive: true }); addEventListener('resize', charge); charge();
}
})();

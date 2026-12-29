// Park scene for the strap droppers. Metres, z up. drops.json: MuJoCo drops from park_record.py. latch.json: dropper parts from page_parts.py. ../model.*: the drone.
import * as THREE from "three";
const $ = i => document.getElementById(i), V3 = THREE.Vector3, M4 = THREE.Matrix4, small = innerWidth < 860;
const st = { kind: "A", h: 100, cam: "wide", speed: .2 };
// story in seconds: fly in, drop 1, move on, drop 2, fly off. A drop is WAIT s of hovering, then the recording, released .3 s into it
const IN = 4.5, WAIT = .7, REC = 3.08, MOVE = 2.4, OUT = 4.5, D1 = IN, D2 = D1 + WAIT + REC + MOVE, LEAVE = D2 + WAIT + REC, END = LEAVE + OUT, STEP = 1.3;
let seed = 7; const rnd = (a = 0, b = 1) => a + (b - a) * ((seed = (seed * 16807) % 2147483647) / 2147483647);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = x => (x = clamp(x), x * x * x * (x * (6 * x - 15) + 10)), mix = (a, b, f) => a + (b - a) * f;

const renderer = new THREE.WebGLRenderer({ canvas: $("c"), antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.75 : 2)); renderer.toneMapping = THREE.NeutralToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, 1, .05, 300); cam.up.set(0, 0, 1); scene.fog = new THREE.Fog("#cfe2ee", 22, 95);
scene.add(new THREE.HemisphereLight("#dcecff", "#7f9a5a", 1.7));
const sun = new THREE.DirectionalLight("#fff2d8", 3.1), SUN = new V3(-5, -7, 11); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .004;
Object.assign(sun.shadow.camera, { left: -2.6, right: 2.6, top: 2.6, bottom: -2.6, near: 1, far: 30 }); scene.add(sun, sun.target);
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .8, ...o });
const add = (geo, mat, p = [0, 0, 0], parent = scene, shadow = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.castShadow = m.receiveShadow = shadow; parent.add(m); return m; };
function paper(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

// ---- the park
const pathY = x => 4.6 + 1.5 * Math.sin(x * .16) + .02 * x, onPath = (x, y) => Math.abs(y - pathY(x)) < 1;
const TREES = [[-7, 10, 1.1], [1, 13, 1.35], [8, 10.5, 1], [14, 15, 1.4], [-14, 14, 1.3], [-20, 8, 1.2], [21, 9, 1.2], [-4, 20, 1.5], [9, 22, 1.5], [17, -8, 1.2], [-15, -9, 1.2], [-25, 20, 1.6], [27, 19, 1.6], [4, -16, 1.3], [-6, -18, 1.4], [25, -4, 1.3], [-27, -3, 1.4]];
function park() {
  const sky = paper(16, 512, g => { const l = g.createLinearGradient(0, 0, 0, 512); l.addColorStop(0, "#5f9fdb"); l.addColorStop(.35, "#a3caea"); l.addColorStop(.5, "#dbe9ef"); l.addColorStop(1, "#cfe2ee"); g.fillStyle = l; g.fillRect(0, 0, 16, 512); });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(200, 32, 24).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ map: sky, side: THREE.BackSide, fog: false, toneMapped: false })); scene.add(dome);
  const puff = paper(256, 128, g => { for (let i = 0; i < 26; i++) { const x = rnd(50, 206), y = rnd(55, 85) - 20 * Math.sin((x - 50) / 156 * 3.1), r = rnd(16, 38), l = g.createRadialGradient(x, y, 0, x, y, r); l.addColorStop(0, "#ffffff66"); l.addColorStop(1, "#ffffff00"); g.fillStyle = l; g.fillRect(0, 0, 256, 128); } });
  for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, fog: false, depthWrite: false, toneMapped: false })), a = i / 14 * 6.28 + rnd(0, .3), w = rnd(35, 70); s.scale.set(w, w * .45, 1); s.position.set(Math.cos(a) * 170, Math.sin(a) * 170, rnd(28, 75)); scene.add(s); }
  // ground: a drawn 80 m square, plain grass colour beyond it
  const S = 2048, k = S / 80, ground = paper(S, S, g => {
    g.fillStyle = "#5f8f3a"; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 26000; i++) { g.fillStyle = ["#6c9d4122", "#4f7e3030", "#7fae4c22", "#456f2a28"][i % 4]; const r = rnd(2, 26); g.beginPath(); g.ellipse(rnd(0, S), rnd(0, S), r, r * rnd(.4, 1), rnd(0, 3), 0, 7); g.fill(); }
    for (const [x, y, s] of TREES) { const X = S / 2 + (x + 1.5) * k, Y = S / 2 - (y + 2) * k, l = g.createRadialGradient(X, Y, 0, X, Y, 2.6 * s * k); l.addColorStop(0, "#1d3a1799"); l.addColorStop(.7, "#1d3a1766"); l.addColorStop(1, "#1d3a1700"); g.fillStyle = l; g.fillRect(X - 120, Y - 120, 240, 240); }
    for (const [w, c] of [[2.15, "#8b9a5c"], [1.9, "#cdbd97"]]) { g.strokeStyle = c; g.lineWidth = w * k; g.beginPath(); for (let x = -41; x < 41; x += .5) g.lineTo(S / 2 + x * k, S / 2 - pathY(x) * k); g.stroke(); }
    for (let i = 0; i < 9000; i++) { const x = rnd(-40, 40); g.fillStyle = i % 2 ? "#b3a27a55" : "#e6dab655"; g.fillRect(S / 2 + x * k, S / 2 - (pathY(x) + rnd(-.9, .9)) * k, 2, 2); }
  });
  add(new THREE.PlaneGeometry(80, 80), std("#fff", { map: ground, roughness: 1 })).castShadow = false;
  add(new THREE.CircleGeometry(200, 48), std("#5f8f3a", { roughness: 1 }), [0, 0, -.02]).castShadow = false;
  // grass blades, thick near the drop spot
  const N = small ? 34000 : 80000, blade = new THREE.BufferGeometry(); blade.setAttribute("position", new THREE.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, -.32, 0, .55, .32, 0, .55, 0, 0, 1], 3)); blade.setAttribute("normal", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); blade.setAttribute("color", new THREE.Float32BufferAttribute([.42, .45, .4, .42, .45, .4, .85, .88, .8, .85, .88, .8, 1.15, 1.15, 1], 3)); blade.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]);
  const gm = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); gm.onBeforeCompile = s => { s.uniforms.uT = wind; s.vertexShader = "uniform float uT;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvec3 q=instanceMatrix[3].xyz; transformed.y+=position.z*position.z*(.35+.22*sin(uT*1.7+q.x*1.3+q.y*.9)+.08*sin(uT*4.+q.x*7.));").replace("#include <beginnormal_vertex>", "vec3 objectNormal=vec3(0.,0.,1.);").replace("#include <defaultnormal_vertex>", "vec3 transformedNormal=normalize(normalMatrix*vec3(0.,0.,1.));"); s.fragmentShader = s.fragmentShader.replace("#include <normal_fragment_begin>", "vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;"); };
  const grass = new THREE.InstancedMesh(blade, gm, N), m = new M4(), q = new THREE.Quaternion(), Z = new V3(0, 0, 1), col = new THREE.Color();
  for (let i = 0; i < N; i++) { let x, y; do { const r = 15 * Math.pow(rnd(), .8), a = rnd(0, 6.283); x = r * Math.cos(a) + .6; y = r * Math.sin(a); } while (onPath(x, y)); const far = Math.hypot(x, y) / 15, s = rnd(.7, 1.2); q.setFromAxisAngle(Z, rnd(0, 6.28)); m.compose(new V3(x, y, 0), q, new V3(mix(.007, .022, far), .05, .055 * s)); grass.setMatrixAt(i, m); grass.setColorAt(i, col.setHSL(rnd(.235, .29), rnd(.42, .6), rnd(.3, .43))); }
  grass.receiveShadow = true; grass.frustumCulled = false; scene.add(grass);
  // small flowers
  const fl = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.012, 0), std("#fff"), 260); for (let i = 0; i < 260; i++) { let x, y; do { x = rnd(-10, 11); y = rnd(-9, 10); } while (onPath(x, y) || Math.hypot(x - .6, y) < 1.2); m.makeTranslation(x, y, .055); fl.setMatrixAt(i, m); fl.setColorAt(i, col.set(["#ffffff", "#ffe06a", "#f7f2ff"][i % 3])); } scene.add(fl);
  // trees: a trunk with boughs, and leaves placed on overlapping balls
  const bark = std("#6b4f38", { roughness: 1 }), per = small ? 1300 : 2600, leafG = new THREE.BufferGeometry(); leafG.setAttribute("position", new THREE.Float32BufferAttribute([0, -.5, 0, .32, 0, .06, 0, .5, 0, -.32, 0, .06], 3)); leafG.setIndex([0, 1, 2, 0, 2, 3]); leafG.computeVertexNormals();
  const leaves = new THREE.InstancedMesh(leafG, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), per * TREES.length), core = std("#2f5a24", { roughness: 1 }); let n = 0; const out = new V3(), up = new V3(0, 0, 1);
  for (const [x, y, s] of TREES) {
    const T = new THREE.Group(); T.position.set(x, y, 0); T.scale.setScalar(s); scene.add(T); add(new THREE.CylinderGeometry(.13, .24, 2.6, 9).rotateX(Math.PI / 2), bark, [0, 0, 1.3], T, false);
    const balls = [[0, 0, 3.6, 1.25]]; for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28 + rnd(0, .6); balls.push([Math.cos(a) * rnd(.8, 1.25), Math.sin(a) * rnd(.8, 1.25), rnd(2.7, 3.9), rnd(.7, 1)]); }
    for (const [a, b, c, r] of balls) add(new THREE.IcosahedronGeometry(r * .86, 1), core, [a, b, c], T, false);
    const hue = rnd(.24, .31); for (let i = 0; i < per; i++) { const B = balls[Math.floor(rnd(0, balls.length))]; out.set(rnd(-1, 1), rnd(-1, 1), rnd(-.8, 1)).normalize(); q.setFromUnitVectors(up, out).multiply(new THREE.Quaternion().setFromAxisAngle(up, rnd(0, 6.28))).multiply(new THREE.Quaternion().setFromAxisAngle(new V3(1, 0, 0), rnd(-.7, .7))); const z = rnd(.17, .33) * s; m.compose(new V3(x + s * (B[0] + out.x * B[3]), y + s * (B[1] + out.y * B[3]), s * (B[2] + out.z * B[3])), q, new V3(z, z, z)); leaves.setMatrixAt(n, m); leaves.setColorAt(n++, col.setHSL(hue + rnd(-.015, .015), rnd(.4, .55), mix(.2, .4, clamp((B[2] + out.z * B[3] - 2) / 2.8)) + rnd(-.03, .03))); }
  }
  leaves.frustumCulled = false; scene.add(leaves);
  // hedge, bench and lamp by the path
  const wood = std("#9a6b42"), iron = std("#2d3236", { metalness: .4, roughness: .5 }), bench = new THREE.Group(); bench.position.set(3.2, pathY(3.2) + 1.6, 0); scene.add(bench);
  for (let i = 0; i < 4; i++) add(new THREE.BoxGeometry(1.7, .1, .035), wood, [0, i * .12 - .2, .44], bench); for (let i = 0; i < 3; i++) add(new THREE.BoxGeometry(1.7, .03, .1), wood, [0, .24, .58 + i * .14], bench); for (const x of [-.7, .7]) { add(new THREE.BoxGeometry(.05, .5, .05), iron, [x, 0, .4], bench); for (const y of [-.2, .22]) add(new THREE.BoxGeometry(.05, .05, y > 0 ? .9 : .42), iron, [x, y, y > 0 ? .45 : .21], bench); }
  const lx = -6, ly = pathY(lx) + 1.35; add(new THREE.CylinderGeometry(.04, .06, 3.1, 12).rotateX(Math.PI / 2), iron, [lx, ly, 1.55]); add(new THREE.SphereGeometry(.17, 20, 14), std("#fff8e4", { emissive: "#fff1c4", emissiveIntensity: .35 }), [lx, ly, 3.2]);
}
const wind = { value: 0 }; let arm;
function person() {      // the survivor, waving
  const P = new THREE.Group(); P.position.set(3.7, 2.2, 0); P.rotation.z = Math.atan2(-2.2, -3) + Math.PI / 2; scene.add(P);
  const skin = std("#b97f5c"), shirt = std("#e2743a"), jeans = std("#3b5478"), hair = std("#2a1c16"), shoe = std("#f1f1ee"); const cap = (r, l, mat, p, par = P) => add(new THREE.CapsuleGeometry(r, l, 6, 14).rotateX(Math.PI / 2), mat, p, par);
  for (const s of [-1, 1]) { cap(.072, .62, jeans, [s * .095, 0, .46]); const f = cap(.055, .12, shoe, [s * .095, -.05, .055]); f.rotation.x = Math.PI / 2; }
  const chest = cap(.15, .32, shirt, [0, 0, 1.12]); chest.scale.set(1.15, .8, 1); cap(.052, .06, skin, [0, 0, 1.43]);
  const head = add(new THREE.SphereGeometry(.112, 24, 18), skin, [0, -.01, 1.58], P); head.scale.set(.9, 1, 1.15); const H = add(new THREE.SphereGeometry(.122, 24, 18, 0, 6.3, 0, 1.75).rotateX(Math.PI / 2 - .55), hair, [0, .012, 1.6], P); H.scale.set(.95, 1, 1.08); for (const s of [-1, 1]) add(new THREE.SphereGeometry(.012, 8, 6), hair, [s * .037, -.112, 1.59], P, false);
  const limb = (s) => { const A = new THREE.Group(); A.position.set(s * .2, 0, 1.33); P.add(A); cap(.05, .2, shirt, [0, 0, -.12], A); const F = new THREE.Group(); F.position.z = -.27; A.add(F); cap(.038, .2, skin, [0, 0, -.11], F); add(new THREE.SphereGeometry(.047, 14, 10), skin, [0, 0, -.27], F); return [A, F]; };
  limb(-1)[0].rotation.y = .12; arm = limb(1); arm[0].rotation.y = -2.35;
}

// ---- the drone, joined into one mesh, with its old droppers and the second nose left out
const drone = new THREE.Group(), inner = new THREE.Group(); inner.scale.setScalar(.001); drone.add(inner); scene.add(drone); const props = [];
const CARBON = /^(plate_(top|bottom)|battery_tray|arm_(F|R)[LR]$|gear_(leg|skid))/, PRINTED = /^(mount_|battery_pad|gps_mast|antenna_clip|power_shelf|electronics_deck|nose_panel|esc_drawer|gear_(bracket|tee|foot))/;
function build(list, buf) {
  const c = new THREE.Color(), pos = [], nor = [], col = [], idx = []; let base = 0;
  for (const p of list) {
    if (/^dropper_[LR]$/.test(p.m) || p.m === "nose_walksnail") continue; const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(buf, p.p, p.nv * 3), 3)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(buf, p.p + p.nv * 12, p.nt * 3), 1)); g.computeVertexNormals();
    if (/^prop_/.test(p.n)) { const o = [0, 1, 2].map(i => (p.lo[i] + p.hi[i]) / 2), r = (p.hi[0] - p.lo[0]) / 2; g.translate(-o[0], -o[1], -o[2]); const m = add(g, std("#3a3d42", { roughness: .4 }), o, inner), d = add(new THREE.CircleGeometry(114, 48), new THREE.MeshBasicMaterial({ color: "#2a2d31", transparent: true, opacity: .16, side: THREE.DoubleSide, depthWrite: false }), o, inner, false); props.push([m, d, /FL|RR/.test(p.n) ? 1 : -1]); continue; }
    PRINTED.test(p.n) ? c.set("#f2f1ec") : CARBON.test(p.n) ? c.set("#2a2c30") : /^clamp_(low|up)/.test(p.n) ? c.set("#c3c7cc") : p.n === "battery_pack" ? c.set("#3b3f46") : c.setRGB(...p.c, THREE.SRGBColorSpace);
    pos.push(g.attributes.position.array); nor.push(g.attributes.normal.array); const C = new Float32Array(p.nv * 3); for (let i = 0; i < C.length; i += 3) c.toArray(C, i); col.push(C); idx.push(g.index.array.map(i => i + base)); base += p.nv;
  }
  const join = (A, T) => { const r = new T(A.reduce((n, a) => n + a.length, 0)); let o = 0; for (const a of A) { r.set(a, o); o += a.length; } return r; };
  const G = new THREE.BufferGeometry(); G.setAttribute("position", new THREE.BufferAttribute(join(pos, Float32Array), 3)); G.setAttribute("normal", new THREE.BufferAttribute(join(nor, Float32Array), 3)); G.setAttribute("color", new THREE.BufferAttribute(join(col, Float32Array), 3)); G.setIndex(new THREE.BufferAttribute(join(idx, Uint32Array), 1)); add(G, std("#fff", { vertexColors: true, roughness: .55 }), [0, 0, 0], inner);
}

// ---- the two droppers of each kind. Number 0 (right) drops first. Turned from the simulation axes to the drone's
const COL = { body: "#f2f1ec", servo: "#2f6fd0", gear: "#ffd23f", bar1: "#d9364c", bar2: "#d9364c", buckle1: "#23262b", buckle2: "#23262b" }, sets = { A: [], B: [] }; let drops; const boxes = [];
function droppers(P) {
  for (const k of "AB") for (const s of [0, 1]) {
    const g = new THREE.Group(), m = {}, runs = drops[`${k}${s + 1}_30`].straps; g.position.set(0, s ? 31 : -31, -2); g.rotation.z = (k === "A" ? 1 : -1) * Math.PI / 2 + s * Math.PI; inner.add(g);
    for (const n in P[k]) { const G = new THREE.BufferGeometry(); G.setAttribute("position", new THREE.Float32BufferAttribute(P[k][n], 3)); if (n === "gear") G.translate(0, 0, 10.5); if (n.startsWith("buckle")) { const d = runs[k === "A" && n === "buckle1" ? 1 : 0][0], e = d.length; k === "A" ? G.translate(-d[e - 2], 0, -d[e - 1]) : G.translate(0, -d[e - 2], -d[e - 1]); } G.computeVertexNormals(); m[n] = add(G, std(COL[n], { roughness: .6 }), [0, 0, n === "gear" ? -10.5 : 0], g); }
    const straps = runs.map(() => { const q = add(new THREE.BufferGeometry(), std("#f2762e", { side: THREE.DoubleSide }), [0, 0, 0], g); q.frustumCulled = false; return q; }); g.updateMatrix(); sets[k].push({ g, m, straps });
  }
  const label = paper(256, 128, g => { g.fillStyle = "#d9b27c"; g.fillRect(0, 0, 256, 128); g.fillStyle = "#c39a62"; g.fillRect(0, 58, 256, 12); g.fillStyle = "#c8372d"; g.fillRect(28, 20, 10, 30); g.fillRect(18, 30, 30, 10); g.fillStyle = "#4a3520"; g.font = "600 22px Figtree, sans-serif"; g.fillText("SURVIVOR KIT", 62, 44); }), plain = std("#d9b27c"), side = std("#fff", { map: label });
  for (let i = 0; i < 2; i++) { const b = add(new THREE.BoxGeometry(50, 200, 100), [side, side, plain, plain, plain, plain]); const uv = b.geometry.attributes.uv; for (let j = 0; j < 8; j++) { const p = b.geometry.attributes.position, s = j < 4 ? 1 : -1; uv.setXY(j, .5 + s * p.getY(j) / 200, .5 + p.getZ(j) / 100); } b.matrixAutoUpdate = false; boxes.push(b); }
}
function pose(d, k, R, i, f) {      // dropper parts at frame i + f of a recording
  const n = R.box.length - 1, j = Math.min(n, i + 1), A = k === "A", x = clamp(((i + f + 1) * .02 - .2) / .1) * 9.42;
  d.m.bar1.position.y = A ? x : -x; if (d.m.bar2) d.m.bar2.position.y = -x; d.m.gear.rotation.x = -x / 6;
  R.straps.forEach((S, s) => {
    const p = S[i], q = S[j], n = p.length / 2, P = [], I = [], y = A ? (s ? 61 : -61) : 3.6, at = c => [mix(p[2 * c], q[2 * c], f), mix(p[2 * c + 1], q[2 * c + 1], f)];
    for (let c = 0; c < n; c++) { const [h, z] = at(c); A ? P.push(h, y - 7.5, z, h, y + 7.5, z) : P.push(y - 7.5, h, z, y + 7.5, h, z); if (c < n - 1) I.push(2 * c, 2 * c + 1, 2 * c + 2, 2 * c + 1, 2 * c + 3, 2 * c + 2); }
    const g = d.straps[s].geometry; if (g.index) g.attributes.position.copyArray(P).needsUpdate = true; else { g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); } g.computeVertexNormals();
    const a = at(n - 2), b = at(n - 1), turn = Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI / 2, B = d.m["buckle" + (A && !s ? 2 : 1)]; A ? (B.position.set(b[0], 0, b[1]), B.rotation.y = -turn) : (B.position.set(0, b[0], b[1]), B.rotation.x = turn);
  });
}

// ---- the story
const up = () => st.h / 100 + .1242;      // drone origin above the grass when the boxes hang st.h over it
function place(t, o) {
  const z = up(), a = ease(t / IN), b = ease((t - D1 - WAIT - REC) / MOVE), c = ease((t - LEAVE) / (OUT * 1.6)) / ease(1 / 1.6);
  return o.set(-9 * (1 - a) + STEP * b + 15 * c, -3 * (1 - a) + 2.5 * c, z + 2.2 * (1 - ease(t / IN * 1.02)) + 3 * c);
}
const p0 = new V3(), p1 = new V3(), p2 = new V3(), hov = [new M4(), new M4()], M = new M4(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), one = new V3(1, 1, 1), look = new V3(), eye = new V3();
let t = 0, on = !matchMedia("(prefers-reduced-motion:reduce)").matches, spin = 0, az = 0, el = 0, zoom = 1;
const clock = i => clamp((t - (i ? D2 : D1) - WAIT) / .02 - 1, 0, 153.999);
function draw(dt) {
  const e = .06; place(t, p0); place(t - e, p1); place(t + e, p2); const ax = (p2.x + p1.x - 2 * p0.x) / e / e, ay = (p2.y + p1.y - 2 * p0.y) / e / e; drone.position.copy(p0); drone.rotation.set(-Math.atan(ay / 9.8), Math.atan(ax / 9.8), 0); drone.updateMatrixWorld(true);
  spin += dt * 34; for (const [m, d, s] of props) m.rotation.z = s * spin; wind.value += dt; arm[1].rotation.y = -.35 + .45 * Math.sin(wind.value * 6); hov[0].makeTranslation(0, 0, up()); hov[1].makeTranslation(STEP, 0, up());
  for (const k of "AB") sets[k].forEach((d, i) => {
    d.g.visible = k === st.kind; if (!d.g.visible) return; const R = drops[`${k}${i + 1}_${st.h}`], c = clock(i), f = Math.floor(c), F = c - f; pose(d, k, R, f, F);
    const a = R.box[f], b = R.box[Math.min(R.box.length - 1, f + 1)]; Q.set(a[4], a[5], a[6], a[3]).slerp(Q2.set(b[4], b[5], b[6], b[3]), F);
    M.compose(new V3(mix(a[0], b[0], F), mix(a[1], b[1], F), mix(a[2], b[2], F)), Q, one); boxes[i].matrix.copy(c > 0 ? hov[i] : drone.matrixWorld).multiply(inner.matrix).multiply(d.g.matrix).multiply(M); boxes[i].matrixWorldNeedsUpdate = true;
  });
  // camera: follows the drone in, stays with the boxes when it leaves
  const wide = st.cam === "wide", s = ease((t - D1 - WAIT - REC) / MOVE), H = up(), tall = Math.max(1, .95 / cam.aspect); let A, E, D;
  if (wide) { const x = t < LEAVE ? p0.x * (t < IN ? .95 : 1) : STEP + (p0.x - STEP) * .12; look.set(x, t < IN ? p0.y : 0, p0.z - .45 * H - (t > LEAVE ? p0.z - H : 0) + .25 * ease((t - LEAVE) / 3)); A = -2.05; E = .13; D = (1.75 + H * 1.55 + .9 * (1 - ease(t / IN)) + 2.6 * ease((t - LEAVE) / 3)) * tall; }
  else { look.set(Math.min(p0.x, STEP), p0.y * (t < LEAVE), mix(p0.z, H, ease((t - LEAVE) / 1.2)) - .09); A = -.95 + Math.PI * s; E = -.1; D = .78 * tall; }
  A += az; E = clamp(E + el, -.6, 1.45); D *= zoom; eye.set(Math.cos(A) * Math.cos(E), Math.sin(A) * Math.cos(E), Math.sin(E)).multiplyScalar(D).add(look); eye.z = Math.max(eye.z, .13);
  cam.position.copy(eye); cam.lookAt(look); sun.target.position.set(p0.x, p0.y, 0); sun.position.copy(sun.target.position).add(SUN); if (cam.view) cam.updateProjectionMatrix(); renderer.render(scene, cam); $("t").value = t; say();
}
let said = ""; function say() {
  const i = t < D2 ? 0 : 1, R = drops[`${st.kind}${i + 1}_${st.h}`], s = t - (i ? D2 : D1) - WAIT, w = t < D1 ? "Flying in with two boxes" : t > LEAVE ? "Both boxes down, the straps leave with the drone" : s < .2 ? (i ? "Hovering for the second box" : "Hovering for the first box") : s < .3 ? "The servo opens the latch" : s < .3 + R.fell ? "Falling" : i === 0 && s > REC ? "Moving on" : `Box ${i + 1} down in ${R.fell} s, tilted ${R.tilt}° when it touched the grass`;
  if (w !== said) $("say").textContent = said = w;
}
function size() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); cam.aspect = w / h; const d = $("dock").offsetHeight; cam.setViewOffset(w, h, 0, Math.round(d * .42), w, h); cam.updateProjectionMatrix(); }
function sync() { document.querySelectorAll("[data-k] button").forEach(b => b.setAttribute("aria-pressed", String(st[b.parentNode.dataset.k]) === b.dataset.v)); $("play").textContent = on ? "Pause" : t >= END ? "Replay" : "Play"; }
let was = 0; function tick(n) {
  const dt = Math.min(.05, (n - was) / 1000); was = n; let r = 1; for (const d of [D1, D2]) { const s = t - d - WAIT; if (s > .15 && s < 1.3) r = st.speed; }
  if (on) { t += dt * r; if (t >= END) { t = END; on = false; sync(); } } draw(on ? dt * Math.max(r, .3) : 0); requestAnimationFrame(tick);
}
document.querySelectorAll("[data-k] button").forEach(b => b.onclick = () => { const k = b.parentNode.dataset.k; st[k] = isNaN(+b.dataset.v) ? b.dataset.v : +b.dataset.v; if (k === "cam") { az = el = 0; zoom = 1; } if (k === "kind" || k === "h") { t = t < IN ? t : t > LEAVE ? IN - 1 : t < D2 - MOVE ? D1 : D2; on = true; } sync(); });
$("play").onclick = () => { if (!on && t >= END) t = 0; on = !on; sync(); }; $("t").max = END; $("t").oninput = e => { t = +e.target.value; on = false; sync(); };
{ const c = $("c"), P = new Map(); let gap = 0; const end = e => { P.delete(e.pointerId); gap = 0; };
  c.onpointerdown = e => { c.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]); }; c.onpointerup = c.onpointercancel = end;
  c.onpointermove = e => { const o = P.get(e.pointerId); if (!o) return; if (P.size === 1) { az -= (e.clientX - o[0]) * .006; el = clamp(el + (e.clientY - o[1]) * .005, -1, 1.5); } P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 2) { const [a, b] = [...P.values()], g = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) zoom = clamp(zoom * gap / g, .35, 4); gap = g; } };
  c.addEventListener("wheel", e => { e.preventDefault(); zoom = clamp(zoom * Math.exp(e.deltaY * .001), .35, 4); }, { passive: false }); }
const get = u => fetch(u).then(r => { if (!r.ok) throw new Error(u + " " + r.status); return r; });
async function unpack(r) { const b = await r.arrayBuffer(), h = new Uint8Array(b, 0, 2); return h[0] === 31 && h[1] === 139 ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer() : b; }      // some servers unpack it already
Promise.all([get("../model.json").then(r => r.json()), get("../model.bin.gz").then(unpack), get("latch.json").then(r => r.json()), get("drops.json").then(r => r.json()), document.fonts.load("600 22px Figtree")]).then(([model, buf, latch, d]) => {
  drops = d; park(); person(); build(model.parts, buf); droppers(latch); $("dock").hidden = false; size(); addEventListener("resize", size); sync(); requestAnimationFrame(n => { was = n; tick(n); });
  window.sim = { st, go(x) { t = x; on = false; sync(); }, view(a, e, z) { az = a; el = e; zoom = z; }, D1, D2, WAIT, LEAVE, END, boxes, drops };
}).catch(e => { $("say").textContent = "The simulation could not load. Reload the page."; console.error(e); });

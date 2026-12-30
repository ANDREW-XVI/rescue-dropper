// Park scene for the droppers. Metres, z up. drops/: MuJoCo drops, A and B (straps) from park_record.py, C (payload cage) from cage_record.py. latch.json: strap dropper parts from page_parts.py. gear.*: the old landing gear, which the straps need. cage.json: axes of the gates and hooks. scene/: trees and pictures from assets.py, sky.py and person.py. ../model.*: the drone.
import * as THREE from "three";
const $ = i => document.getElementById(i), V3 = THREE.Vector3, M4 = THREE.Matrix4, small = innerWidth < 860;
const st = { kind: "C", h: 1.5, tilt: 0, shake: 0, cam: "wide", slow: false };
// story in seconds: take off, lean, drop 1, move on, drop 2, fly off. A drop is a recording of REC s, released T1 s into it
const UP = 3, LEAN = 1, T1 = 1.5, REC = 4.08, MOVE = 2.4, OUT = 4, D1 = UP + LEAN, D2 = D1 + REC + MOVE, LEAVE = D2 + REC, END = LEAVE + OUT, STEP = 1.3;
let seed = 7; const rnd = (a = 0, b = 1) => a + (b - a) * ((seed = (seed * 16807) % 2147483647) / 2147483647);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = x => (x = clamp(x), x * x * x * (x * (6 * x - 15) + 10)), mix = (a, b, f) => a + (b - a) * f;

const renderer = new THREE.WebGLRenderer({ canvas: $("c"), antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2)); renderer.toneMapping = THREE.NeutralToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(42, 1, .05, 400), still = new THREE.Group(); cam.up.set(0, 0, 1); scene.fog = new THREE.Fog("#c3d5df", 35, 210); scene.add(still);
scene.add(new THREE.HemisphereLight("#dcecff", "#6d8a4c", 1.75));
const sun = new THREE.DirectionalLight("#fff0d4", 3.2), SUN = new V3(-5, -7, 11); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .004;
Object.assign(sun.shadow.camera, { left: -2.6, right: 2.6, top: 2.6, bottom: -2.6, near: 1, far: 30 }); scene.add(sun, sun.target);
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .8, ...o });
const add = (geo, mat, p = [0, 0, 0], parent = scene, shadow = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.castShadow = m.receiveShadow = shadow; parent.add(m); return m; };
function paper(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const picture = (n, tile = true) => new THREE.TextureLoader().loadAsync("scene/" + n + ".webp").then(t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (tile) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; });

// ---- the park
const pathY = x => 4.9 + 1.3 * Math.sin(x * .12 + .3) + .05 * x, onPath = (x, y) => Math.abs(y - pathY(x)) < 1.05, SIDE = 112;
const TREES = [["oak1", -23, 18, 1], ["birch", -14.5, 21, .95], ["oak2", -5.5, 17.5, .92], ["ash1", 6, 19.5, 1.05], ["oak1", 17, 17, .98], ["birch", 25, 19, 1], ["oak2", 33, 15, 1.05], ["ash1", -33, 14, 1.05], ["ash1", -17, 32, 1.1], ["oak1", -4, 31, 1.12], ["oak2", 11, 33, 1.1], ["birch", 1, 27, .9], ["oak1", 24, 31, 1.15], ["oak2", -28, 29, 1.1], ["ash1", 36, 28, 1.1], ["oak2", -12, 45, 1.2], ["ash1", 3, 46, 1.2], ["oak1", 18, 46, 1.2], ["oak1", -28, 44, 1.2], ["oak2", 33, 43, 1.2], ["oak2", -40, 34, 1.15], ["oak1", 46, 34, 1.15],
  ["oak1", 33, -3, 1], ["oak2", -31, -3, 1], ["ash1", 30, -19, 1.05], ["oak1", -28, -19, 1.05], ["birch", -16, -20, 1], ["oak2", -5, -25, 1], ["ash1", 8, -23, 1], ["birch", 17, -26, 1], ["oak1", 20, -38, 1.15], ["oak2", -18, -37, 1.15], ["ash1", 1, -39, 1.15], ["ash1", 45, 8, 1.1], ["ash1", -45, 8, 1.1], ["oak1", 44, -28, 1.15], ["oak1", -43, -25, 1.15]];
const BUSHES = [[-8.6, 7.4, .85, 0], [-6.4, 7.2, .75, 1], [-5.1, 8, 1.05, 1], [-2.6, 8.6, .95, 0], [-1.5, 8, .75, 1], [1.2, 8.6, .8, 0], [5.2, 8.4, .85, 1], [8.1, 9.2, .8, 0], [9.2, 9.6, .7, 1], [11.6, 10, .7, 1], [12.8, 10.6, .95, 0], [14.6, 10.8, .75, 0], [-13, 8.6, .95, 0], [-15, 8.2, .8, 1], [-9, -8, .9, 0], [-7.4, -8.6, .8, 1], [7, -9, .9, 1], [9, -8.6, .85, 0]];
function light(l, i, tone = 1) { const s = l[2 * i] / 255, k = l[2 * i + 1] / 255; return [tone * (.6 * s + .2 * k + .025), tone * (.54 * s + .235 * k + .03), tone * (.46 * s + .27 * k + .034)]; }
async function park(meta, bin) {
  const [oak, ash, bark, birch, grassT, gravel, skyT] = await Promise.all([picture("leaf_oak", false), picture("leaf_ash", false), picture("bark"), picture("birch"), picture("grass"), picture("gravel"), picture("sky")]), T = { oak, ash, bark, birch };
  const m = new M4(), q = new THREE.Quaternion(), Z = new V3(0, 0, 1), col = new THREE.Color(), out = new V3(), q2 = new THREE.Quaternion();
  skyT.wrapT = THREE.ClampToEdgeWrapping; scene.background = new THREE.Color("#c3d5df");
  { const g = new THREE.SphereGeometry(300, 96, 40), p = g.attributes.position, u = g.attributes.uv; g.rotateX(Math.PI / 2); for (let i = 0; i < p.count; i++) u.setXY(i, 1 - u.getX(i) + .5, clamp(Math.asin(p.getZ(i) / 300) / 1.1345, .004, .996)); const d = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide, fog: false, toneMapped: false, depthWrite: false })); d.renderOrder = -1; d.onBeforeRender = () => { d.position.copy(cam.position); d.updateMatrixWorld(); }; d.frustumCulled = false; scene.add(d); }
  // trees: one mesh per kind, drawn many times. Their light and shade is worked out beforehand
  const shy = small ? .55 : 1;
  for (const n in meta) {
    const M = meta[n], here = TREES.filter(t => t[0] === n), I2 = a => { const f = new Float32Array(a[1]), i = new Int16Array(bin, a[0], a[1]); for (let k = 0; k < f.length; k++) f[k] = i[k] * M.scale; return f; }, U = a => new Uint8Array(bin, a[0], a[1]);
    const B = new THREE.BufferGeometry(), nb = M.bp[1] / 3, bl = U(M.bl), bc = new Float32Array(nb * 3); for (let i = 0; i < nb; i++) bc.set(light(bl, i, 1.25), 3 * i); B.setAttribute("position", new THREE.BufferAttribute(I2(M.bp), 3)); B.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(bin, M.bu[0], M.bu[1]), 2)); B.setAttribute("color", new THREE.BufferAttribute(bc, 3)); B.setIndex(new THREE.BufferAttribute(new Uint16Array(bin, M.bi[0], M.bi[1]), 1));
    const N = Math.round(M.pairs * shy), L = new THREE.BufferGeometry(), ll = U(M.ll), lc = new Float32Array(N * 24), uv = new Float32Array(N * 16), ix = new Uint32Array(N * 12), one = [0, 1, 0, 0, 1, 0, 1, 1]; for (let i = 0; i < N; i++) { const c = light(ll, i, rnd(.82, 1.2)); c[0] *= rnd(.9, 1.12); for (let v = 0; v < 8; v++) lc.set(c, i * 24 + v * 3); uv.set(one, i * 16); uv.set(one, i * 16 + 8); const o = i * 8; ix.set([o, o + 1, o + 2, o, o + 2, o + 3, o + 4, o + 5, o + 6, o + 4, o + 6, o + 7], i * 12); }
    L.setAttribute("position", new THREE.BufferAttribute(I2([M.lp[0], N * 24]), 3)); L.setAttribute("color", new THREE.BufferAttribute(lc, 3)); L.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); L.setIndex(new THREE.BufferAttribute(ix, 1));
    const trunk = new THREE.InstancedMesh(B, new THREE.MeshBasicMaterial({ map: T[M.bark], vertexColors: true, color: n === "birch" ? "#ffffff" : "#e8dccb" }), here.length), leaf = new THREE.InstancedMesh(L, new THREE.MeshBasicMaterial({ map: T[M.leaf], vertexColors: true, side: THREE.DoubleSide, alphaTest: .4, alphaToCoverage: true, color: new THREE.Color(n === "birch" ? "#ffeeb4" : n === "ash1" ? "#ffe6c8" : "#dcdaa6").multiplyScalar(1.15) }), here.length);
    here.forEach(([, x, y, s], i) => { m.compose(new V3(x * 1.05, y * (y > 0 ? 1.12 : 1.05), -.1), q.setFromAxisAngle(Z, rnd(-.45, .45)), out.set((s *= .8) * rnd(.93, 1.07), s * rnd(.93, 1.07), s * rnd(.92, 1.06))); trunk.setMatrixAt(i, m); leaf.setMatrixAt(i, m); leaf.setColorAt(i, col.setRGB(rnd(.88, 1.12), 1, rnd(.85, 1.1))); }); trunk.frustumCulled = leaf.frustumCulled = false; still.add(trunk, leaf);
  }
  // bushes: leaf cards and flower heads on a rounded mound
  const card = new THREE.PlaneGeometry(1, 1), per = small ? 420 : 760, heads = 150, pink = BUSHES.filter(b => b[3]), leafB = new THREE.InstancedMesh(card, new THREE.MeshBasicMaterial({ map: ash, side: THREE.DoubleSide, alphaTest: .4, alphaToCoverage: true, color: new THREE.Color("#c9b698") }), per * BUSHES.length), core = new THREE.MeshBasicMaterial({ color: "#16240f" });
  const bloom = paper(256, 256, g => { for (let r = 0; r < 46; r++) { const a = r * 2.4, d = 13.5 * Math.sqrt(r), x = 128 + d * Math.cos(a), y = 128 + d * Math.sin(a), k = 1 - d / 150 * .55 - (y - 128) / 700; for (let i = 0; i < 5; i++) { const b = i * 1.2566 + a; g.fillStyle = `rgb(${245 * k},${(140 + 34 * rnd()) * k},${(182 + 25 * rnd()) * k})`; g.beginPath(); g.ellipse(x + 9 * Math.cos(b), y + 9 * Math.sin(b), 10, 7.5, b, 0, 7); g.fill(); } g.fillStyle = "#f8e3a8"; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); } }), flower = new THREE.InstancedMesh(card, new THREE.MeshBasicMaterial({ map: bloom, side: THREE.DoubleSide, alphaTest: .5 }), heads * pink.length); let n = 0, f = 0; const S = SUN.clone().normalize();
  for (const [x, y, s, rose] of BUSHES) {
    const c = add(new THREE.SphereGeometry(s * .8, 16, 12), core, [x, y, s * .42], still, false); c.scale.z = .85;
    const spot = (big, face) => { out.set(rnd(-1, 1), rnd(-1, 1), rnd(-.45, 1)).normalize(); const r = s * (1 + .13 * Math.sin(out.x * 5 + x) + .1 * Math.sin(out.y * 6 + y) + (face < .5 ? .07 : rnd(-.13, .05))); q.setFromUnitVectors(Z, out).multiply(q2.setFromAxisAngle(Z, rnd(0, 6.28))).multiply(q2.setFromAxisAngle(new V3(1, 0, 0), rnd(-face, face))); m.compose(new V3(x + out.x * r, y + out.y * r, Math.max(.05, s * .42 + out.z * r * .85)), q, new V3(big, big, big)); return .3 + .75 * Math.max(0, out.dot(S)) + .15 * out.z; };
    for (let i = 0; i < per; i++) { const k = spot(rnd(.3, .52) * Math.sqrt(s), .9) * rnd(.7, 1.15); leafB.setMatrixAt(n, m); leafB.setColorAt(n++, col.setRGB(k * .92, k, k * .8)); }
    if (rose) for (let i = 0; i < heads; i++) { const k = spot(rnd(.15, .23), .3) * 1.05 + .15; flower.setMatrixAt(f, m); flower.setColorAt(f++, col.setRGB(k, k, k)); }
  }
  leafB.frustumCulled = flower.frustumCulled = false; still.add(leafB, flower);
  // bench by the path, and a wooden swing
  const wood = std("#b07a45"), iron = std("#23272a", { metalness: .4, roughness: .5 }), log = std("#c39a5e"), joint = std("#2c6a4d"), bench = new THREE.Group(), swing = new THREE.Group(); bench.position.set(-1.9, pathY(-1.9) + 1.45, 0); swing.position.set(1.4, 12.4, 0); swing.rotation.z = -.12; still.add(bench, swing);
  for (let i = 0; i < 5; i++) add(new THREE.BoxGeometry(1.7, .075, .03), wood, [0, i * .095 - .2, .44 - .012 * i], bench); for (let i = 0; i < 5; i++) { const b = add(new THREE.BoxGeometry(1.7, .025, .07), wood, [0, .25 + i * .022, .53 + i * .092], bench); b.rotation.x = -.22; }
  for (const x of [-.78, .78]) { add(new THREE.BoxGeometry(.045, .5, .045), iron, [x, 0, .4], bench); const a = add(new THREE.BoxGeometry(.045, .05, .95), iron, [x, .29, .48], bench); a.rotation.x = -.2; add(new THREE.BoxGeometry(.045, .05, .62), iron, [x, -.22, .31], bench); add(new THREE.BoxGeometry(.05, .5, .035), iron, [x, .02, .62], bench); }
  const pole = (a, b, r, mat, par) => { const A = new V3(...a), B = new V3(...b), p = add(new THREE.CylinderGeometry(r, r, A.distanceTo(B), 10), mat, A.clone().add(B).multiplyScalar(.5).toArray(), par); p.quaternion.setFromUnitVectors(new V3(0, 1, 0), B.sub(A).normalize()); return p; };
  pole([-1.75, 0, 2.35], [1.75, 0, 2.35], .06, log, swing); for (const x of [-1.6, 1.6]) { for (const y of [-.95, .95]) pole([x * 1.08, y, 0], [x, 0, 2.38], .055, log, swing); pole([x * 1.05, -.6, .85], [x * 1.05, .6, .85], .04, log, swing); add(new THREE.BoxGeometry(.2, .2, .2), joint, [x, 0, 2.32], swing); }
  for (const x of [-.75, .75]) { for (const d of [-.22, .22]) pole([x + d, 0, 2.3], [x + d, 0, .5], .009, std("#d8d4c8"), swing); add(new THREE.BoxGeometry(.5, .2, .035), std("#c8352c"), [x, 0, .5], swing); }
  // shade on the ground: everything that stands still, flattened along the sun's rays and seen from above once
  const shade = new THREE.WebGLRenderTarget(2048, 2048, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: 4 }), flat = new THREE.Scene(), top = new THREE.OrthographicCamera(-SIDE / 2, SIDE / 2, SIDE / 2, -SIDE / 2, 0, 20); flat.background = new THREE.Color("#fff"); top.position.z = 10; const swapped = [], dark = new Map();
  still.traverse(o => { if (!o.isMesh) return; swapped.push([o, o.material]); const k = o.material; if (!dark.has(k)) dark.set(k, new THREE.MeshBasicMaterial({ color: "#000", map: k.alphaTest ? k.map : null, alphaTest: k.alphaTest, side: THREE.DoubleSide, fog: false, toneMapped: false })); o.material = dark.get(k); });
  still.matrixAutoUpdate = false; still.matrix.set(1, 0, -SUN.x / SUN.z, 0, 0, 1, -SUN.y / SUN.z, 0, 0, 0, .1, 0, 0, 0, 0, 1); flat.add(still); flat.updateMatrixWorld(true); renderer.setRenderTarget(shade); renderer.render(flat, top); renderer.setRenderTarget(null); for (const [o, k] of swapped) o.material = k; still.matrix.identity(); scene.add(still); still.updateMatrixWorld(true);
  // ground
  const S2 = 2048, k = S2 / SIDE, mask = paper(S2, S2, g => { g.fillStyle = "rgb(0,128,0)"; g.fillRect(0, 0, S2, S2); for (let i = 0; i < 1500; i++) { const x = rnd(0, S2), y = rnd(0, S2), r = rnd(20, 130), v = i % 2 ? 255 : 0, l = g.createRadialGradient(x, y, 0, x, y, r); l.addColorStop(0, `rgba(0,${v},0,.13)`); l.addColorStop(1, `rgba(0,${v},0,0)`); g.fillStyle = l; g.fillRect(x - r, y - r, 2 * r, 2 * r); } g.globalCompositeOperation = "lighter"; g.fillStyle = "rgb(150,0,0)"; for (let x = -SIDE / 2; x < SIDE / 2; x += .06) { const w = .95 + .07 * Math.sin(x * 3.1) + rnd(-.07, .07); g.globalAlpha = .5; g.fillRect(S2 / 2 + x * k, S2 / 2 - (pathY(x) + w) * k, 2, 2 * w * k); } }); mask.colorSpace = THREE.NoColorSpace;
  const gm = std("#fff", { roughness: 1 }), U = { tG: { value: grassT }, tP: { value: gravel }, tM: { value: mask }, tS: { value: shade.texture } };
  gm.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = "varying vec2 vW;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvW=position.xy;"); s.fragmentShader = "varying vec2 vW;uniform sampler2D tG,tP,tM,tS;\n" + s.fragmentShader.replace("#include <map_fragment>", `vec2 mu=vW/${SIDE.toFixed(1)}+.5;vec4 mk=texture2D(tM,clamp(mu,0.,1.));vec3 g1=texture2D(tG,vW/1.9).rgb,g2=texture2D(tG,vW.yx/8.3+.37,3.5).rgb,g3=texture2D(tG,vW/31.+.1,5.).rgb;vec3 gr=mix(g1,g2,.35)*(.62+.38*g3/vec3(.13,.21,.043));gr*=mix(vec3(.8,.82,.8),vec3(1.1,1.08,1.03),smoothstep(.25,.75,mk.g))*.86;
    vec3 pa=mix(texture2D(tP,vW/2.3).rgb,texture2D(tP,vW.yx/.9).rgb,.4);float e=smoothstep(.22,.5,mk.r+(g1.g-.21)*-.35);float sh=(texture2D(tS,mu,1.).r+texture2D(tS,mu+vec2(.0009,.0004),2.).r+texture2D(tS,mu-vec2(.0006,.0009),2.).r)/3.;if(max(abs(mu.x-.5),abs(mu.y-.5))>.495)sh=.6;diffuseColor.rgb=mix(gr,pa,e)*mix(vec3(.3,.35,.42),vec3(1.),sh);`); };
  add(new THREE.CircleGeometry(320, 64), gm).castShadow = false;
  // grass blades near the drop spot, in the same shade
  const N = small ? 36000 : 95000, blade = new THREE.BufferGeometry(); blade.setAttribute("position", new THREE.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, -.32, 0, .55, .32, 0, .55, 0, 0, 1], 3)); blade.setAttribute("normal", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); blade.setAttribute("color", new THREE.Float32BufferAttribute([.6, .62, .6, .6, .62, .6, .9, .92, .87, .9, .92, .87, 1.1, 1.08, 1], 3)); blade.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]);
  const bm = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); bm.onBeforeCompile = s => { s.uniforms.uT = wind; s.uniforms.tS = U.tS; s.vertexShader = "uniform float uT;uniform sampler2D tS;\n" + s.vertexShader.replace("#include <color_vertex>", `#include <color_vertex>\nvColor*=mix(vec3(.32,.37,.44),vec3(1.),textureLod(tS,instanceMatrix[3].xy/${SIDE.toFixed(1)}+.5,1.).r);`).replace("#include <begin_vertex>", "#include <begin_vertex>\nvec3 q=instanceMatrix[3].xyz; transformed.y+=position.z*position.z*(.35+.22*sin(uT*1.7+q.x*1.3+q.y*.9)+.08*sin(uT*4.+q.x*7.));").replace("#include <defaultnormal_vertex>", "vec3 transformedNormal=normalize(normalMatrix*vec3(0.,0.,1.));"); s.fragmentShader = s.fragmentShader.replace("#include <normal_fragment_begin>", "vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;"); };
  const grass = new THREE.InstancedMesh(blade, bm, N); for (let i = 0; i < N; i++) { let x, y; do { const r = 17 * Math.pow(rnd(), .85), a = rnd(0, 6.283); x = r * Math.cos(a) + .6; y = r * Math.sin(a); } while (onPath(x, y)); const far = Math.hypot(x, y) / 17, s = rnd(.6, 1.05) * (1 - .4 * far); q.setFromAxisAngle(Z, rnd(0, 6.28)); m.compose(new V3(x, y, 0), q, new V3(mix(.006, .016, far), .045, .048 * s)); grass.setMatrixAt(i, m); grass.setColorAt(i, col.setHSL(rnd(.215, .27), rnd(.32, .44), rnd(.2, .3))); } grass.receiveShadow = true; grass.frustumCulled = false; scene.add(grass);
  const daisy = new THREE.InstancedMesh(card, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, alphaTest: .5, map: paper(64, 64, g => { g.fillStyle = "#fff"; for (let i = 0; i < 11; i++) { g.save(); g.translate(32, 32); g.rotate(i * .571); g.beginPath(); g.ellipse(18, 0, 12, 4.4, 0, 0, 7); g.fill(); g.restore(); } g.fillStyle = "#f0c02c"; g.beginPath(); g.arc(32, 32, 8, 0, 7); g.fill(); }) }), 420); for (let i = 0; i < 420; i++) { const c = i % 21, a = rnd(0, 6.28), r = rnd(0, .9); if (!c) { do out.set(rnd(-10, 11), rnd(-8, 12), 0); while (onPath(out.x, out.y) || Math.hypot(out.x - .6, out.y) < 1.6); } q.setFromAxisAngle(new V3(1, 0, 0), rnd(-.5, .5)); const z = rnd(.018, .03); m.compose(new V3(out.x + r * Math.cos(a), out.y + r * Math.sin(a), .05), q, new V3(z, z, z)); daisy.setMatrixAt(i, m); } daisy.frustumCulled = false; scene.add(daisy);
}
const wind = { value: 0 }; let arm;
function person(P) {      // the survivor, waving. scene/person.json is a plain figure facing -y
  const g = new THREE.Group(), skin = std("#aeb6c2", { roughness: .65 }); g.position.set(2.9, 2.5, 0); g.rotation.z = -.75; scene.add(g);
  const part = (p, parent) => { const G = new THREE.BufferGeometry(); G.setAttribute("position", new THREE.Float32BufferAttribute(p.p, 3)); G.setIndex(p.i); G.computeVertexNormals(); return add(G, skin, [0, 0, 0], parent); }; part(P.body, g);
  const up = new THREE.Group(), low = new THREE.Group(); up.position.set(.19, 0, 1.39); up.rotation.y = -2.2; low.position.z = -.27; g.add(up); up.add(low); part(P.upper, up); part(P.fore, low); arm = low;
  const soft = add(new THREE.CircleGeometry(.5, 32), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: paper(128, 128, c => { const l = c.createRadialGradient(64, 64, 0, 64, 64, 64); l.addColorStop(0, "#0a1606b0"); l.addColorStop(1, "#0a160600"); c.fillStyle = l; c.fillRect(0, 0, 128, 128); }) }), [3.15, 2.85, .03], scene, false); soft.scale.set(.6, 1.7, 1); soft.rotation.z = -.62;
}

// ---- the drone, joined into one mesh, with the cage in parts of its own and the second nose left out
const drone = new THREE.Group(), inner = new THREE.Group(); inner.scale.setScalar(.001); drone.add(inner); scene.add(drone); const props = [], sets = { A: [], B: [], C: [] }; let legs, frame, CAGE;
const CARBON = /^(plate_(top|bottom)|battery_tray|arm_(F|R)[LR]$|(gear|cage)_(leg|skid|rail|hinge_rod))/, PRINTED = /^(mount_|battery_pad|gps_mast|antenna_clip|power_shelf|electronics_deck|nose_panel|esc_drawer|(gear|cage)_(bracket|tee|foot|arm|mount|centre|lock|collar|stop))/;
function build(all, buf, gear, gearBuf, C) {
  const cage = p => /^cage_[LRC]$/.test(p.m), moves = p => /^cage_(gate|hook)_/.test(p.n), left = p => p.lo[1] + p.hi[1] > 0; join1(all.filter(p => !cage(p)), buf); legs = join1(gear, gearBuf); frame = join1(all.filter(p => cage(p) && !moves(p)), buf); CAGE = C;
  for (const s of [0, 1]) {      // gates turn on the middle rod, hooks on the servo's axle. Number 0 is the right one
    const own = (re, z, color) => { const m = join1(all.filter(p => re.test(p.n) && left(p) === !!s), buf); m.geometry.translate(0, 0, -z); m.position.z = z; m.material = std(color, { roughness: .6 }); return m; };
    const g = new THREE.Group(); g.position.set(0, s ? C.side : -C.side, 0); g.rotation.z = Math.PI / 2; inner.add(g); g.updateMatrix(); sets.C.push({ g, gate: own(/^cage_gate_/, C.hinge, "#d9364c"), hook: own(/^cage_hook_/, C.axle, "#ffd23f") });
  }
}
function join1(list, buf) {
  const c = new THREE.Color(), pos = [], nor = [], col = [], idx = []; let base = 0;
  for (const p of list) {
    if (p.m === "nose_walksnail") continue; const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(buf, p.p, p.nv * 3), 3)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(buf, p.p + p.nv * 12, p.nt * 3), 1)); g.computeVertexNormals();
    if (/^prop_/.test(p.n)) { const o = [0, 1, 2].map(i => (p.lo[i] + p.hi[i]) / 2), r = (p.hi[0] - p.lo[0]) / 2; g.translate(-o[0], -o[1], -o[2]); const m = add(g, std("#3a3d42", { roughness: .4 }), o, inner), d = add(new THREE.CircleGeometry(114, 48), new THREE.MeshBasicMaterial({ color: "#2a2d31", transparent: true, opacity: .16, side: THREE.DoubleSide, depthWrite: false }), o, inner, false); props.push([m, d, /FL|RR/.test(p.n) ? 1 : -1]); continue; }
    PRINTED.test(p.n) ? c.set("#f2f1ec") : CARBON.test(p.n) ? c.set("#2a2c30") : /^clamp_(low|up)/.test(p.n) ? c.set("#c3c7cc") : p.n === "battery_pack" ? c.set("#3b3f46") : c.setRGB(...p.c, THREE.SRGBColorSpace);
    pos.push(g.attributes.position.array); nor.push(g.attributes.normal.array); const C = new Float32Array(p.nv * 3); for (let i = 0; i < C.length; i += 3) c.toArray(C, i); col.push(C); idx.push(g.index.array.map(i => i + base)); base += p.nv;
  }
  const join = (A, T) => { const r = new T(A.reduce((n, a) => n + a.length, 0)); let o = 0; for (const a of A) { r.set(a, o); o += a.length; } return r; };
  const G = new THREE.BufferGeometry(); G.setAttribute("position", new THREE.BufferAttribute(join(pos, Float32Array), 3)); G.setAttribute("normal", new THREE.BufferAttribute(join(nor, Float32Array), 3)); G.setAttribute("color", new THREE.BufferAttribute(join(col, Float32Array), 3)); G.setIndex(new THREE.BufferAttribute(join(idx, Uint32Array), 1)); return add(G, std("#fff", { vertexColors: true, roughness: .55 }), [0, 0, 0], inner);
}

// ---- the two droppers of each kind. Number 0 (right) drops first. Turned from the simulation axes to the drone's
const COL = { body: "#f2f1ec", servo: "#2f6fd0", gear: "#ffd23f", bar1: "#d9364c", bar2: "#d9364c", buckle1: "#23262b", buckle2: "#23262b", clamp: "#f2f1ec" }; let drops; const boxes = [];
function droppers(P, first) {
  for (const k of "AB") for (const s of [0, 1]) {
    const g = new THREE.Group(), m = {}, runs = first[k].straps[s + 1]; g.position.set(0, s ? 31 : -31, -2); g.rotation.z = (k === "A" ? 1 : -1) * Math.PI / 2 + s * Math.PI; inner.add(g);
    for (const n in P[k]) { const G = new THREE.BufferGeometry(); G.setAttribute("position", new THREE.Float32BufferAttribute(P[k][n], 3)); if (n === "gear") G.translate(0, 0, 10.5); if (n.startsWith("buckle")) { const d = runs[k === "A" && n === "buckle1" ? 1 : 0][0], e = d.length; k === "A" ? G.translate(-d[e - 2], 0, -d[e - 1]) : G.translate(0, -d[e - 2], -d[e - 1]); } G.computeVertexNormals(); m[n] = add(G, std(COL[n], { roughness: .6, transparent: n === "body" }), [0, 0, n === "gear" ? -10.5 : 0], g); }
    const straps = runs.map(() => { const q = add(new THREE.BufferGeometry(), std("#f2762e", { side: THREE.DoubleSide }), [0, 0, 0], g); q.frustumCulled = false; return q; }); g.updateMatrix(); sets[k].push({ g, m, straps });
  }
  const label = paper(256, 128, g => { g.fillStyle = "#d9b27c"; g.fillRect(0, 0, 256, 128); g.fillStyle = "#c39a62"; g.fillRect(0, 58, 256, 12); g.fillStyle = "#c8372d"; g.fillRect(28, 20, 10, 30); g.fillRect(18, 30, 30, 10); g.fillStyle = "#4a3520"; g.font = "600 22px Figtree, sans-serif"; g.fillText("SURVIVOR KIT", 62, 44); }), plain = std("#d9b27c"), side = std("#fff", { map: label });
  for (let i = 0; i < 2; i++) { const b = add(new THREE.BoxGeometry(50, 200, 100), [side, side, plain, plain, plain, plain]); const uv = b.geometry.attributes.uv; for (let j = 0; j < 8; j++) { const p = b.geometry.attributes.position, s = j < 4 ? 1 : -1; uv.setXY(j, .5 + s * p.getY(j) / 200, .5 + p.getZ(j) / 100); } b.matrixAutoUpdate = false; boxes.push(b); }
}
function pose(d, k, runs, i, f) {      // dropper parts at frame i + f of a recording
  const n = runs[0].length - 1, j = Math.min(n, i + 1), A = k === "A", x = clamp(((i + f + 1) * .02 - T1 + .1) / .1) * 9.42;
  d.m.bar1.position.y = A ? x : -x; if (d.m.bar2) d.m.bar2.position.y = -x; d.m.gear.rotation.x = -x / 6;
  runs.forEach((S, s) => {
    const p = S[i], q = S[j], n = p.length / 2, P = [], I = [], y = A ? (s ? 61 : -61) : 3.6, at = c => [mix(p[2 * c], q[2 * c], f), mix(p[2 * c + 1], q[2 * c + 1], f)];
    for (let c = 0; c < n; c++) { const [h, z] = at(c); A ? P.push(h, y - 7.5, z, h, y + 7.5, z) : P.push(y - 7.5, h, z, y + 7.5, h, z); if (c < n - 1) I.push(2 * c, 2 * c + 1, 2 * c + 2, 2 * c + 1, 2 * c + 3, 2 * c + 2); }
    const g = d.straps[s].geometry; if (g.index) g.attributes.position.copyArray(P).needsUpdate = true; else { g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); } g.computeVertexNormals();
    const a = at(n - 2), b = at(n - 1), turn = Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI / 2, B = d.m["buckle" + (A && !s ? 2 : 1)]; A ? (B.position.set(b[0], 0, b[1]), B.rotation.y = -turn) : (B.position.set(0, b[0], b[1]), B.rotation.x = turn);
  });
}

function swing(d, i) {      // gate and hook of one side of the cage. The recording of the second drop also has the first gate
  const n = t < D2 ? 0 : 1, c = clock(n), f = Math.floor(c), G = drops.gate[n + 1], s = i ? 1 : -1, a = mix(G[f][1 - i], G[Math.min(G.length - 1, f + 1)][1 - i], c - f);
  d.gate.rotation.x = -s * a * Math.PI / 180; d.hook.rotation.y = s * CAGE.turn * Math.PI / 180 * clamp((clock(i) * .02 + .02 - T1 + .11) / .11);
}

// ---- the story
const caged = () => st.kind === "C", top = () => st.h + (caged() ? CAGE.under : .1242), land = () => caged() ? CAGE.stand + .002 : .157;      // drone origin above the grass: with the boxes hanging st.h over it, and standing on its legs
const wave = t => ease((t - .2) / .4) * (1 - ease((t - 2.7) / .4)), jolt = (t, o) => { const e = st.shake * wave(t) * .0099; return o.set(e * Math.sin(31.416 * t), .7 * e * Math.sin(25.761 * t + 1), .35 * e * Math.sin(39.584 * t + 2)); };      // as shift() in park_record.py
function place(t, o) { const z = top(), b = ease((t - D1 - REC) / MOVE), c = ease((t - LEAVE) / (OUT * 1.6)) / ease(1 / 1.6); return o.set(STEP * b + 14 * c, 2.5 * c, mix(land(), z, ease(t / UP)) + 3 * c); }
const p0 = new V3(), p1 = new V3(), p2 = new V3(), sh = new V3(), hov = [new M4(), new M4()], M = new M4(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), one = new V3(1, 1, 1), look = new V3(), eye = new V3();
let t = 0, on = !matchMedia("(prefers-reduced-motion:reduce)").matches, spin = 0, az = 0, el = 0, zoom = 1;
const clock = i => clamp((t - (i ? D2 : D1)) / .02 - 1, 0, 203.999), START = D1 - .3;
function draw(dt) {
  const e = .06, lean = st.tilt * Math.PI / 180 * ease((t - UP) / LEAN) * (1 - ease((t - LEAVE) / 1)); place(t, p0); place(t - e, p1); place(t + e, p2); const ax = (p2.x + p1.x - 2 * p0.x) / e / e, ay = (p2.y + p1.y - 2 * p0.y) / e / e; jolt(t < D2 - MOVE / 2 ? t - D1 : t - D2, sh);
  drone.position.copy(p0).add(sh); drone.rotation.set(lean - Math.atan(ay / 9.8), Math.atan(ax / 9.8), 0); drone.updateMatrixWorld(true); const fast = ease(t / 1.2);
  spin += dt * 34 * fast; for (const [m, d, s] of props) { m.rotation.z = s * spin; d.material.opacity = .16 * fast; } wind.value += dt; arm.rotation.y = -.5 + .42 * Math.sin(wind.value * 6); hov[0].makeTranslation(0, 0, top()); hov[1].makeTranslation(STEP, 0, top());
  const near = st.cam === "close"; legs.visible = !near && !caged(); frame.visible = caged();
  for (const k of "ABC") sets[k].forEach((d, i) => {
    d.g.visible = k === st.kind && !!drops; if (d.gate) d.gate.visible = d.hook.visible = d.g.visible; if (!d.g.visible) return; const c = clock(i), f = Math.floor(c), F = c - f, R = drops.box[`${i + 1}_${st.h}`]; if (d.gate) swing(d, i); else { pose(d, k, drops.straps[i + 1], f, F); d.m.body.material.opacity = near ? .4 : 1; d.m.body.castShadow = !near; }
    if (c > 0) { const a = R.box[f], b = R.box[Math.min(R.box.length - 1, f + 1)]; Q.set(a[4], a[5], a[6], a[3]).slerp(Q2.set(b[4], b[5], b[6], b[3]), F); M.compose(new V3(mix(a[0], b[0], F), mix(a[1], b[1], F), mix(a[2], b[2], F)), Q, one); boxes[i].matrix.copy(hov[i]).multiply(inner.matrix).multiply(M); }
    else boxes[i].matrix.copy(drone.matrixWorld).multiply(inner.matrix).multiply(d.g.matrix).multiply(M.makeTranslation(0, 0, caged() ? 50 - CAGE.under * 1000 : -72.2));
    boxes[i].matrixWorldNeedsUpdate = true;
  });
  // camera: watches the take-off, stays with the boxes when the drone leaves
  const s = ease((t - D1 - REC) / MOVE), H = top(), tall = Math.max(1, .95 / cam.aspect); let A, E, D;
  if (!near) { look.set(t < LEAVE ? p0.x : STEP + (p0.x - STEP) * .12, 0, .62 * mix(p0.z, H, +(t > LEAVE)) + .3 + .3 * ease((t - LEAVE) / 3)); A = -1.95; E = .1; D = (2.6 + 1.6 * mix(p0.z, H, +(t > LEAVE)) + 2 * ease((t - LEAVE) / 3)) * tall; }
  else { look.set(Math.min(p0.x, STEP), p0.y * (t < LEAVE), mix(p0.z, H, ease((t - LEAVE) / 1.2)) - .09); A = -.95 + Math.PI * s; E = -.06; D = .72 * tall; }
  A += az; E = clamp(E + el, -.6, 1.45); D *= zoom; eye.set(Math.cos(A) * Math.cos(E), Math.sin(A) * Math.cos(E), Math.sin(E)).multiplyScalar(D).add(look); eye.z = Math.max(eye.z, .13);
  cam.position.copy(eye); cam.lookAt(look); sun.target.position.set(p0.x, p0.y, 0); sun.position.copy(sun.target.position).add(SUN); renderer.render(scene, cam); say();
}
let said = ""; function say() {
  if (!drops) return; const i = t < D2 ? 0 : 1, R = drops.box[`${i + 1}_${st.h}`], s = t - (i ? D2 : D1), n = i ? "second" : "first", w = t < UP ? "Taking off with two kits" : t > LEAVE ? caged() ? "Both kits down, nothing else fell" : "Both kits down, the straps leave with the drone" : s < T1 - .1 ? `Holding the ${n} kit` : s < T1 ? caged() ? "The servo turns the hook away" : "The servo opens the latch" : s < T1 + R.fell ? "Falling" : i === 0 && s > REC ? "Moving on" : `The ${n} kit landed`;
  if (w !== said) $("say").textContent = said = w; const r = `${R.speed.toFixed(1)} m/s`, a = `${R.tilt}°`; if ($("fast").textContent !== r) $("fast").textContent = r; if ($("lean").textContent !== a) $("lean").textContent = a;
}
function size() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); cam.aspect = w / h; const d = $("dock").offsetHeight; cam.setViewOffset(w, h, 0, Math.round(d * .42), w, h); cam.updateProjectionMatrix(); }
function sync() {
  document.querySelectorAll("[data-k] button").forEach(b => b.setAttribute("aria-pressed", String(st[b.parentNode.dataset.k]) === b.dataset.v)); $("play").textContent = on ? "Pause" : "Play"; $("shake").checked = !!st.shake; $("slow").checked = st.slow; $("h").value = st.h; $("tilt").value = st.tilt;
  $("hText").textContent = st.h + " m"; $("tiltText").textContent = st.tilt ? st.tilt + "° sideways" : "Level"; $("h").setAttribute("aria-valuetext", st.h + " metres"); $("tilt").setAttribute("aria-valuetext", st.tilt + " degrees");
}
const kept = {}; function load() { const k = `${st.kind}_${st.tilt}_${st.shake}`; return (kept[k] ||= get(`drops/${k}.json`).then(r => r.json()).catch(e => { delete kept[k]; throw e; })).then(d => { if (k === `${st.kind}_${st.tilt}_${st.shake}`) drops = d; return d; }); }
function again(at) { drops = null; sync(); load().then(() => { t = at; on = true; sync(); }).catch(e => { $("say").textContent = "This drop could not load. Try again."; console.error(e); }); }
let was = 0, slow = 0; function tick(n) {
  slow = document.hidden ? 0 : slow * .95 + (n - was) * .05; if (slow > 45 && renderer.getPixelRatio() > .8) { renderer.setPixelRatio(renderer.getPixelRatio() * .8); size(); slow = 0; }      // fewer pixels on a slow computer or phone
  const dt = Math.min(.05, (n - was) / 1000); was = n; const s = t - (t < D2 ? D1 : D2) - T1, r = st.slow && s > -.15 && s < 1.6 ? .15 : 1;
  if (on && drops) { t += dt * r; if (t >= END) t = st.cam === "close" ? START : 0; } if (drops) draw(on ? dt * Math.max(r, .3) : 0); requestAnimationFrame(tick);
}
document.querySelectorAll("[data-k] button").forEach(b => b.onclick = () => { const k = b.parentNode.dataset.k; st[k] = b.dataset.v; if (k === "cam") { az = el = 0; zoom = 1; st.slow = st.cam === "close"; } again(st.cam === "close" || k === "kind" ? START : 0); });
$("h").oninput = $("tilt").oninput = e => { st[e.target.id] = +e.target.value; again(e.target.id === "tilt" ? UP - .3 : START); }; $("shake").onchange = e => { st.shake = +e.target.checked; again(START); }; $("slow").onchange = e => { st.slow = e.target.checked; };
$("play").onclick = () => { on = !on; sync(); }; $("again").onclick = () => { t = st.cam === "close" ? START : 0; on = true; sync(); };
{ const c = $("c"), P = new Map(); let gap = 0; const end = e => { P.delete(e.pointerId); gap = 0; };
  c.onpointerdown = e => { c.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]); }; c.onpointerup = c.onpointercancel = end;
  c.onpointermove = e => { const o = P.get(e.pointerId); if (!o) return; if (P.size === 1) { az -= (e.clientX - o[0]) * .006; el = clamp(el + (e.clientY - o[1]) * .005, -1, 1.5); } P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 2) { const [a, b] = [...P.values()], g = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) zoom = clamp(zoom * gap / g, .35, 4); gap = g; } };
  c.addEventListener("wheel", e => { e.preventDefault(); zoom = clamp(zoom * Math.exp(e.deltaY * .001), .35, 4); }, { passive: false }); }
const get = u => fetch(u).then(r => { if (!r.ok) throw new Error(u + " " + r.status); return r; });
async function unpack(r) { const b = await r.arrayBuffer(), h = new Uint8Array(b, 0, 2); return h[0] === 31 && h[1] === 139 ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer() : b; }      // some servers unpack it already
const J = u => get(u).then(r => r.json());
Promise.all([J("gear.json"), get("gear.bin.gz").then(unpack), J("cage.json"), J("drops/C_0_0.json"), J("../model.json"), get("../model.bin.gz").then(unpack), J("latch.json"), J("drops/A_0_0.json"), J("drops/B_0_0.json"), J("scene/trees.json"), get("scene/trees.bin").then(r => r.arrayBuffer()), J("scene/person.json"), document.fonts.load("600 22px Figtree")]).then(async ([gear, gearBuf, cage, C, model, buf, latch, A, B, meta, bin, fig]) => {
  kept.A_0_0 = Promise.resolve(A); kept.B_0_0 = Promise.resolve(B); kept.C_0_0 = Promise.resolve(C); drops = C; await park(meta, bin); person(fig); build(model.parts, buf, gear.parts, gearBuf, cage); droppers(latch, { A, B }); $("dock").hidden = false; size(); addEventListener("resize", size); sync(); requestAnimationFrame(n => { was = n; tick(n); });
  window.sim = { st, boxes, set(o) { Object.assign(st, o); drops = null; return load(); }, go(x) { t = x; on = false; sync(); }, get t() { return t; }, view(a, e, z) { az = a; el = e; zoom = z; }, D1, D2, T1, LEAVE, END };
}).catch(e => { $("say").textContent = "The simulation could not load. Reload the page."; console.error(e); });

// Every older version in 3D. The models come from source/versions_mesh.py. Add a version: one line in LIST, its model in m/ and its picture in p/ (source/test_versions.cjs makes the pictures).
import * as THREE from "three";
const LIST = {
  d: [["d1", "Layout 1", "First layout. 450 mm between opposite motors, plain blocks for the electronics."],
    ["d2", "Layout 2", "Wider frame, 500 mm between opposite motors, with the first real plates and arm clamps."],
    ["d3", "Layout 3", "Smaller 2800 mAh battery and 2812 motors proposed."],
    ["d4", "Layout 4", "Down-facing camera, GPS mast and carbon tube landing gear. Battery tray 25 mm higher."],
    ["d5", "Layout 5", "Raspberry Pi Zero 2 W at the nose. Battery 25 mm lower."],
    ["d6", "Layout 6", "Computer and camera together on one nose panel."],
    ["d7", "Layout 7", "Battery on top confirmed. New release cams."],
    ["d8", "Layout 8", "Feet on the ends of the skids."],
    ["d9", "Layout 9", "Box release bolted straight onto the bottom plate."],
    ["d10", "Layout 10", "Each release servo sits in a closed ring."],
    ["d11", "Layout 11", "Same drone, drawn without the boxes from here on."],
    ["d2_3", "Dropper v2.3", "The modular drone. Arms, electronics deck, droppers and landing gear come off on their own. Carbon fibre plates."],
    ["d2_6", "Dropper v2.6", "Real shapes for the electronics, a power board with four single speed controllers, and a pad under the battery."],
    ["d2_8", "Dropper v2.8", "Straps that stay on the drone, so only the box falls."],
    ["d2_cage", "Now: payload cage", "One cage holds both boxes and is the landing gear. This is the drone on the home page."]],
  l: [["l2", "v2", "A turning hook under each end of the box. A saddle tied to the box hangs on the hooks."],
    ["l3", "v3", "The saddle rests on a round cam above the servo shaft, so its weight does not turn the servo."],
    ["l4", "v4", "Each cam turns in two bearings, one on each side of the saddle's clip."],
    ["l4_1", "v4.1", "Rounded clips and cams, so a box slightly off centre does not catch."],
    ["l5", "v5", "The cam grips the servo shaft itself. No servo arm needed."],
    ["l5_1", "v5.1", "The cam gets a front disc."],
    ["l6", "v6", "The cam prints lying down, because the layers of v5.1 separated at its neck."],
    ["l6_1", "v6.1", "The cam is the same on both sides, so all four corners let go at the same angle."],
    ["l7", "v7", "Four small blocks bolted to the drone in place of one large plate. About 14 g lighter."],
    ["l7_1", "v7.1", "Each servo sits in a closed ring."],
    ["l8", "v8", "One servo per box, not two. A gear pulls two sliding bars back together."],
    ["l9", "v9", "v8 with a bigger gear and thicker bars and guides."],
    ["l10", "v10", "One solid sliding plate in place of two bars."],
    ["l11a", "v11 A", "Two short straps that stay on the drone, so only the box falls."],
    ["l11b", "v11 B", "The same idea with one long strap."],
    ["l12", "v12", "First cage, 265 g. Two carbon arches hold the boxes and carry the skids. Turning rods with fingers hold each box."],
    ["l13", "v13", "A gate and one hook under each box, so the servo needs much less force. 263 g."],
    ["l14", "v14", "The arches are replaced by straight 5 mm carbon rods. 327 g."],
    ["l15", "v15", "Four 10 mm legs, bolts through the rods, and pads above the boxes. 387 g."],
    ["l16", "v16", "Arms hold every top corner of both boxes. The servo rods run from arm to arm. 437 g."],
    ["l17", "v17, now", "v16 made lighter, 399 g. This one is on the drone."]] };
const NOTE = { d: "From the first layout to today, oldest first.", l: "The part that holds and drops the two boxes, oldest first." };
const KEY = [["#e08a3c", "Printed"], ["#c9566b", "Moves to let go"], ["#3f6fd1", "Servo"], ["#5f9e70", "Saddle or strap"], ["#33373d", "Carbon"]];
const $ = id => document.getElementById(id), canvas = $("c"), V3 = THREE.Vector3, calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true }), scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(28, 1, 10, 6000); camera.up.set(0, 0, 1);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.toneMapping = THREE.NeutralToneMapping;
scene.add(new THREE.HemisphereLight("#ffffff", "#b9bdc6", 2.4)); const sun = new THREE.DirectionalLight("#ffffff", 2.2); camera.add(sun); sun.position.set(-300, 500, 400); scene.add(camera);
let az, el, zoom, now, shown, size = 1, turn = 0;
const home = k => { [az, el, zoom] = k === "d" ? [-.75, .42, 1] : [-.75, -.38, 1]; };
function draw() {
  const w = canvas.clientWidth, h = canvas.clientHeight, card = $("card").hidden ? 0 : $("card").offsetHeight + 28; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; const free = Math.max(.35, 1 - card / h), t = Math.tan(camera.fov * Math.PI / 360);
  const d = size / Math.sin(Math.atan(t * Math.min(free, camera.aspect))) * (now[0] === "d" ? .74 : .9) * zoom; camera.position.set(Math.cos(el) * Math.cos(az), Math.cos(el) * Math.sin(az), Math.sin(el)).multiplyScalar(d); camera.lookAt(0, 0, 0);
  camera.setViewOffset(w, h, 0, card / 2, w, h); renderer.render(scene, camera);
}
async function model(id) {
  const r = await fetch(`m/${id}.bin.gz`); if (!r.ok) throw new Error(r.status);
  const b = await new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(), end = new Uint8Array(b).indexOf(10); let at = end + 1; const g = new THREE.Group();
  for (const [col, nv, nt] of JSON.parse(new TextDecoder().decode(new Uint8Array(b, 0, end)))) {
    const geo = new THREE.BufferGeometry(), xyz = Float32Array.from(new Int16Array(b, at, nv * 3), q => q / 50); at += Math.ceil(nv * 6 / 4) * 4;
    geo.setAttribute("position", new THREE.BufferAttribute(xyz, 3)); geo.setIndex(new THREE.BufferAttribute(new Uint32Array(b, at, nt * 3), 1)); at += nt * 12; geo.computeVertexNormals();
    const see = col.length > 7; g.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: col.slice(0, 7), roughness: .62, metalness: .05, side: THREE.DoubleSide, transparent: see, opacity: see ? .2 : 1, depthWrite: !see })));
  }
  const box = new THREE.Box3().setFromObject(g); g.position.copy(box.getCenter(new V3())).negate(); g.userData.size = box.getSize(new V3()).length() / 2; return g;
}
const free = g => g.children.forEach(m => { m.geometry.dispose(); m.material.dispose(); });
async function show(id) {
  const k = id[0], L = LIST[k], i = L.findIndex(q => q[0] === id), fresh = !now || now[0] !== k, mine = ++turn; now = id; if (fresh) list(k);
  for (const b of $("list").querySelectorAll("button")) { if (b.dataset.id === id) { b.setAttribute("aria-current", "true"); const o = $("list"), y = b.offsetTop; if (y < o.scrollTop || y + b.offsetHeight > o.scrollTop + o.clientHeight) o.scrollTo({ top: y - 90, behavior: calm ? "auto" : "smooth" }); } else b.removeAttribute("aria-current"); }
  $("name").textContent = L[i][1]; $("what").textContent = L[i][2]; $("prev").disabled = !i; $("next").disabled = i === L.length - 1; history.replaceState(null, "", "#" + id); canvas.dataset.shown = "";
  try {
    const g = await model(id); if (mine !== turn) return free(g);
    if (shown) { scene.remove(shown); free(shown); } if (fresh) home(k); shown = g; scene.add(g); size = g.userData.size; draw(); canvas.dataset.shown = id;
  } catch (e) { if (mine === turn) { $("what").textContent = "This model did not load. Check your connection and choose it again."; console.warn(e); } }
}
function list(k) {
  $("note").textContent = NOTE[k]; $("key").innerHTML = k === "l" ? KEY.map(([c, t]) => `<span><i style="background:${c}"></i>${t}</span>`).join("") : ""; $("key").hidden = k === "d";
  for (const b of $("seg").children) b.setAttribute("aria-pressed", b.dataset.k === k);
  $("list").innerHTML = LIST[k].map(([id, n, t]) => `<li><button data-id="${id}"><img src="p/${id}.webp" alt="" width="112" height="84" loading="lazy"><div><b>${n}</b></div></button></li>`).join(""); $("list").scrollTop = 0;
}
$("list").onclick = e => { const b = e.target.closest("button"); if (b) show(b.dataset.id); };
$("seg").onclick = e => { const k = e.target.dataset.k; if (k && k !== now[0]) show(LIST[k].at(-1)[0]); };
const step = d => { const L = LIST[now[0]], q = L[L.findIndex(q => q[0] === now) + d]; if (q) show(q[0]); }; $("prev").onclick = () => step(-1); $("next").onclick = () => step(1);
{ const P = new Map(); let gap = 0; const end = e => { P.delete(e.pointerId); gap = 0; }, near = z => Math.min(3, Math.max(.25, z));
  canvas.onpointerdown = e => { canvas.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]); }; canvas.onpointerup = canvas.onpointercancel = end;
  canvas.onpointermove = e => { const o = P.get(e.pointerId); if (!o) return; if (P.size === 1) { az -= (e.clientX - o[0]) * .007; el = Math.min(1.55, Math.max(-1.55, el + (e.clientY - o[1]) * .006)); } P.set(e.pointerId, [e.clientX, e.clientY]);
    if (P.size === 2) { const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) zoom = near(zoom * gap / d); gap = d; } draw(); };
  canvas.addEventListener("wheel", e => { e.preventDefault(); zoom = near(zoom * Math.exp(e.deltaY * .001)); draw(); }, { passive: false }); }
const asked = () => { const id = location.hash.slice(1); return [...LIST.d, ...LIST.l].some(q => q[0] === id) ? id : null; };
addEventListener("hashchange", () => { const id = asked(); if (id && id !== now) show(id); }); new ResizeObserver(() => shown && draw()).observe(canvas);
window.versions = { LIST, show, draw, home, scene }; show(asked() || "d2_cage");

// Rookie & Pon's Christmas House — 3D. The house is Rookie's real house (rp_house/house_world.py exported to assets/house.glb).
// Coordinates: Blender (x, y, z-up) ↔ three.js (x, z, -y). Ornaments are stored in Blender coordinates.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const C = window.RP_CONFIG, ST = window.RP_STORE;
const $ = (id) => document.getElementById(id);
const MINE_KEY = "rp_mine_3d";
const preview = new URLSearchParams(location.search).get("preview") === "all";
const B = (x, y, z) => new THREE.Vector3(x, z, -y);            // Blender → three
const toB = (v) => ({ x: +v.x.toFixed(3), y: +(-v.z).toFixed(3), z: +v.y.toFixed(3) });

// ---------------------------------------------------------------- renderer / scene
const stage = $("stage");
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
stage.prepend(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, 1, 0.05, 400);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; controls.maxPolarAngle = Math.PI * 0.49; controls.minDistance = 1.2; controls.maxDistance = 30; controls.enablePan = false;
const hemi = new THREE.HemisphereLight(0xfff4e0, 0x8090a0, 1.6); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(-10, 20, 12); scene.add(sun);
const roomLight = new THREE.PointLight(0xffd9a0, 0, 12); roomLight.position.copy(B(3, 2.5, 3.2)); scene.add(roomLight);
function resize() { const w = stage.clientWidth, h = stage.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
new ResizeObserver(resize).observe(stage);

// ---------------------------------------------------------------- house
let house = null; const nodes = {};
const ROOF_LIKE = /^(roof_|soffit|attic_|ceiling_|corner_trim|porch_roof)/;
const FRONT = /^(wall_front|porch_|nb_across)/;      // camera side: lifted off when looking inside
function bboxB(name) { const n = nodes[name]; if (!n) return null; const b = new THREE.Box3().setFromObject(n); return b; }

// ---------------------------------------------------------------- the tree (same numbers as Blender: tree_spec.json)
const treeMeshes = [], treeGroup = new THREE.Group(); scene.add(treeGroup);
let spec = null;
function box(halfX, halfY, z0, z1, color, rot = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(halfX * 2, z1 - z0, halfY * 2), new THREE.MeshLambertMaterial({ color }));
  const c = spec.center; m.position.copy(B(c[0], c[1], (z0 + z1) / 2)); m.rotation.y = rot; return m;
}
function buildTree() {
  // same look as the ep1 yard pine: one box per tier, every other tier turned 45 deg, spire on top (tree_spec.json)
  const st = spec.stand, t = spec.trunk;
  treeGroup.add(box(st.half, st.half, spec.floor_z, spec.floor_z + st.h, st.color));
  treeGroup.add(box(t.half, t.half, t.z0, t.z1, t.color));
  for (const k of [...spec.tiers, spec.spire]) {
    const m = box(k.half, k.half, k.z0, k.z1, k.color, ((k.rot || 0) * Math.PI) / 180); treeGroup.add(m); treeMeshes.push(m);
  }
}

// ---------------------------------------------------------------- decorations that each episode adds
const deco = {};    // room id -> Group
const mat = (c, e = 0) => new THREE.MeshLambertMaterial({ color: c, emissive: e ? c : 0x000000, emissiveIntensity: e });
function addBox(g, s, p, c, e = 0) { const m = new THREE.Mesh(new THREE.BoxGeometry(s[0], s[2], s[1]), mat(c, e)); m.position.copy(B(...p)); g.add(m); return m; }
const BULBS = [0xff5252, 0xffd740, 0x69f0ae, 0x40c4ff];
const bulbs = [];
function buildDeco() {
  // ep2 porch: roof lights along the front eave + wreath on the front door
  let g = deco.porch = new THREE.Group();
  for (let i = 0, x = -0.4; x <= 12.4; x += 0.3, i++) bulbs.push(addBox(g, [0.09, 0.09, 0.12], [x, -0.48, 3.62 - (i % 2) * 0.05], BULBS[i % 4], 0.6));
  const w = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.09, 6, 14), mat(0x2e6b3f)); w.position.copy(B(6.3, -0.14, 2.45)); g.add(w);
  addBox(g, [0.16, 0.05, 0.12], [6.3, -0.2, 2.17], 0xe53935);
  // ep3 kitchen: gingerbread house on the kitchen table
  g = deco.kitchen = new THREE.Group();
  const tb = bboxB("kitchen_table");
  if (tb) {
    const c = tb.getCenter(new THREE.Vector3()), top = tb.max.y, b = toB(c);
    addBox(g, [0.34, 0.26, 0.2], [b.x, b.y, top + 0.1], 0xb5651d);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.2, 4), mat(0xffffff)); roof.rotation.y = Math.PI / 4; roof.position.set(c.x, top + 0.3, c.z); g.add(roof);
    addBox(g, [0.07, 0.01, 0.11], [b.x, b.y - 0.13, top + 0.06], 0xe53935);
  }
  // ep4 fireplace: two stockings on the mantel (NOTES: beam front x 1.5, hooks z 1.81)
  g = deco.fireplace = new THREE.Group();
  [[2.75, 0xe53935], [3.3, 0x43a047]].forEach(([y, c]) => {
    addBox(g, [0.06, 0.18, 0.36], [1.56, y, 1.62], c); addBox(g, [0.06, 0.3, 0.12], [1.56, y + 0.08, 1.48], c); addBox(g, [0.07, 0.2, 0.08], [1.56, y, 1.8], 0xffffff);
  });
  // ep5 gifts under the tree
  g = deco.gifts = new THREE.Group();
  [[0.25, 0.4, 0xe53935], [-0.35, 0.55, 0x1e88e5], [0.5, -0.2, 0x43a047], [-0.1, 0.75, 0x8e24aa], [0.7, 0.35, 0xfbc02d]].forEach(([dx, dy, c], i) => {
    const s = 0.22 + (i % 3) * 0.06, x = spec.center[0] + dx + 0.4, y = spec.center[1] + dy + 0.3;
    addBox(g, [s, s, s * 0.8], [x, y, spec.floor_z + s * 0.4], c); addBox(g, [s * 0.2, s + 0.01, s * 0.8 + 0.01], [x, y, spec.floor_z + s * 0.4], 0xffd740);
  });
  // ep6 night: star on top + tree lights
  g = deco.night = new THREE.Group();
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), mat(0xffd740, 1.2)); star.position.copy(B(spec.center[0], spec.center[1], spec.top_z + 0.12)); g.add(star);
  spec.tiers.forEach((k, i) => { for (let a = 0; a < 8; a++) { const r = k.half * 1.02, an = a / 8 * Math.PI * 2 + i; bulbs.push(addBox(g, [0.06, 0.06, 0.06], [spec.center[0] + Math.cos(an) * r, spec.center[1] + Math.sin(an) * r, k.z0 + 0.1], BULBS[(a + i) % 4], 1.2)); } });
  Object.values(deco).forEach((x) => scene.add(x));
}

// ---------------------------------------------------------------- ornaments
const ornGroup = new THREE.Group(); scene.add(ornGroup);
function starShape(r1, r2) { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 5 * i + Math.PI / 2, r = i % 2 ? r2 : r1; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } return s; }
function heartShape() { const s = new THREE.Shape(); s.moveTo(0, -0.07); s.bezierCurveTo(-0.1, 0, -0.06, 0.08, 0, 0.035); s.bezierCurveTo(0.06, 0.08, 0.1, 0, 0, -0.07); return s; }
function ornamentMesh(shape, color) {
  const m = new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: 0.15 });
  const ex = (sh) => new THREE.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: false }).translate(0, 0, -0.015);
  let geo;
  switch (shape) {
    case "star": geo = ex(starShape(0.08, 0.035)); break;
    case "heart": geo = ex(heartShape()); break;
    case "bell": geo = new THREE.LatheGeometry([[0, 0.06], [0.03, 0.055], [0.045, 0.02], [0.065, -0.05], [0, -0.05]].map(([x, y]) => new THREE.Vector2(x, y)), 10); break;
    case "cane": geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.02, -0.08, 0], [0.02, 0.03, 0], [0, 0.065, 0], [-0.035, 0.04, 0]].map((p) => new THREE.Vector3(...p))), 12, 0.014, 6); break;
    case "snow": { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.022, 0.022), m); b.rotation.z = i * Math.PI / 3; g.add(b); } return g; }
    default: geo = new THREE.SphereGeometry(0.06, 12, 10);
  }
  const mesh = new THREE.Mesh(geo, m);
  if (shape === "cane") { const g = new THREE.Group(); g.add(mesh); const w = new THREE.Mesh(new THREE.TubeGeometry(mesh.geometry.parameters.path, 12, 0.0145, 6), new THREE.MeshLambertMaterial({ color: 0xffffff, wireframe: true })); g.add(w); return g; }
  return mesh;
}
let ornaments = [];
function drawOrnaments() {
  ornGroup.clear();
  const mine = localStorage.getItem(MINE_KEY);
  for (const o of ornaments) {
    const m = ornamentMesh(o.shape, o.color);
    const p = B(o.x, o.y, o.z), c = B(spec.center[0], spec.center[1], o.z);
    m.position.copy(p); m.lookAt(p.clone().add(p.clone().sub(c)));     // face outward
    m.scale.setScalar(1.4); m.userData = o; if (mine && String(o.id) === mine) m.userData.mine = true;
    ornGroup.add(m);
  }
  $("count").textContent = ornaments.length === 1 ? "1 ornament on the tree" : `${ornaments.length} ornaments on the tree`;
}
async function load() {
  try { ornaments = await ST.list(); } catch (e) { $("count").textContent = "Couldn't reach the tree. Try again soon."; return; }
  drawOrnaments();
}

// ---------------------------------------------------------------- rooms / views
const VIEWS = {   // camera position, target (Blender coords)
  tree:      { pos: [5.4, -3.6, 3.4], tgt: [1.6, 1.6, 1.9], inside: true },
  porch:     { pos: [10.5, -11.5, 3.8], tgt: [6.3, 0, 2.4], inside: false },
  kitchen:   { pos: [9.0, -3.2, 4.6], tgt: [8.6, 2.6, 1.2], inside: true },
  fireplace: { pos: [4.6, 0.9, 2.6], tgt: [1.2, 3.0, 1.6], inside: true },
  gifts:     { pos: [3.6, -1.4, 2.0], tgt: [1.6, 1.5, 1.2], inside: true },
  night:     { pos: [11.5, -12.5, 4.5], tgt: [6, 2, 2.6], inside: false },
};
const isOpen = (r) => preview || Date.now() >= Date.parse(r.opens);
let room = null, placing = false, fly = null;
function drawNav() {
  $("rooms").innerHTML = C.ROOMS.map((r) => `<button data-id="${r.id}" class="${isOpen(r) ? "" : "lock"}" aria-current="${r.id === room}">${isOpen(r) ? "" : "🔒 "}${r.name}</button>`).join("");
}
function applyOpen() {
  const night = isOpen(C.ROOMS.find((r) => r.id === "night")) && room === "night";
  for (const r of C.ROOMS) if (deco[r.id]) deco[r.id].visible = isOpen(r);
  if (deco.porch && VIEWS[room].inside) deco.porch.visible = false;     // they hang on the front wall, which is lifted off inside
  scene.background = new THREE.Color(night ? 0x101c3a : 0xbfd6ea);
  hemi.intensity = night ? 0.35 : 1.6; sun.intensity = night ? 0.1 : 1.6; roomLight.intensity = night ? 25 : 0;
}
function go(id) {
  room = id; placing = false;
  const r = C.ROOMS.find((x) => x.id === id), v = VIEWS[id];
  if (house) for (const n of Object.values(nodes)) { if (ROOF_LIKE.test(n.name) || FRONT.test(n.name)) n.visible = !v.inside; }
  fly = { t: 0, p0: camera.position.clone(), q0: controls.target.clone(), p1: B(...v.pos), q1: B(...v.tgt) };
  drawNav(); applyOpen(); ui();
  $("locked").hidden = isOpen(r);
  if (!isOpen(r)) $("locked").innerHTML = `<div><b>Opens ${new Date(r.opens).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</b>Watch episode ${r.ep} to see Rookie &amp; Pon get it ready.</div>`;
}
function ui() {
  const r = C.ROOMS.find((x) => x.id === room), treeRoom = ["tree", "gifts", "night"].includes(room) && isOpen(r) && isOpen(C.ROOMS[0]);
  const done = localStorage.getItem(MINE_KEY) !== null;
  $("hangBtn").hidden = !treeRoom || done; $("hangBtn").textContent = placing ? "Cancel" : "Hang an ornament";
  $("mineBtn").hidden = !treeRoom || !done;
  $("hint").textContent = placing ? "Tap the tree where your ornament should hang." : treeRoom ? (done ? "Thanks for decorating! Tap an ornament to read its tag." : "Drag to look around. Tap an ornament to read its tag.") : isOpen(r) ? "Drag to look around." : "";
  $("tip").hidden = true;
}

// ---------------------------------------------------------------- tapping (a tap, not a drag)
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
let down = null;
renderer.domElement.addEventListener("pointerdown", (e) => { down = [e.clientX, e.clientY]; });
renderer.domElement.addEventListener("pointerup", (e) => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return; down = null;
  const rc = renderer.domElement.getBoundingClientRect();
  ptr.set(((e.clientX - rc.left) / rc.width) * 2 - 1, -((e.clientY - rc.top) / rc.height) * 2 + 1);
  ray.setFromCamera(ptr, camera);
  if (placing) { const hit = ray.intersectObjects(treeMeshes)[0]; if (hit) place(hit); return; }
  const o = ray.intersectObjects(ornGroup.children, true)[0];
  if (o) { let m = o.object; while (m.parent !== ornGroup) m = m.parent; showTip(m); } else $("tip").hidden = true;
});
let tipFor = null;
function showTip(m) { tipFor = m; $("tip").textContent = m.userData.name; $("tip").hidden = false; }
function placeTip() {
  if (!tipFor || $("tip").hidden) return;
  const p = tipFor.position.clone().project(camera);
  $("tip").style.left = ((p.x + 1) / 2) * stage.clientWidth + "px"; $("tip").style.top = ((1 - p.y) / 2) * stage.clientHeight + "px";
}
let draft = { shape: C.SHAPES[0], color: C.COLORS[0], name: "" };
async function place(hit) {
  const n = hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
  const p = hit.point.clone().addScaledVector(n, 0.05), b = toB(p);
  if (ornaments.some((o) => Math.hypot(o.x - b.x, o.y - b.y, o.z - b.z) < C.MIN_GAP)) { $("hint").textContent = "Too close to another ornament. Try a free spot."; return; }
  placing = false; $("hint").textContent = "Hanging…";
  try {
    const saved = await ST.add({ ...b, shape: draft.shape, color: draft.color, name: draft.name });
    localStorage.setItem(MINE_KEY, String(saved.id));
  } catch (e) { placing = true; $("hint").textContent = "Couldn't hang it. Try again."; return; }
  await load(); ui(); $("hint").textContent = "It's on the tree! Watch for it in the next Rookie & Pon video.";
}

// ---------------------------------------------------------------- maker dialog (2D previews)
const svgShape = { ball: '<circle r="7" fill="C"/>', star: '<polygon points="0,-8 2,-3 8,-3 3,1 5,7 0,3 -5,7 -3,1 -8,-3 -2,-3" fill="C"/>', bell: '<path d="M-6 5 Q-6 -6 0 -7 Q6 -6 6 5 Z" fill="C"/>',
  cane: '<path d="M2 8 V-3 A4 4 0 0 0 -6 -3" fill="none" stroke="C" stroke-width="4" stroke-linecap="round"/>', heart: '<path d="M0 7 L-7 -1 A3.8 3.8 0 0 1 0 -5 A3.8 3.8 0 0 1 7 -1 Z" fill="C"/>', snow: '<path d="M0 -8 V8 M-7 -4 L7 4 M-7 4 L7 -4" stroke="C" stroke-width="2.4"/>' };
const sv = (s, c) => svgShape[s].replaceAll("C", c);
function drawMaker() {
  $("shapes").innerHTML = C.SHAPES.map((s) => `<button type="button" data-shape="${s}" aria-label="${s}" aria-pressed="${s === draft.shape}"><svg viewBox="-10 -10 20 20">${sv(s, draft.color)}</svg></button>`).join("");
  $("colors").innerHTML = C.COLORS.map((c) => `<button type="button" data-color="${c}" aria-label="color ${c}" aria-pressed="${c === draft.color}" style="background:${c}"></button>`).join("");
  $("pv").innerHTML = sv(draft.shape, draft.color);
}
$("shapes").onclick = (e) => { const b = e.target.closest("[data-shape]"); if (b) { draft.shape = b.dataset.shape; drawMaker(); } };
$("colors").onclick = (e) => { const b = e.target.closest("[data-color]"); if (b) { draft.color = b.dataset.color; drawMaker(); } };
$("hangBtn").onclick = () => { if (placing) { placing = false; ui(); return; } $("err").textContent = ""; drawMaker(); $("maker").showModal(); };
$("pickSpot").onclick = (e) => {
  const why = window.RP_CHECK_NAME($("name").value);
  if (why) { e.preventDefault(); $("err").textContent = why; return; }
  draft.name = $("name").value.trim(); placing = true;
  if (room !== "tree") go("tree");
  ui();
};
$("mineBtn").onclick = () => {
  const m = ornGroup.children.find((x) => x.userData.mine);
  if (!m) { $("hint").textContent = "Your ornament isn't showing right now."; return; }
  const p = m.position.clone(), out = p.clone().sub(B(spec.center[0], spec.center[1], m.userData.z)).normalize();
  fly = { t: 0, p0: camera.position.clone(), q0: controls.target.clone(), p1: p.clone().addScaledVector(out, 1.6).add(new THREE.Vector3(0, 0.3, 0)), q1: p };
  showTip(m); $("hint").textContent = "There it is!";
};
$("rooms").onclick = (e) => { const b = e.target.closest("[data-id]"); if (b) go(b.dataset.id); };

// ---------------------------------------------------------------- loop
const clock = new THREE.Clock();
function tick() {
  const dt = clock.getDelta(), t = clock.elapsedTime;
  if (fly) { fly.t = Math.min(1, fly.t + dt / 1.1); const k = fly.t * fly.t * (3 - 2 * fly.t); camera.position.lerpVectors(fly.p0, fly.p1, k); controls.target.lerpVectors(fly.q0, fly.q1, k); if (fly.t >= 1) fly = null; }
  bulbs.forEach((b, i) => { b.material.emissiveIntensity = 0.5 + 0.7 * (0.5 + 0.5 * Math.sin(t * 3 + i * 1.7)); });
  ornGroup.children.forEach((m) => { if (m.userData.mine) m.scale.setScalar(1.4 * (1 + 0.25 * (0.5 + 0.5 * Math.sin(t * 5)))); });
  controls.update(); renderer.render(scene, camera); placeTip();
  requestAnimationFrame(tick);
}

// ---------------------------------------------------------------- start
$("mode").textContent = ST.live ? "" : "Demo mode: ornaments are saved only in this browser.";
spec = await (await fetch("tree_spec.json")).json();
buildTree();
camera.position.copy(B(14, -14, 8)); controls.target.copy(B(6, 3, 1)); resize(); tick();
new GLTFLoader().load("assets/house.glb", (g) => {
  house = g.scene; scene.add(house);
  house.traverse((o) => { if (o.name) nodes[o.name] = o; if (o.isMesh) o.material = new THREE.MeshLambertMaterial({ color: o.material.color, transparent: o.material.transparent, opacity: o.material.opacity }); });
  ["nb_road", "nb_walk"].forEach((n) => nodes[n] && (nodes[n].visible = true));
  buildDeco();
  const firstOpen = C.ROOMS.filter(isOpen).pop() || C.ROOMS[0];
  go(firstOpen.id); load(); $("loading").hidden = true;
}, undefined, () => { $("loading").textContent = "Couldn't load the house. Please refresh."; });
setInterval(() => { if (!placing && !document.hidden) load(); }, 20000);

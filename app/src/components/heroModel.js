import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { sharpness } from "./effects.js";
import { M, OBJECTS } from "./objects3d.js";
import { wrap } from "./surface.js";
import { between, free, take } from "./stage3d.js";

/* The first screen. The pieces of a backend fly out from behind the photo to their
   places. Scrolling takes the laptop apart into its layers and sends everything outwards. */

const clamp = (n) => Math.min(1, Math.max(0, n));
const mix = (a, b, t) => a + (b - a) * t;
const AROUND = [
  { object: "server", desk: [0.125, 0.3], mob: [0.15, 0.175], size: 0.15, turn: [0.3, 0.55] },
  { object: "card", desk: [0.235, 0.47], mob: null, size: 0.125, turn: [0.2, 0.5] },
  { object: "db", args: { tint: "rose" }, desk: [0.115, 0.56], mob: [0.13, 0.665], size: 0.125, turn: [0.35, 0.3] },
  { object: "cloud", desk: [0.875, 0.28], mob: [0.84, 0.17], size: 0.165, turn: [0.15, -0.4] },
  { object: "gem", desk: [0.772, 0.47], mob: [0.87, 0.665], size: 0.12, turn: [0.25, -0.3] },
  { object: "container", desk: [0.885, 0.62], mob: null, size: 0.14, turn: [0.3, -0.55] },
];
const rounded = (w, h, r) => {
  const x = w / 2, y = h / 2, s = new THREE.Shape();
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y);
  s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
  return s;
};

/* A laptop with an editor open and the photo on its screen. Sizes are in screen heights of about two units. */
export const PHOTO = 1.92;
const WIDE = 3.72, TALL = 2.4, LOW = -TALL / 2 - 0.05;
let kept;
function build() {
  const core = new THREE.Group();
  const layer = (x = 0, y = 0) => { const g = new THREE.Group(); g.position.set(x, y, 0); core.add(g); return g; };
  const put = (parent, geometry, material, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(wrap(geometry), material); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
  const box = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
  /** Many equal little blocks in one drawing: [x, y, z, w, h, d, material colour]. */
  const blocks = (parent, material, list) => {
    const mesh = new THREE.InstancedMesh(box(1, 1, 1, 0.12), material, list.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), k = new THREE.Vector3(), c = new THREE.Color();
    list.forEach(([x, y, z, w, h, d, color], i) => { mesh.setMatrixAt(i, m.compose(p.set(x, y, z), q, k.set(w, h, d))); mesh.setColorAt(i, c.set(color || "#ffffff")); });
    mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
    parent.add(mesh);
    return mesh;
  };
  const paint = new THREE.MeshPhysicalMaterial({ roughness: 0.4, metalness: 0.1, clearcoat: 0.8, clearcoatRoughness: 0.15 });

  // The lid, and inside it the circuit board.
  const lid = layer();
  put(lid, box(WIDE + 0.16, TALL + 0.16, 0.09, 0.045), M.violetMetal);
  const board = layer();
  put(board, box(WIDE - 0.1, TALL - 0.1, 0.05, 0.025), M.plum);
  put(board, box(0.74, 0.74, 0.07), M.lilac, 1.2, 0.5, 0.05); put(board, box(0.5, 0.5, 0.07), M.steel, 1.2, 0.5, 0.1);
  put(board, box(0.9, 0.34, 0.07), M.violet, 1.1, -0.62, 0.05); put(board, box(0.5, 0.9, 0.07), M.violet, -1.4, 0.45, 0.05);
  const gold = [], chips = [];
  for (let i = 0; i < 12; i++) gold.push([0.87 + i * 0.06, 0.94, 0.04, 0.022, 0.12, 0.03], [0.87 + i * 0.06, 0.06, 0.04, 0.022, 0.12, 0.03], [-1.66 + i * 0.3, -1.1, 0.04, 0.16, 0.07, 0.03]);
  for (let i = 0; i < 9; i++) gold.push([-0.2 + i * 0.02, 0.9 - i * 0.2, 0.03, 1.6 - i * 0.1, 0.018, 0.012]);
  for (let i = 0; i < 4; i++) chips.push([-1.45 + i * 0.16, -0.5, 0.1, 0.07, 0.8, 0.16]);
  for (let i = 0; i < 8; i++) chips.push([-0.55 + (i % 4) * 0.3, 1 - Math.floor(i / 4) * 1.9, 0.06, 0.2, 0.14, 0.08]);
  blocks(board, M.gold, gold); blocks(board, M.dark, chips);

  // The screen: a frame, the glass, and the editor's window on it.
  const screen = layer();
  put(screen, box(WIDE, TALL, 0.07, 0.035), M.pearl);
  const glass = new THREE.Mesh(new THREE.ShapeGeometry(rounded(WIDE - 0.14, TALL - 0.14, 0.05)), new THREE.MeshBasicMaterial({ color: "#2c0f1e", toneMapped: false }));
  glass.position.z = 0.037; glass.receiveShadow = false; screen.add(glass);
  const bar = layer(0, TALL / 2 - 0.17);
  put(bar, box(WIDE - 0.16, 0.19, 0.03, 0.015), M.plum);
  blocks(bar, paint, [[-1.67, 0, 0.03, 0.075, 0.075, 0.03, "#e7a6c6"], [-1.55, 0, 0.03, 0.075, 0.075, 0.03, "#b9aef5"], [-1.43, 0, 0.03, 0.075, 0.075, 0.03, "#c04a86"], [0, 0, 0.02, 0.9, 0.07, 0.02, "#8a4a6c"]]);
  // Files on the left, code on the right: each row its own length, as in real code.
  const INK = ["#cdb6f5", "#ff9fc8", "#f3dbe7", "#9b86ee"], files = [], code = [];
  for (let i = 0; i < 10; i++) { const deep = [0, 1, 1, 2, 2, 1, 0, 1, 1, 2][i], y = 0.72 - i * 0.18, w = [0.34, 0.3, 0.38, 0.26, 0.3, 0.34, 0.4, 0.28, 0.34, 0.24][i]; files.push([-0.3 + deep * 0.07, y, 0, 0.055, 0.055, 0.03, INK[(i * 3) % 4]], [-0.22 + deep * 0.07 + w / 2, y, 0, w, 0.045, 0.025, deep ? "#a98fb0" : "#f3dbe7"]); }
  for (let i = 0; i < 12; i++) { let x = -0.33 + [0, 0.07, 0.14, 0.14, 0.07, 0, 0, 0.07, 0.14, 0.14, 0.07, 0][i]; for (let k = 0; k < [2, 3, 2, 3, 1, 1, 2, 3, 2, 2, 2, 1][i]; k++) { const w = Math.min(0.08 + ((i * 7 + k * 5) % 5) * 0.035, 0.31 - x); if (w < 0.05) break; code.push([x + w / 2, 0.75 - i * 0.15, 0, w, 0.045, 0.025, INK[(i + k * 3) % 4]]); x += w + 0.035; } }
  const left = layer(-1.39, -0.07), right = layer(1.42, -0.07);
  blocks(left, paint, files); blocks(right, paint, code);
  const cursor = put(right, box(0.025, 0.09, 0.03), M.rose, -0.1, -0.9, 0);

  // The photo, in its own window.
  const photo = layer(0, -0.09);
  put(photo, box(PHOTO + 0.09, PHOTO + 0.09, 0.05, 0.025), M.roseMetal, 0, 0, -0.03);
  const sheet = new THREE.ShapeGeometry(rounded(PHOTO, PHOTO, 0.05), 12), at = sheet.attributes.position, uv = sheet.attributes.uv;
  for (let i = 0; i < at.count; i++) uv.setXY(i, at.getX(i) / PHOTO + 0.5, at.getY(i) / PHOTO + 0.5);
  const face = new THREE.Mesh(sheet, new THREE.MeshBasicMaterial({ toneMapped: false, color: "#f3dfea" }));
  photo.add(face);
  new THREE.TextureLoader().load("/profile.jpeg", (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; face.material.map = t; face.material.color.set("#fff"); face.material.needsUpdate = true; });

  // The keyboard half, reaching towards the visitor.
  const deck = layer(0, LOW), keys = layer(0, LOW);
  put(deck, box(WIDE + 0.16, 0.11, 1.9, 0.05), M.violetMetal, 0, 0, 0.95); put(deck, box(WIDE - 0.1, 0.02, 1.74, 0.01), M.pearl, 0, 0.055, 0.96); put(deck, box(1.15, 0.015, 0.5, 0.007), M.lilac, 0, 0.068, 1.5);
  put(deck, new THREE.CylinderGeometry(0.06, 0.06, WIDE - 0.5, 24).rotateZ(Math.PI / 2), M.steel, 0, 0.05, 0.02);
  blocks(keys, M.plum, Array.from({ length: 56 }, (_, i) => [-1.56 + (i % 14) * 0.24, 0.09, 0.3 + Math.floor(i / 14) * 0.23, 0.2, 0.05, 0.19]));
  const around = AROUND.map((n) => ({ ...n, ...OBJECTS[n.object](n.args || {}) }));
  const update = (time, e) => {
    lid.position.z = -0.17 - 1.5 * e; board.position.z = -0.1 - 0.8 * e; board.scale.z = 0.3 + 0.7 * Math.min(1, e * 5); // flat while shut, so no chip reaches the glass
    screen.position.z = 0;
    bar.position.z = 0.06 + 0.3 * e; left.position.z = 0.06 + 0.5 * e; right.position.z = 0.06 + 0.62 * e;
    left.position.x = -1.39 - 0.12 * e; right.position.x = 1.42 + 0.5 * e;
    photo.position.z = 0.1 + 1.0 * e;
    deck.position.y = LOW - 0.5 * e; keys.position.y = LOW - 0.18 * e;
    cursor.visible = time % 1.1 < 0.6;
  };
  return { core, around, photo, update };
}

export function mount({ host, view, heart, onReady }) {
  const kit = take();
  const { canvas, renderer, scene, camera, floor } = kit;
  const first = !kept;
  const model = (kept ||= build()), root = new THREE.Group();
  root.add(model.core, ...model.around.map((o) => o.group));
  scene.add(root);
  view.prepend(canvas);
  let w = 0, h = 0, seenW = 1, seenH = 1, sharp = 1, gone = false;
  const resize = () => {
    w = view.clientWidth; h = view.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, w < 700 ? 2 : 1.75) * sharp);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    seenH = 2 * camera.position.z * Math.tan((camera.fov * Math.PI) / 360);
    seenW = seenH * camera.aspect;
  };
  resize();
  const pace = sharpness((v) => { sharp = v; resize(); });
  const size = new ResizeObserver(resize);
  size.observe(view);
  const pointer = { x: 0, y: 0 }, lean = { x: 0, y: 0 };
  const onPointer = (e) => { if (e.pointerType === "mouse") { pointer.x = (e.clientX / innerWidth) * 2 - 1; pointer.y = (e.clientY / innerHeight) * 2 - 1; } };
  addEventListener("pointermove", onPointer, { passive: true });
  let s = Math.max(0, -host.getBoundingClientRect().top / innerHeight), time = 0, intro = first ? 0 : 9, last = 0, frame = 0;
  const home = new THREE.Vector3(), spots = [];

  const draw = (now) => {
    if (gone) return;
    frame = requestAnimationFrame(draw);
    const box = host.getBoundingClientRect();
    if (box.bottom < 0 || !w || document.hidden) { last = 0; return; }
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    time += dt; intro += dt;
    s += (Math.max(0, -box.top / innerHeight) - s) * (window.__lenis?.isSmooth ? 1 : 1 - Math.exp(-dt * 12));
    pace(dt);
    lean.x += (pointer.x - lean.x) * (1 - Math.exp(-dt * 4));
    lean.y += (pointer.y - lean.y) * (1 - Math.exp(-dt * 4));
    scene.environmentRotation.set(lean.y * 0.2, s * 0.5 + lean.x * 0.5 + time * 0.03, 0);

    const small = w <= 820, e = between(s, 0.02, 0.95), grown = between(intro, 0.15, 1.3);
    const unit = small ? Math.min(seenW * 0.235, seenH * 0.16) : Math.min(seenH * 0.204, seenW * 0.118), cy = small ? 0.39 : 0.395;
    home.set(0, (0.5 - cy) * seenH, 0);
    model.core.position.copy(home);
    model.core.position.x = -e * unit * 0.25;
    model.core.scale.setScalar(unit * mix(0.25, 1, grown) * (1 - 0.08 * e));
    model.core.rotation.set(0.17 + lean.y * 0.1 + e * 0.1, lean.x * 0.2 + Math.sin(time * 0.5) * 0.09 - 0.1 * (1 - e) + e * 0.72 + (1 - grown) * 2.6, 0);
    model.update(time, e);
    spots.length = 0;
    const ground = cy + ((1.62 + 0.4 * e) * unit) / seenH;
    spots.push({ x: 0, half: (unit * 2.3) / (seenW / 2), floor: 1 - 2 * ground, length: small ? 0.1 : 0.17, power: 0.6 * grown });
    model.around.forEach((n, i) => {
      const at = small ? n.mob : n.desk;
      n.group.visible = !!at;
      if (!at) return;
      const t = between(intro, 0.5 + i * 0.09, 1.7 + i * 0.09), far = 1 + e * (0.35 + 0.12 * (i % 3)), k = (small ? n.size * 0.62 : n.size) * seenH;
      n.group.position.set((at[0] - 0.5) * seenW * far, (0.5 - at[1]) * seenH, 0).sub(home);
      n.group.position.y *= far;
      n.group.position.multiplyScalar(t).add(home);
      n.group.position.y += Math.sin(time * 0.8 + i * 1.9) * 0.012 * seenH * t;
      n.group.position.z = Math.sin(t * Math.PI) * 2 + e * 3 + 0.2;
      n.group.rotation.set(n.turn[0] + lean.y * 0.1, n.turn[1] + Math.sin(time * 0.5 + i) * 0.16 + lean.x * 0.2 + (1 - t) * 4 + e * 1.5, 0);
      n.group.scale.setScalar(Math.max(0.001, k * t * (1 + e * 0.25)));
      n.update(time, 0.25 + e * 0.75);
      spots.push({ x: n.group.position.x / (seenW / 2), half: (k * 0.8) / (seenW / 2), floor: (n.group.position.y - k * 0.6) / (seenH / 2), length: 0.16, power: 0.45 * t * (1 - e) });
    });
    floor.render(scene, camera, spots);
    host.style.setProperty("--in", between(intro, 1.1, 1.9).toFixed(3));
    host.style.setProperty("--words", (1 - between(s, 0.12, 0.42)).toFixed(3));
    host.style.setProperty("--name", (1 - between(s, 0.5, 0.8)).toFixed(3));
    // The button lies exactly over the photo.
    model.photo.getWorldPosition(home).project(camera);
    const side = ((unit * PHOTO) / seenH) * h;
    heart.style.width = heart.style.height = `${side.toFixed(1)}px`;
    heart.style.left = `${((home.x + 1) * 50).toFixed(2)}%`;
    heart.style.top = `${((1 - home.y) * 50).toFixed(2)}%`;
  };
  frame = requestAnimationFrame(draw);
  onReady?.();
  return () => {
    gone = true;
    cancelAnimationFrame(frame);
    size.disconnect();
    removeEventListener("pointermove", onPointer);
    scene.remove(root);
    renderer.clear();
    canvas.remove();
    free.push(kit);
  };
}

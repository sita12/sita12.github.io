import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { M as ALL, tinted, wrap } from "./surface.js";

/* Small objects, built in code, each about one unit wide. Pieces added with `lift` move apart when the object opens. */

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
// These sections keep to the page's own plum, pink and violet.
export const M = { ...ALL, ...tinted({ blue: "#7a5fc4", sky: "#c9bdf2", mint: "#a84f86", foam: "#f3dfea", amber: "#efb9cf", orange: "#cf6d9b", cloth: "#8c4a78", pane: "#cbb9ec", cardboard: "#e3c3b4", cardboardDark: "#c99a8c", roof: "#a8487a", envelope: "#d9c9f2" }) };
const TINT = { rose: ["rose", "pearl"], violet: ["violet", "lilac"], blue: ["blue", "sky"], mint: ["mint", "foam"], amber: ["orange", "amber"] };

/** Joins the pieces in each group that share a material, so a detailed object is still quick to draw. */
function fuse(group) {
  const same = new Map();
  for (const c of [...group.children]) {
    if (!c.isMesh) { fuse(c); continue; }
    if (c.userData.solo || c.material.userData.own) continue;
    same.set(c.material, [...(same.get(c.material) || []), c]);
  }
  for (const [material, list] of same) {
    if (list.length < 2) continue;
    const mesh = new THREE.Mesh(mergeGeometries(list.map((m) => { m.updateMatrix(); return m.geometry.applyMatrix4(m.matrix); })), material);
    mesh.castShadow = mesh.receiveShadow = true;
    list.forEach((m) => { group.remove(m); m.geometry.dispose(); });
    group.add(mesh);
  }
}

function make(draw) {
  const group = new THREE.Group();
  const lifts = [], ticks = [];
  const add = (geometry, material, x = 0, y = 0, z = 0, parent = group) => {
    const mesh = new THREE.Mesh(typeof material === "string" ? wrap(geometry) : geometry, typeof material === "string" ? M[material] : material);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const k = {
    group, add,
    box: (w, h, d, m, x, y, z, r = 0.03, parent) => add(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), m, x, y, z, parent),
    tube: (r, h, m, x, y, z, parent, r2 = r, n = 40) => add(new THREE.CylinderGeometry(r2, r, h, n), m, x, y, z, parent),
    ball: (r, m, x, y, z, parent) => add(new THREE.SphereGeometry(r, 32, 20), m, x, y, z, parent),
    // A sub-group that travels by `by` as the object opens.
    lift: (by, at = V()) => { const g = new THREE.Group(); g.position.copy(at); group.add(g); lifts.push({ g, at, by }); return g; },
    tick: (fn) => ticks.push(fn),
  };
  draw(k);
  fuse(group);
  return { group, update: (time, apart) => {
    for (const { g, at, by } of lifts) g.position.copy(at).addScaledVector(by, apart);
    for (const fn of ticks) fn(time, apart);
  } };
}

const shape = (points) => { const s = new THREE.Shape(); points.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; };
const slab = (s, depth, bevel = 0.02) => new THREE.ExtrudeGeometry(s, { depth, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 32 }).translate(0, 0, -depth / 2);
const shieldShape = (s = 1) => { const p = new THREE.Shape(); p.moveTo(0, 0.48 * s); p.quadraticCurveTo(0.2 * s, 0.36 * s, 0.38 * s, 0.34 * s); p.quadraticCurveTo(0.42 * s, -0.22 * s, 0, -0.48 * s); p.quadraticCurveTo(-0.42 * s, -0.22 * s, -0.38 * s, 0.34 * s); p.quadraticCurveTo(-0.2 * s, 0.36 * s, 0, 0.48 * s); return p; };

const textures = new Map(), waiting = new Map();
function screen(src, w, h, fit) {
  if (!textures.has(src)) {
    const queue = [];
    waiting.set(src, queue);
    const t = new THREE.TextureLoader().load(src, () => queue.splice(0).forEach((show) => show()));
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    textures.set(src, t);
  }
  const t = textures.get(src).clone();
  t.userData = { own: true };
  // Show the top of the picture, filling the screen.
  const part = Math.min(1, fit / (w / h));
  t.repeat.set(part < 1 ? 1 : Math.min(1, (w / h) / fit), part);
  t.offset.set((1 - t.repeat.x) / 2, 1 - t.repeat.y);
  const m = new THREE.MeshBasicMaterial({ map: t, toneMapped: false });
  // Plain until its picture has arrived, never black.
  if (!t.image) { m.map = null; m.color.set("#f3dfea"); waiting.get(src).push(() => { m.map = t; m.color.set("#fff"); m.needsUpdate = true; }); }
  m.userData.own = true;
  return m;
}

/* Skins a row of cross-sections: each is a rounded box of half-width w from y0 to y1, sharper as e grows. */
function loft(sections, ring = 36) {
  const at = [], index = [], n = sections.length, curve = (v, e) => Math.sign(v) * Math.abs(v) ** (2 / e);
  for (const { x, w, y0, y1, e = 4 } of sections) for (let i = 0; i < ring; i++) { const a = (i / ring) * Math.PI * 2; at.push(x, (y0 + y1) / 2 + ((y1 - y0) / 2) * curve(Math.sin(a), e), w * curve(Math.cos(a), e)); }
  for (let s = 0; s < n - 1; s++) for (let i = 0; i < ring; i++) { const a = s * ring + i, b = s * ring + ((i + 1) % ring), c = a + ring, d = b + ring; index.push(a, b, c, b, d, c); }
  for (const s of [0, n - 1]) { const mid = at.length / 3, { x, y0, y1 } = sections[s]; at.push(x, (y0 + y1) / 2, 0); for (let i = 0; i < ring; i++) { const a = s * ring + i, b = s * ring + ((i + 1) % ring); s ? index.push(mid, a, b) : index.push(mid, b, a); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3)); g.setIndex(index); g.computeVertexNormals();
  return g;
}
const steps = (from, to, n, fn) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, x = from + (to - from) * t; return { x, ...fn(x, t) }; });
const ease = (x, a, b) => THREE.MathUtils.smoothstep(x, a, b);
const cog = (r, teeth, hole) => { const s = new THREE.Shape(), step = (Math.PI * 2) / teeth; for (let i = 0; i < teeth; i++) for (const [o, k] of [[-0.3, 0.8], [-0.17, 1], [0.17, 1], [0.3, 0.8]]) { const a = (i + o) * step, x = Math.cos(a) * r * k, y = Math.sin(a) * r * k; i || o !== -0.3 ? s.lineTo(x, y) : s.moveTo(x, y); } s.closePath(); for (let i = 0; i < 6; i++) { const h = new THREE.Path(), a = (i / 6) * Math.PI * 2; h.absarc(Math.cos(a) * r * 0.53, Math.sin(a) * r * 0.53, hole, 0, Math.PI * 2, true); s.holes.push(h); } return s; };
const many = (list) => mergeGeometries(list.map((g) => (g.index ? g.toNonIndexed() : g)));

const car = (k, s = 1, y0 = 0, open = true) => {
  const at = V(0, y0, 0);
  const body = k.lift(V(0, open ? 0.3 : 0, 0), at), frame = k.lift(V(), at), engine = k.lift(V(0, open ? 0.1 : 0, 0), at);
  const nose = (x) => 1 - 0.3 * Math.abs(x / 0.5) ** 7;
  const hull = steps(-0.49, 0.49, 44, (x) => ({ w: 0.212 * nose(x), y0: 0.085 + 0.035 * ease(Math.abs(x), 0.4, 0.49), y1: 0.285 - 0.075 * ease(x, 0.16, 0.49) - 0.03 * ease(-x, 0.38, 0.49), e: 4.2 }));
  k.add(loft(hull), "paint", 0, 0, 0, body);
  const roofLine = (x) => 0.262 + 0.178 * ease(x, -0.37, -0.14) * (1 - ease(x, 0.02, 0.27));
  k.add(loft(steps(-0.35, 0.26, 32, (x) => ({ w: 0.186 - 0.03 * ease(roofLine(x), 0.28, 0.44), y0: 0.2, y1: roofLine(x), e: 2.9 }))), "glass", 0, 0, 0, body);
  k.add(loft(steps(-0.215, 0.085, 20, (x) => ({ w: 0.147 * (1 - 0.1 * Math.abs((x + 0.065) / 0.15) ** 6), y0: roofLine(x) - 0.03, y1: roofLine(x) + 0.007, e: 3.4 }))), "paint", 0, 0, 0, body);
  for (const z of [-1, 1]) {
    for (const x of [-0.29, 0.29]) k.tube(0.118, 0.02, "dark", x, 0.09, z * 0.206, body).rotation.x = Math.PI / 2;
    k.box(0.05, 0.03, 0.1, "amber", 0.455, 0.2, z * 0.115, 0.013, body); k.box(0.03, 0.035, 0.11, "ruby", -0.475, 0.215, z * 0.11, 0.012, body);
    k.box(0.05, 0.035, 0.045, "paint", 0.115, 0.3, z * 0.215, 0.015, body); k.box(0.36, 0.012, 0.012, "steel", -0.03, 0.15, z * 0.214, 0.005, body);
    k.box(0.055, 0.012, 0.014, "steel", -0.08, 0.235, z * 0.211, 0.005, body);
  }
  k.box(0.02, 0.05, 0.22, "dark", 0.475, 0.13, 0, 0.01, body);
  k.box(0.86, 0.045, 0.3, "dark", 0, 0.08, 0, 0.02, frame); for (const x of [-0.28, 0.28]) k.tube(0.016, 0.34, "steel", x, 0.07, 0, frame).rotation.x = Math.PI / 2;
  k.box(0.2, 0.11, 0.18, "steel", 0.29, 0.16, 0, 0.02, engine); k.add(many([0, 1, 2, 3].map((i) => new THREE.CylinderGeometry(0.018, 0.018, 0.05, 16).translate(0.23 + i * 0.04, 0.235, 0))), "gold", 0, 0, 0, engine); k.tube(0.05, 0.02, "amber", 0.4, 0.16, 0, engine).rotation.z = Math.PI / 2;
  for (const z of [-0.08, 0.08]) { k.box(0.15, 0.07, 0.13, "leather", -0.02, 0.15, z, 0.03, engine); k.box(0.05, 0.17, 0.13, "leather", -0.1, 0.21, z, 0.024, engine); }
  for (const x of [-0.29, 0.29]) for (const z of [-0.19, 0.19]) {
    const out = Math.sign(z), wheel = k.lift(V(0, 0, open ? out * 0.1 : 0), V(x, 0.07, z).add(at));
    k.add(new THREE.TorusGeometry(0.075, 0.03, 14, 40).scale(1, 1, 1.25), "rubber", 0, 0, 0, wheel);
    k.add(many(Array.from({ length: 10 }, (_, i) => new THREE.BoxGeometry(0.014, 0.056, 0.014).translate(0, 0.034, out * 0.022).rotateZ((i / 10) * Math.PI * 2))), "steel", 0, 0, 0, wheel);
    k.tube(0.05, 0.016, "steel", 0, 0, 0, wheel).rotation.x = Math.PI / 2; k.tube(0.016, 0.062, "ruby", 0, 0, 0, wheel).rotation.x = Math.PI / 2;
  }
};
const coin = (k, x, y, z, parent, r = 0.13) => { k.tube(r, 0.05, "gold", x, y, z, parent); k.tube(r * 0.72, 0.056, "amber", x, y, z, parent); };
const book = (k, m, y, by, x = 0) => { const g = k.lift(V(0, by, 0), V(x, y, 0)); k.box(0.72, 0.13, 0.56, m, 0, 0, 0, 0.03, g); k.box(0.7, 0.085, 0.53, "paper", 0.03, 0, 0.022, 0.01, g); return g; };

export const OBJECTS = {
  /* Devices with real screenshots. */
  laptop: ({ src }) => make((k) => {
    const shell = k.lift(V(0, 0, -0.16)), face = k.lift(V(0, 0, 0.12));
    k.box(1.44, 0.92, 0.04, "steel", 0, 0.1, -0.02, 0.05, shell); k.box(1.4, 0.88, 0.03, "dark", 0, 0.1, 0.012, 0.04);
    const g = new THREE.PlaneGeometry(1.32, 0.8); k.add(g, screen(src, 1.32, 0.8, 1.6), 0, 0.1, 0.032, face).castShadow = false;
    k.box(1.5, 0.045, 0.9, "steel", 0, -0.39, 0.42, 0.022); k.box(1.26, 0.008, 0.44, "dark", 0, -0.368, 0.28, 0.003); k.add(many(Array.from({ length: 60 }, (_, i) => new THREE.BoxGeometry(0.084, 0.016, 0.066).translate(-0.574 + (i % 12) * 0.1044, -0.358, 0.115 + Math.floor(i / 12) * 0.082))), "plum"); k.box(0.36, 0.012, 0.22, "lilac", 0, -0.366, 0.68, 0.005);
  }),
  tablet: ({ src }) => make((k) => {
    const shell = k.lift(V(0, 0, -0.16)), face = k.lift(V(0, 0, 0.14));
    k.box(1.06, 1.06, 0.05, "mint", 0, 0, -0.03, 0.07, shell); k.box(1.02, 1.02, 0.04, "white", 0, 0, 0.01, 0.06);
    k.add(new THREE.PlaneGeometry(0.92, 0.92), screen(src, 1, 1, 1), 0, 0, 0.036, face).castShadow = false;
  }),
  phone: ({ src }) => make((k) => {
    const shell = k.lift(V(0, 0, -0.18)), face = k.lift(V(0, 0, 0.14));
    k.box(0.58, 1.2, 0.05, "sky", 0, 0, -0.03, 0.09, shell); k.box(0.56, 1.18, 0.05, "dark", 0, 0, 0.01, 0.08);
    k.add(new THREE.PlaneGeometry(0.5, 1.1), screen(src, 0.5, 1.1, 420 / 930), 0, 0, 0.042, face).castShadow = false;
  }),

  carOnly: () => make((k) => car(k, 1, 0, false)),

  /* Money. */
  wallet: () => make((k) => {
    const flap = k.lift(V(0, 0.1, -0.1)), cards = k.lift(V(0, 0.16, 0));
    k.box(0.98, 0.66, 0.1, "leatherDark", 0, 0, -0.12, 0.07, flap); k.box(0.98, 0.58, 0.1, "leather", 0, -0.04, 0.12, 0.07);
    const seam = []; for (let i = 0; i < 26; i++) seam.push(new THREE.CapsuleGeometry(0.005, 0.014, 3, 6).rotateZ(Math.PI / 2).translate(-0.42 + i * 0.0336, -0.29, 0.171), new THREE.CapsuleGeometry(0.005, 0.014, 3, 6).rotateZ(Math.PI / 2).translate(-0.42 + i * 0.0336, 0.21, 0.171)); for (let i = 0; i < 13; i++) seam.push(new THREE.CapsuleGeometry(0.005, 0.014, 3, 6).translate(-0.445, -0.25 + i * 0.0336, 0.171));
    k.add(many(seam), "amber");
    k.box(0.8, 0.46, 0.03, "amber", -0.02, 0.1, -0.03, 0.03, cards); k.box(0.8, 0.46, 0.03, "mint", 0.02, 0.05, 0.03, 0.03, cards);
    k.box(0.34, 0.2, 0.13, "leatherDark", 0.36, -0.04, 0.135, 0.06); k.tube(0.05, 0.15, "gold", 0.3, -0.04, 0.14).rotation.x = Math.PI / 2;
  }),
  card: () => make((k) => {
    const back = k.lift(V(-0.06, 0.08, -0.14)), chip = k.lift(V(0, 0, 0.08));
    k.box(0.94, 0.58, 0.04, "amber", 0.03, 0.06, -0.06, 0.04, back); k.box(0.94, 0.58, 0.04, "blue", 0, 0, 0, 0.04);
    k.box(0.94, 0.11, 0.044, "plum", 0, 0.15, 0, 0.01); k.box(0.16, 0.12, 0.03, "gold", -0.3, -0.03, 0.02, 0.02, chip); [0, 1, 2, 3].forEach((i) => k.box(0.15, 0.035, 0.02, "white", -0.3 + i * 0.2, -0.18, 0.018, 0.01, chip));
  }),
  person: ({ tint = "rose" } = {}) => make((k) => { const [deep] = TINT[tint]; k.add(new THREE.CapsuleGeometry(0.25, 0.22, 10, 32), tint === "rose" ? "clothRose" : "clothViolet", 0, -0.2, 0); k.ball(0.2, "skin", 0, 0.28, 0); k.add(new THREE.SphereGeometry(0.215, 32, 20, 0, Math.PI * 2, 0, 1.5), "plum", 0, 0.3, -0.02); }),
  people: () => make((k) => { for (const [x, m, z] of [[-0.24, "cloth", 0], [0.24, "clothViolet", 0.1]]) { const g = k.lift(V(x * 0.4, 0, 0)); k.add(new THREE.CapsuleGeometry(0.18, 0.18, 10, 32), m, x, -0.2, z, g); k.ball(0.15, "skin", x, 0.16, z, g); k.add(new THREE.SphereGeometry(0.16, 32, 20, 0, Math.PI * 2, 0, 1.5), "plum", x, 0.175, z - 0.015, g); } coin(k, 0, 0.02, 0.3, undefined, 0.1); }),
  shop: ({ tint = "rose" } = {}) => make((k) => {
    const [deep] = TINT[tint], top = k.lift(V(0, 0.16, 0));
    k.box(0.86, 0.5, 0.56, "plaster", 0, -0.16, 0, 0.015); for (const z of [-0.13, 0.12]) k.box(0.02, 0.2, 0.16, "pane", 0.43, -0.14, z, 0.008); k.box(0.22, 0.34, 0.03, deep, -0.22, -0.22, 0.285, 0.02); k.box(0.38, 0.28, 0.02, "white", 0.18, -0.16, 0.282, 0.01); k.box(0.34, 0.24, 0.02, "pane", 0.18, -0.16, 0.29, 0.008);
    for (let i = 0; i < 6; i++) { const a = k.box(0.155, 0.05, 0.34, i % 2 ? "white" : deep, -0.385 + i * 0.154, 0.13, 0.34, 0.015, top); a.rotation.x = 0.45; }
    k.box(0.9, 0.07, 0.58, deep, 0, 0.13, -0.02, 0.02, top); k.box(0.46, 0.16, 0.06, "amber", 0, 0.28, 0.2, 0.03, top);
  }),
  payout: () => make((k) => { [0, 1, 2].forEach((i) => { const g = k.lift(V(0, i * 0.09, 0)); k.box(0.86, 0.06, 0.46, i % 2 ? "foam" : "mint", i * 0.02, -0.22 + i * 0.075, 0, 0.015, g); if (i === 2) { k.tube(0.13, 0.02, "foam", 0.04, -0.03, 0, g); k.box(0.1, 0.022, 0.1, "amber", -0.27, -0.03, 0, 0.01, g); k.box(0.1, 0.022, 0.1, "amber", 0.35, -0.03, 0, 0.01, g); } }); const c = k.lift(V(0, 0.2, 0)); coin(k, 0.1, 0.06, 0.05, c); coin(k, 0.12, 0.12, 0.05, c); }),
  ledger: () => make((k) => {
    for (const s of [-1, 1]) { const p = k.lift(V(s * 0.05, 0, 0)); const c = k.box(0.5, 0.05, 0.68, "leatherDark", s * 0.25, -0.1, 0, 0.02, p); const w = k.box(0.45, 0.06, 0.62, "paper", s * 0.24, -0.05, 0, 0.015, p); c.rotation.z = w.rotation.z = s * 0.12;
      [0, 1, 2, 3].forEach((i) => { const l = k.box(0.32, 0.012, 0.045, s < 0 ? "mint" : "rose", s * 0.24, -0.012, -0.2 + i * 0.13, 0.005, p); l.rotation.z = s * 0.12; }); }
    const scale = k.lift(V(0, 0.14, 0)); coin(k, -0.24, 0.16, 0, scale, 0.11); coin(k, 0.24, 0.16, 0, scale, 0.11); k.box(0.6, 0.025, 0.025, "steel", 0, 0.1, 0, 0.01, scale);
  }),
  paylink: () => make((k) => { for (const [x, m, r] of [[-0.19, "blue", 0], [0.19, "sky", 1]]) { const g = k.lift(V(x * 0.25, 0, 0)); const t = k.add(new THREE.TorusGeometry(0.22, 0.075, 20, 64).scale(1.3, 0.9, 1), m, x, 0, 0, g); t.rotation.x = r * 1.2 - 0.3; } }),
  admin: () => make((k) => { const front = k.lift(V(0, 0, 0.14)); k.add(slab(shieldShape(1), 0.1), "violet"); k.add(slab(shieldShape(0.74), 0.05), "lilac", 0, 0, 0.08, front); const a = k.box(0.09, 0.2, 0.05, "white", -0.09, -0.03, 0.13, 0.02, front); a.rotation.z = 0.7; const b = k.box(0.09, 0.36, 0.05, "white", 0.07, 0.03, 0.13, 0.02, front); b.rotation.z = -0.6; }),

  /* Parts ordering. */
  parcel: () => make((k) => {
    k.box(0.9, 0.56, 0.7, "cardboard", 0, -0.14, 0, 0.015); k.box(0.16, 0.565, 0.705, "rose", 0, -0.14, 0, 0.006);
    k.box(0.24, 0.17, 0.01, "paper", 0.27, -0.28, 0.352, 0.003); k.add(many(Array.from({ length: 13 }, (_, i) => new THREE.BoxGeometry(0.004 + ((i * 7) % 4) * 0.0025, 0.07, 0.003).translate(0.18 + i * 0.0145, -0.3, 0.358))), "dark");
    const gear = k.lift(V(0, 0.3, 0)); const g = new THREE.Group(); g.position.set(0, 0.12, 0); gear.add(g);
    k.add(slab(cog(0.26, 14, 0.035), 0.07, 0.008), "steel", 0, 0, 0, g); k.tube(0.08, 0.1, "violet", 0, 0, 0, g).rotation.x = Math.PI / 2;
    const flaps = [-1, 1].map((s) => { const p = new THREE.Group(); p.position.set(s * 0.45, 0.15, 0); k.group.add(p); k.box(0.45, 0.03, 0.7, "cardboardDark", -s * 0.225, 0, 0, 0.01, p); return [p, s]; });
    k.tick((time, apart) => { g.rotation.z = time * 0.5; g.scale.setScalar(0.01 + apart * 0.99); flaps.forEach(([p, s]) => { p.rotation.z = -s * apart * 2.1; }); });
  }),
  workshop: () => make((k) => { const roof = k.lift(V(0, 0.18, 0)); k.box(0.92, 0.5, 0.05, "sky", 0, -0.14, -0.28); for (const x of [-0.44, 0.44]) k.box(0.05, 0.5, 0.58, "blue", x, -0.14, 0); k.box(1, 0.07, 0.68, "blue", 0, 0.14, 0, 0.03, roof); k.box(0.96, 0.04, 0.62, "white", 0, -0.4, 0, 0.02); const c = OBJECTS.carOnly(); c.group.scale.setScalar(0.66); c.group.position.set(0, -0.39, 0.06); c.update(0, 0); k.group.add(c.group); }),
  insurance: () => make((k) => { const front = k.lift(V(0, 0, 0.14)); k.add(slab(shieldShape(1), 0.1), "orange"); k.add(slab(shieldShape(0.74), 0.05), "amber", 0, 0, 0.08, front); k.box(0.1, 0.36, 0.05, "white", 0, 0, 0.13, 0.02, front); k.box(0.34, 0.1, 0.05, "white", 0, 0.03, 0.13, 0.02, front); }),
  catalogue: () => make((k) => { book(k, "mint", -0.3, 0); book(k, "violet", -0.16, 0.06, 0.03); book(k, "orange", -0.02, 0.12, -0.03); book(k, "rose", 0.12, 0.18, 0.01); }),
  dms: () => make((k) => { const f = k.lift(V(0, 0, 0.12)); k.box(0.94, 0.62, 0.06, "dark", 0, 0.08, 0, 0.04); k.box(0.86, 0.54, 0.02, "foam", 0, 0.08, 0.035, 0.02, f); k.box(0.1, 0.18, 0.06, "steel", 0, -0.3, -0.02); k.box(0.42, 0.04, 0.26, "steel", 0, -0.39, 0, 0.02); [0.22, 0.08, -0.06].forEach((y, i) => { k.box(0.44, 0.07, 0.02, ["mint", "violet", "rose"][i], -0.14, y, 0.05, 0.02, f); k.ball(0.04, "amber", 0.3, y, 0.05, f); }); }),

  /* The stack. */
  gem: () => make((k) => { const top = k.lift(V(0, 0.1, 0)); k.tube(0.42, 0.18, "ruby", 0, 0.16, 0, top, 0.28, 8); k.tube(0.02, 0.44, "ruby", 0, -0.16, 0, undefined, 0.42, 8); k.group.children.forEach((c) => c.traverse((n) => { if (n.isMesh) n.geometry.computeVertexNormals(); })); }),
  hex: () => make((k) => { [0, 1, 2].forEach((i) => { const g = k.lift(V(0, (i - 1) * 0.1, 0)); k.tube(0.42 - i * 0.03, 0.17, i % 2 ? "foam" : "mint", 0, (i - 1) * 0.18, 0, g, 0.42 - i * 0.03, 6); }); }),
  server: () => make((k) => { [0, 1, 2].forEach((i) => { const g = k.lift(V(0, (i - 1) * 0.1, 0)), y = (i - 1) * 0.29; k.box(0.74, 0.25, 0.7, ["violet", "lilac", "violet"][i], 0, y, 0, 0.04, g); k.add(many(Array.from({ length: 10 }, (_, q) => new THREE.BoxGeometry(0.016, 0.12, 0.012).translate(-0.29 + q * 0.035, y, 0.35))), "dark", 0, 0, 0, g); k.add(many(Array.from({ length: 12 }, (_, q) => new THREE.BoxGeometry(0.012, 0.11, 0.022).translate(0.37, y, -0.25 + q * 0.045))), "dark", 0, 0, 0, g); k.ball(0.03, "mint", 0.14, y, 0.35, g); k.ball(0.03, "amber", 0.24, y, 0.35, g); }); }),
  db: ({ tint = "mint" } = {}) => make((k) => { const [deep, soft] = TINT[tint]; [0, 1, 2].forEach((i) => { const g = k.lift(V(0, (i - 1) * 0.1, 0)), y = (i - 1) * 0.27; k.tube(0.38, 0.2, deep, 0, y, 0, g, 0.38, 64); k.tube(0.395, 0.03, "steel", 0, y + 0.1, 0, g, 0.395, 64); k.tube(0.34, 0.012, soft, 0, y + 0.118, 0, g, 0.34, 64); k.ball(0.028, "white", 0.1, y, 0.37, g); }); }),
  cloud: () => make((k) => { [[0, 0.1, 0, 0.3], [0.27, -0.02, 0, 0.21], [-0.27, -0.03, 0, 0.2], [0.05, 0, 0.14, 0.24]].forEach(([x, y, z, r]) => k.ball(r, "white", x, y, z)); for (let i = 0; i < 16; i++) { const a = i * 2.4, q = 0.16 + (i % 4) * 0.055; k.ball(0.09 + ((i * 5) % 4) * 0.018, i % 3 ? "white" : "sky", Math.cos(a) * q * 1.45, 0.02 + Math.sin(a * 1.7) * 0.15, Math.sin(a) * q); } k.add(new THREE.CapsuleGeometry(0.14, 0.6, 10, 32).rotateZ(Math.PI / 2), "sky", 0, -0.1, 0.02); [-0.2, 0, 0.2].forEach((x, i) => { const g = k.lift(V(0, -0.14, 0)); k.box(0.12, 0.12, 0.12, ["amber", "violet", "mint"][i], x, -0.2, 0.05, 0.03, g); }); }),
  container: () => make((k) => { [[-0.25, -0.26, "blue"], [0.25, -0.26, "sky"], [0, 0.06, "blue"]].forEach(([x, y, m], i) => { const g = k.lift(V(x * 0.3, i === 2 ? 0.14 : 0, 0)); k.box(0.47, 0.29, 0.5, m, x, y, 0, 0.025, g); [-0.15, -0.05, 0.05, 0.15].forEach((d) => k.box(0.03, 0.22, 0.02, "white", x + d, y, 0.255, 0.008, g)); }); }),
  graph: () => make((k) => { const pts = Array.from({ length: 6 }, (_, i) => [Math.sin((i / 6) * Math.PI * 2) * 0.38, Math.cos((i / 6) * Math.PI * 2) * 0.38]); const g = new THREE.Group(); k.group.add(g); pts.forEach(([x, y], i) => { k.ball(0.085, i % 2 ? "rose" : "pearl", x, y, 0, g); const [a, b] = pts[(i + 1) % 6]; for (const [u, w, r] of [[a, b, 0.022], [0, 0, 0.016]]) { const l = Math.hypot(u - x, w - y); const t = k.tube(r, l, "rose", (x + u) / 2, (y + w) / 2, 0, g); t.rotation.z = -Math.atan2(u - x, w - y); } }); k.ball(0.11, "violet", 0, 0, 0, g); k.tick((t) => { g.rotation.y = Math.sin(t * 0.7) * 0.5; }); }),
  queue: () => make((k) => { for (const z of [-0.17, 0.17]) k.box(1, 0.04, 0.04, "steel", 0, -0.2, z, 0.015); for (let i = 0; i < 7; i++) k.tube(0.025, 0.36, "steel", -0.45 + i * 0.15, -0.2, 0).rotation.x = Math.PI / 2; for (const x of [-0.42, 0.42]) k.box(0.05, 0.22, 0.38, "plum", x, -0.3, 0, 0.02); const boxes = [0, 1, 2].map((i) => k.box(0.24, 0.24, 0.24, ["amber", "orange", "gold"][i], 0, -0.04, 0, 0.03)); boxes.forEach((b) => { b.userData.solo = true; }); k.tick((time) => boxes.forEach((b, i) => { const t = (i / 3 + time * 0.09) % 1; b.position.x = -0.46 + t * 0.92; b.scale.setScalar(Math.max(0.01, Math.min(1, Math.min(t, 1 - t) * 8))); })); }),

  /* The letter. */
  envelope: () => make((k) => {
    k.box(1.3, 0.84, 0.05, "violet", 0, 0, -0.1, 0.04);
    const letter = k.lift(V(0, 0.5, 0)); k.box(1.12, 0.72, 0.03, "paper", 0, 0, -0.03, 0.008, letter);
    [["violet", 0.5, 0.22], ["sky", 0.86, 0.1], ["mint", 0.74, 0], ["amber", 0.8, -0.1]].forEach(([m, w, y]) => k.box(w, 0.045, 0.02, m, (w - 0.9) / 2, y, -0.01, 0.01, letter));
    k.add(slab(shape([[-0.64, 0.4], [0, -0.06], [0.64, 0.4], [0.64, -0.4], [-0.64, -0.4]]), 0.03, 0.012), "envelope", 0, 0, 0.06);
    const flap = new THREE.Group(); flap.position.set(0, 0.41, 0.09); k.group.add(flap);
    k.add(slab(shape([[-0.63, 0], [0.63, 0], [0, -0.5]]), 0.02, 0.012), "blue", 0, 0, 0, flap); k.tube(0.09, 0.03, "amber", 0, -0.38, 0.03, flap).rotation.x = Math.PI / 2;
    k.tick((time, apart) => { const t = Math.min(1, apart * 1.8); flap.rotation.x = -Math.PI * 1.06 * t; flap.position.z = 0.09 - 0.17 * t; });
  }),
};

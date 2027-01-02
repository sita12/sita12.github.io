import * as THREE from "three";
import { sharpness } from "./effects.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { M, OBJECTS } from "./objects3d.js";
import { groundShadow, wrap } from "./surface.js";
import { START, STEP } from "./OpeningBox.jsx";
import { between, free, take } from "./stage3d.js";

/* A closed box that opens as you scroll. Solid shapes stand inside it, one for each domain or company, with
   its photo on the front. They spread apart, then come forward one after another, and each bursts into layers. */

const clamp = (n) => Math.min(1, Math.max(0, n));
const mix = (a, b, t) => a + (b - a) * t;

/* ── Shapes: an outline that can be drawn smaller by `i`, for the frame around the photo ── */
const rect = (w, h, r) => (i) => {
  const x = w / 2 - i, y = h / 2 - i, c = Math.max(0.02, r - i * 0.6), s = new THREE.Shape();
  s.moveTo(-x + c, -y); s.lineTo(x - c, -y); s.quadraticCurveTo(x, -y, x, -y + c); s.lineTo(x, y - c); s.quadraticCurveTo(x, y, x - c, y);
  s.lineTo(-x + c, y); s.quadraticCurveTo(-x, y, -x, y - c); s.lineTo(-x, -y + c); s.quadraticCurveTo(-x, -y, -x + c, -y);
  return s;
};
const circle = (i) => { const s = new THREE.Shape(); s.absarc(0, 0, 0.88 - i, 0, Math.PI * 2, false); return s; };
const triangle = (i) => {
  const k = 1 - i * 1.75, mid = -0.2, s = new THREE.Shape();
  const p = [[0, 0.98], [-1.06, -0.8], [1.06, -0.8]].map(([x, y]) => [x * k, mid + (y - mid) * k]);
  p.forEach((at, n) => {
    const before = p[(n + 2) % 3], after = p[(n + 1) % 3], near = (q) => [mix(at[0], q[0], 0.13), mix(at[1], q[1], 0.13)];
    const a = near(before), b = near(after);
    n ? s.lineTo(...a) : s.moveTo(...a);
    s.quadraticCurveTo(...at, ...b);
  });
  s.closePath();
  return s;
};
const SHAPES = {
  circle: { outline: circle, photo: 1.72, deep: 0.16 },
  rectangle: { outline: rect(1.34, 1.74, 0.13), photo: 1.74, deep: 0.16 },
  wide: { outline: rect(1.78, 1.36, 0.13), photo: 1.78, deep: 0.16 },
  cube: { outline: rect(1.5, 1.5, 0.08), photo: 1.5, deep: 0.16, grow: 7 },
  triangle: { outline: triangle, photo: 1.9, deep: 0.16 },
  hexagon: { outline: (i) => { const s = new THREE.Shape(); for (let n = 0; n < 6; n++) s[n ? "lineTo" : "moveTo"](Math.sin((n / 6) * Math.PI * 2) * (0.94 - i), Math.cos((n / 6) * Math.PI * 2) * (0.94 - i)); s.closePath(); return s; }, photo: 1.8, deep: 0.16 },
};
const solid = (shape, depth, bevel = 0.025) => wrap(new THREE.ExtrudeGeometry(shape, { depth, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 64 }));

const pictures = new Map();
function picture(src) {
  if (!pictures.has(src)) {
    const entry = { texture: null };
    const finish = (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; entry.texture = t; return t; };
    // Unpacked away from the main thread, so a picture arriving never interrupts the scrolling.
    entry.ready = fetch(src).then((r) => { if (!r.ok) throw new Error(src); return r.blob(); })
      .then((b) => createImageBitmap(b, { imageOrientation: "flipY", premultiplyAlpha: "none" }))
      .then((bitmap) => { const t = new THREE.Texture(bitmap); t.flipY = false; return finish(t); })
      .catch(() => new THREE.TextureLoader().loadAsync(src).then(finish, () => null));
    pictures.set(src, entry);
  }
  return pictures.get(src);
}

/** One item: back plate, coloured body, frame, photo, and the photo's own subject cut out in two depths. */
function buildPiece({ shape, tint, image, file, box, fade = [0, 0, 0, 0], objects = [] }) {
  const { outline, photo, deep, grow = 1 } = SHAPES[shape];
  const group = new THREE.Group(), waiting = [];
  const add = (geometry, material, shadow = true) => { const m = new THREE.Mesh(geometry, material); m.castShadow = m.receiveShadow = shadow; group.add(m); return m; };
  const paint = (src, options = {}) => {
    const m = new THREE.MeshBasicMaterial({ toneMapped: false, ...options });
    m.visible = false;
    waiting.push({ entry: picture(src), use: (t) => { if (t) { m.map = t; m.visible = true; m.needsUpdate = true; } } });
    return m;
  };
  const back = add(solid(outline(0.03), 0.07), M.plum);
  const body = add(solid(outline(0.025), deep), M[`${tint}Metal`]);
  const ring = outline(0.02);
  ring.holes.push(new THREE.Path(outline(0.1).getPoints(64).reverse()));
  const frame = add(solid(ring, 0.05), M.pearl);
  const face = new THREE.ShapeGeometry(outline(0.07), 64);
  const at = face.attributes.position, uv = face.attributes.uv;
  for (let i = 0; i < at.count; i++) uv.setXY(i, at.getX(i) / photo + 0.5, at.getY(i) / photo + 0.5);
  const whole = add(face, image ? paint(image) : M.plum, !image), softPaint = file ? paint(`/layers/${file}-soft.webp`, { transparent: true, opacity: 0 }) : new THREE.MeshBasicMaterial({ visible: false });
  const soft = add(face, softPaint, false);
  const sheet = new THREE.PlaneGeometry(photo, photo), cutouts = [];
  const cut = (layer, order) => {
    const front = paint(`/layers/${file}-${layer}.webp`, { transparent: true, alphaTest: 0.25, opacity: 0 });
    const edge = paint(`/layers/${file}-${layer}.webp`, { transparent: true, alphaTest: 0.25, opacity: 0, color: "#5b4a55" });
    cutouts.push(front, edge);
    // Where the photo itself ended, the subject melts into the page instead of stopping at a straight line.
    if (fade.some(Boolean)) [front, edge].forEach((m) => {
      m.onBeforeCompile = (sh) => {
        sh.uniforms.fade = { value: new THREE.Vector4(...fade) };
        sh.fragmentShader = `uniform vec4 fade;\n${sh.fragmentShader}`.replace("#include <alphatest_fragment>", `#include <alphatest_fragment>
          vec4 gap = vec4(vMapUv.x, 1. - vMapUv.x, 1. - vMapUv.y, vMapUv.y), melt = smoothstep(vec4(0.), max(fade, vec4(1e-4)), gap);
          diffuseColor.a *= melt.x * melt.y * melt.z * melt.w;`);
      };
      m.customProgramCacheKey = () => "melt";
    });
    const g = new THREE.Group();
    // A few darker copies close behind give the cut-out a real thickness.
    for (let i = 4; i >= 0; i--) { const m = new THREE.Mesh(sheet, i ? edge : front); m.position.z = -i * 0.011; m.renderOrder = order * 10 + 5 - i; m.castShadow = !i; g.add(m); }
    group.add(g);
    return { g, show: (o) => { g.visible = o > 0.01; front.opacity = edge.opacity = o; } };
  };
  soft.renderOrder = 1;
  const none = { g: new THREE.Group(), show() {} };
  const mid = file ? cut("mid", 1) : none, near = file ? cut("near", 2) : none;
  // Skills have no photo: real objects stand in the frame instead and come out of it.
  const things = objects.map(([name, args, x, y, size, out]) => { const o = OBJECTS[name](args); group.add(o.group); return { ...o, x, y, size, out }; });
  const shade = groundShadow();
  shade.position.y = -photo / 2 - 0.16; shade.scale.multiplyScalar(1.7);
  group.add(shade);
  /** e: how far the layers are apart; f: how far the piece has come forward. */
  let ready = file ? 0 : 1;
  const update = (e, f, time = 0) => {
    // A piece only comes forward once its cut-outs have arrived, so a quick jump never meets a half-loaded one.
    if (ready < 1 && !waiting.length && cutouts.every((m) => m.map)) ready = Math.min(1, ready + 0.04);
    const bare = between(f, 0.4, 0.95), shaped = bare < 0.99; // 0: a shape; 1: only what was inside it
    const thick = deep * mix(1, grow, f) * mix(1, 0.15, bare);
    body.scale.z = thick / deep;
    body.position.z = -thick - 0.05 - 0.2 * e;
    back.position.z = -thick - 0.15 - (grow > 1 ? 0.3 : 0.48) * e;
    frame.position.z = -0.02;
    [back, body, frame, whole, soft].forEach((m) => { m.visible = shaped; m.scale.x = m.scale.y = Math.max(0.001, 1 - bare); });
    whole.position.z = 0.012; soft.position.z = 0.016;
    softPaint.opacity = clamp(e * 1.6); if (e <= 0.01) soft.visible = false;
    mid.g.position.z = 0.03 + 0.3 * e; near.g.position.z = 0.04 + 0.62 * e;
    const o = Math.max(clamp(e * 7), bare);
    mid.show(o); near.show(o);
    things.forEach((o, i) => {
      o.group.position.set(o.x * (0.8 + 0.3 * e), o.y * (0.8 + 0.3 * e) + Math.sin(time + i * 2) * 0.02 * e, 0.14 + o.out * e);
      o.group.rotation.set(0.22 * e, (i % 2 ? -0.35 : 0.25) * e + Math.sin(time * 0.6 + i) * 0.12 * e, 0);
      o.group.scale.set(o.size * (0.72 + 0.28 * e), o.size * (0.72 + 0.28 * e), o.size * (0.25 + 0.75 * e));
      o.update(time, 0.15 + e * 0.85);
    });
    shade.visible = f > 0.02; shade.material.opacity = f;
  };
  shade.material = shade.material.clone();
  // How much room it takes up front, turned as it stands there: a cut-out's outline is known, objects are measured once apart.
  const room = { x: 0, y: 0, w: 1, h: 1 };
  if (box) {
    const [l, t, r, b] = box.map((v) => (v - 0.5) * photo);
    Object.assign(room, { x: ((l + r) / 2) * 0.94 + 0.13, y: -(t + b) / 2 - 0.05, w: ((r - l) / 2) * 0.94 + 0.05, h: (b - t) / 2 + 0.02 });
    shade.position.set((l + r) / 2, room.y - room.h - 0.1, 0);
  }
  if (!image) {
    update(1, 1);
    group.rotation.set(0.15, 0.41, 0); // turned as it stands up front
    group.updateMatrixWorld(true);
    const all = new THREE.Box3(), one = new THREE.Box3(), at = new THREE.Vector3(), size = new THREE.Vector3();
    things.forEach((o) => all.union(one.setFromObject(o.group)));
    all.getCenter(at); all.getSize(size);
    Object.assign(room, { x: at.x, y: at.y, w: size.x / 2, h: size.y / 2 });
    group.rotation.set(0, 0, 0);
    shade.position.set(at.x, at.y - size.y / 2 - 0.16, 0);
  }
  const foot = room.h - room.y + 0.08; // how far below its middle the piece meets the floor
  update(0, 0);
  return { group, update, waiting, photo, foot, room, ready: () => ready };
}

/** The box itself: a lid with the far wall, a base with the near wall, a front with slots, and a back. */
function buildCase() {
  const box = (x, y, z, r) => wrap(new RoundedBoxGeometry(x, y, z, 4, r));
  const part = (out, list) => {
    const group = new THREE.Group();
    list.forEach(([geometry, material, x, y, z]) => { const m = new THREE.Mesh(geometry, material); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; group.add(m); });
    return { group, out };
  };
  const line = (w, x, y, m = M.white) => [box(0.04, 0.09, w, 0.018), m, -0.985, y, x];
  return [
    part([-1, 5.4, 0], [[box(1.96, 0.09, 1.9, 0.04), M.pearl, 0, 0.98, 0], [box(0.07, 1.9, 1.9, 0.03), M.pearl, 0.945, 0, 0]]),
    part([1, -5.4, 0], [[box(1.96, 0.09, 1.9, 0.04), M.pearl, 0, -0.98, 0], [box(0.07, 1.9, 1.9, 0.03), M.pearl, -0.945, 0, 0], line(1.2, 0, 0.42), line(1.2, 0, 0.08), line(0.75, 0.22, -0.26), line(1.2, 0, -0.62, M.rose)]),
    part("front", [[box(1.94, 1.94, 0.09, 0.04), M.rose, 0, 0, 0], ...Array.from({ length: 7 }, (_, i) => [box(1.24, 0.065, 0.05, 0.02), M.plum, 0.1, 0.66 - i * 0.145, 0.035]),
      [box(1.4, 0.42, 0.06, 0.028), M.pearl, 0.03, -0.6, 0.045], [box(0.07, 0.8, 0.07, 0.03), M.steel, -0.76, 0.24, 0.11],
      ...[0, 1, 2].map((i) => [new THREE.SphereGeometry(0.04, 20, 14), i ? M.white : M.rose, -0.46 + i * 0.16, -0.6, 0.085])]),
    part("back", [[box(1.94, 1.94, 0.09, 0.04), M.pearl, 0, 0, 0], [box(1.5, 1.5, 0.05, 0.02), M.violet, 0, 0, 0.05]]),
  ];
}

const kept = new WeakMap();

/** Builds a section's shapes in quiet moments, long before the visitor gets there. */
export function prepare(items) {
  if (kept.has(items)) return;
  const made = { pieces: [], box: null };
  kept.set(items, made);
  const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 200));
  const next = () => {
    if (!made.box) made.box = buildCase();
    else if (made.pieces.length < items.length) made.pieces.push(buildPiece(items[made.pieces.length]));
    else return;
    idle(next);
  };
  idle(next);
}

/* items: [{ shape, tint, image, file }]; the page gives its tabs, texts and moving details to place. */
export function mount({ host, view, items, onStep, dom }) {
  const kit = take();
  const { canvas, renderer, scene, camera, floor } = kit;
  const root = new THREE.Group(), rig = new THREE.Group(), N = items.length;
  scene.add(root, rig);
  const made = kept.get(items) || { pieces: [], box: null };
  kept.set(items, made);
  const uploads = [];
  const load = (piece) => piece.waiting.splice(0).forEach(({ entry, use }) => entry.ready.then((t) => uploads.push([t, use])));
  made.pieces.forEach((p) => { root.add(p.group); load(p); });
  // Coming back to the section: hand the pictures to this drawing surface ahead of time.
  if (made.pieces.length) pictures.forEach(({ texture }) => texture && uploads.push([texture, () => {}]));
  if (made.box) made.box.forEach((c) => rig.add(c.group));
  view.prepend(canvas);

  let w = 0, h = 0, seenW = 1, seenH = 1, sharp = 1, gone = false;
  const resize = () => {
    w = view.clientWidth; h = view.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, w < 700 ? 2 : 1.75) * sharp);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const half = Math.tan((camera.fov * Math.PI) / 360);
    seenH = 2 * camera.position.z * half;
    seenW = seenH * camera.aspect;
    view.style.perspective = `${h / 2 / half}px`;
  };
  resize();
  const pace = sharpness((v) => { sharp = v; resize(); });
  const size = new ResizeObserver(resize);
  size.observe(view);
  const pointer = { x: 0, y: 0 }, lean = { x: 0, y: 0 };
  const onPointer = (e) => { if (e.pointerType === "mouse") { pointer.x = (e.clientX / innerWidth) * 2 - 1; pointer.y = (e.clientY / innerHeight) * 2 - 1; } };
  addEventListener("pointermove", onPointer, { passive: true });

  const read = (box) => -box.top / innerHeight;
  let s = read(host.getBoundingClientRect()), time = 0, last = 0, frame = 0, step = -2;
  const turn = new THREE.Quaternion(), flat = new THREE.Quaternion(), fore = new THREE.Quaternion(), tilt = new THREE.Euler();
  const spots = [], inStack = new THREE.Vector3(), inDock = new THREE.Vector3(), inFront = new THREE.Vector3(), spot = new THREE.Vector3(), matrix = new THREE.Matrix4();
  const place = (x, y, out) => out.set((x - 0.5) * seenW, (0.5 - y) * seenH, 0);
  const style = (el, o) => { const v = o > 0.01; if (v) el.style.opacity = o.toFixed(3); const k = v ? "visible" : "hidden"; if (el.style.visibility !== k) el.style.visibility = k; };

  const draw = (now) => {
    if (gone) return;
    frame = requestAnimationFrame(draw);
    // One model or one picture per frame, while the section is still out of sight.
    if (!made.box) { made.box = buildCase(); made.box.forEach((c) => rig.add(c.group)); return; }
    if (made.pieces.length < N) { const p = buildPiece(items[made.pieces.length]); made.pieces.push(p); root.add(p.group); load(p); return; }
    if (uploads.length) { const [t, use] = uploads.shift(); if (t) renderer.initTexture(t); use(t); }
    const box = host.getBoundingClientRect();
    if (box.bottom < 0 || box.top > innerHeight || !w || document.hidden) { last = 0; return; }
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    time += dt;
    s = read(box);
    pace(dt);
    lean.x += (pointer.x - lean.x) * (1 - Math.exp(-dt * 4));
    lean.y += (pointer.y - lean.y) * (1 - Math.exp(-dt * 4));
    scene.environmentRotation.set(lean.y * 0.2, s * 0.3 + lean.x * 0.4, 0);

    const small = w <= 820, g = (s - START) / STEP;
    const lift = between(s, -0.3, 0.5), apart = between(s, -0.08, 0.84), docked = between(s, 1.02, 1.46);
    // The row of shapes, closed in the box and then spread out.
    const closed = small ? Math.min(seenW * 0.25, seenH * 0.17) : seenH * 0.215;
    const spread = small ? Math.min(seenH * 0.55 / (N + 1), seenW * 0.24) : Math.min((seenW * 0.66) / (N + 1.6), seenH * 0.215);
    const unit = mix(closed, spread, apart);
    tilt.set(mix(0.46, small ? -0.92 : 0.12, apart) + lean.y * 0.05, mix(0.75, small ? 0.06 : 0.98, apart) + (s - 0.2) * 0.3 + Math.sin(time * 0.5) * 0.03 + lean.x * 0.08, 0);
    turn.setFromEuler(tilt);
    const cy = mix(small ? 0.5 : 0.6, small ? 0.56 : 0.57, apart);
    place(0.5, cy, rig.position); rig.quaternion.copy(turn); rig.scale.setScalar(unit);
    const gap = mix(1.25 / N, small ? 1.3 : 1.12, apart), end = ((N - 1) / 2) * gap;
    made.box.forEach(({ group, out }) => {
      const way = out === "front" ? 1 : out === "back" ? -1 : 0;
      if (way) { group.position.set(0, 0, way * (mix(0.9, end + (small ? 0.95 : 1.2), apart) + docked * docked * 9)); group.visible = docked < 0.98; }
      else { group.position.set(...out).multiplyScalar(lift * lift); group.visible = lift < 0.99; }
    });

    // The room there is up front.
    const roomW = seenW * (small ? 0.42 : 0.21), roomH = seenH * (small ? 0.18 : 0.345);
    spots.length = 0;
    made.pieces.forEach((p, i) => {
      const end1 = i < N - 1;
      const come = between(g, i - 0.34, i + 0.04), go = end1 ? between(g, i + 0.7, i + 1.04) : 0;
      const f = come * (1 - go) * between(p.ready(), 0, 1), e = (0.86 * between(g, i - 0.12, i + 0.24) + 0.14 * clamp((g - i - 0.1) / 0.6)) * (1 - (end1 ? between(g, i + 0.66, i + 0.9) : 0));
      const d = between(s, 1.0 + i * 0.03, 1.34 + i * 0.03);
      // Where it stands in the row, in the small line-up, and up front.
      inStack.set(0, 0, end - i * gap).applyQuaternion(turn).multiplyScalar(unit).add(rig.position);
      const slot = small ? (i + 0.5) / N : mix(0.56, 0.93, (i + 0.5) / N), low = small ? 0.915 : 0.8;
      place(slot, low, inDock);
      place(small ? 0.5 : 0.285, small ? 0.305 : 0.475, inFront);
      const front = Math.min(roomW / p.room.w, roomH / p.room.h);
      inFront.x -= p.room.x * front; inFront.y -= p.room.y * front;
      p.group.position.lerpVectors(inStack, inDock, d).lerp(inFront, f);
      p.group.position.z += Math.sin(f * Math.PI) * 1.5 + f * 1.2 + (go > 0 ? -1.5 * go * (1 - go) * 4 : 0);
      p.group.position.y += Math.sin(time * 0.9 + i) * 0.012 * seenH * f;
      tilt.set(0.14 + lean.y * 0.05, 0.5 + Math.sin(time * 0.7 + i) * 0.1, 0);
      flat.setFromEuler(tilt);
      tilt.set(0.15 + lean.y * 0.1, 0.52 - (g - i) * 0.4 + lean.x * 0.14 + (1 - come) * 1.1 - go * 1.1, 0);
      fore.setFromEuler(tilt);
      p.group.quaternion.slerpQuaternions(turn, flat, d).slerp(fore, f);
      const little = (small ? Math.min(seenW * 0.3 / N, seenH * 0.03) : seenH * 0.045);
      p.group.scale.setScalar(mix(mix(unit * 0.94, little, d), front, f));
      p.update(e, f, time);
      const now = p.group.scale.x, low1 = p.group.position.y - now * mix(0.98, p.foot, f);
      spots.push({ x: (p.group.position.x + p.room.x * now * f) / (seenW / 2), half: (now * mix(1.45, p.room.w * 1.22, f)) / (seenW / 2), floor: low1 / (seenH / 2), length: small ? mix(0.06, 0.09, f) : Math.min(0.34, (now * 1.5) / seenH), power: mix(0.45, 0.75, f) * apart });

      const { tab, text, fx } = dom(i);
      if (tab) {
        // Its name follows it: beside it in the row, under it in the line-up.
        const up = i % 2 ? 1 : -1;
        if (small) spot.copy(inStack).setX(up * 0.37 * seenW); else spot.set(0, up * 1.16, end - i * gap).applyQuaternion(turn).multiplyScalar(unit).add(rig.position);
        spot.project(camera);
        const half = small ? tab.offsetWidth / 2 + 3 : 0;
        const x = mix(Math.min(w - half, Math.max(half, ((spot.x + 1) / 2) * w)), Math.min(w - half, Math.max(half, slot * w)), d), y = mix((1 - spot.y) / 2, low + (small ? 0.05 : 0.088), d) * h;
        tab.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`;
        style(tab, between(s, 0.4 + i * 0.04, 0.64 + i * 0.04));
      }
      if (text) {
        const o = between(g, i - 0.14, i + 0.06) * (1 - (i < N - 1 ? between(g, i + 0.68, i + 0.84) : 0));
        style(text, o);
        if (o > 0.01) text.style.transform = `translateY(${(-(g - i - 0.35) * 40).toFixed(1)}px)`;
      }
      if (fx) {
        // The picture's moving details are ordinary page elements, laid exactly over its cut-out.
        const o = clamp(e * 3 - 1.6) * f;
        fx.style.display = o > 0.01 ? "block" : "none";
        if (o > 0.01) {
          p.group.updateMatrixWorld();
          matrix.copy(p.group.matrixWorld).multiply(spotMatrix.makeTranslation(0, 0, items[i].front ? 0.07 + 0.62 * e : 0.06 + 0.3 * e));
          const m = matrix.elements.slice(), px = h / seenH, k = (p.photo * px) / 400;
          for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) m[c * 4 + r] *= k;
          for (let r = 0; r < 3; r++) m[12 + r] *= px;
          [1, 4, 6, 9, 13].forEach((n) => { m[n] = -m[n]; });
          fx.style.opacity = o.toFixed(3);
          fx.style.transform = `matrix3d(${m.map((n) => n.toFixed(5)).join(",")})`;
        }
      }
    });
    floor.render(scene, camera, spots);
    const at = g < -0.15 ? (s > 0.2 ? -1 : -2) : Math.min(N - 1, Math.max(0, Math.floor(g + 0.2)));
    if (at !== step) { step = at; onStep(step); }
    host.style.setProperty("--title", (1 - between(s, 0.98, 1.2)).toFixed(3));
  };
  frame = requestAnimationFrame(draw);

  return () => {
    gone = true;
    cancelAnimationFrame(frame);
    size.disconnect();
    removeEventListener("pointermove", onPointer);
    // Pictures that had not arrived yet are still wanted next time.
    uploads.splice(0).forEach(([t, use]) => use(t));
    scene.remove(root, rig);
    renderer.clear();
    canvas.remove();
    free.push(kit);
  };
}
const spotMatrix = new THREE.Matrix4();

import * as THREE from "three";
import { M, OBJECTS } from "./objects3d.js";
import { mirror, sharpness } from "./effects.js";
import { graded, groundShadow, studio } from "./surface.js";

/* Draws one section: a closed object whose pieces fly out to their places on the screen as you scroll.
   Drawing surfaces are reused between sections, so only the two or three near the visitor are ever alive. */

const clamp = (n) => Math.min(1, Math.max(0, n));
export const between = (p, a, b) => { const t = clamp((p - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
export const free = [];
const built = new WeakMap();
const SOLID = new Set(["envelope"]), WIDE = new Set(["laptop"]);
// How far below its middle each object ends, where that is not the usual half.
const LOW = { laptop: 0.42, phone: 0.64, tablet: 0.56, envelope: 0.47 };

/** Gets drawing surfaces ready in quiet moments, so arriving at a section does not make the page stutter. */
let warmed = false;
function warm() {
  if (warmed) return;
  warmed = true;
  const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 300));
  const next = (left) => left && idle(() => { free.push(create()); next(left - 1); });
  setTimeout(() => next(2), 2500);
}

export const take = () => free.pop() || create();

function create() {
  const canvas = document.createElement("canvas");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, stencil: true, powerPreference: "high-performance" });
  graded(renderer);
  renderer.shadowMap.enabled = true;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(studio(), 0.012).texture;
  pmrem.dispose();
  scene.environmentIntensity = 0.8;
  const key = new THREE.DirectionalLight("#fff3ea", 2.1);
  key.position.set(4, 7, 8);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 5, bottom: -5, near: 1, far: 26 });
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.02;
  scene.add(key);
  const camera = new THREE.PerspectiveCamera(12, 1, 1, 80);
  camera.position.z = 26;
  camera.layers.enable(1);
  // Prepare every material now instead of when it first appears.
  const samples = new THREE.Group(), dot = new THREE.BoxGeometry(0.01, 0.01, 0.01);
  Object.values(M).forEach((m) => { const s = new THREE.Mesh(dot, m); s.castShadow = s.receiveShadow = true; samples.add(s); });
  const floor = mirror(renderer);
  scene.add(samples, floor.quad);
  renderer.setSize(8, 8, false);
  floor.render(scene, camera, [{ x: 0, half: 1, floor: 0, length: 1, power: 0 }]);
  scene.remove(samples);
  return { canvas, renderer, scene, camera, floor };
}

/* nodes: { object, args, at:[x,y,z] closed place, closed: closed size, desk/mob:[x%,y%], size, sizeMob, turn:[pitch,yaw] }
   opts: { host, view, nodes, pose:{ desk, mob, size, sizeMob, turn }, mode, live:{ active }, onOpen } */
export function mount({ host, view, nodes, pose, mode, live, onOpen }) {
  const kit = take();
  const { canvas, renderer, scene, camera, floor } = kit;
  const root = new THREE.Group();
  scene.add(root);
  // Models are made one per frame, ahead of time, and kept, so no single frame has much to do.
  let items = built.get(nodes) || [], gone = false;
  const make = (n) => { const o = OBJECTS[n.object](n.args || {}); root.add(o.group);
    if (!SOLID.has(n.object)) { o.shade = groundShadow(); o.shade.position.y = -0.56; o.group.add(o.shade); }
    return { ...n, ...o, big: 1 }; };
  items.forEach((n) => root.add(n.group));
  view.appendChild(canvas);
  let w = 0, h = 0, seenW = 1, seenH = 1, sharp = 1;
  const resize = () => {
    w = view.clientWidth; h = view.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, w < 700 ? 2 : 1.5) * sharp);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    seenH = 2 * camera.position.z * Math.tan((camera.fov * Math.PI) / 360);
    seenW = seenH * camera.aspect;
  };
  resize();
  const pace = sharpness((v) => { sharp = v; resize(); });
  const pointer = { x: 0, y: 0 }, lean = { x: 0, y: 0 };
  const onPointer = (e) => { if (e.pointerType === "mouse") { pointer.x = (e.clientX / innerWidth) * 2 - 1; pointer.y = (e.clientY / innerHeight) * 2 - 1; } };
  addEventListener("pointermove", onPointer, { passive: true });
  const size = new ResizeObserver(resize);
  size.observe(view);

  /* `s` is the scroll itself, in screens: -1 as the section appears, 0 when it fills the screen. The pieces are
     driven by it from the moment the section appears until it is gone, so scrolling always moves something. */
  const read = (box) => mode === "enter" ? clamp((innerHeight * 0.85 - box.top) / (innerHeight * 0.45)) : -box.top / innerHeight;
  let s = read(host.getBoundingClientRect()), time = 0, last = 0, frame = 0, open = false;
  const spots = [], from = new THREE.Vector3(), to = new THREE.Vector3(), tilt = new THREE.Euler(), a = new THREE.Quaternion(), b = new THREE.Quaternion();

  const draw = (now) => {
    if (gone) return;
    frame = requestAnimationFrame(draw);
    if (items.length < nodes.length) { items = [...items, make(nodes[items.length])]; built.set(nodes, items); return; }
    const box = host.getBoundingClientRect();
    if (box.bottom < 0 || box.top > innerHeight || !w || document.hidden) { last = 0; return; }
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    time += dt;
    // The page scroll is already smoothed, so only touch scrolling needs a little help here.
    s += (read(box) - s) * (window.__lenis?.isSmooth ? 1 : 1 - Math.exp(-dt * 12));
    pace(dt);
    lean.x += (pointer.x - lean.x) * (1 - Math.exp(-dt * 4));
    lean.y += (pointer.y - lean.y) * (1 - Math.exp(-dt * 4));
    const pin = box.height / innerHeight - 1;
    const main = mode === "pin" ? clamp((s + 0.5) / (0.5 + pin * 0.55)) : mode === "enter" ? s : clamp((time - 0.3) / 1.7);
    const exit = mode === "hero" ? clamp(s) : 0;
    const arrive = mode === "pin" ? between(s, -1, -0.15) : 1, leave = mode === "pin" ? clamp(s - pin) : 0;
    const turnBy = mode === "pin" ? (s - pin * 0.6) * 0.22 : 0;
    // Reflections slide across the surfaces as you scroll and move the pointer.
    scene.environmentRotation.set(lean.y * 0.25, s * 0.9 + lean.x * 0.5 + time * 0.04, 0);
    const small = w <= 820;
    const unit = small ? seenW : Math.min(seenH, seenW * 0.62);
    const closed = (small ? pose.sizeMob : pose.size) * unit;
    const [cx, cy] = small ? pose.mob : pose.desk;
    spots.length = 0;
    items.forEach((n, i) => {
      // Each piece sets off a little after the one before it.
      const t = between(main, (i / items.length) * 0.35, 0.65 + (i / items.length) * 0.35);
      const [x, y] = small ? n.mob : n.desk;
      const far = ((i * 5) % items.length) / items.length; // how strongly this piece drifts
      const float = Math.sin(time * 0.9 + i * 1.7) * 0.012 * unit * t;
      tilt.set(pose.turn[0] + lean.y * 0.05, pose.turn[1] + turnBy * 1.6 - (1 - arrive) * 0.7 + Math.sin(time * 0.5) * 0.05 * (1 - t) + lean.x * 0.1, 0);
      a.setFromEuler(tilt);
      from.fromArray(n.at).multiplyScalar(closed * (0.72 + 0.28 * arrive)).applyQuaternion(a);
      from.x += (cx / 100 - 0.5) * seenW; from.y += (0.5 - cy / 100) * seenH;
      to.set((x / 100 - 0.5) * seenW * (1 + exit * 0.9), (0.5 - y / 100) * seenH * (1 + exit * 0.9) + float, exit * 4);
      n.group.position.lerpVectors(from, to, t);
      n.group.position.z += Math.sin(t * Math.PI) * 0.6;
      // Once open the pieces keep drifting at their own pace, and on the way out they rise apart.
      n.group.position.y += (turnBy * 0.1 * (far - 0.5) + leave * (0.08 + far * 0.3)) * seenH * t;
      const turn = n.turn || pose.turn;
      tilt.set(turn[0] + lean.y * 0.06, turn[1] + Math.sin(time * 0.6 + i) * 0.07 + lean.x * 0.14 + turnBy + leave * 0.8 * (far - 0.3) + (1 - t) * (n.spin || 0) + exit * 2, 0);
      b.setFromEuler(tilt);
      n.group.quaternion.slerpQuaternions(a, b, t);
      n.big += ((live.active?.includes(n.id) ? 1.16 : 1) - n.big) * (1 - Math.exp(-dt * 7));
      n.group.scale.setScalar(Math.max(0.001, mix(closed * (n.closed ?? 1) * (0.72 + 0.28 * arrive), (small ? n.sizeMob : n.size) * unit * n.big, t)));
      n.update(time, between(main, 0.3, 1));
      if (n.shade) n.shade.visible = t > 0.02;
      const now = n.group.scale.x, half = now * (WIDE.has(n.object) ? 1 : 0.7);
      spots.push({ x: n.group.position.x / (seenW / 2), half: half / (seenW / 2), floor: (n.group.position.y - now * (LOW[n.object] ?? 0.54)) / (seenH / 2), length: Math.min(0.3, (now * 1.3) / seenH), power: 0.5 * between(t, 0.6, 1) * (1 - leave) });
    });
    floor.render(scene, camera, spots);
    // Labels play by themselves once the pieces are nearly home, so stopping mid-scroll never leaves them half drawn.
    const now2 = main > (open ? 0.74 : 0.8) && leave < 0.3;
    if (now2 !== open) { open = now2; onOpen(open); }
  };
  frame = requestAnimationFrame(draw);
  warm();

  return () => {
    gone = true;
    cancelAnimationFrame(frame);
    size.disconnect();
    removeEventListener("pointermove", onPointer);
    onOpen(false);
    root.traverse((n) => { if (n.isMesh) { n.geometry.dispose(); if (n.material.userData.own) { n.material.map?.userData.own && n.material.map.dispose(); n.material.dispose(); } } });
    items.forEach((n) => root.remove(n.group));
    scene.remove(root);
    renderer.clear();
    canvas.remove();
    free.push(kit);
  };
}

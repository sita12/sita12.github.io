import * as THREE from "three";

/* Everything about how surfaces look: textures made in code, materials, the studio they reflect, and the colour grade. */

/* ── Colour grading: a soft film curve, plum shadows, warm highlights, a little more colour ── */
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace(
  /vec3 CustomToneMapping\( vec3 color \) \{ return color; \}/,
  `vec3 CustomToneMapping( vec3 color ) {
    color *= toneMappingExposure;
    color = clamp( ( color * ( 2.1 * color + 0.30 ) ) / ( color * ( 1.9 * color + 0.72 ) + 0.20 ), 0.0, 1.0 );
    float l = dot( color, vec3( 0.2126, 0.7152, 0.0722 ) );
    color = mix( vec3( l ), color, 1.05 );
    color += vec3( 0.030, -0.006, 0.042 ) * ( 1.0 - smoothstep( 0.0, 0.42, l ) );
    color *= mix( vec3( 1.0 ), vec3( 1.03, 1.0, 0.955 ), smoothstep( 0.45, 1.0, l ) );
    return clamp( color, 0.0, 1.0 );
  }`,
);
export const graded = (renderer) => { renderer.toneMapping = THREE.CustomToneMapping; renderer.toneMappingExposure = 1.0; };

/* ── Textures, drawn by functions. Each repeats without a seam. ── */
const SIZE = 256;
const hash = (x, y, s) => { const n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return n - Math.floor(n); };
const noise = (u, v, n, m, s) => {
  const x = u * n, y = v * m, i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, e = a * a * (3 - 2 * a), f = b * b * (3 - 2 * b);
  const g = (p, q) => hash(((p % n) + n) % n, ((q % m) + m) % m, s);
  return (g(i, j) * (1 - e) + g(i + 1, j) * e) * (1 - f) + (g(i, j + 1) * (1 - e) + g(i + 1, j + 1) * e) * f;
};
const layers = (u, v, n, m, s) => noise(u, v, n, m, s) * 0.55 + noise(u, v, n * 2, m * 2, s + 1) * 0.3 + noise(u, v, n * 4, m * 4, s + 2) * 0.15;
// Distance to the nearest two of a scatter of points: the creases between leather pebbles.
const pebbles = (u, v, n) => {
  let a = 9, b = 9;
  const x = u * n, y = v * n, i = Math.floor(x), j = Math.floor(y);
  for (let p = -1; p < 2; p++) for (let q = -1; q < 2; q++) {
    const cx = (i + p + n) % n, cy = (j + q + n) % n;
    const d = Math.hypot(i + p + hash(cx, cy, 1) - x, j + q + hash(cx, cy, 2) - y);
    if (d < a) { b = a; a = d; } else if (d < b) b = d;
  }
  return Math.min(1, (b - a) * 2.6);
};
const line = (t, n, w) => { const d = Math.abs(((t * n) % 1) - 0.5) * 2; return d > 1 - w ? 0 : 1; };
const PATTERNS = {
  satin: (u, v) => 0.5 + (noise(u, v, 96, 96, 3) - 0.5) * 0.3 + (noise(u, v, 7, 7, 4) - 0.5) * 0.12,
  flakes: (u, v) => hash(Math.floor(u * 128), Math.floor(v * 128), 9),
  leather: (u, v) => pebbles(u, v, 22) * 0.85 + noise(u, v, 90, 90, 4) * 0.15,
  brushed: (u, v) => 0.5 + (noise(u, v, 3, 128, 5) - 0.5) * 0.34 + (noise(u, v, 5, 64, 6) - 0.5) * 0.16,
  card: (u, v) => 0.5 + Math.sin(u * Math.PI * 2 * 26) * 0.16 + (layers(u, v, 8, 70, 7) - 0.5) * 0.7,
  ribs: (u) => 0.5 + 0.5 * Math.cos(u * Math.PI * 2 * 9),
  plaster: (u, v) => layers(u, v, 14, 14, 8),
  planks: (u, v) => { const row = Math.floor(v * 6); return (line(v, 6, 0.06) && line(u + hash(row, 0, 3), 2, 0.02)) ? 0.55 + noise(u, v, 5, 110, 10 + row) * 0.45 : 0; },
  paper: (u, v) => layers(u, v, 30, 46, 11),
  weave: (u, v) => 0.5 + 0.25 * Math.sin(u * Math.PI * 2 * 36) * Math.cos(v * Math.PI * 2 * 36) + 0.2 * Math.sin((u + v) * Math.PI * 2 * 36),
};
const made = {};
function pattern(name) {
  if (made[name]) return made[name];
  const data = new Uint8Array(SIZE * SIZE * 4), f = PATTERNS[name];
  for (let y = 0, o = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++, o += 4) { const n = Math.max(0, Math.min(255, f((x + 0.5) / SIZE, (y + 0.5) / SIZE) * 255)); data[o] = data[o + 1] = data[o + 2] = n; data[o + 3] = 255; }
  const t = new THREE.DataTexture(data, SIZE, SIZE);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return (made[name] = t);
}

/* ── Materials ── */
// `bump` is how deep the texture is; `tint` lets it darken the colour in its low parts.
const mat = (color, texture, { metalness = 0.05, roughness = 0.4, coat = 0.5, coatRoughness = 0.12, bump = 0.6, tint = false, ...extra } = {}) => new THREE.MeshPhysicalMaterial({
  color, metalness, roughness, clearcoat: coat, clearcoatRoughness: coatRoughness,
  ...(texture ? { bumpMap: pattern(texture), bumpScale: bump, roughnessMap: pattern(texture) } : {}), ...(tint ? { map: pattern(texture) } : {}), ...extra,
});
const satin = (c, o) => mat(c, "satin", { roughness: 0.66, coat: 1, coatRoughness: 0.07, bump: 0.12, ...o });
export const M = {
  pearl: satin("#f3cfe0"), rose: satin("#c04a86"), plum: satin("#4a1830", { metalness: 0.2 }), violet: satin("#6f5fdc"), lilac: satin("#b9aef5"),
  sky: satin("#86bff3"), blue: satin("#3f8ddb"), mint: satin("#3fb79c"), foam: satin("#c9f2e6"), amber: satin("#f6b65e"), orange: satin("#e88f3c"),
  white: satin("#fbf8fa", { coat: 0.4 }), skin: satin("#f0c3a4", { coat: 0.15 }), dark: satin("#241d2a", { metalness: 0.3 }),
  paint: mat("#c8286f", "flakes", { metalness: 0.55, roughness: 0.55, coat: 1, coatRoughness: 0.03, bump: 0.05 }),
  ruby: mat("#d31f4a", null, { metalness: 0.35, roughness: 0.08, coat: 1, coatRoughness: 0.02, flatShading: true }),
  glass: mat("#16283c", null, { metalness: 0.7, roughness: 0.06, coat: 1, coatRoughness: 0.02 }),
  pane: mat("#9fd2ff", null, { metalness: 0.55, roughness: 0.08, coat: 1, coatRoughness: 0.03 }),
  rubber: mat("#1b181f", "weave", { roughness: 0.95, coat: 0, bump: 1.2 }),
  steel: mat("#dfe3ec", "brushed", { metalness: 1, roughness: 0.5, coat: 0.3, bump: 0.08 }),
  gold: mat("#f0b954", "brushed", { metalness: 1, roughness: 0.42, coat: 0.6, bump: 0.05 }),
  leather: mat("#6a58d6", "leather", { roughness: 0.72, coat: 0.35, coatRoughness: 0.4, bump: 2.2 }),
  leatherDark: mat("#4b3aa8", "leather", { roughness: 0.75, coat: 0.3, coatRoughness: 0.4, bump: 2.2 }),
  cardboard: mat("#f0b673", "card", { roughness: 0.95, coat: 0, bump: 1.1, tint: false }),
  cardboardDark: mat("#d8934a", "card", { roughness: 0.95, coat: 0, bump: 1.1 }),
  roof: mat("#e8843a", "ribs", { metalness: 0.35, roughness: 0.6, coat: 0.6, bump: 5 }),
  plaster: mat("#f7e3ec", "plaster", { roughness: 0.95, coat: 0, bump: 1.6 }),
  concrete: mat("#ffffff", "plaster", { roughness: 0.95, coat: 0, bump: 1.4 }),
  planks: mat("#e9b98a", "planks", { roughness: 0.6, coat: 0.5, coatRoughness: 0.2, bump: 1.2, tint: true }),
  paper: mat("#fffdf8", "paper", { roughness: 0.98, coat: 0, bump: 0.8 }),
  cloth: mat("#3fb79c", "weave", { roughness: 0.95, coat: 0, bump: 1.3, sheen: 1, sheenRoughness: 0.5, sheenColor: new THREE.Color("#bff5e6") }),
  clothRose: mat("#c04a86", "weave", { roughness: 0.95, coat: 0, bump: 1.3, sheen: 1, sheenRoughness: 0.5, sheenColor: new THREE.Color("#ffc4de") }),
  clothViolet: mat("#6f5fdc", "weave", { roughness: 0.95, coat: 0, bump: 1.3, sheen: 1, sheenRoughness: 0.5, sheenColor: new THREE.Color("#d5ccff") }),
  envelope: mat("#8cc4f5", "paper", { roughness: 0.9, coat: 0.1, bump: 1 }),
  // Anodised metal: brushed, with a clear coat.
  roseMetal: mat("#cf4f90", "brushed", { metalness: 0.82, roughness: 0.52, coat: 0.8, coatRoughness: 0.1, bump: 0.1 }),
  violetMetal: mat("#7a69e6", "brushed", { metalness: 0.82, roughness: 0.52, coat: 0.8, coatRoughness: 0.1, bump: 0.1 }),
  glow: new THREE.MeshBasicMaterial({ color: "#8dffd9", toneMapped: false }),
};

/** The same materials in other colours. */
export const tinted = (colors) => Object.fromEntries(Object.entries(colors).map(([k, c]) => { const m = M[k].clone(); m.color.set(c); return [k, m]; }));

/** Lays a texture on any shape by looking at which way each face points, so its grain is the same size everywhere. */
export function wrap(geometry, scale = 1.6) {
  const g = geometry.index ? geometry.toNonIndexed() : geometry;
  const p = g.attributes.position, uv = new Float32Array(p.count * 2);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a);
    b.cross(c);
    const x = Math.abs(b.x), y = Math.abs(b.y), z = Math.abs(b.z), axis = x > y && x > z ? 0 : y > z ? 1 : 2;
    for (let k = 0; k < 3; k++) {
      const px = p.getX(i + k), py = p.getY(i + k), pz = p.getZ(i + k), o = (i + k) * 2;
      uv[o] = (axis === 0 ? pz : px) * scale; uv[o + 1] = (axis === 1 ? pz : py) * scale;
    }
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  if (g !== geometry) geometry.dispose();
  return g;
}

/** A soft round shadow that sits under a floating object. */
let blob;
export function groundShadow() {
  if (!blob) {
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const x = c.getContext("2d"), r = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, "rgba(58,16,40,0.42)"); r.addColorStop(0.45, "rgba(58,16,40,0.16)"); r.addColorStop(1, "rgba(58,16,40,0)");
    x.fillStyle = r; x.fillRect(0, 0, 128, 128);
    blob = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false });
  }
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.1).rotateX(-Math.PI / 2), blob);
  shadow.layers.set(1); // seen by the visitor, not by the mirror
  return shadow;
}

/** The photo studio every surface reflects: bright strips and panels in a darker room, so their edges read on curves. */
export function studio() {
  const scene = new THREE.Scene();
  const light = (color, power) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide });
  const room = new THREE.SphereGeometry(20, 48, 24), tone = [], top = new THREE.Color("#fdeef5").multiplyScalar(0.9), low = new THREE.Color("#8d7597").multiplyScalar(0.55), c = new THREE.Color();
  for (let i = 0; i < room.attributes.position.count; i++) { c.lerpColors(low, top, THREE.MathUtils.smoothstep(room.attributes.position.getY(i) / 20, -0.5, 0.6)); tone.push(c.r, c.g, c.b); }
  room.setAttribute("color", new THREE.Float32BufferAttribute(tone, 3));
  scene.add(new THREE.Mesh(room, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const panel = (w, h, at, power, color = "#ffffff") => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), light(color, power)); p.position.set(...at); p.lookAt(0, 0, 0); scene.add(p); };
  panel(13, 3.2, [1, 13, 4], 9);
  panel(9, 1.2, [-2, 12, -6], 7);
  panel(1.6, 15, [12, 3, 7], 9);
  panel(1, 13, [14, 2, 1], 6, "#cfe4ff");
  panel(2, 14, [-12, 3, 8], 7, "#ffe0ee");
  panel(8, 2, [0, 3, 15], 2.2);
  panel(6, 6, [0, -14, 4], 0.9, "#ffd9b8");
  return scene;
}

import * as THREE from "three";

/* Shared by every 3D section: a glossy floor that mirrors the scene, and a watch on drawing speed. */

const MOST = 14, BELOW = 0.5;

/** Planar reflections. The scene is drawn a second time by a camera below the floor, then laid upside down under
    each object, blurring and fading with distance. spots: { x, half, floor, length, power }, from -1 to 1. */
export function mirror(renderer) {
  const target = new THREE.WebGLRenderTarget(8, 8, { type: THREE.UnsignedByteType });
  // Drawn with the same colour grade as the screen, so both pictures share their shaders.
  target.isXRRenderTarget = true;
  target.texture.colorSpace = THREE.SRGBColorSpace;
  const spots = Array.from({ length: MOST }, () => new THREE.Vector4()), power = new Float32Array(MOST);
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: { map: { value: target.texture }, spots: { value: spots }, power: { value: power }, count: { value: 0 }, aspect: { value: 1 } },
    vertexShader: "varying vec2 at; void main() { at = position.xy; gl_Position = vec4( position.xy, 0.0, 1.0 ); }",
    fragmentShader: `
      uniform sampler2D map; uniform vec4 spots[ ${MOST} ]; uniform float power[ ${MOST} ]; uniform int count; uniform float aspect; varying vec2 at;
      void main() {
        vec4 best = vec4( 0.0 );
        for ( int i = 0; i < ${MOST}; i ++ ) {
          if ( i >= count ) break;
          vec4 s = spots[ i ];
          float down = s.z - at.y, side = abs( at.x - s.x );
          if ( down < 0.0 || down > s.w || side > s.y ) continue;
          vec2 from = vec2( at.x, 2.0 * s.z - at.y + ${BELOW.toFixed(2)} ) * 0.5 + 0.5;
          if ( from.y > 0.995 ) continue;
          float soft = 0.0012 + down * 0.022;
          vec4 c = texture2D( map, from ) * 0.2;
          for ( int k = 0; k < 8; k ++ ) { float a = float( k ) * 0.7854 + 0.3, r = k % 2 == 0 ? 1.0 : 0.5; c += texture2D( map, from + vec2( cos( a ) / aspect, sin( a ) ) * soft * r ) * 0.1; }
          float fade = 1.0 - down / s.w;
          c *= fade * fade * power[ i ] * smoothstep( s.y, s.y * 0.85, side );
          if ( c.a > best.a ) best = c;
        }
        gl_FragColor = best;
      }`,
    depthTest: false, depthWrite: false, toneMapped: false,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  }));
  quad.frustumCulled = false;
  quad.renderOrder = -100;
  const eye = new THREE.PerspectiveCamera(), size = new THREE.Vector2();
  return {
    quad,
    /** Draws the reflection and then the scene. */
    render(scene, camera, list) {
      const u = quad.material.uniforms, n = Math.min(MOST, list.length);
      u.count.value = n;
      for (let i = 0; i < n; i++) { const s = list[i]; spots[i].set(s.x, s.half, s.floor, s.length); power[i] = s.power; }
      quad.visible = n > 0;
      if (n) {
        renderer.getDrawingBufferSize(size).multiplyScalar(0.5).floor();
        if (target.width !== size.x || target.height !== size.y) target.setSize(Math.max(2, size.x), Math.max(2, size.y));
        u.aspect.value = camera.aspect;
        eye.copy(camera);
        eye.layers.disable(1);
        eye.position.y = -BELOW * camera.position.z * Math.tan((camera.fov * Math.PI) / 360);
        quad.visible = false;
        renderer.setRenderTarget(target);
        renderer.clear();
        renderer.render(scene, eye);
        renderer.setRenderTarget(null);
        quad.visible = true;
        // The shadows were just worked out; the second drawing can use them again.
        renderer.shadowMap.autoUpdate = false;
      }
      renderer.render(scene, camera);
      renderer.shadowMap.autoUpdate = true;
    },
  };
}

/** Draws a little less sharply on a computer that cannot keep up. If that does not make it faster, the browser
    is only saving battery, so the full sharpness comes back and stays. */
export function sharpness(apply) {
  let now = 1, average = 1 / 60, wait = 0, before = 0, settled = false;
  return (dt) => {
    if (settled || !dt) return;
    average += (dt - average) * 0.05;
    if (++wait < 70) return;
    if (before && average > before * 0.88) { now = 1; settled = true; apply(now); return; }
    if (average < 0.022) { before = 0; return; }
    if (now < 0.6) { settled = true; return; }
    before = average; now *= 0.75; wait = 0;
    apply(now);
  };
}

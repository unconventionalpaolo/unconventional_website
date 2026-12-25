import * as THREE from 'three';

/* ============================================================
   Post-produzione "da miniatura", scritta a mano (nessuna libreria in più):
   1. la scena viene disegnata su una tela fuori schermo, con la sua profondità
   2. occlusione ambientale: le pieghe e i punti di contatto si scuriscono un po'
   3. sfocatura radiale: a fuoco solo il centro, come nelle foto dei modellini
   4. curva dei toni, spazio colore e una grana leggera
   ============================================================ */

const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const IGN = 'float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }\n';

const AO_FRAG = IGN + `
uniform sampler2D tDepth; uniform mat4 uProj; uniform mat4 uProjInv; uniform vec2 uTexel; uniform float uRadius;
varying vec2 vUv;
vec3 viewPos(vec2 uv){ float d = texture2D(tDepth, uv).x; vec4 v = uProjInv * vec4(uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0); return v.xyz / v.w; }
void main(){
  vec3 p = viewPos(vUv);
  vec3 px1 = viewPos(vUv + vec2(uTexel.x, 0.0)), px0 = viewPos(vUv - vec2(uTexel.x, 0.0));
  vec3 py1 = viewPos(vUv + vec2(0.0, uTexel.y)), py0 = viewPos(vUv - vec2(0.0, uTexel.y));
  vec3 dx = abs(px1.z - p.z) < abs(p.z - px0.z) ? px1 - p : p - px0;
  vec3 dy = abs(py1.z - p.z) < abs(p.z - py0.z) ? py1 - p : p - py0;
  vec3 n = normalize(cross(dx, dy));
  vec3 up = abs(n.z) < 0.99 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
  vec3 tx = normalize(cross(up, n)), ty = cross(n, tx);
  float jitter = ign(gl_FragCoord.xy), occ = 0.0;
  for (int i = 0; i < 12; i++) {
    float fi = float(i), a = (fi + jitter) * 2.399963, r = sqrt((fi + 0.5) / 12.0);
    vec3 dir = tx * (cos(a) * r) + ty * (sin(a) * r) + n * sqrt(1.0 - r * r);
    vec3 s = p + dir * uRadius * mix(0.25, 1.0, fract(fi * 0.618 + jitter));
    vec4 c = uProj * vec4(s, 1.0);
    float sz = viewPos(c.xy / c.w * 0.5 + 0.5).z;
    occ += step(s.z + 0.03, sz) * smoothstep(0.0, 1.0, uRadius / max(1e-4, abs(p.z - sz)));
  }
  gl_FragColor = vec4(vec3(1.0 - occ / 12.0), 1.0);
}`;

const BLUR_FRAG = `
uniform sampler2D tAO; uniform vec2 uTexel; varying vec2 vUv;
void main(){ float s = 0.0;
  for (int x = -2; x < 2; x++) for (int y = -2; y < 2; y++) s += texture2D(tAO, vUv + (vec2(float(x), float(y)) + 0.5) * uTexel).r;
  gl_FragColor = vec4(vec3(s / 16.0), 1.0); }`;

const MIX_FRAG = `
uniform sampler2D tColor; uniform sampler2D tAO; uniform float uAO; varying vec2 vUv;
void main(){ float ao = mix(1.0, texture2D(tAO, vUv).r, uAO); gl_FragColor = vec4(texture2D(tColor, vUv).rgb * ao, 1.0); }`;

const OUT_FRAG = IGN + `
uniform sampler2D tColor; uniform vec2 uRes; uniform vec2 uCentre; uniform float uMax; uniform float uR0; uniform float uR1; uniform float uGrain;
varying vec2 vUv;
void main(){
  float d = length((vUv - uCentre) * 2.0);
  float coc = uMax * smoothstep(uR0, uR1, d);                 // quanto sfocare: zero al centro, massimo ai bordi
  vec3 col;
  if (coc < 0.6) col = textureLod(tColor, vUv, 0.0).rgb;
  else {
    float lod = max(0.0, log2(coc * 0.4)), j = ign(gl_FragCoord.xy);
    vec3 acc = vec3(0.0);
    for (int i = 0; i < 16; i++) { float fi = float(i), a = (fi + j) * 2.399963, r = sqrt((fi + 0.5) / 16.0) * coc; acc += textureLod(tColor, vUv + vec2(cos(a), sin(a)) * r / uRes, lod).rgb; }
    col = acc / 16.0;
  }
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.rgb += (ign(gl_FragCoord.xy * 1.7 + 11.0) - 0.5) * uGrain;
}`;

export function makePost(renderer, o = {}) {
  const pr = renderer.getPixelRatio();
  const size = new THREE.Vector2(2, 2);
  const depth = new THREE.DepthTexture(2, 2); depth.type = THREE.UnsignedIntType;
  const rtA = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, samples: o.samples ?? 4, depthTexture: depth });
  const rtB = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, depthBuffer: false });
  const rtAO = new THREE.WebGLRenderTarget(2, 2, { depthBuffer: false }), rtAO2 = new THREE.WebGLRenderTarget(2, 2, { depthBuffer: false });
  const mat = (fragmentShader, uniforms) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader, uniforms, depthTest: false, depthWrite: false });
  const ao = mat(AO_FRAG, { tDepth: { value: depth }, uProj: { value: new THREE.Matrix4() }, uProjInv: { value: new THREE.Matrix4() }, uTexel: { value: new THREE.Vector2() }, uRadius: { value: o.aoRadius ?? 0.42 } });
  const blur = mat(BLUR_FRAG, { tAO: { value: rtAO.texture }, uTexel: { value: new THREE.Vector2() } });
  const mix = mat(MIX_FRAG, { tColor: { value: rtA.texture }, tAO: { value: rtAO2.texture }, uAO: { value: o.ao ?? 0.8 } });
  const out = mat(OUT_FRAG, { tColor: { value: rtB.texture }, uRes: { value: new THREE.Vector2() }, uCentre: { value: new THREE.Vector2(0.5, 0.5) }, uMax: { value: 0 }, uR0: { value: o.r0 ?? 0.46 }, uR1: { value: o.r1 ?? 1.3 }, uGrain: { value: o.grain ?? 0.022 } });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), ao); quad.frustumCulled = false;
  const qScene = new THREE.Scene(); qScene.add(quad);
  const qCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const pass = (m, target) => { quad.material = m; renderer.setRenderTarget(target); renderer.render(qScene, qCam); };
  const maxBlur = o.blur ?? 11;                                    // in pixel CSS, ai bordi dello schermo

  return {
    target: rtA,
    uniforms: { ao: mix.uniforms.uAO, blur: out.uniforms.uMax, r0: out.uniforms.uR0, r1: out.uniforms.uR1, grain: out.uniforms.uGrain, centre: out.uniforms.uCentre },
    setSize(w, h) {
      const W = Math.max(2, Math.round(w * pr)), H = Math.max(2, Math.round(h * pr)), hw = Math.max(2, W >> 1), hh = Math.max(2, H >> 1);
      size.set(W, H); rtA.setSize(W, H); rtB.setSize(W, H); rtAO.setSize(hw, hh); rtAO2.setSize(hw, hh);
      ao.uniforms.uTexel.value.set(1 / hw, 1 / hh); blur.uniforms.uTexel.value.set(1 / hw, 1 / hh); out.uniforms.uRes.value.set(W, H);
      out.uniforms.uMax.value = maxBlur * pr * Math.min(1.25, Math.max(0.6, w / 1400));
    },
    render(scene, camera) {
      renderer.setRenderTarget(rtA); renderer.render(scene, camera);
      ao.uniforms.uProj.value.copy(camera.projectionMatrix); ao.uniforms.uProjInv.value.copy(camera.projectionMatrixInverse);
      pass(ao, rtAO); pass(blur, rtAO2); pass(mix, rtB); pass(out, null);
    },
  };
}

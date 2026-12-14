import * as THREE from 'three';
import { mergeGeometries } from '../js/vendor/BufferGeometryUtils.js';

/* ============================================================
   Kit di forme del diorama: materiali, solidi con spigoli smussati,
   e "bake" che fonde un oggetto fermo in poche mesh (una per materiale).
   ============================================================ */

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
/* grana: una screziatura leggera della vernice, legata all'oggetto (non scivola quando l'oggetto si muove) */
const GRAIN_F = `varying vec3 vGrainPos;
float gHash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float gNoise(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(gHash(i), gHash(i + vec3(1,0,0)), f.x), mix(gHash(i + vec3(0,1,0)), gHash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(gHash(i + vec3(0,0,1)), gHash(i + vec3(1,0,1)), f.x), mix(gHash(i + vec3(0,1,1)), gHash(i + vec3(1,1,1)), f.x), f.y), f.z); }
`;
export function grain(mat, amount = 0.1, scale = 15) {
  mat.onBeforeCompile = sh => {
    sh.vertexShader = 'varying vec3 vGrainPos;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n  vGrainPos = transformed;');
    sh.fragmentShader = GRAIN_F + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
  float gn = gNoise(vGrainPos * ${scale.toFixed(2)}) * 0.6 + gNoise(vGrainPos * ${(scale * 0.11).toFixed(3)}) * 0.4;
  diffuseColor.rgb *= 1.0 + (gn - 0.5) * ${amount.toFixed(3)};`);
  };
  mat.customProgramCacheKey = () => 'grain|' + amount + '|' + scale;
  return mat;
}
// materiale opaco; o.grain = quanta grana (0 la toglie: serve ai modelli in millimetri e alle luci)
export const M = (color, o = {}) => { const { grain: g = 0.1, ...rest } = o; const m = new THREE.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0, ...rest }); return g && !rest.transparent && !rest.emissive ? grain(m, g) : m; };
const P = (color, o = {}) => M(color, { roughness: 0.5, grain: 0.05, ...o });            // plastica verniciata delle pedine

// tavolozza: colori smorzati e caldi, un solo arancione
export const C = {
  white: M(0xf6f3ec), cream: M(0xe9e4da), grey: M(0xb7b0a4), mid: M(0x8c867c), dim: M(0x5f5a53), dark: M(0x2c2a27, { roughness: 0.5 }),
  orange: M(0xec5e28), wood: M(0xc39a68), woodDark: M(0x8f6a45), card: M(0xcfa873), tape: M(0xe6d3a8), paper: M(0xfbf8f1),
  green: M(0x7f9a6a), greenDark: M(0x58764f), leaf: M(0x93ad6d), corn: M(0xe4bb4d), straw: M(0xdcc27a), soil: M(0x8b6e55),
  blue: M(0x5d8298), navy: M(0x2f3d52), sky: M(0x9fc0cc), red: M(0xb9472f), yellow: M(0xe3b33c), concrete: M(0xbfb9ad), steel: M(0xa2a7a8, { roughness: 0.55 }),
  rubber: M(0x36332f, { roughness: 0.95 }), glass: M(0xdfeef0, { transparent: true, opacity: 0.45, roughness: 0.15 }),
  water: M(0x7fb3c2, { transparent: true, opacity: 0.82, roughness: 0.25 }), rod: M(0xffffff, { transparent: true, opacity: 0.35, roughness: 0.2 }),
  screen: M(0x1d1c1a, { roughness: 0.3 }), ledGreen: M(0x26331f, { emissive: 0x8fe08a, emissiveIntensity: 1.6 }), ledOrange: M(0x3a2216, { emissive: 0xff8a45, emissiveIntensity: 1.8 }),
  ledWhite: M(0x3b3a36, { emissive: 0xfff0d8, emissiveIntensity: 1.4 }),
  // pedine
  base: P(0xf0eee9, { roughness: 0.42 }), skin: P(0xe8cfb4), hair: P(0x2b2623), hairGrey: P(0xa9a59c), suit: P(0x3a3d44), coat: P(0xf4f1ea), denim: P(0x56728c),
  shirtRed: P(0xb9472f), hivis: P(0xe6c53a), boot: P(0x3f4a3a), pWhite: P(0xf6f3ec), pOrange: P(0xec5e28), pNavy: P(0x2f3d52), pTeal: P(0x5e8f8a), pDark: P(0x2c2a27), pGrey: P(0x9a948a), gold: P(0xd9b24a),
};

export function mesh(geo, mat) { const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; return m; }
export const at = (o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); if (rx || ry || rz) o.rotation.set(rx, ry, rz); return o; };
export const grp = (...kids) => { const g = new THREE.Group(); kids.forEach(k => k && g.add(k)); return g; };

const cache = new Map();
const memo = (key, make) => { let g = cache.get(key); if (!g) { g = make(); cache.set(key, g); } return g; };

export const box = (w, h, d, mat) => mesh(memo(`b${w}|${h}|${d}`, () => new THREE.BoxGeometry(w, h, d)), mat);
export const cyl = (rt, rb, h, mat, s = 24) => mesh(memo(`c${rt}|${rb}|${h}|${s}`, () => new THREE.CylinderGeometry(rt, rb, h, s)), mat);
export function sph(r, mat, sx = 1, sy = 1, sz = 1) { const m = mesh(memo(`s${r}`, () => new THREE.SphereGeometry(r, 22, 14)), mat); m.scale.set(sx, sy, sz); return m; }
export function sphLo(r, mat, sx = 1, sy = 1, sz = 1) { const m = mesh(memo(`sl${r}`, () => new THREE.SphereGeometry(r, 9, 6)), mat); m.scale.set(sx, sy, sz); return m; }     // sfera leggera, per le cose ripetute cento volte
export const dome = (r, mat) => mesh(memo(`d${r}`, () => new THREE.SphereGeometry(r, 22, 10, 0, Math.PI * 2, 0, Math.PI / 2)), mat);
export const cap = (r, len, mat) => mesh(memo(`k${r}|${len}`, () => new THREE.CapsuleGeometry(r, len, 5, 14)), mat);
export const torus = (R, r, mat, arc = Math.PI * 2) => mesh(memo(`t${R}|${r}|${arc}`, () => new THREE.TorusGeometry(R, r, 8, 28, arc)), mat);
export const disc = (r, mat) => { const m = mesh(memo(`o${r}`, () => new THREE.CircleGeometry(r, 26)), mat); m.rotation.x = -Math.PI / 2; return m; };

// scatola con tutti gli spigoli smussati, centrata
export function rbox(w, h, d, mat, r = 0.025) {
  r = Math.max(0.004, Math.min(r, w / 2 - 0.002, h / 2 - 0.002, d / 2 - 0.002));
  return mesh(memo(`r${w}|${h}|${d}|${r}`, () => {
    const b = r * 0.6, rc = r * 0.4, x = w / 2 - b, y = d / 2 - b, s = new THREE.Shape();
    s.moveTo(-x + rc, -y); s.lineTo(x - rc, -y); s.quadraticCurveTo(x, -y, x, -y + rc); s.lineTo(x, y - rc); s.quadraticCurveTo(x, y, x - rc, y);
    s.lineTo(-x + rc, y); s.quadraticCurveTo(-x, y, -x, y - rc); s.lineTo(-x, -y + rc); s.quadraticCurveTo(-x, -y, -x + rc, -y);
    const g = new THREE.ExtrudeGeometry(s, { depth: h - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 3 });
    g.rotateX(-Math.PI / 2); g.translate(0, -(h / 2 - b), 0); return g;
  }), mat);
}
// solido di rotazione: punti [raggio, altezza] dal basso verso l'alto
export const lathe = (pts, mat, seg = 28) => mesh(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg), mat);
// tubo lungo una curva che passa per i punti
export function tube(pts, r, mat, closed = false, tension = 0.5) {
  const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p)), closed, 'catmullrom', tension);
  return mesh(new THREE.TubeGeometry(c, Math.max(8, pts.length * 6), r, 7, closed), mat);
}
// barra dritta tra due punti (cilindro)
export function bar(a, b, r, mat, s = 10) {
  const pa = V(...a), pb = V(...b), len = pa.distanceTo(pb), m = cyl(r, r, 1, mat, s);
  m.scale.y = len; m.position.copy(pa).add(pb).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), pb.sub(pa).normalize()); return m;
}
// sagoma piatta estrusa (punti [x, y] sul piano verticale), spessore lungo z, centrata sullo spessore
export function slab(pts, depth, mat, bevel = 0) {
  const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: depth - 2 * bevel, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2 });
  g.translate(0, 0, -(depth - 2 * bevel) / 2); return mesh(g, mat);
}

/* fonde tutte le mesh ferme di un gruppo in una mesh per materiale */
function prep(geo, m) {
  let g = geo.index ? geo.toNonIndexed() : geo.clone();
  Object.keys(g.attributes).forEach(k => { if (k !== 'position' && k !== 'normal' && k !== 'uv') g.deleteAttribute(k); });
  if (!g.attributes.normal) g.computeVertexNormals();
  if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
  g.applyMatrix4(m);
  if (m.determinant() < 0) {                                  // specchiato: rigira i triangoli
    ['position', 'normal', 'uv'].forEach(k => { const a = g.attributes[k], n = a.itemSize, arr = a.array; for (let i = 0; i < a.count; i += 3) for (let j = 0; j < n; j++) { const p = (i + 1) * n + j, q = (i + 2) * n + j, t = arr[p]; arr[p] = arr[q]; arr[q] = t; } });
  }
  return g;
}
/* key: per gli oggetti costruiti più volte uguali (i robot: scena, officina, flotta, vetrina). La geometria fusa si calcola
   alla prima copia e le altre la riusano: stessi triangoli a schermo, ma un ottavo della memoria e del tempo di preparazione */
const baked = new Map();
export function bake(g, key) {
  g.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(g.matrixWorld).invert(), by = new Map(), mm = new THREE.Matrix4();
  let hit = key ? baked.get(key) : null;
  if (hit) { g.traverse(o => { if (o.isMesh && !by.has(o.material)) by.set(o.material, null); }); if (hit.length !== by.size) { hit = null; by.clear(); } }
  if (!hit) g.traverse(o => { if (o.isMesh) { const k = o.material; if (!by.has(k)) by.set(k, []); by.get(k).push(prep(o.geometry, mm.multiplyMatrices(inv, o.matrixWorld))); } });
  const out = new THREE.Group(), store = []; let n = 0;
  by.forEach((geos, mat) => { const merged = hit ? hit[n++] : mergeGeometries(geos, false); if (!hit) { geos.forEach(x => x.dispose()); store.push(merged); } if (merged) out.add(mesh(merged, mat)); });
  if (key && !hit) baked.set(key, store);
  out.position.copy(g.position); out.quaternion.copy(g.quaternion); out.scale.copy(g.scale); out.userData = g.userData;
  return out;
}
// mette un oggetto in un punto, girato attorno alla verticale
export const put = (o, x, z, ry = 0, s = 1) => { o.position.set(x, o.position.y, z); o.rotation.y = ry; if (s !== 1) o.scale.multiplyScalar(s); return o; };

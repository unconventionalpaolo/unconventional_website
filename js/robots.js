import * as THREE from 'three';
import { C, M, at, grp, box, rbox, cyl, sph, torus, lathe, bar, bake } from './kit.js?v=83';
import { pawnBase } from './pawns.js?v=83';

/* ============================================================
   I robot, a dettaglio medio. Guardano verso +z.
   Ogni robot dichiara: il corpo, la "testa" (il pezzo montato per ultimo al banco),
   lo scheletro (giunti e link) e quale attuatore va su ogni giunto.
   D1N0, N3M0 e S3M1 sono volumi fatti a mano (mancano ancora i CAD di D1N0 e S3M1);
   base mobile con braccio e rover sono concept.
   ============================================================ */

const glowMat = () => M(0x2c2a27, { emissive: 0xec5e28, emissiveIntensity: 0, roughness: 0.5 });

/* ---------- i modelli veri, dai CAD: D1N0 (design Red Dot) e il busto con le braccia di S3M1.
   Vanno caricati prima di costruire la scena; se un file manca, il robot ripiega sulla versione a blocchi. ---------- */
export const BASE_H = 0.062;                                          // altezza del piedistallo delle pedine
const CAD = {}, U = 0.85;                                             // U = unità di scena per metro: come le pedine, un filo più grandi del vero
export function preloadRobots(loader, base = 'assets/models/') {
  const one = (key, file) => new Promise(done => loader.load(base + file, g => { CAD[key] = {}; g.scene.traverse(o => { if (o.isMesh) CAD[key][o.name || (o.parent && o.parent.name)] = o.geometry; }); done(); }, undefined, e => { console.warn('modello non caricato: ' + file, e); done(); }));
  return Promise.all([one('d1n0', 'd1n0.glb'), one('s3m1', 's3m1_busto.glb'), one('n3m0', 'n3m0.glb'), one('agv', 'base_agv.glb'), one('cobot', 'braccio_cobot.glb')]);
}
const cad = (key, name, mat) => { const m = new THREE.Mesh(CAD[key][name], mat); m.castShadow = true; m.receiveShadow = true; m.scale.setScalar(U); return m; };
const PI = Math.PI;

function wheel(r, w, hub = C.grey) {                                   // asse lungo x
  const tyre = lathe([[r * 0.55, -w / 2], [r * 0.93, -w / 2], [r, -w * 0.28], [r, w * 0.28], [r * 0.93, w / 2], [r * 0.55, w / 2]], C.rubber, 22);
  const inner = grp(tyre, cyl(r * 0.6, r * 0.6, w * 0.86, hub, 18), cyl(r * 0.2, r * 0.2, w * 1.06, C.dim, 10)); inner.rotation.z = PI / 2;
  return grp(inner);
}
// alloggiamento di un giunto: cilindro con asse lungo x e tappo arancione
const joint = (r, len, capSide = 1) => grp(at(cyl(r, r, len, C.dim, 18), 0, 0, 0, 0, 0, PI / 2), at(cyl(r * 0.9, r * 0.9, 0.012, C.orange, 18), capSide * (len / 2 + 0.004), 0, 0, 0, 0, PI / 2));

/* braccio a sei assi, proporzioni di un cobot tipo UR5 (base, spalla, gomito, tre polsi). s = scala */
function cobotArm(s = 1, q = [-0.35, 1.9, 0.9]) {
  const L1 = 0.34, L2 = 0.31;
  const wrist = grp(joint(0.04, 0.1, 1), at(cyl(0.036, 0.036, 0.08, C.dim, 16), 0, 0.06, 0), at(cyl(0.04, 0.04, 0.014, C.orange, 16), 0, 0.104, 0),
    at(rbox(0.1, 0.04, 0.055, C.dark, 0.012), 0, 0.13, 0), at(rbox(0.018, 0.08, 0.04, C.dim, 0.006), -0.036, 0.185, 0), at(rbox(0.018, 0.08, 0.04, C.dim, 0.006), 0.036, 0.185, 0));
  at(wrist, 0, L2, 0, q[2], 0, 0);
  const fore = grp(at(joint(0.05, 0.12, -1), 0.06, 0, 0), at(cyl(0.038, 0.04, L2 - 0.04, C.white, 16), 0, L2 / 2, 0), wrist); at(fore, -0.075, L1, 0, q[1], 0, 0);
  const upper = grp(at(cyl(0.045, 0.047, L1, C.white, 16), 0, L1 / 2, 0), fore); at(upper, 0.075, 0.105, 0, q[0], 0, 0);
  const g = grp(at(cyl(0.064, 0.07, 0.05, C.dim, 20), 0, 0.025, 0), at(cyl(0.058, 0.058, 0.1, C.grey, 18), 0, 0.085, 0), at(joint(0.058, 0.13, -1), 0, 0.105, 0), upper);
  g.scale.setScalar(s); return g;
}

/* ---------- D1N0 · compagno mobile. Dal CAD del design Red Dot: corpo alto color panna, testa tonda con il viso a schermo e gli occhi a puntini ---------- */
const D_HEAD = [0, 0.8364 * U, 0.2206 * U];                           // centro della testa, dal CAD
const DOT = new THREE.CircleGeometry(1, 14);
function d1n0() {
  if (!CAD.d1n0) return d1n0Blocks();
  // gli occhi sono una matrice di LED bianchi dietro lo schermo del viso: spenti non si vedono
  const glow = new THREE.MeshStandardMaterial({ color: 0xe6dfd1, emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.45 });
  const body = grp(cad('d1n0', 'body', C.white), cad('d1n0', 'dark', C.dark), at(rbox(0.056, 0.017, 0.006, C.dark, 0.008), 0, 0.594 * U, 0.1405 * U));       // la feritoia scura sul petto
  // lo schermo del viso è un disco liscio: nel CAD ha i fori dei LED, che alleggeriti diventano macchie scure
  const head = grp(cad('d1n0', 'head', C.white), at(cyl(0.111 * U, 0.111 * U, 0.004, M(0xe6dfd1, { roughness: 0.45, grain: 0 }), 56), 0, -0.006 * U, 0.0435 * U, PI / 2, 0, 0));
  const zf = 0.0474 * U, ey = -0.006 * U, dot = (r, x, y) => { const m = new THREE.Mesh(DOT, glow); m.scale.set(r, r, 1); m.position.set(x, y, zf); return m; };
  const neutral = new THREE.Group(), happy = new THREE.Group();
  [-1, 1].forEach(e => { const cx = e * 0.019;
    [-1, 1].forEach(i => [-1, 1].forEach(j => neutral.add(dot(0.0036, cx + i * 0.0047, ey + j * 0.0047))));                                                        // a riposo: due quadrati di quattro punti
    [[-0.0086, -0.004], [0, 0.0046], [0.0086, -0.004]].forEach(([dx, dy]) => [-1, 1].forEach(i => [-1, 1].forEach(j => happy.add(dot(0.0018, cx + dx + i * 0.0022, ey + dy + j * 0.0022))))); });       // contento: due accenti circonflessi
  happy.visible = false;
  return { body, head, glow, extra: [neutral, happy], mood: h => { happy.visible = !!h; neutral.visible = !h; } };
}
function d1n0Blocks() {
  const glow = glowMat();
  const body = grp(
    lathe([[0, 0.03], [0.3, 0.03], [0.325, 0.1], [0.31, 0.2], [0.27, 0.238], [0, 0.238]], C.mid, 30), at(wheel(0.1, 0.06), -0.278, 0.1, 0), at(wheel(0.1, 0.06), 0.278, 0.1, 0),
    lathe([[0, 0.22], [0.25, 0.22], [0.262, 0.32], [0.226, 0.55], [0.176, 0.74], [0.12, 0.79], [0, 0.79]], C.white, 30), at(torus(0.262, 0.012, C.orange), 0, 0.31, 0, PI / 2, 0, 0),
    at(cyl(0.065, 0.07, 0.1, C.mid, 16), 0, 0.83, 0), ...[0, 1, 2].map(i => at(rbox(0.11 - i * 0.022, 0.014, 0.03, C.dim, 0.006), 0, 0.5 - i * 0.04, 0.224 - i * 0.004)),
    at(sph(0.022, C.orange), 0, 0.6, 0.208));
  const face = sph(0.2, C.dark, 0.82, 0.62, 0.3);
  const head = grp(sph(0.24, C.white, 1, 0.84, 0.92), at(face, 0, 0, 0.155), at(torus(0.085, 0.022, glow), 0, 0, 0.2),
    at(cyl(0.05, 0.05, 0.05, C.mid, 14), -0.232, 0, 0, 0, 0, PI / 2), at(cyl(0.05, 0.05, 0.05, C.mid, 14), 0.232, 0, 0, 0, 0, PI / 2));
  return { body, head, glow };
}

/* ---------- N3M0 · braccio snodato subacqueo, su aste (sta in acqua) ---------- */
const N_PTS = [[-0.78, 0.5, 0.02], [-0.5, 0.42, 0.1], [-0.18, 0.4, -0.04], [0.12, 0.47, -0.1], [0.32, 0.66, -0.03], [0.31, 0.9, 0.06]];
const N_HEAD = [0.25, 1.06, 0.14];
/* N3M0 dal CAD ufficiale: un serpente dritto di 1,9 m a segmenti d'alluminio, pinza e propulsori neri, eliche verde acqua.
   Sta in acqua, quindi qui è sospeso su due aste trasparenti sopra la sua basetta. Lungo z, con la testa sensori (ultimo segmento e lidar) verso +z. */
const N3 = { H: 0.62, head: [-0.0359 * U, 0.0024 * U, 0.8282 * U] };  // quota dell'asse; centro della testa nel sistema del corpo, dal CAD
const ALU = new THREE.MeshStandardMaterial({ color: 0xdde1e4, metalness: 0.6, roughness: 0.34, envMapIntensity: 2.4 });
const TEAL = M(0x2fa3b4, { roughness: 0.4, grain: 0 });
const N3_HEAD = [N3.head[0], N3.H + N3.head[1], N3.head[2]];
function n3m0() {
  if (!CAD.n3m0) return n3m0Blocks();
  const glow = new THREE.MeshStandardMaterial({ color: 0x1d2a2d, emissive: 0x49d3e6, emissiveIntensity: 0, roughness: 0.4 });
  const body = grp(pawnBase(0.34), bar([0, 0.06, -0.24], [0, N3.H - 0.045, -0.24], 0.013, C.rod, 8), bar([0, 0.06, 0.24], [0, N3.H - 0.045, 0.24], 0.013, C.rod, 8),
    at(grp(cad('n3m0', 'body', ALU), cad('n3m0', 'dark', C.dark), cad('n3m0', 'teal', TEAL)), 0, N3.H, 0));
  const head = grp(cad('n3m0', 'headBody', ALU), cad('n3m0', 'headDark', C.dark), at(torus(0.036, 0.007, glow), 0, 0, 0.1 * U));       // l'anello di luce attorno al lidar
  return { body, head, glow };
}
function n3m0Blocks() {
  const glow = glowMat(), body = grp(pawnBase(0.3), bar([-0.5, 0.06, 0.1], [-0.5, 0.36, 0.1], 0.013, C.rod, 8), bar([0.12, 0.06, -0.1], [0.12, 0.4, -0.1], 0.013, C.rod, 8));
  N_PTS.forEach((p, i) => { body.add(at(sph(i % 2 ? 0.088 : 0.094, C.mid), ...p)); if (i) body.add(bar(N_PTS[i - 1], p, 0.07, i % 2 ? C.white : C.cream, 16)); });
  body.add(bar(N_PTS[5], N_HEAD, 0.055, C.white, 14));
  const thruster = (p, dz, vertical) => { const t = grp(torus(0.08, 0.02, C.dark), cyl(0.026, 0.026, 0.07, C.orange, 12), ...[0, 1, 2].map(k => at(box(0.13, 0.012, 0.03, C.grey), 0, 0, 0, 0, 0, k * PI / 3)));
    t.children[1].rotation.x = PI / 2; at(t, p[0], p[1] + (vertical ? 0.02 : 0), p[2] + dz, vertical ? PI / 2 : 0, vertical ? 0 : PI / 2, 0); body.add(t, bar(p, [p[0], p[1], p[2] + dz * 0.6], 0.016, C.dim, 8)); };
  thruster(N_PTS[1], 0.2, false); thruster(N_PTS[1], -0.2, false); thruster(N_PTS[3], 0.2, true); thruster(N_PTS[3], -0.2, true);
  body.add(at(rbox(0.09, 0.1, 0.12, C.dark, 0.02), -0.87, 0.5, 0.02), at(rbox(0.16, 0.03, 0.035, C.orange, 0.01), -0.98, 0.545, 0.02, 0, 0, -0.2), at(rbox(0.16, 0.03, 0.035, C.orange, 0.01), -0.98, 0.455, 0.02, 0, 0, 0.2));
  const head = grp(rbox(0.21, 0.15, 0.2, C.white, 0.05), at(rbox(0.16, 0.1, 0.02, C.dark, 0.008), 0, -0.005, 0.098), at(torus(0.036, 0.012, glow), 0, -0.005, 0.11),
    at(cyl(0.06, 0.066, 0.05, C.dark, 18), 0, 0.1, -0.01), at(cyl(0.048, 0.048, 0.02, C.orange, 18), 0, 0.135, -0.01));
  return { body, head, glow };
}

/* ---------- S3M1 · semi-umanoide: busto e braccia dal CAD vero; colonna telescopica, base e pinze aggiunte sul disegno ufficiale.
   Proporzioni dal disegno: colonna sottile a tre stadi (da 8 a 6 cm di lato), base bassa larga 36 cm, alto in tutto circa 95 cm.
   Plastica bianca ingiallita, come i computer degli anni novanta ---------- */
const BEIGE = M(0xe9e1c8, { roughness: 0.62 }), BEIGE_D = M(0xd6ccac, { roughness: 0.62 });
const S3 = { sh: [0.234 * U, 0.163 * U], el: -0.073 * U, wr: -0.318 * U, baseTop: 0.11 * U, chestY: 0.726 * U };       // spalla (x, y), gomito e polso (y) rispetto alla base del busto; quote da terra
const S3_COL = [[0.082 * U, 0.288 * U], [0.072 * U, 0.154 * U], [0.06 * U, 0.174 * U]];                                   // i tre stadi della colonna, dal basso: lato e tratto in vista
function gripper() {                                                  // blocchetto del polso e pinza a due dita con le leve
  const g = grp(at(rbox(0.068, 0.045, 0.058, BEIGE, 0.012), 0, -0.027, 0), at(cyl(0.02, 0.02, 0.014, BEIGE_D, 12), 0, -0.002, 0));
  [-1, 1].forEach(s => g.add(bar([s * 0.022, -0.047, 0], [s * 0.046, -0.096, 0], 0.008, BEIGE_D, 6), bar([s * 0.01, -0.051, 0], [s * 0.032, -0.099, 0], 0.0055, BEIGE_D, 6), at(rbox(0.018, 0.06, 0.03, C.dim, 0.006), s * 0.04, -0.128, 0, 0, 0, -s * 0.14)));
  return g;
}
// il busto con le braccia. flex = spalle in avanti, bend = gomiti (radianti); 0 = braccia lungo i fianchi
function s3m1Top(glow, flex = 0, bend = 0) {
  const top = grp(cad('s3m1', 'chest', BEIGE));
  [0.03, 0.044, 0.052, 0.052, 0.044, 0.03].forEach((h, i) => top.add(at(box(0.0028, h, 0.003, glow), (-0.098 + i * 0.0105) * U, 0.168 * U, 0.0778 * U)));       // le feritoie sul petto: da lì esce la luce
  [['L', -1], ['R', 1]].forEach(([k, s]) => {
    const up = new THREE.Group(); up.position.set(0, S3.sh[1], 0); up.rotation.x = -flex;
    const um = cad('s3m1', 'u' + k, BEIGE); um.position.set(0, -S3.sh[1], 0);
    const fo = new THREE.Group(); fo.position.set(0, S3.el - S3.sh[1], 0); fo.rotation.x = -bend;
    const fm = cad('s3m1', 'f' + k, BEIGE); fm.position.set(0, -S3.el, 0);
    fo.add(fm, at(gripper(), s * S3.sh[0], S3.wr - S3.el, 0)); up.add(um, fo); top.add(up);
  });
  return top;
}
function s3m1Base() {                                                 // base bassa e arrotondata, con i piedini, il collare della colonna e il pulsante
  const w = 0.356 * U, h = 0.098 * U, dd = 0.27 * U, f = 0.012 * U;
  return grp(at(rbox(w, h, dd, BEIGE, 0.034), 0, f + h / 2, 0), at(rbox(0.1 * U, 0.016 * U, 0.1 * U, BEIGE_D, 0.006), 0, f + h + 0.006 * U, 0), at(cyl(0.015 * U, 0.015 * U, 0.01 * U, BEIGE_D, 16), 0, f + h + 0.004 * U, 0.082 * U),
    ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => at(sph(0.016, C.dim, 1, 0.8, 1), a * (w / 2 - 0.04), 0.012, b * (dd / 2 - 0.035))));
}
const s3Stage = (i, len) => at(rbox(S3_COL[i][0], len, S3_COL[i][0], i % 2 ? BEIGE_D : BEIGE, 0.008), 0, len / 2, 0);        // uno stadio della colonna, con l'origine alla sua base
function s3m1() {
  if (!CAD.s3m1) return s3m1Blocks();
  const glow = new THREE.MeshStandardMaterial({ color: 0x8f866c, emissive: 0xfff1d6, emissiveIntensity: 0, roughness: 0.5 }), body = s3m1Base();
  let y = S3.baseTop; S3_COL.forEach(([, len], i) => { const st = s3Stage(i, len + 0.03); st.position.y += y; body.add(st); y += len; });
  return { body, head: s3m1Top(glow), glow };
}
const S_ARM = s => [[s * 0.275, 1.04, 0], [s * 0.335, 0.79, 0.05], [s * 0.3, 0.63, 0.24]];
function s3m1Blocks() {
  const glow = glowMat();
  const body = grp(at(rbox(0.56, 0.16, 0.5, C.mid, 0.06), 0, 0.16, 0), at(wheel(0.13, 0.07), -0.3, 0.13, 0), at(wheel(0.13, 0.07), 0.3, 0.13, 0), at(sph(0.045, C.dark), 0, 0.045, 0.2), at(sph(0.045, C.dark), 0, 0.045, -0.2),
    at(cyl(0.075, 0.095, 0.42, C.white, 18), 0, 0.45, 0), at(cyl(0.1, 0.1, 0.06, C.dim, 18), 0, 0.67, 0), at(rbox(0.44, 0.4, 0.25, C.white, 0.08), 0, 0.9, 0),
    at(rbox(0.22, 0.13, 0.02, C.dark, 0.01), 0, 0.95, 0.124), at(box(0.15, 0.02, 0.012, C.orange), 0, 0.965, 0.134), at(box(0.09, 0.012, 0.012, C.grey), -0.03, 0.925, 0.134), at(cyl(0.045, 0.05, 0.08, C.mid, 14), 0, 1.135, 0));
  [-1, 1].forEach(s => { const [S, E, H] = S_ARM(s);
    body.add(at(sph(0.086, C.mid), ...S), bar(S, E, 0.05, C.white, 14), at(sph(0.06, C.mid), ...E), bar(E, H, 0.044, C.white, 14), at(rbox(0.08, 0.06, 0.07, C.dark, 0.015), H[0], H[1] - 0.01, H[2] + 0.03),
      at(rbox(0.016, 0.03, 0.08, C.orange, 0.006), H[0] - 0.028, H[1] - 0.01, H[2] + 0.1), at(rbox(0.016, 0.03, 0.08, C.orange, 0.006), H[0] + 0.028, H[1] - 0.01, H[2] + 0.1)); });
  const head = grp(rbox(0.3, 0.2, 0.24, C.white, 0.08), at(rbox(0.24, 0.09, 0.03, C.dark, 0.02), 0, 0.012, 0.112), at(box(0.16, 0.022, 0.012, glow), 0, 0.012, 0.13),
    at(cyl(0.03, 0.03, 0.03, C.orange, 12), -0.155, 0.01, 0, 0, 0, PI / 2), at(cyl(0.03, 0.03, 0.03, C.orange, 12), 0.155, 0.01, 0, 0, 0, PI / 2), bar([0.1, 0.1, -0.05], [0.1, 0.2, -0.05], 0.008, C.dim, 6), at(sph(0.016, C.orange), 0.1, 0.2, -0.05));
  return { body, head, glow };
}

/* ---------- concept · base mobile con braccio (manifattura) ---------- */
/* ---------- braccio collaborativo articolato, dal CAD (tools/ur5_glb.py). Livrea UM: bianco, parti scure, coperchi dei giunti arancioni.
   s = unità di scena per metro del braccio (U = grandezza vera; al banco è più grande, come il fratello maggiore della stessa famiglia).
   pose(yaw, q2, q3): angoli in radianti, a zero il braccio è verticale e l'avambraccio orizzontale in avanti (+Z); il polso tiene l'utensile in giù.
   reach(dx, dy, dz): porta la punta dell'utensile al punto dato rispetto alla base (unità di scena), con l'utensile orizzontale, in avanti ---------- */
const CB = { S: 0.0892, L1: 0.425, L2: 0.3922, TL: 0.158, D: 0.1244 };
export function makeCobot(s = U) {
  if (!CAD.cobot) return null;
  const mats = { white: C.white, accent: C.orange, dark: C.dark };
  const part = link => { const g = new THREE.Group(); Object.keys(mats).forEach(k => { const geo = CAD.cobot[link + '_' + k]; if (geo) { const m = new THREE.Mesh(geo, mats[k]); m.castShadow = m.receiveShadow = true; g.add(m); } }); return g; };
  const root = new THREE.Group(), turret = new THREE.Group(), upper = new THREE.Group(), fore = new THREE.Group(), wrist = new THREE.Group();
  upper.position.y = CB.S; fore.position.y = CB.L1; wrist.position.z = CB.L2;
  wrist.add(part('wrist')); fore.add(part('fore'), wrist); upper.add(part('upper'), fore); turret.add(part('shoulder'), upper); root.add(part('base'), turret); root.scale.setScalar(s);
  const pose = (yaw, q2, q3, q4 = -(q2 + q3)) => { turret.rotation.y = yaw; upper.rotation.x = q2; fore.rotation.x = q3; wrist.rotation.x = q4; };
  const cl = v => Math.min(1, Math.max(-1, v));
  const reach = (dx, dy, dz) => {
    dx /= s; dy /= s; dz /= s;
    const r = Math.hypot(dx, dz), f = Math.sqrt(Math.max(0.01, r * r - CB.D * CB.D));          // l'utensile sta di lato rispetto all'asse della base: il braccio gira un po' meno
    const wz = f - CB.TL, wy = dy - CB.S, d = Math.min(CB.L1 + CB.L2 - 0.012, Math.max(0.14, Math.hypot(wz, wy)));
    const q2 = Math.atan2(wz, wy) - Math.acos(cl((CB.L1 * CB.L1 + d * d - CB.L2 * CB.L2) / (2 * CB.L1 * d)));       // gomito in alto
    const q3 = PI / 2 - Math.acos(cl((CB.L1 * CB.L1 + CB.L2 * CB.L2 - d * d) / (2 * CB.L1 * CB.L2)));
    pose(Math.atan2(dx, dz) - Math.atan2(CB.D, f), q2, q3, -PI / 2 - (q2 + q3));
  };
  pose(0, 0, 0);
  return { group: root, pose, reach };
}
/* un braccio su piattaforma mobile, la stessa base di S3M1: gira ai lati della dark factory. q = [yaw, spalla, gomito] */
export function mobileCobot(q = [0.4, 0.4, 0.3]) {
  const c = makeCobot(1.5 * U); if (!c) return null;
  const k = 1.4, base = s3m1Base(); base.scale.setScalar(k); base.position.y = BASE_H;
  c.group.position.y = BASE_H + S3.baseTop * k; c.pose(...q);
  const g = grp(pawnBase(0.36), base, c.group); g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

/* ---------- concept · base mobile da magazzino con braccio collaborativo (manifattura). Da due modelli CAD, in livrea UM: scocca bianca, parti scure, coperchi dei giunti arancioni ---------- */
const AMR_MOUNT = [0, 0.295 * U, -0.2 * U];                           // dove poggia il braccio: sul piano di carico, verso il retro
function amr() {
  if (!CAD.agv || !CAD.cobot) return amrBlocks();
  const glow = glowMat();
  // il piano di carico: nel modello è a strati sottili che alleggeriti si bucano, qui è una lastra pulita
  const body = grp(cad('agv', 'body', C.white), cad('agv', 'dark', C.dark), at(rbox(0.7 * U, 0.016 * U, 0.95 * U, C.dark, 0.006), 0, 0.287 * U, 0));
  const head = grp(makeCobot(U).group, at(torus(0.092, 0.01, glow), 0, 0.006, 0, PI / 2, 0, 0));       // il braccio lavora in avanti, lungo la base
  return { body, head, glow };
}
function amrBlocks() {
  const glow = glowMat();
  const body = grp(at(rbox(0.6, 0.1, 0.84, C.dim, 0.045), 0, 0.085, 0), at(rbox(0.56, 0.2, 0.8, C.white, 0.07), 0, 0.225, 0), at(rbox(0.585, 0.024, 0.825, glow, 0.012), 0, 0.142, 0),
    at(rbox(0.44, 0.02, 0.62, C.dark, 0.01), 0, 0.328, 0), at(wheel(0.085, 0.05), -0.285, 0.085, 0), at(wheel(0.085, 0.05), 0.285, 0.085, 0),
    at(cyl(0.05, 0.055, 0.05, C.dark, 18), -0.17, 0.36, 0.3), at(cyl(0.04, 0.04, 0.012, C.orange, 18), -0.17, 0.39, 0.3), at(rbox(0.3, 0.045, 0.02, C.dark, 0.01), 0, 0.21, 0.396),
    at(cyl(0.032, 0.032, 0.03, C.yellow, 14), 0.18, 0.345, -0.3), at(cyl(0.022, 0.022, 0.02, C.red, 14), 0.18, 0.365, -0.3), at(rbox(0.16, 0.05, 0.012, C.grey, 0.006), 0, 0.24, -0.4));
  const head = grp(cobotArm(1), at(torus(0.075, 0.012, glow), 0, 0.012, 0, PI / 2, 0, 0));
  return { body, head, glow };
}

/* ---------- concept · rover da campo, stile rover marziano (agricoltura) ---------- */
const RV = { x: 0.36, zf: 0.42, zm: 0.0, zr: -0.4, wy: 0.125, rock: [0.29, 0.46, 0.1], bog: [0.29, 0.3, -0.2], mast: [-0.16, 0.6, 0.28], head: [-0.16, 1.0, 0.28], arm: [0.12, 0.6, 0.3] };
function rover() {
  const glow = glowMat(), body = grp(at(rbox(0.5, 0.2, 0.82, C.white, 0.06), 0, 0.5, 0), at(rbox(0.42, 0.02, 0.74, C.dark, 0.008), 0, 0.605, 0), at(box(0.3, 0.05, 0.02, C.dark), 0, 0.5, 0.41), at(box(0.1, 0.02, 0.022, C.orange), 0, 0.5, 0.412));
  [-1, 1].forEach(s => { const x = s * RV.x, xr = s * RV.rock[0], rk = [xr, RV.rock[1], RV.rock[2]], bg = [xr, RV.bog[1], RV.bog[2]];
    [RV.zf, RV.zm, RV.zr].forEach(z => body.add(at(wheel(0.125, 0.1, C.orange), x, RV.wy, z), bar([xr, RV.wy, z], [x, RV.wy, z], 0.022, C.dim, 8)));
    body.add(bar(rk, [xr, RV.wy, RV.zf], 0.026, C.mid, 10), bar(rk, bg, 0.026, C.mid, 10), bar(bg, [xr, RV.wy, RV.zm], 0.024, C.mid, 10), bar(bg, [xr, RV.wy, RV.zr], 0.024, C.mid, 10),
      at(joint(0.04, 0.06, s), xr + s * 0.01, rk[1], rk[2]), at(joint(0.034, 0.05, s), xr + s * 0.01, bg[1], bg[2])); });
  // cassone con ringhiera tubolare, e una cassetta di raccolto
  const y0 = 0.62, y1 = 0.8, zx = [[-0.22, -0.38], [0.22, -0.38], [0.22, 0.04], [-0.22, 0.04]];
  body.add(at(rbox(0.48, 0.03, 0.46, C.dim, 0.01), 0, y0 + 0.005, -0.17));
  zx.forEach(([x, z], i) => { const [x2, z2] = zx[(i + 1) % 4]; body.add(bar([x, y0, z], [x, y1, z], 0.012, C.steel, 8), bar([x, y1, z], [x2, y1, z2], 0.012, C.steel, 8), bar([x, (y0 + y1) / 2 + 0.01, z], [x2, (y0 + y1) / 2 + 0.01, z2], 0.008, C.steel, 6), at(sph(0.016, C.steel), x, y1, z)); });
  body.add(at(rbox(0.3, 0.1, 0.24, C.wood, 0.012), 0, 0.685, -0.17), ...[[-0.08, -0.22, C.orange], [0.02, -0.2, C.green], [0.09, -0.13, C.orange], [-0.05, -0.12, C.red], [0.0, -0.16, C.corn], [-0.1, -0.15, C.green]].map(([x, z, m]) => at(sph(0.045, m), x, 0.75, z)));
  body.add(at(cobotArm(0.62, [0.5, 1.5, 0.7]), ...RV.arm), bar(RV.mast, [RV.mast[0], 0.94, RV.mast[2]], 0.018, C.mid, 10), at(cyl(0.03, 0.035, 0.03, C.dim, 12), RV.mast[0], 0.615, RV.mast[2]),
    bar([0.2, 0.6, -0.36], [0.2, 0.98, -0.36], 0.006, C.dim, 6), at(sph(0.018, C.orange), 0.2, 0.98, -0.36));
  const eye = x => grp(at(cyl(0.034, 0.034, 0.03, C.dark, 16), x, 0, 0.06, PI / 2, 0, 0), at(torus(0.03, 0.008, glow), x, 0, 0.077));
  const head = grp(rbox(0.22, 0.1, 0.11, C.white, 0.035), eye(-0.052), eye(0.052), at(cyl(0.022, 0.022, 0.05, C.dim, 10), 0, -0.07, 0));
  return { body, head, glow };
}

/* ---------- le schede dei robot: scheletro, attuatori, misure per il montaggio ---------- */
const SPEC = {
  d1n0: { name: 'D1N0', make: d1n0, base: 0.27, headRest: D_HEAD, headFloor: 0.16, grip: [0.15, 0], orbit: 0.8,
    SK: { wl: [-0.15, 0.045, 0], wr: [0.15, 0.045, 0], base: [0, 0.1, 0], torso: [0, 0.42, 0], neck: [0, 0.71, 0.06], head: D_HEAD },
    LINKS: [['wl', 'base'], ['wr', 'base'], ['base', 'torso'], ['torso', 'neck'], ['neck', 'head']],
    JOINTS: [['wl', 'ruota', 0.18, 'x'], ['wr', 'ruota', 0.18, 'x'], ['base', 'att_122', 0.24, 'y'], ['torso', 'att_96', 0.2, 'y'], ['neck', 'att_76', 0.15, 'x'], ['head', 'att_53', 0.13, 'z']] },
  n3m0: { name: 'N3M0', make: n3m0, headRest: N3_HEAD, headFloor: 0.09, headFrom: [0.45, -0.35], grip: [0.12, 0], orbit: 1.3, endYaw: Math.PI * 0.75, benchYaw: Math.PI * 0.75,       // di fianco alla camera: così si legge che è lungo
    SK: { g: [0, N3.H, -0.68], a1: [0, N3.H, -0.488], a2: [0, N3.H, -0.309], a3: [0, N3.H, -0.131], c: [0, N3.H, 0.085], b3: [0, N3.H, 0.301], b2: [0, N3.H, 0.479], b1: [0, N3.H, 0.658], head: N3_HEAD,
      ta: [0.085, N3.H, -0.225], tb: [-0.085, N3.H, -0.225], tc: [0.057, N3.H - 0.066, 0.395], td: [-0.075, N3.H + 0.066, 0.395] },
    LINKS: [['g', 'a1'], ['a1', 'a2'], ['a2', 'a3'], ['a3', 'c'], ['c', 'b3'], ['b3', 'b2'], ['b2', 'b1'], ['b1', 'head'], ['a3', 'ta'], ['a3', 'tb'], ['b3', 'tc'], ['b3', 'td']],
    JOINTS: [['g', 'att_48', 0.1, 'z'], ['a1', 'att_76', 0.15, 'z'], ['a2', 'att_76', 0.15, 'z'], ['a3', 'att_76', 0.15, 'z'], ['c', 'att_96', 0.17, 'z'], ['b3', 'att_76', 0.15, 'z'], ['b2', 'att_76', 0.15, 'z'], ['b1', 'att_76', 0.15, 'z'], ['head', 'att_53', 0.13, 'z'],
      ['ta', 'att_48', 0.09, 'x'], ['tb', 'att_48', 0.09, 'x'], ['tc', 'att_48', 0.09, 'y'], ['td', 'att_48', 0.09, 'y']] },
  s3m1: { name: 'S3M1', make: s3m1, base: 0.26, headRest: [0, S3.chestY, 0], headFloor: 0.47, grip: [0.24, 0.1], orbit: 0.9,
    SK: { wl: [-0.12, 0.03, 0], wr: [0.12, 0.03, 0], base: [0, 0.09, 0], lift: [0, 0.36, 0], chest: [0, 0.72, 0], shL: [-0.2, 0.755, 0], elL: [-0.2, 0.555, 0], haL: [-0.2, 0.35, 0], shR: [0.2, 0.755, 0], elR: [0.2, 0.555, 0], haR: [0.2, 0.35, 0] },
    LINKS: [['wl', 'base'], ['wr', 'base'], ['base', 'lift'], ['lift', 'chest'], ['chest', 'shL'], ['shL', 'elL'], ['elL', 'haL'], ['chest', 'shR'], ['shR', 'elR'], ['elR', 'haR']],
    JOINTS: [['wl', 'ruota', 0.13, 'x'], ['wr', 'ruota', 0.13, 'x'], ['base', 'att_122', 0.2, 'y'], ['lift', 'att_96', 0.16, 'y'], ['chest', 'att_96', 0.16, 'z'], ['shL', 'att_76', 0.14, 'x'], ['elL', 'att_53', 0.11, 'x'], ['haL', 'att_48', 0.085, 'y'],
      ['shR', 'att_76', 0.14, 'x'], ['elR', 'att_53', 0.11, 'x'], ['haR', 'att_48', 0.085, 'y']] },
  amr: { name: null, concept: true, make: amr, base: 0.6, headRest: AMR_MOUNT, headFloor: 0, grip: [0.2, 0.3], orbit: 1.25,
    SK: { wl: [-0.34, 0.085, 0], wr: [0.34, 0.085, 0], body: [0, 0.15, 0], a0: [0, 0.264, -0.17], a1: [0.115, 0.327, -0.17], a2: [0.115, 0.688, -0.17], a3: [0.03, 0.688, 0.163], a4: [0.105, 0.61, 0.163], tool: [0.105, 0.553, 0.163] },
    LINKS: [['wl', 'body'], ['wr', 'body'], ['body', 'a0'], ['a0', 'a1'], ['a1', 'a2'], ['a2', 'a3'], ['a3', 'a4'], ['a4', 'tool']],
    JOINTS: [['wl', 'ruota', 0.2, 'x'], ['wr', 'ruota', 0.2, 'x'], ['body', 'att_122', 0.26, 'y'], ['a0', 'att_96', 0.17, 'y'], ['a1', 'att_96', 0.16, 'x'], ['a2', 'att_76', 0.14, 'x'], ['a3', 'att_53', 0.11, 'x'], ['a4', 'att_53', 0.1, 'y'], ['tool', 'att_48', 0.09, 'z']] },
  rover: { name: null, concept: true, make: rover, base: 0.66, headRest: RV.head, headFloor: 0.08, grip: [0.2, 0], orbit: 1.25,
    SK: { fl: [-RV.x, RV.wy, RV.zf], ml: [-RV.x, RV.wy, RV.zm], rl: [-RV.x, RV.wy, RV.zr], fr: [RV.x, RV.wy, RV.zf], mr: [RV.x, RV.wy, RV.zm], rr: [RV.x, RV.wy, RV.zr],
      kl: [-RV.rock[0], RV.rock[1], RV.rock[2]], kr: RV.rock, bl: [-RV.bog[0], RV.bog[1], RV.bog[2]], br: RV.bog, body: [0, 0.5, 0], mast: [-0.16, 0.74, 0.28], head: RV.head, a0: [0.12, 0.64, 0.3], a1: [0.12, 0.84, 0.4], tool: [0.12, 0.74, 0.58] },
    LINKS: [['fl', 'kl'], ['kl', 'bl'], ['bl', 'ml'], ['bl', 'rl'], ['fr', 'kr'], ['kr', 'br'], ['br', 'mr'], ['br', 'rr'], ['kl', 'body'], ['kr', 'body'], ['body', 'mast'], ['mast', 'head'], ['body', 'a0'], ['a0', 'a1'], ['a1', 'tool']],
    JOINTS: [['fl', 'ruota', 0.24, 'x'], ['ml', 'ruota', 0.24, 'x'], ['rl', 'ruota', 0.24, 'x'], ['fr', 'ruota', 0.24, 'x'], ['mr', 'ruota', 0.24, 'x'], ['rr', 'ruota', 0.24, 'x'], ['kl', 'att_76', 0.13, 'x'], ['kr', 'att_76', 0.13, 'x'], ['bl', 'att_53', 0.1, 'x'], ['br', 'att_53', 0.1, 'x'],
      ['body', 'att_122', 0.24, 'y'], ['mast', 'att_53', 0.1, 'y'], ['head', 'att_48', 0.09, 'z'], ['a0', 'att_76', 0.12, 'y'], ['a1', 'att_53', 0.1, 'x'], ['tool', 'att_48', 0.08, 'z']] },
};

/* costruisce un esemplare: corpo e testa fusi in poche mesh; own = materiali propri, per farlo comparire in dissolvenza */
/* Ogni robot è una pedina: sta sul suo piedistallo chiaro. Chi ha `base` (il raggio) viene alzato dell'altezza del piedistallo, quote dello scheletro comprese */
Object.values(SPEC).forEach(s => { if (!s.base) return;
  s.headRest = [s.headRest[0], s.headRest[1] + BASE_H, s.headRest[2]]; s.headFloor += BASE_H;
  s.SK = Object.fromEntries(Object.entries(s.SK).map(([k, p]) => [k, [p[0], p[1] + BASE_H, p[2]]])); });
export function makeRobot(id, own = false) {
  const spec = SPEC[id], r = spec.make();
  if (spec.base) { r.body.position.y += BASE_H; r.body = grp(pawnBase(spec.base), r.body); }
  const body = bake(r.body), head = bake(r.head); head.position.set(...spec.headRest);
  if (r.extra) r.extra.forEach(o => head.add(o));                     // parti che restano a sé, per cambiare espressione
  const group = grp(body, head), out = { id, spec, group, head, glow: r.glow, mats: [], mood: r.mood || (() => {}) };
  if (own) {
    const map = new Map([[r.glow, r.glow]]); r.glow.transparent = true; out.mats.push(r.glow);
    group.traverse(o => { if (o.isMesh) { if (!map.has(o.material)) { const c = o.material.clone(); c.transparent = true; map.set(o.material, c); out.mats.push(c); } o.material = map.get(o.material); } });
  }
  return out;
}
/* S3M1 al lavoro in magazzino: la stessa macchina, con la colonna telescopica che si allunga e le braccia tese in avanti. Guarda verso +z.
   set(h, hold): porta le mani alla quota h (da 0.5 a 1.06); hold = ha in mano un contenitore */
export function makeLift() {
  const glow = new THREE.MeshStandardMaterial({ color: 0x8f866c, emissive: 0xfff1d6, emissiveIntensity: 1.2, roughness: 0.5 });
  if (!CAD.s3m1) { const g = bake(s3m1Blocks().body); return { group: g, set() {}, glow }; }
  const LEN = 0.31, s1 = s3Stage(0, LEN); s1.position.y += S3.baseTop;                                       // qui i tre stadi sono lunghi uguali, per allungarsi fino agli scaffali
  const base = bake(grp(s3m1Base(), s1)), stage2 = bake(grp(s3Stage(1, LEN))), stage3 = bake(grp(s3Stage(2, LEN + 0.03)));
  const top = s3m1Top(glow, 1.32, 0.2);                               // spalle in avanti, gomiti appena piegati
  const bin = bake(grp(at(rbox(0.24, 0.15, 0.3, C.orange, 0.02), 0, 0.085, 0.585), at(box(0.1, 0.05, 0.006, C.paper), 0, 0.075, 0.737)));
  const head = grp(top, bin), inner = grp(base, stage2, stage3, head), group = grp(bake(grp(pawnBase(0.26))), inner); inner.position.y = BASE_H;
  const HAND = 0.06 + BASE_H, LO = S3.baseTop + LEN * 0.55, HI = S3.baseTop + LEN * 3 - 0.06;                         // mani rispetto alla base del busto; corsa della colonna
  const set = (h, hold = true) => { const y = Math.min(HI, Math.max(LO, h - HAND)); head.position.y = y; stage3.position.y = y - LEN; stage2.position.y = Math.max(S3.baseTop, (S3.baseTop + stage3.position.y) / 2); bin.visible = hold; };
  set(0.8, false);
  return { group, set, glow };
}
export { SPEC, cobotArm };

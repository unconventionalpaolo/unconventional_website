import * as THREE from 'three';
import { C, M, at, grp, box, rbox, cyl, sph, dome, cap, torus, lathe, bar, bake } from './kit.js?v=117';

/* ============================================================
   Pedine: statuette ferme, senza volto, ognuna sulla sua basetta tonda.
   Guardano verso +z. Niente rig: la posa è fissa.
   ============================================================ */

export const pawnBase = (r = 0.34) => lathe([[0, 0], [r + 0.02, 0], [r + 0.022, 0.028], [r, 0.062], [0, 0.062]], C.base, 40);

// un braccio in posa: [avanti, in fuori, gomito] in radianti. Restituisce spalla e mano.
function arm(side, pose, sleeve, hand = C.skin, fore = sleeve) {       // fore = materiale dell'avambraccio: la pelle, se la manica è corta
  const [fw = 0.05, out = 0.14, bend = 0.18] = pose || [];
  const sh = new THREE.Group(); sh.position.set(side * 0.2, 1.1, 0); sh.rotation.set(-fw, 0, side * out);
  const el = new THREE.Group(); el.position.y = -0.25; el.rotation.x = -bend;
  const ha = new THREE.Group(); ha.position.y = -0.235; ha.add(sph(0.047, hand));
  el.add(sph(0.05, fore), at(cap(0.044, 0.15, fore), 0, -0.11, 0), ha);
  sh.add(sph(0.064, sleeve), at(cap(0.051, 0.15, sleeve), 0, -0.125, 0), el);
  return { sh, ha };
}

/* la figura base: scarpe, gambe, busto, braccia, testa. Tutto il resto sono accessori. */
function figure(o) {
  const g = new THREE.Group(), legs = o.legs || C.suit, top = o.top || C.suit, sleeve = o.sleeve || top;
  g.add(pawnBase());
  [-1, 1].forEach(s => {
    g.add(at(rbox(0.108, 0.075, 0.2, o.shoes || C.pDark, 0.032), s * 0.085, 0.098, 0.028), at(cyl(0.06, 0.07, 0.5, legs, 14), s * 0.085, 0.385, 0));
    if (o.boots) g.add(at(cyl(0.074, 0.076, 0.2, o.boots, 14), s * 0.085, 0.235, 0));
  });
  const torso = lathe(o.torso || [[0, 0.6], [0.15, 0.6], [0.158, 0.7], [0.146, 0.82], [0.176, 1.0], [0.186, 1.08], [0.15, 1.15], [0.06, 1.185], [0, 1.185]], top, 22); torso.scale.z = o.torsoZ || 0.7; g.add(torso);
  if (o.skirt) { const c = lathe([[0, 0.36], [0.2, 0.36], [0.186, 0.62], [0.166, 0.8], [0, 0.8]], o.skirt, 22); c.scale.z = 0.74; g.add(c); }
  g.add(at(cyl(0.05, 0.055, 0.09, C.skin, 14), 0, 1.21, 0), at(sph(0.118, C.skin, 1, 1.12, 1.04), 0, 1.345, 0.006));
  if (o.hair !== null) {                                              // capelli: una calotta, senza volto sotto
    const h = dome(0.125, o.hair || C.hair); h.scale.set(1.02, 1.08, 1.08); g.add(at(h, 0, 1.36, -0.012, -0.32, 0, 0));
    if (o.bun) g.add(at(sph(0.06, o.hair || C.hair), 0, 1.47, -0.09));
  }
  const L = arm(-1, o.armL, sleeve, C.skin, o.fore || sleeve), R = arm(1, o.armR, sleeve, C.skin, o.fore || sleeve); g.add(L.sh, R.sh);
  return { g, L: L.ha, R: R.ha };
}

// accessori da tenere in mano
const tablet = (screen = true) => grp(rbox(0.19, 0.25, 0.016, C.pDark, 0.012), screen ? at(box(0.16, 0.21, 0.004, C.ledWhite), 0, 0, 0.01) : null, screen ? at(box(0.1, 0.012, 0.005, C.orange), -0.02, 0.04, 0.012) : null);
const clipboard = () => grp(rbox(0.19, 0.26, 0.014, C.woodDark, 0.01), at(box(0.165, 0.21, 0.005, C.paper), 0, -0.012, 0.009), at(box(0.07, 0.025, 0.012, C.steel), 0, -0.115, 0.012),
  ...[0.04, 0, -0.04, -0.07].map((y, i) => at(box(i % 2 ? 0.09 : 0.12, 0.008, 0.004, C.mid), i % 2 ? -0.02 : 0, y, 0.013)));
const HOLD = [0.28, 0.08, 1.28];                                    // avambraccio in avanti, per reggere qualcosa
const inHand = (hand, obj, side) => { at(obj, -side * 0.07, -0.07, 0.045, 0.12, 0, side * 0.15); hand.add(obj); };

/* ---------- i clienti: uno per mercato ---------- */
function doctor() {                                                  // sanità: camice, stetoscopio, cartella
  const f = figure({ legs: C.pNavy, top: C.coat, skirt: C.coat, hair: C.hairGrey, armR: HOLD, armL: [0.02, 0.13, 0.2] });
  inHand(f.R, clipboard(), 1);
  const st = torus(0.085, 0.011, C.pDark); st.scale.z = 0.8;
  f.g.add(at(st, 0, 1.16, 0.03, Math.PI / 2 - 0.5, 0, 0), bar([0.03, 1.1, 0.12], [0.05, 0.93, 0.13], 0.009, C.pDark, 8), at(cyl(0.024, 0.024, 0.012, C.steel, 14), 0.05, 0.92, 0.135, Math.PI / 2, 0, 0),
    at(box(0.07, 0.2, 0.012, C.pTeal), 0, 1.04, 0.118), at(rbox(0.07, 0.085, 0.014, C.coat, 0.008), -0.1, 0.72, 0.132), at(box(0.035, 0.012, 0.012, C.orange), -0.1, 0.77, 0.134));
  return f.g;
}
function captain() {                                                 // marittimo: giacca blu, berretto bianco, binocolo
  const f = figure({ legs: C.pNavy, top: C.pNavy, hair: C.hairGrey, armR: [0.1, 0.16, 0.25], armL: HOLD });
  [[-0.05, 1.02], [0.05, 1.02], [-0.05, 0.9], [0.05, 0.9]].forEach(([x, y]) => f.g.add(at(sph(0.016, C.gold), x, y, y > 1 ? 0.125 : 0.113)));
  f.g.add(at(cyl(0.142, 0.122, 0.07, C.pWhite, 22), 0, 1.475, 0), at(cyl(0.124, 0.124, 0.03, C.pNavy, 22), 0, 1.432, 0), at(cyl(0.11, 0.11, 0.012, C.pDark, 20), 0, 1.418, 0.085),
    at(sph(0.014, C.gold), 0, 1.44, 0.124), at(box(0.07, 0.06, 0.012, C.pWhite), 0, 1.13, 0.112),
    at(cyl(0.022, 0.026, 0.07, C.pDark, 12), -0.03, 0.82, 0.14, Math.PI / 2, 0, 0), at(cyl(0.022, 0.026, 0.07, C.pDark, 12), 0.03, 0.82, 0.14, Math.PI / 2, 0, 0),
    bar([-0.04, 0.84, 0.11], [-0.1, 1.14, 0.04], 0.006, C.pDark, 6), bar([0.04, 0.84, 0.11], [0.1, 1.14, 0.04], 0.006, C.pDark, 6));
  const chart = grp(cyl(0.028, 0.028, 0.34, C.paper, 12), at(cyl(0.03, 0.03, 0.03, C.orange, 12), 0, 0.08, 0)); inHand(f.L, at(chart, 0, 0, 0, Math.PI / 2, 0, 0.3), -1);
  return f.g;
}
function researcher() {                                              // ricerca: camice aperto, tablet, chignon
  const f = figure({ legs: C.pGrey, top: C.coat, skirt: C.coat, hair: C.hair, bun: true, armR: HOLD, armL: [0.05, 0.13, 0.22] });
  inHand(f.R, tablet(), 1);
  f.g.add(at(box(0.08, 0.5, 0.012, C.pTeal), 0, 0.87, 0.121), at(box(0.085, 0.24, 0.012, C.pTeal), 0, 0.5, 0.142), at(rbox(0.06, 0.08, 0.014, C.pWhite, 0.008), 0.1, 1.0, 0.118),
    at(box(0.012, 0.05, 0.012, C.orange), 0.09, 1.03, 0.127), at(box(0.012, 0.05, 0.012, C.pDark), 0.108, 1.03, 0.127),
    at(torus(0.036, 0.008, C.pDark), -0.045, 1.37, 0.118), at(torus(0.036, 0.008, C.pDark), 0.045, 1.37, 0.118));
  return f.g;
}
function manager() {                                                 // manifattura: elmetto, gilet alta visibilità, tablet
  const f = figure({ legs: C.suit, top: C.pWhite, hair: C.hair, armR: HOLD, armL: [0.04, 0.14, 0.2], shoes: C.pDark });
  inHand(f.R, tablet(), 1);
  const vest = lathe([[0, 0.66], [0.165, 0.66], [0.158, 0.82], [0.188, 1.0], [0.196, 1.08], [0.16, 1.15], [0.1, 1.16], [0, 1.16]], C.hivis, 22); vest.scale.z = 0.74; f.g.add(vest);
  [0.76, 0.9].forEach(y => { const t = torus(y > 0.8 ? 0.172 : 0.16, 0.014, C.pGrey); t.scale.y = 0.76; f.g.add(at(t, 0, y, 0, Math.PI / 2, 0, 0)); });
  f.g.add(at(box(0.05, 0.3, 0.02, C.pWhite), 0, 1.0, 0.128), at(box(0.03, 0.16, 0.024, C.orange), 0, 1.02, 0.13));
  const hat = dome(0.138, C.hivis); hat.scale.set(1, 0.92, 1.08);
  f.g.add(at(hat, 0, 1.385, 0.004), at(cyl(0.15, 0.15, 0.014, C.hivis, 24), 0, 1.388, 0.03), at(rbox(0.04, 0.03, 0.27, C.hivis, 0.012), 0, 1.5, 0));
  return f.g;
}
function farmer() {                                                  // agricoltura: cappello di paglia, salopette, forcone
  const f = figure({ legs: C.denim, top: C.shirtRed, hair: C.hair, boots: C.boot, shoes: C.boot, armR: [0.35, 0.3, 0.95], armL: [0.02, 0.16, 0.2] });
  f.g.add(at(rbox(0.21, 0.22, 0.03, C.denim, 0.012), 0, 0.92, 0.112), at(rbox(0.1, 0.07, 0.012, C.denim, 0.006), 0, 0.95, 0.13),
    bar([-0.08, 1.02, 0.11], [-0.1, 1.17, 0.02], 0.018, C.denim, 8), bar([0.08, 1.02, 0.11], [0.1, 1.17, 0.02], 0.018, C.denim, 8),
    at(sph(0.014, C.gold), -0.08, 1.02, 0.128), at(sph(0.014, C.gold), 0.08, 1.02, 0.128));
  const crown = dome(0.128, C.straw); crown.scale.set(1, 0.95, 1.05);
  f.g.add(at(cyl(0.25, 0.26, 0.016, C.straw, 28), 0, 1.415, 0, 0.06, 0, 0), at(crown, 0, 1.41, 0), at(cyl(0.13, 0.13, 0.03, C.orange, 24), 0, 1.432, 0));
  // il forcone, appoggiato sulla basetta
  const x = 0.31, z = 0.2;
  f.g.add(bar([x, 0.06, z], [x, 1.3, z], 0.013, C.woodDark, 8), at(box(0.15, 0.016, 0.016, C.steel), x, 1.3, z));
  [-0.065, -0.022, 0.022, 0.065].forEach(d => f.g.add(bar([x + d, 1.3, z], [x + d, 1.52, z], 0.007, C.steel, 6)));
  return f.g;
}
const MAKERS = { health: doctor, sea: captain, rnd: researcher, factory: manager, agri: farmer };
/* ---------- le pedine vere: statuette fatte con Meshy dalle immagini di riferimento, con la loro texture (tools/pawn_glb.py).
   Nei file: metri, guardano +Z, origine ai piedi sull'asse della basetta. Se un file manca, resta la pedina fatta a mano ---------- */
const PAWN = {}, PU = 0.85, BASE_TOP = 0.062;
const REAL = { health: 'medico', sea: 'capitano', rnd: 'ricerca', factory: 'direttore', agri: 'agricoltore' };
export function preloadPawns(loader, base = 'assets/models/pedine/') {
  const one = k => new Promise(done => loader.load(base + k + '.glb', g => {
    let mesh = null; g.scene.traverse(o => { if (o.isMesh && !mesh) mesh = o; });
    if (mesh) { const m = mesh.material; m.roughness = 0.62; m.metalness = 0; m.envMapIntensity = 0.5; PAWN[k] = { geo: mesh.geometry, mat: m }; }
    done(); }, undefined, e => { console.warn('pedina non caricata: ' + k, e); done(); }));
  return Promise.all(['unconventional', 'fatina', ...Object.values(REAL)].map(one));
}
function real(k, s = PU) { if (!PAWN[k]) return null; const m = new THREE.Mesh(PAWN[k].geo, PAWN[k].mat); m.castShadow = true; m.receiveShadow = true; m.scale.setScalar(s); m.position.y = BASE_TOP; return m; }
export const makeClient = id => { const r = real(REAL[id]); return r ? grp(pawnBase(), r) : bake((MAKERS[id] || manager)()); };

/* ---------- la pedina di Unconventional: un ragazzo sul metro e settantacinque, con la pancia. Maglietta nera con il simbolo UM, jeans,
   scarpe nere da skate con la suola bianca, barba e capelli scuri e folti come quelli della mascotte. Senza volto, come le altre pedine.
   Versione costruita a mano, in attesa di quella scolpita. ---------- */
export function makeFounder(logoUrl = 'assets/img/logo_symbol_white.png') {
  const r = real('unconventional');
  if (r) {                                                              // la statuetta vera; il simbolo UM si posa sul petto, dove un raggio da davanti incontra la maglietta
    const g = grp(pawnBase(), r); g.updateMatrixWorld(true);
    const hit = new THREE.Raycaster(new THREE.Vector3(0, BASE_TOP + 1.75 * PU * 0.755, 2), new THREE.Vector3(0, 0, -1)).intersectObject(r)[0];
    if (hit) {
      const tex = new THREE.TextureLoader().load(logoUrl); tex.colorSpace = THREE.SRGBColorSpace;
      const logo = new THREE.Mesh(new THREE.PlaneGeometry(0.085, 0.085), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 }));
      const n = hit.face.normal.clone().transformDirection(r.matrixWorld); logo.position.copy(hit.point).addScaledVector(n, 0.004); logo.lookAt(hit.point.clone().add(n)); g.add(logo);
    }
    return g;
  }
  const tee = M(0x1b1a19, { roughness: 0.6, grain: 0.05 });
  const f = figure({ legs: C.denim, top: tee, fore: C.skin, shoes: tee, hair: C.hair, torsoZ: 0.8, armR: [0.12, 0.17, 0.4], armL: [0.03, 0.18, 0.22],
    torso: [[0, 0.6], [0.165, 0.6], [0.19, 0.7], [0.2, 0.84], [0.192, 0.98], [0.19, 1.08], [0.155, 1.15], [0.06, 1.185], [0, 1.185]] });
  const g = f.g;
  g.add(at(sph(0.19, tee, 0.98, 0.92, 0.9), 0, 0.83, 0.05));                                             // la pancia, sotto la maglietta
  [-1, 1].forEach(s => g.add(at(cyl(0.064, 0.074, 0.035, C.pNavy, 14), s * 0.085, 0.155, 0),             // risvolto dei jeans
    at(rbox(0.116, 0.026, 0.208, C.pWhite, 0.01), s * 0.085, 0.073, 0.028), at(box(0.005, 0.014, 0.11, C.pWhite), s * 0.141, 0.108, 0.03), at(rbox(0.06, 0.012, 0.07, C.pWhite, 0.004), s * 0.085, 0.138, 0.06)));       // suola bianca, riga sul fianco, lacci
  g.add(at(sph(0.113, C.hair, 1.03, 0.5, 1.0), 0, 1.258, 0.024), at(rbox(0.09, 0.02, 0.028, C.hair, 0.009), 0, 1.318, 0.116),       // barba piena e baffi: coprono solo mento e guance
    at(rbox(0.03, 0.1, 0.05, C.hair, 0.012), -0.112, 1.33, 0.0), at(rbox(0.03, 0.1, 0.05, C.hair, 0.012), 0.112, 1.33, 0.0));       // basette, che uniscono barba e capelli
  [[0, 1.475, 0.02, 0.062], [-0.07, 1.455, 0.03, 0.056], [0.07, 1.455, 0.03, 0.056], [0, 1.465, -0.07, 0.06], [-0.085, 1.43, -0.05, 0.052], [0.085, 1.43, -0.05, 0.052], [-0.045, 1.47, -0.03, 0.055], [0.045, 1.47, -0.03, 0.055]]
    .forEach(([x, y, z, q]) => g.add(at(sph(q, C.hair), x, y, z)));                                      // i ricci
  const out = bake(g);
  const tex = new THREE.TextureLoader().load(logoUrl); tex.colorSpace = THREE.SRGBColorSpace;            // il simbolo UM stampato sul petto
  const logo = new THREE.Mesh(new THREE.PlaneGeometry(0.115, 0.115), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 }));
  logo.position.set(0, 1.055, 0.16); logo.rotation.x = -0.1; out.add(logo);
  return out;
}

/* ---------- la mascotte: il modello 3D vero, su basetta; una sagoma semplice finché non è caricato. Non è più usata nella storia: resta qui se serve ---------- */
export function makeMascot(loader, url) {
  const g = new THREE.Group(); g.add(pawnBase());
  const stand = grp(at(cyl(0.1, 0.11, 0.3, C.pWhite), -0.12, 0.2, 0), at(cyl(0.1, 0.11, 0.3, C.pWhite), 0.12, 0.2, 0), at(sph(0.34, C.pOrange, 1, 1.05, 0.92), 0, 0.64, 0), at(sph(0.21, C.pWhite), 0, 1.13, 0), at(sph(0.2, C.pDark, 1.02, 0.7, 0.95), 0, 1.03, 0.04));
  g.add(stand);
  if (loader) loader.load(url, gl => {
    const m = gl.scene; let geo = false;
    m.traverse(o => { if (o.isMesh) { geo = true; o.castShadow = true; o.receiveShadow = true; if (o.material) { o.material.roughness = 0.55; o.material.metalness = 0; } } });
    if (!geo) return;
    const bb = new THREE.Box3().setFromObject(m), s = 1.26 / (bb.max.y - bb.min.y);
    m.scale.setScalar(s); m.position.set(-(bb.min.x + bb.max.x) / 2 * s, 0.06 - bb.min.y * s, -(bb.min.z + bb.max.z) / 2 * s);
    g.remove(stand); g.add(m);
  }, undefined, e => console.warn('mascotte non caricata, resta la sagoma', e));
  return g;
}

/* ---------- la fatina: pedina su asta trasparente ---------- */
export function makeFairy() {
  const rf = real('fatina', 1.0);
  if (rf) {                                                             // la statuetta vera, in cima all'asta trasparente; la stella della bacchetta e' il punto piu' in alto a destra
    rf.position.y = 1.42; const p = PAWN.fatina.geo.attributes.position; let best = -1e9, bi = 0;
    for (let i = 0; i < p.count; i++) { const q = p.getX(i) + p.getY(i); if (q > best) { best = q; bi = i; } }
    const star = new THREE.Object3D(); star.position.set(p.getX(bi), 1.42 + p.getY(bi), p.getZ(bi));
    const g = grp(pawnBase(0.2), at(cyl(0.014, 0.014, 1.36, C.rod, 10), 0, 0.74, 0), rf, star); g.userData.star = star; return g;
  }
  const wingMat = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, side: THREE.DoubleSide, roughness: 0.3 });
  const wing = (s, big) => { const w = new THREE.Mesh(new THREE.CircleGeometry(big ? 0.17 : 0.11, 20), wingMat); w.scale.set(0.62, 1.25, 1); w.position.set(s * (big ? 0.14 : 0.1), big ? 1.74 : 1.56, -0.08); w.rotation.set(0, s * 0.55, s * (big ? -0.35 : 0.5)); return w; };
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.05), new THREE.MeshBasicMaterial({ color: 0xffc27a })); star.position.set(0.27, 1.8, 0.14);
  const dress = lathe([[0, 1.4], [0.14, 1.4], [0.1, 1.52], [0.055, 1.66], [0.06, 1.7], [0, 1.72]], C.pWhite, 18);
  const g = grp(pawnBase(0.2), at(cyl(0.014, 0.014, 1.36, C.rod, 10), 0, 0.74, 0), dress,
    at(cyl(0.062, 0.062, 0.02, C.pOrange, 16), 0, 1.6, 0), at(sph(0.082, C.skin), 0, 1.79, 0), (() => { const h = dome(0.088, C.gold); h.scale.set(1.02, 1.05, 1.08); return at(h, 0, 1.8, -0.01, -0.3, 0, 0); })(), at(sph(0.04, C.gold), 0, 1.89, -0.04),
    wing(1, true), wing(-1, true), wing(1, false), wing(-1, false),
    bar([0.07, 1.64, 0.02], [0.16, 1.7, 0.08], 0.02, C.skin, 8), bar([0.16, 1.7, 0.08], [0.27, 1.8, 0.14], 0.007, C.pDark, 6), bar([-0.07, 1.64, 0.02], [-0.12, 1.52, 0.05], 0.02, C.skin, 8), star);
  g.userData.star = star; return g;
}

/* ---------- la nuvola: anche lei una pedina, su asta trasparente ---------- */
/* la nuvola del cloud: una di quelle di carta dell'apertura (disegnata a matita e ritagliata), in piedi su un'asta trasparente con la sua basetta.
   Sono due sagome una dietro l'altra, come nel banco di nuvole; guardano la camera */
export function makeCloud() {
  const g = grp(pawnBase(0.3), at(cyl(0.018, 0.018, 2.72, C.rod, 10), 0, 1.42, 0));
  const sheet = (file, w, ratio, x, y, back, flip) => {
    const tex = new THREE.TextureLoader().load('assets/img/nuvole/' + file); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / ratio), new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide }));
    m.rotation.y = Math.PI / 4; m.position.set(x - back * 0.7071, y, -x * 0 - back * 0.7071); if (flip) m.scale.x = -1; m.castShadow = true; return m;
  };
  g.add(sheet('n3.webp', 1.25, 653 / 472, 0.42, 3.28, 0.16, true), sheet('n2.webp', 1.75, 890 / 726, 0, 3.0, 0, false));
  return g;
}

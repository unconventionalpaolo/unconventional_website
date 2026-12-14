import * as THREE from 'three';
import { C, at, grp, box, rbox, cyl, sph, sphLo, dome, cap, torus, lathe, bar, tube, slab, bake } from './kit.js?v=101';
import { cobotArm, mobileCobot } from './robots.js?v=101';

/* ============================================================
   Oggetti di scena a dettaglio medio, e gli ambienti:
   - un ambiente per mercato, in due versioni: 'meet' (l'incontro) e 'work' (dove il robot va a lavorare)
   - lo studio di progettazione e la dark factory
   Niente pavimenti né muri. Ogni oggetto ha l'origine a terra, al centro.
   Verso la camera: +x e +z. Dietro: -x (sinistra) e -z (destra).
   ============================================================ */

const PI = Math.PI;
const rng = seed => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const P = (o, x, z, ry = 0, s = 1) => { o.position.x = x; o.position.z = z; o.rotation.y = ry; if (s !== 1) o.scale.multiplyScalar(s); return o; };
const up = (o, y) => { o.position.y += y; return o; };

/* ---------- oggetti generici ---------- */
function cardbox(w = 0.34, h = 0.26, d = 0.3, label = true) {
  return grp(at(rbox(w, h, d, C.card, 0.012), 0, h / 2, 0), at(box(w * 0.2, 0.005, d + 0.006, C.tape), 0, h, 0), at(box(w * 0.2, h * 0.34, 0.005, C.tape), 0, h * 0.84, d / 2 + 0.001), at(box(w * 0.2, h * 0.34, 0.005, C.tape), 0, h * 0.84, -d / 2 - 0.001),
    label ? at(box(w * 0.3, h * 0.26, 0.005, C.paper), -w * 0.26, h * 0.42, d / 2 + 0.002) : null, label ? at(box(w * 0.16, h * 0.05, 0.006, C.orange), -w * 0.3, h * 0.48, d / 2 + 0.004) : null);
}
function crate(w = 0.4, h = 0.28, d = 0.32, mat = C.wood) {
  const g = grp(at(box(w - 0.03, h - 0.03, d - 0.03, C.woodDark), 0, h / 2, 0));
  [0.17, 0.5, 0.83].forEach(k => g.add(at(box(w, h * 0.24, 0.016, mat), 0, h * k, d / 2), at(box(w, h * 0.24, 0.016, mat), 0, h * k, -d / 2), at(box(0.016, h * 0.24, d, mat), w / 2, h * k, 0), at(box(0.016, h * 0.24, d, mat), -w / 2, h * k, 0)));
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b]) => g.add(at(box(0.03, h, 0.03, mat), a * (w / 2 - 0.005), h / 2, b * (d / 2 - 0.005))));
  return g;
}
function produce(w = 0.4, h = 0.2, d = 0.32, mats = [C.orange, C.green, C.red, C.corn]) {
  const g = crate(w, h, d), r = rng(7 + mats.length * 13 + Math.round(w * 100));
  for (let i = 0; i < 9; i++) g.add(at(sph(0.05, mats[i % mats.length]), (r() - 0.5) * (w - 0.14), h + 0.005 + r() * 0.02, (r() - 0.5) * (d - 0.14)));
  return g;
}
function palletOld() {
  const g = new THREE.Group(), w = 0.95, d = 0.66;
  [-0.4, 0, 0.4].forEach(x => g.add(at(box(0.09, 0.06, d, C.woodDark), x, 0.03, 0)));
  [-0.29, -0.145, 0, 0.145, 0.29].forEach(z => g.add(at(box(w, 0.022, 0.1, C.wood), 0, 0.072, z)));
  return g;
}
function palletLoad(seed = 3, layers = 2) {
  const g = pallet(), r = rng(seed);
  for (let l = 0; l < layers; l++) [[-0.23, -0.16], [0.23, -0.16], [-0.23, 0.16], [0.23, 0.16]].forEach(([x, z], i) => { if (l === layers - 1 && layers > 1 && i === 1) return; g.add(P(up(cardbox(0.42, 0.26, 0.3), 0.084 + l * 0.262), x + (r() - 0.5) * 0.02, z + (r() - 0.5) * 0.02, (r() - 0.5) * 0.08)); });
  return g;
}
function drum(mat = C.blue) { return grp(at(cyl(0.2, 0.2, 0.56, mat, 22), 0, 0.28, 0), at(torus(0.203, 0.012, mat), 0, 0.19, 0, PI / 2, 0, 0), at(torus(0.203, 0.012, mat), 0, 0.38, 0, PI / 2, 0, 0), at(cyl(0.19, 0.19, 0.012, C.steel, 22), 0, 0.565, 0), at(cyl(0.03, 0.03, 0.02, C.dark, 10), 0.1, 0.575, 0.04)); }
function barrel() { return grp(lathe([[0, 0], [0.17, 0], [0.205, 0.14], [0.215, 0.29], [0.205, 0.44], [0.17, 0.58], [0, 0.58]], C.wood, 20), ...[0.1, 0.29, 0.48].map(y => at(torus(y === 0.29 ? 0.217 : 0.2, 0.011, C.dim), 0, y, 0, PI / 2, 0, 0))); }
function cone() { return grp(at(rbox(0.22, 0.025, 0.22, C.dark, 0.01), 0, 0.012, 0), at(cyl(0.02, 0.085, 0.3, C.orange, 16), 0, 0.175, 0), at(cyl(0.041, 0.058, 0.08, C.white, 16), 0, 0.2, 0)); }
function plantOld(kind = 0, s = 1) {
  const g = grp(lathe([[0, 0], [0.13, 0], [0.17, 0.26], [0.185, 0.3], [0.15, 0.3], [0, 0.28]], kind === 2 ? C.white : C.orange, 18)), r = rng(11 + kind * 5);
  if (kind === 0) { g.add(at(cyl(0.018, 0.022, 0.4, C.woodDark, 8), 0, 0.48, 0)); [[0, 0.86, 0, 0.27], [0.17, 0.74, 0.07, 0.2], [-0.16, 0.78, -0.05, 0.21], [0.03, 0.72, -0.17, 0.18], [-0.04, 1.06, 0.03, 0.19], [-0.02, 0.7, 0.18, 0.17]].forEach(([x, y, z, q]) => g.add(at(sph(q, y > 0.8 ? C.green : C.greenDark), x, y, z))); }
  if (kind === 1) for (let i = 0; i < 9; i++) { const a = i * 2.4, l = 0.3 + r() * 0.18, h = 0.45 + r() * 0.5, t = 0.5 + r() * 0.5; g.add(bar([0, 0.28, 0], [Math.cos(a) * l * 0.55, h, Math.sin(a) * l * 0.55], 0.01, C.greenDark, 6)); const leaf = sph(0.13, i % 2 ? C.green : C.leaf, 1.15, 0.1, 0.72); g.add(at(leaf, Math.cos(a) * l * 0.75, h + 0.02, Math.sin(a) * l * 0.75, 0, -a, t - 0.5)); }
  if (kind === 2) for (let i = 0; i < 7; i++) { const a = i * 0.9, q = 0.03 + r() * 0.06, h = 0.5 + r() * 0.45; const blade = cyl(0.008, 0.035, h, i % 2 ? C.greenDark : C.green, 6); blade.scale.z = 0.4; g.add(at(blade, Math.cos(a) * q, 0.28 + h / 2, Math.sin(a) * q, Math.sin(a) * 0.16, a, -Math.cos(a) * 0.16)); }
  g.scale.setScalar(s); return g;
}
function floorLamp() { return grp(at(cyl(0.16, 0.17, 0.03, C.dark, 20), 0, 0.015, 0), at(cyl(0.014, 0.014, 1.35, C.steel, 8), 0, 0.7, 0), at(cyl(0.11, 0.2, 0.26, C.cream, 20), 0, 1.47, 0), at(sph(0.06, C.ledWhite), 0, 1.4, 0)); }
function lampPost() { return grp(at(cyl(0.06, 0.08, 0.16, C.dim, 12), 0, 0.08, 0), at(cyl(0.022, 0.03, 1.9, C.dim, 10), 0, 1.05, 0), bar([0, 1.98, 0], [0.3, 2.06, 0], 0.018, C.dim, 8), at(rbox(0.2, 0.05, 0.1, C.dim, 0.02), 0.36, 2.05, 0), at(box(0.15, 0.012, 0.07, C.ledWhite), 0.36, 2.02, 0)); }
function stool() { const g = grp(at(cyl(0.15, 0.15, 0.04, C.wood, 20), 0, 0.56, 0), at(torus(0.12, 0.008, C.steel), 0, 0.22, 0, PI / 2, 0, 0)); [0, 1, 2, 3].forEach(i => { const a = i * PI / 2 + 0.4; g.add(bar([Math.cos(a) * 0.1, 0.55, Math.sin(a) * 0.1], [Math.cos(a) * 0.15, 0, Math.sin(a) * 0.15], 0.012, C.steel, 6)); }); return g; }
function cableReel() { return P(grp(at(cyl(0.3, 0.3, 0.03, C.wood, 24), 0, 0.3, -0.13, PI / 2, 0, 0), at(cyl(0.3, 0.3, 0.03, C.wood, 24), 0, 0.3, 0.13, PI / 2, 0, 0), at(cyl(0.2, 0.2, 0.24, C.orange, 20), 0, 0.3, 0, PI / 2, 0, 0), at(cyl(0.05, 0.05, 0.3, C.woodDark, 10), 0, 0.3, 0, PI / 2, 0, 0)), 0, 0); }
function bookshelf(w = 1.4, h = 1.7, seed = 5) {
  const g = grp(at(box(0.04, h, 0.3, C.wood), -w / 2, h / 2, 0), at(box(0.04, h, 0.3, C.wood), w / 2, h / 2, 0), at(box(w, h, 0.015, C.woodDark), 0, h / 2, -0.142)), r = rng(seed), n = 4, mats = [C.blue, C.red, C.cream, C.green, C.orange, C.navy, C.mid, C.yellow];
  for (let l = 0; l <= n; l++) g.add(at(box(w, 0.035, 0.3, C.wood), 0, 0.06 + l * (h - 0.08) / n, 0));
  for (let l = 0; l < n; l++) { const y = 0.078 + l * (h - 0.08) / n; let x = -w / 2 + 0.05;
    while (x < w / 2 - 0.1) { const k = r();
      if (k < 0.12) { g.add(at(lathe([[0, 0], [0.04, 0], [0.06, 0.08], [0.035, 0.16], [0.045, 0.18], [0, 0.18]], C.white, 12), x + 0.07, y, 0.02)); x += 0.16; }
      else if (k < 0.2) { x += 0.1; }
      else { const bw = 0.035 + r() * 0.035, bh = 0.2 + r() * 0.12; g.add(at(rbox(bw, bh, 0.2, mats[Math.floor(r() * mats.length)], 0.006), x + bw / 2, y + bh / 2, 0.02, 0, 0, r() < 0.1 ? 0.15 : 0)); x += bw + 0.004; } } }
  return g;
}

/* ---------- manifattura ---------- */
function rack(len = 2.4, h = 1.8, seed = 2) {
  const g = new THREE.Group(), d = 0.52, r = rng(seed), lv = [0.12, 0.7, 1.28];
  [-len / 2, len / 2].forEach(x => [-d / 2, d / 2].forEach(z => g.add(at(box(0.05, h, 0.05, C.blue), x, h / 2, z))));
  [-len / 2, len / 2].forEach(x => { g.add(bar([x, 0.2, -d / 2], [x, 0.75, d / 2], 0.012, C.blue, 6), bar([x, 0.75, d / 2], [x, 1.3, -d / 2], 0.012, C.blue, 6), bar([x, 1.3, -d / 2], [x, h - 0.05, d / 2], 0.012, C.blue, 6)); });
  lv.forEach(y => { g.add(at(box(len, 0.07, 0.035, C.orange), 0, y, d / 2), at(box(len, 0.07, 0.035, C.orange), 0, y, -d / 2), at(box(len - 0.06, 0.02, d - 0.04, C.wood), 0, y + 0.04, 0));
    let x = -len / 2 + 0.12;
    while (x < len / 2 - 0.3) { const k = r(), w = 0.3 + r() * 0.16, bh = 0.2 + r() * 0.16;
      if (k < 0.18) { x += 0.2; continue; }
      g.add(P(up(cardbox(w, bh, 0.34, r() < 0.7), y + 0.05), x + w / 2, (r() - 0.5) * 0.06, (r() - 0.5) * 0.1));
      if (k > 0.72 && bh < 0.3) g.add(P(up(cardbox(w * 0.8, 0.16, 0.28, false), y + 0.05 + bh + 0.002), x + w / 2, (r() - 0.5) * 0.04, (r() - 0.5) * 0.3));
      x += w + 0.03 + r() * 0.05; } });
  return g;
}
function conveyor(len = 2.0, boxes = 2) {
  const g = grp(at(rbox(len, 0.07, 0.04, C.steel, 0.012), 0, 0.5, 0.24), at(rbox(len, 0.07, 0.04, C.steel, 0.012), 0, 0.5, -0.24), at(box(len - 0.04, 0.012, 0.46, C.rubber), 0, 0.522, 0), at(box(len * 0.5, 0.02, 0.02, C.orange), 0, 0.5, 0.262));
  for (let x = -len / 2 + 0.06; x < len / 2; x += 0.11) g.add(at(cyl(0.022, 0.022, 0.44, C.grey, 8), x, 0.51, 0, PI / 2, 0, 0));
  [-len / 2 + 0.15, len / 2 - 0.15].forEach(x => [-0.22, 0.22].forEach(z => g.add(at(box(0.04, 0.48, 0.04, C.dim), x, 0.24, z)), g.add(at(box(0.04, 0.03, 0.44, C.dim), x, 0.16, 0))));
  for (let i = 0; i < boxes; i++) g.add(P(up(cardbox(0.3, 0.22, 0.28), 0.53), -len / 2 + 0.4 + i * (len - 0.8) / Math.max(1, boxes - 1), 0, 0.08 * (i % 2 ? 1 : -1)));
  return g;
}
function palletJackOld() { return grp(at(rbox(0.1, 0.035, 0.78, C.orange, 0.012), -0.13, 0.05, 0.1), at(rbox(0.1, 0.035, 0.78, C.orange, 0.012), 0.13, 0.05, 0.1), at(rbox(0.38, 0.2, 0.14, C.orange, 0.03), 0, 0.13, -0.33), at(cyl(0.06, 0.06, 0.06, C.dark, 12), 0, 0.06, -0.4, 0, 0, PI / 2),
  bar([0, 0.2, -0.35], [0, 0.78, -0.56], 0.018, C.dim, 8), at(torus(0.07, 0.014, C.dark), 0, 0.82, -0.575, 0.35, 0, 0), at(cyl(0.025, 0.025, 0.07, C.dark, 8), -0.13, 0.03, 0.44, 0, 0, PI / 2), at(cyl(0.025, 0.025, 0.07, C.dark, 8), 0.13, 0.03, 0.44, 0, 0, PI / 2)); }
function extinguisher() { return grp(at(cyl(0.065, 0.065, 0.32, C.red, 14), 0, 0.17, 0), at(dome(0.065, C.red), 0, 0.33, 0), at(cyl(0.02, 0.02, 0.06, C.dark, 8), 0, 0.41, 0), at(box(0.1, 0.018, 0.025, C.dark), 0.03, 0.445, 0), tube([[0, 0.42, 0.02], [0.02, 0.36, 0.08], [0.03, 0.22, 0.085]], 0.01, C.dark), at(box(0.09, 0.08, 0.004, C.paper), 0, 0.2, 0.066)); }
function binRack(len = 1.8, h = 1.7, seed = 4) {
  const g = new THREE.Group(), d = 0.42, r = rng(seed), mats = [C.orange, C.grey, C.blue, C.grey, C.yellow, C.mid];
  [-len / 2, len / 2].forEach(x => [-d / 2, d / 2].forEach(z => g.add(at(box(0.04, h, 0.04, C.dim), x, h / 2, z))));
  [0.25, 0.62, 0.99, 1.36].forEach(y => { g.add(at(box(len, 0.03, d, C.steel), 0, y, 0), at(box(len - 0.1, 0.012, 0.014, C.ledWhite), 0, y + 0.34, d / 2 - 0.02));
    for (let x = -len / 2 + 0.16; x < len / 2 - 0.1; x += 0.25) { if (r() < 0.12) continue; const m = mats[Math.floor(r() * mats.length)]; g.add(at(rbox(0.21, 0.15, 0.32, m, 0.02), x, y + 0.09, 0), at(box(0.16, 0.03, 0.02, C.dark), x, y + 0.14, 0.158), at(box(0.1, 0.05, 0.006, C.paper), x, y + 0.07, 0.162)); } });
  g.add(at(box(len, 0.03, d, C.dim), 0, h, 0));
  return g;
}
function toolTrolley() { const g = grp(at(rbox(0.6, 0.62, 0.4, C.red, 0.03), 0, 0.42, 0), at(rbox(0.64, 0.03, 0.44, C.dark, 0.01), 0, 0.745, 0), bar([-0.3, 0.72, -0.22], [-0.36, 0.82, -0.22], 0.012, C.steel, 6), bar([-0.3, 0.72, 0.22], [-0.36, 0.82, 0.22], 0.012, C.steel, 6), bar([-0.36, 0.82, -0.22], [-0.36, 0.82, 0.22], 0.014, C.steel, 6));
  [0.22, 0.36, 0.5, 0.62].forEach(y => g.add(at(box(0.54, 0.1, 0.01, C.dark), 0, y, 0.2), at(box(0.2, 0.014, 0.02, C.steel), 0, y + 0.02, 0.208)));
  [[-0.24, -0.15], [0.24, -0.15], [-0.24, 0.15], [0.24, 0.15]].forEach(([x, z]) => g.add(at(cyl(0.05, 0.05, 0.04, C.dark, 12), x, 0.05, z, PI / 2, 0, 0)));
  g.add(at(rbox(0.2, 0.05, 0.1, C.orange, 0.015), -0.1, 0.785, 0.05, 0, 0.3, 0), bar([0.05, 0.77, -0.1], [0.25, 0.77, 0.08], 0.012, C.steel, 6), at(cyl(0.035, 0.035, 0.03, C.steel, 6), 0.26, 0.775, 0.09));
  return g; }
function signalTower() { return grp(at(cyl(0.05, 0.06, 0.03, C.dark, 12), 0, 0.015, 0), at(cyl(0.012, 0.012, 0.34, C.steel, 8), 0, 0.2, 0), at(cyl(0.04, 0.04, 0.08, C.red, 14), 0, 0.41, 0), at(cyl(0.04, 0.04, 0.08, C.ledOrange, 14), 0, 0.5, 0), at(cyl(0.04, 0.04, 0.08, C.ledGreen, 14), 0, 0.59, 0), at(dome(0.04, C.dark), 0, 0.63, 0)); }
function lightPost() { return grp(at(rbox(0.16, 0.03, 0.16, C.dark, 0.01), 0, 0.015, 0), at(rbox(0.07, 1.25, 0.07, C.yellow, 0.015), 0, 0.65, 0), at(box(0.02, 1.0, 0.075, C.ledOrange), 0, 0.68, 0), at(box(0.075, 1.0, 0.02, C.ledOrange), 0, 0.68, 0)); }
function cabinet() { return grp(at(rbox(0.62, 1.45, 0.36, C.grey, 0.02), 0, 0.725, 0), at(box(0.005, 1.3, 0.005, C.dim), 0, 0.73, 0.182), at(box(0.02, 0.12, 0.02, C.dark), 0.05, 0.75, 0.19), at(rbox(0.2, 0.13, 0.01, C.screen, 0.005), -0.15, 1.2, 0.182), at(box(0.14, 0.012, 0.004, C.ledOrange), -0.15, 1.22, 0.19), at(box(0.09, 0.012, 0.004, C.ledWhite), -0.17, 1.19, 0.19),
  ...[0, 1, 2].map(i => at(cyl(0.018, 0.018, 0.012, i ? C.ledGreen : C.ledOrange, 10), -0.21 + i * 0.06, 1.06, 0.186, PI / 2, 0, 0)), at(box(0.4, 0.06, 0.004, C.yellow), 0.0, 0.3, 0.182), at(cyl(0.03, 0.03, 0.03, C.red, 12), 0.2, 1.2, 0.19, PI / 2, 0, 0)); }
function partsCart() { const g = grp(at(rbox(0.7, 0.03, 0.45, C.steel, 0.01), 0, 0.5, 0), at(rbox(0.7, 0.03, 0.45, C.steel, 0.01), 0, 0.16, 0));
  [[-0.32, -0.2], [0.32, -0.2], [-0.32, 0.2], [0.32, 0.2]].forEach(([x, z]) => g.add(at(box(0.03, 0.5, 0.03, C.dim), x, 0.27, z), at(cyl(0.04, 0.04, 0.03, C.dark, 10), x, 0.04, z, PI / 2, 0, 0)));
  [[-0.2, 0.09, 0.1], [0.02, 0.075, -0.06], [0.22, 0.06, 0.1], [0.2, 0.05, -0.12]].forEach(([x, q, z]) => g.add(at(cyl(q, q, q * 0.9, C.white, 18), x, 0.515 + q * 0.45, z), at(cyl(q * 0.6, q * 0.6, 0.012, C.orange, 14), x, 0.52 + q * 0.9, z)));
  g.add(P(up(cardbox(0.3, 0.2, 0.26), 0.175), -0.12, 0, 0.1), at(cyl(0.11, 0.11, 0.07, C.rubber, 16), 0.2, 0.21, 0)); return g; }

/* ---------- agricoltura ---------- */
function cornStalk(h, r) {
  const g = grp(at(cyl(0.014, 0.02, h, C.greenDark, 6), 0, h / 2, 0), at(cyl(0.004, 0.012, 0.16, C.straw, 5), 0, h + 0.07, 0));
  for (let i = 0; i < 5; i++) { const a = r() * 6.28, y = h * (0.25 + i * 0.15), l = 0.17 + r() * 0.08; const leaf = sphLo(0.1, i % 2 ? C.green : C.leaf, l / 0.1, 0.1, 0.36); g.add(at(leaf, Math.cos(a) * l * 0.8, y + 0.04, -Math.sin(a) * l * 0.8, 0, a, 0.5)); }
  const a = r() * 6.28; g.add(at(cyl(0.02, 0.034, 0.16, C.corn, 7), Math.cos(a) * 0.045, h * 0.56, Math.sin(a) * 0.045, Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3), at(cyl(0.032, 0.016, 0.09, C.leaf, 6), Math.cos(a) * 0.035, h * 0.56 - 0.07, Math.sin(a) * 0.035));
  return g;
}
function cornField(x0, x1, z0, z1, seed = 9, sx = 0.5, sz = 0.42) {
  const g = new THREE.Group(), r = rng(seed);
  for (let x = x0; x <= x1 + 0.001; x += sx) { g.add(at(rbox(0.3, 0.1, z1 - z0 + 0.4, C.soil, 0.045), x, 0.035, (z0 + z1) / 2));
    for (let z = z0; z <= z1 + 0.001; z += sz) g.add(P(cornStalk(1.2 + r() * 0.4, r), x + (r() - 0.5) * 0.08, z + (r() - 0.5) * 0.1, r() * 6)); }
  return g;
}
function fence(len = 2.4) {
  const g = new THREE.Group(), n = Math.round(len / 0.62), st = len / n;
  for (let i = 0; i <= n; i++) g.add(at(rbox(0.07, 0.62 + (i % 2) * 0.03, 0.07, C.woodDark, 0.015), -len / 2 + i * st, 0.31, 0, 0, 0, (i % 3 - 1) * 0.02));
  [0.22, 0.46].forEach((y, k) => { for (let i = 0; i < n; i++) g.add(at(rbox(st + 0.06, 0.07, 0.025, C.wood, 0.01), -len / 2 + (i + 0.5) * st, y + ((i + k) % 2) * 0.012, 0.045, 0, 0, ((i + k) % 2 - 0.5) * 0.03)); });
  return g;
}
function bigWheel(r, w, hub) { const tyre = lathe([[r * 0.6, -w / 2], [r * 0.94, -w / 2], [r, -w * 0.3], [r, w * 0.3], [r * 0.94, w / 2], [r * 0.6, w / 2]], C.rubber, 24), inner = grp(tyre, cyl(r * 0.63, r * 0.63, w * 0.7, hub, 20), cyl(r * 0.18, r * 0.18, w * 1.1, C.dim, 10));
  for (let i = 0; i < 12; i++) { const a = i * PI / 6; inner.add(at(box(r * 0.1, w * 1.02, r * 0.14, C.rubber), Math.cos(a) * r * 0.99, 0, Math.sin(a) * r * 0.99, 0, -a, 0)); }
  inner.rotation.z = PI / 2; return grp(inner); }
function tractorOld() {                                                  // trattore d'epoca, rosso. Muso verso +z
  const g = grp(at(rbox(0.36, 0.3, 0.78, C.red, 0.06), 0, 0.62, 0.34), at(rbox(0.3, 0.2, 0.5, C.dim, 0.03), 0, 0.42, 0.3), at(rbox(0.3, 0.24, 0.03, C.dark, 0.01), 0, 0.62, 0.735),
    ...[0.55, 0.62, 0.69].map(y => at(box(0.24, 0.018, 0.012, C.steel), 0, y, 0.752)), at(sph(0.045, C.ledWhite), -0.13, 0.76, 0.7), at(sph(0.045, C.ledWhite), 0.13, 0.76, 0.7),
    at(rbox(0.5, 0.16, 0.5, C.red, 0.04), 0, 0.46, -0.32), at(rbox(0.3, 0.06, 0.3, C.dark, 0.03), 0, 0.64, -0.36), at(rbox(0.3, 0.26, 0.05, C.dark, 0.025), 0, 0.78, -0.52, -0.2, 0, 0),
    bar([0, 0.72, 0.02], [0, 0.98, -0.16], 0.014, C.dim, 8), at(torus(0.11, 0.014, C.dark), 0, 1.0, -0.17, PI / 2 - 0.6, 0, 0),
    at(cyl(0.025, 0.025, 0.5, C.dim, 10), 0.1, 1.0, 0.5), at(cyl(0.035, 0.035, 0.06, C.dark, 10), 0.1, 1.27, 0.5), at(cyl(0.03, 0.03, 0.72, C.dim, 8), 0, 0.2, 0.52, 0, 0, PI / 2), at(cyl(0.035, 0.035, 0.9, C.dim, 8), 0, 0.38, -0.34, 0, 0, PI / 2),
    at(bigWheel(0.38, 0.17, C.red), -0.42, 0.38, -0.34), at(bigWheel(0.38, 0.17, C.red), 0.42, 0.38, -0.34), at(bigWheel(0.2, 0.1, C.red), -0.34, 0.2, 0.52), at(bigWheel(0.2, 0.1, C.red), 0.34, 0.2, 0.52),
    at(rbox(0.2, 0.03, 0.5, C.red, 0.012), -0.42, 0.8, -0.34), at(rbox(0.2, 0.03, 0.5, C.red, 0.012), 0.42, 0.8, -0.34), at(rbox(0.2, 0.2, 0.03, C.red, 0.012), -0.42, 0.7, -0.1, 0.5, 0, 0), at(rbox(0.2, 0.2, 0.03, C.red, 0.012), 0.42, 0.7, -0.1, 0.5, 0, 0),
    at(rbox(0.1, 0.06, 0.1, C.dim, 0.02), 0, 0.3, -0.62));
  return g;
}
function hayBale(round = true) {
  if (!round) return grp(at(rbox(0.56, 0.3, 0.34, C.straw, 0.04), 0, 0.15, 0), at(box(0.012, 0.31, 0.35, C.woodDark), -0.14, 0.15, 0), at(box(0.012, 0.31, 0.35, C.woodDark), 0.14, 0.15, 0));
  return grp(at(cyl(0.3, 0.3, 0.4, C.straw, 26), 0, 0.3, 0, PI / 2, 0, 0), at(torus(0.302, 0.008, C.woodDark), 0, 0.3, -0.1), at(torus(0.302, 0.008, C.woodDark), 0, 0.3, 0.1), at(torus(0.16, 0.012, C.corn), 0, 0.3, 0.2), at(torus(0.07, 0.012, C.corn), 0, 0.3, 0.2));
}
function milkCan() { return grp(lathe([[0, 0], [0.1, 0], [0.105, 0.3], [0.06, 0.38], [0.06, 0.44], [0.075, 0.46], [0, 0.46]], C.steel, 16), at(torus(0.05, 0.008, C.steel, PI), -0.1, 0.34, 0, 0, 0, PI / 2), at(torus(0.05, 0.008, C.steel, PI), 0.1, 0.34, 0, 0, 0, -PI / 2)); }
function wheelbarrowOld() { return grp(at(slabBox(0.5, 0.2, 0.38, C.green), 0, 0.36, 0), bar([-0.18, 0.3, -0.2], [-0.24, 0.42, -0.7], 0.016, C.woodDark, 6), bar([0.18, 0.3, -0.2], [0.24, 0.42, -0.7], 0.016, C.woodDark, 6), at(bigWheel(0.13, 0.06, C.orange), 0, 0.13, 0.3),
  bar([-0.16, 0.3, -0.1], [-0.16, 0, -0.22], 0.014, C.dim, 6), bar([0.16, 0.3, -0.1], [0.16, 0, -0.22], 0.014, C.dim, 6), bar([-0.1, 0.28, 0.15], [0, 0.13, 0.3], 0.014, C.dim, 6), bar([0.1, 0.28, 0.15], [0, 0.13, 0.3], 0.014, C.dim, 6), at(sph(0.2, C.straw, 1, 0.45, 0.8), 0, 0.46, 0)); }
function slabBox(w, h, d, mat) { return grp(at(rbox(w, 0.03, d, mat, 0.01), 0, -h / 2 + 0.015, 0), at(rbox(w, h, 0.03, mat, 0.01), 0, 0, d / 2, 0.25, 0, 0), at(rbox(w, h, 0.03, mat, 0.01), 0, 0, -d / 2, -0.25, 0, 0), at(rbox(0.03, h, d, mat, 0.01), w / 2, 0, 0), at(rbox(0.03, h, d, mat, 0.01), -w / 2, 0, 0)); }

/* ---------- marittimo ---------- */
/* l'acqua è un blocco trasparente, alto quasi quanto la banchina, sopra un fondale più scuro: si vede la parte immersa dello scafo */
const WATER = new THREE.MeshStandardMaterial({ color: 0x86d6e6, transparent: true, opacity: 0.4, roughness: 0.05, metalness: 0, envMapIntensity: 1.8, depthWrite: false });
const SEABED = new THREE.MeshStandardMaterial({ color: 0x69b3c2, roughness: 0.9, metalness: 0 });
const WATER_H = 0.135;
function water(w, d, seed = 3) {
  const g = grp(at(rbox(w - 0.02, 0.012, d - 0.02, SEABED, 0.005), 0, 0.006, 0), at(rbox(w, WATER_H - 0.012, d, WATER, 0.02), 0, 0.012 + (WATER_H - 0.012) / 2, 0)), r = rng(seed);
  for (let i = 0; i < 9; i++) g.add(at(rbox(0.22 + r() * 0.3, 0.006, 0.035, C.white, 0.003), (r() - 0.5) * (w - 0.7), WATER_H + 0.002, (r() - 0.5) * (d - 0.4)));
  for (let i = 0; i < Math.round(w * 2.2); i++) { const q = 0.05 + r() * 0.09; g.add(at(sphLo(q, i % 3 ? C.concrete : C.dim), (r() - 0.5) * (w - 0.5), 0.012 + q * 0.3, d / 2 - 0.25 - r() * r() * (d - 0.6))); }       // sassi sul fondale, più fitti sotto la banchina: è guardando loro che l'acqua si legge trasparente
  return g;
}
function kerb(len) {
  const g = grp(at(rbox(len, 0.16, 0.3, C.concrete, 0.03), 0, 0.08, 0), at(box(len - 0.1, 0.006, 0.07, C.yellow), 0, 0.161, -0.1));
  for (let x = -len / 2 + 0.6; x < len / 2 - 0.3; x += 1.45) g.add(at(torus(0.1, 0.045, C.rubber), x, 0.1, -0.2), bar([x, 0.19, -0.2], [x, 0.16, -0.12], 0.008, C.straw, 5));
  return g;
}
function bollard() { return grp(lathe([[0, 0], [0.1, 0], [0.1, 0.03], [0.062, 0.06], [0.058, 0.2], [0.1, 0.24], [0.105, 0.28], [0.06, 0.31], [0, 0.31]], C.dark, 16)); }
function ropeCoil() { return grp(at(torus(0.15, 0.03, C.straw), 0, 0.03, 0, PI / 2, 0, 0), at(torus(0.14, 0.03, C.straw), 0.01, 0.085, 0, PI / 2, 0, 0), at(torus(0.12, 0.028, C.straw), 0, 0.135, 0.01, PI / 2, 0, 0)); }
function seagull() { return grp(at(sph(0.05, C.white, 0.8, 0.75, 1.3), 0, 0.085, 0), at(sph(0.03, C.white), 0, 0.135, 0.05), at(cyl(0.002, 0.012, 0.04, C.orange, 6), 0, 0.132, 0.085, PI / 2, 0, 0), at(sph(0.04, C.grey, 0.5, 0.35, 1.2), 0, 0.1, -0.02), bar([-0.012, 0, 0], [-0.012, 0.05, 0], 0.004, C.orange, 4), bar([0.012, 0, 0], [0.012, 0.05, 0], 0.004, C.orange, 4)); }
const layFlat = (pts, h, mat, y, bev = 0.03) => { const m = slab(pts, h, mat, bev); m.rotation.x = -PI / 2; m.position.y = y + h / 2; return m; };
function boatOld() {                                                     // peschereccio da lavoro, in scala con le pedine: lungo 6,2. Prua verso +x, banchina dal lato +z
  const hull = k => [[-2.9, -0.9 * k], [1.3, -1.0 * k], [2.55, -0.62 * k], [3.3, 0], [2.55, 0.62 * k], [1.3, 1.0 * k], [-2.9, 0.9 * k]], D = 0.76;       // D = quota del ponte
  const g = grp(layFlat(hull(0.84), 0.3, C.navy, 0.02), layFlat(hull(1), 0.42, C.white, 0.3), layFlat(hull(1.03), 0.07, C.orange, 0.7, 0.02), layFlat(hull(0.9).map(([x, y]) => [x * 0.97, y]), 0.03, C.wood, D - 0.02, 0));
  // battagliola: candelieri e corrimano lungo il bordo
  const rim = [[-2.85, -0.86], [-1.4, -0.9], [0, -0.94], [1.3, -0.96], [2.0, -0.78], [2.5, -0.6], [2.95, -0.3], [3.2, 0], [2.95, 0.3], [2.5, 0.6], [2.0, 0.78], [1.3, 0.96], [0, 0.94], [-1.4, 0.9], [-2.85, 0.86]];
  g.add(tube(rim.map(([x, z]) => [x, D + 0.36, z]), 0.016, C.steel, true, 0.3), tube(rim.map(([x, z]) => [x, D + 0.19, z]), 0.008, C.steel, true, 0.3));
  rim.forEach(([x, z]) => g.add(bar([x, D, z], [x, D + 0.36, z], 0.013, C.steel, 6)));
  // timoniera con tetto, vetri, porta
  const X = -1.0;
  g.add(at(rbox(1.5, 1.3, 1.25, C.white, 0.06), X, D + 0.65, 0), at(rbox(1.78, 0.07, 1.5, C.navy, 0.02), X + 0.05, D + 1.335, 0), at(rbox(1.5, 0.1, 1.27, C.navy, 0.02), X, D + 0.05, 0),
    ...[-0.4, 0, 0.4].map(z => at(rbox(0.02, 0.42, 0.34, C.screen, 0.008), X + 0.752, D + 0.88, z)), ...[-1, 1].flatMap(b => [-0.33, 0.27].map(dx => at(rbox(0.44, 0.4, 0.02, C.screen, 0.008), X + dx, D + 0.88, b * 0.627))),
    at(rbox(0.02, 1.02, 0.48, C.wood, 0.01), X - 0.752, D + 0.6, 0.25), at(cyl(0.09, 0.09, 0.012, C.screen, 14), X - 0.764, D + 0.85, 0.25, 0, 0, PI / 2), at(sph(0.022, C.steel), X - 0.77, D + 0.55, 0.42),
    at(torus(0.15, 0.04, C.orange), X + 0.1, D + 0.32, 0.648), at(torus(0.15, 0.042, C.white, 0.5), X + 0.1, D + 0.32, 0.648, 0, 0, 0.5), at(torus(0.15, 0.042, C.white, 0.5), X + 0.1, D + 0.32, 0.648, 0, 0, 3.64));
  // albero, picco di carico, luci, radar, fumaiolo
  g.add(at(cyl(0.03, 0.045, 1.5, C.dim, 10), X - 0.2, D + 2.12, 0), bar([X - 0.2, D + 1.9, 0], [1.5, D + 1.25, 0], 0.026, C.dim, 8), bar([X - 0.2, D + 2.85, 0], [3.15, D + 0.38, 0], 0.006, C.dark, 4), bar([X - 0.2, D + 2.85, 0], [-2.8, D + 0.38, 0], 0.006, C.dark, 4),
    bar([1.5, D + 1.25, 0], [1.5, D + 0.6, 0], 0.005, C.dark, 4), at(torus(0.05, 0.012, C.steel, PI * 1.4), 1.5, D + 0.54, 0), at(sph(0.035, C.ledOrange), X - 0.2, D + 2.9, 0), at(box(0.32, 0.2, 0.006, C.orange), X - 0.37, D + 2.62, 0),
    at(cyl(0.17, 0.17, 0.07, C.white, 18), X + 0.4, D + 1.42, 0), at(cyl(0.03, 0.03, 0.06, C.dim, 8), X + 0.4, D + 1.38, 0), bar([X + 0.55, D + 1.37, -0.5], [X + 0.55, D + 2.0, -0.5], 0.007, C.dim, 4),
    at(cyl(0.06, 0.07, 0.55, C.dim, 10), X - 0.5, D + 1.62, -0.42), at(cyl(0.075, 0.075, 0.05, C.dark, 10), X - 0.5, D + 1.9, -0.42), at(sph(0.03, C.ledGreen), X + 0.6, D + 1.4, 0.7), at(sph(0.03, C.red), X + 0.6, D + 1.4, -0.7));
  // attrezzatura in coperta: verricello, casse, reti, bitte, cime
  g.add(at(cyl(0.2, 0.2, 0.5, C.dim, 16), 1.55, D + 0.34, 0, PI / 2, 0, 0), at(cyl(0.27, 0.27, 0.03, C.orange, 18), 1.55, D + 0.34, 0.26, PI / 2, 0, 0), at(cyl(0.27, 0.27, 0.03, C.orange, 18), 1.55, D + 0.34, -0.26, PI / 2, 0, 0),
    at(rbox(0.34, 0.24, 0.72, C.dark, 0.02), 1.55, D + 0.12, 0), at(rbox(0.2, 0.2, 0.2, C.navy, 0.03), 1.95, D + 0.1, 0.3),
    P(up(crate(0.5, 0.34, 0.4), D), 0.45, 0.5, 0.15), P(up(crate(0.5, 0.34, 0.4), D), 0.5, -0.45, -0.1), P(up(crate(0.44, 0.3, 0.36), D + 0.34), 0.47, -0.42, 0.3), P(up(fishBox(), D), -0.05, 0.05, 0.4), P(up(net(), D), 0.95, 0.1),
    P(up(ropeCoil(), D), 2.3, 0.05), P(up(bollard(), D), 2.65, 0.32, 0, 0.6), P(up(bollard(), D), 2.65, -0.32, 0, 0.6), P(up(bollard(), D), -2.6, 0.62, 0, 0.6), P(up(bollard(), D), -2.6, -0.62, 0, 0.6));
  // arco di poppa
  g.add(bar([-2.6, D, 0.78], [-2.82, D + 1.35, 0.5], 0.03, C.dim, 8), bar([-2.6, D, -0.78], [-2.82, D + 1.35, -0.5], 0.03, C.dim, 8), bar([-2.82, D + 1.35, 0.5], [-2.82, D + 1.35, -0.5], 0.03, C.dim, 8), at(cyl(0.06, 0.06, 0.1, C.steel, 10), -2.82, D + 1.28, 0, PI / 2, 0, 0));
  // oblò e parabordi sul lato della banchina
  [-2.2, -1.5, 0.2, 0.9].forEach(x => [-1, 1].forEach(b => g.add(at(cyl(0.07, 0.07, 0.02, C.screen, 12), x, 0.52, b * (0.905 + (x + 2.9) / 4.2 * 0.1), PI / 2, 0, 0))));
  [-2.1, -0.4, 1.2].forEach(x => { const z = 0.93 + (x + 2.9) / 4.2 * 0.1; g.add(at(cap(0.1, 0.3, C.white), x, 0.42, z + 0.1), bar([x, D + 0.36, z - 0.04], [x, 0.66, z + 0.1], 0.007, C.straw, 5)); });
  return g;
}
function dinghy() {                                                   // barchino a remi, lungo 2,4
  const hull = k => [[-1.1, -0.42 * k], [0.4, -0.46 * k], [0.95, -0.28 * k], [1.25, 0], [0.95, 0.28 * k], [0.4, 0.46 * k], [-1.1, 0.42 * k]];
  return grp(layFlat(hull(0.8), 0.14, C.navy, 0.0, 0.02), layFlat(hull(1), 0.2, C.white, 0.14, 0.02), layFlat(hull(1.05), 0.045, C.wood, 0.335, 0.012), layFlat(hull(0.86), 0.012, C.woodDark, 0.372, 0),
    at(box(0.14, 0.03, 0.8, C.wood), -0.5, 0.4, 0), at(box(0.14, 0.03, 0.84, C.wood), 0.25, 0.4, 0), at(box(0.2, 0.03, 0.5, C.wood), 0.92, 0.4, 0),
    bar([-0.2, 0.42, 0.5], [0.9, 0.44, 0.2], 0.018, C.woodDark, 6), at(rbox(0.3, 0.02, 0.1, C.woodDark, 0.006), 1.0, 0.445, 0.17, 0, -0.27, 0), bar([-0.2, 0.42, -0.5], [0.9, 0.44, -0.2], 0.018, C.woodDark, 6), at(rbox(0.3, 0.02, 0.1, C.woodDark, 0.006), 1.0, 0.445, -0.17, 0, 0.27, 0),
    at(torus(0.05, 0.012, C.steel), 1.22, 0.39, 0, PI / 2, 0, 0));
}
function containerOld(mat) {                                             // container da 20 piedi, in scala con le pedine (circa 0,85 del vero). Lungo x, porte verso +x
  const L = 3.7, H = 1.62, W = 1.52, g = grp(at(rbox(L - 0.04, H - 0.1, W - 0.04, mat, 0.01), 0, H / 2, 0)), xd = L / 2 + 0.004;
  for (let x = -L / 2 + 0.14; x < L / 2 - 0.08; x += 0.155) g.add(at(box(0.075, H - 0.24, W + 0.012, mat), x, H / 2, 0));               // lamiera grecata sui fianchi
  for (let x = -L / 2 + 0.14; x < L / 2 - 0.08; x += 0.31) g.add(at(box(0.15, 0.02, W - 0.16, mat), x, H - 0.045, 0));                   // e sul tetto
  [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([a, b]) => g.add(at(box(0.1, H, 0.1, mat), a * (L / 2 - 0.05), H / 2, b * (W / 2 - 0.05)), at(box(0.13, 0.1, 0.13, C.dim), a * (L / 2 - 0.055), 0.05, b * (W / 2 - 0.055)), at(box(0.13, 0.1, 0.13, C.dim), a * (L / 2 - 0.055), H - 0.05, b * (W / 2 - 0.055))));
  [-1, 1].forEach(b => g.add(at(box(L, 0.1, 0.09, mat), 0, 0.05, b * (W / 2 - 0.045)), at(box(L, 0.09, 0.09, mat), 0, H - 0.045, b * (W / 2 - 0.045)), at(box(0.3, 0.07, 0.02, C.dark), -0.5, 0.05, b * (W / 2 + 0.002)), at(box(0.3, 0.07, 0.02, C.dark), 0.5, 0.05, b * (W / 2 + 0.002))));
  g.add(at(box(0.014, H - 0.22, 0.012, C.dim), xd, H / 2, 0));                                                                             // le due porte, con le barre di chiusura
  [-1, 1].forEach(b => { g.add(at(box(0.012, H - 0.2, W / 2 - 0.1, mat), xd - 0.002, H / 2, b * (W / 4 - 0.01)));
    [0.18, 0.46].forEach(q => g.add(at(cyl(0.014, 0.014, H - 0.16, C.steel, 8), xd + 0.014, H / 2, b * q), at(box(0.03, 0.03, 0.09, C.steel), xd + 0.02, 0.62, b * q), at(box(0.02, 0.05, 0.05, C.dim), xd + 0.012, 0.12, b * q), at(box(0.02, 0.05, 0.05, C.dim), xd + 0.012, H - 0.12, b * q))); });
  g.add(at(box(0.7, 0.22, 0.006, C.white), -0.9, H * 0.66, W / 2 + 0.01), at(box(0.42, 0.07, 0.008, mat), -0.9, H * 0.66, W / 2 + 0.012), at(box(0.3, 0.12, 0.006, C.white), 1.2, H * 0.3, W / 2 + 0.01), at(box(0.5, 0.3, 0.006, C.white), xd + 0.004, H * 0.72, -W / 4));
  return g;
}
function lifeRing() { const ring = grp(torus(0.14, 0.04, C.orange), ...[0, 1, 2, 3].map(i => at(torus(0.14, 0.043, C.white, 0.5), 0, 0, 0, 0, 0, i * PI / 2 + 0.55)));
  return grp(at(rbox(0.08, 1.15, 0.08, C.woodDark, 0.015), 0, 0.575, 0), at(rbox(0.36, 0.42, 0.03, C.wood, 0.012), 0, 0.92, 0.05), at(ring, 0, 0.92, 0.09)); }
function fishBox(ice = true) { return grp(at(slabBox(0.42, 0.14, 0.28, C.blue), 0, 0.07, 0), ice ? at(rbox(0.36, 0.05, 0.22, C.white, 0.02), 0, 0.1, 0) : null, ice ? at(sph(0.06, C.steel, 1.6, 0.35, 0.6), 0.03, 0.135, 0.02, 0, 0.4, 0) : null, ice ? at(sph(0.05, C.steel, 1.6, 0.35, 0.6), -0.06, 0.135, -0.04, 0, -0.5, 0) : null); }
function lobsterPot() { const g = grp(at(rbox(0.46, 0.03, 0.32, C.woodDark, 0.01), 0, 0.015, 0), at(cyl(0.15, 0.15, 0.4, C.dim, 14), 0, 0.02, 0, 0, 0, PI / 2));
  [-0.2, -0.07, 0.07, 0.2].forEach(x => g.add(at(torus(0.16, 0.012, C.wood, PI), x, 0.02, 0, 0, PI / 2, 0)));
  [0, 0.6, 1.2, 1.8, 2.4, 3.0].forEach(a => g.add(at(box(0.44, 0.014, 0.014, C.wood), 0, 0.02 + Math.sin(a + 0.07) * 0.16, Math.cos(a + 0.07) * 0.16))); return g; }

/* ---------- sanità ---------- */
function armchair(mat = C.blue) { return grp(at(rbox(0.56, 0.2, 0.52, mat, 0.06), 0, 0.3, 0), at(rbox(0.5, 0.1, 0.44, C.cream, 0.045), 0, 0.42, 0.03), at(rbox(0.56, 0.62, 0.16, mat, 0.07), 0, 0.6, -0.22, -0.12, 0, 0), at(rbox(0.13, 0.36, 0.52, mat, 0.055), -0.3, 0.44, 0.0), at(rbox(0.13, 0.36, 0.52, mat, 0.055), 0.3, 0.44, 0.0),
  ...[[-0.24, -0.2], [0.24, -0.2], [-0.24, 0.2], [0.24, 0.2]].map(([x, z]) => at(cyl(0.025, 0.02, 0.2, C.woodDark, 8), x, 0.1, z)), at(rbox(0.3, 0.2, 0.1, C.orange, 0.045), 0.02, 0.56, -0.1, -0.25, 0, 0.1)); }
function teaTable() { return grp(at(cyl(0.34, 0.34, 0.035, C.wood, 28), 0, 0.5, 0), at(cyl(0.035, 0.045, 0.46, C.woodDark, 10), 0, 0.25, 0), at(cyl(0.2, 0.22, 0.03, C.woodDark, 20), 0, 0.015, 0),
  at(sph(0.075, C.white, 1, 0.85, 1), -0.08, 0.585, -0.06), at(cyl(0.025, 0.03, 0.02, C.white, 10), -0.08, 0.655, -0.06), at(sph(0.014, C.orange), -0.08, 0.675, -0.06), bar([-0.02, 0.585, -0.06], [0.04, 0.63, -0.06], 0.012, C.white, 6), at(torus(0.035, 0.008, C.white), -0.155, 0.59, -0.06),
  ...[[0.13, 0.08], [-0.05, 0.17]].flatMap(([x, z]) => [at(cyl(0.06, 0.05, 0.01, C.white, 14), x, 0.523, z), at(cyl(0.038, 0.028, 0.045, C.white, 12), x, 0.55, z), at(cyl(0.032, 0.032, 0.004, C.woodDark, 12), x, 0.572, z)]), at(rbox(0.16, 0.012, 0.11, C.paper, 0.004), 0.16, 0.524, -0.14, 0, 0.4, 0)); }
function wheelchairOld() {
  const g = grp(at(rbox(0.42, 0.05, 0.4, C.navy, 0.02), 0, 0.46, 0), at(rbox(0.42, 0.4, 0.04, C.navy, 0.018), 0, 0.7, -0.2, -0.08, 0, 0), bar([-0.21, 0.88, -0.23], [-0.21, 0.94, -0.36], 0.014, C.steel, 6), bar([0.21, 0.88, -0.23], [0.21, 0.94, -0.36], 0.014, C.steel, 6));
  [-1, 1].forEach(s => { const x = s * 0.26; g.add(at(torus(0.27, 0.022, C.rubber), x, 0.29, -0.08, 0, PI / 2, 0), at(torus(0.235, 0.009, C.steel), x + s * 0.035, 0.29, -0.08, 0, PI / 2, 0), at(cyl(0.035, 0.035, 0.05, C.steel, 10), x, 0.29, -0.08, 0, 0, PI / 2));
    for (let i = 0; i < 6; i++) { const a = i * PI / 3; g.add(bar([x, 0.29, -0.08], [x, 0.29 + Math.sin(a) * 0.26, -0.08 + Math.cos(a) * 0.26], 0.004, C.steel, 4)); }
    g.add(bar([s * 0.22, 0.46, 0.2], [s * 0.22, 0.12, 0.3], 0.014, C.steel, 6), at(torus(0.06, 0.02, C.rubber), s * 0.22, 0.08, 0.3, 0, PI / 2, 0), at(rbox(0.05, 0.03, 0.36, C.dark, 0.012), s * 0.23, 0.62, -0.02), bar([s * 0.22, 0.6, -0.18], [s * 0.22, 0.46, -0.18], 0.012, C.steel, 6), bar([s * 0.22, 0.6, 0.16], [s * 0.22, 0.46, 0.18], 0.012, C.steel, 6),
      at(rbox(0.12, 0.015, 0.1, C.dark, 0.006), s * 0.12, 0.14, 0.36), bar([s * 0.2, 0.3, 0.26], [s * 0.14, 0.14, 0.34], 0.01, C.steel, 5)); });
  return g;
}
function walker() { const g = new THREE.Group();
  [-1, 1].forEach(s => { const x = s * 0.24; g.add(bar([x, 0.06, 0.2], [x, 0.78, 0.14], 0.014, C.steel, 6), bar([x, 0, -0.2], [x, 0.78, -0.14], 0.014, C.steel, 6), bar([x, 0.78, 0.14], [x, 0.78, -0.14], 0.016, C.steel, 6), at(cap(0.022, 0.14, C.dark), x, 0.785, -0.02, PI / 2, 0, 0), at(torus(0.045, 0.016, C.rubber), x, 0.06, 0.2, 0, PI / 2, 0), bar([x, 0.4, 0.17], [x, 0.4, -0.17], 0.01, C.steel, 5)); });
  g.add(bar([-0.24, 0.5, 0.165], [0.24, 0.5, 0.165], 0.012, C.steel, 6), bar([-0.24, 0.7, 0.148], [0.24, 0.7, 0.148], 0.012, C.steel, 6), at(rbox(0.3, 0.14, 0.14, C.orange, 0.03), 0, 0.42, 0.25)); return g; }
function medCart() { const g = grp(at(rbox(0.5, 0.6, 0.38, C.white, 0.03), 0, 0.42, 0), at(rbox(0.54, 0.025, 0.42, C.steel, 0.008), 0, 0.735, 0), bar([-0.27, 0.72, -0.2], [-0.33, 0.84, -0.2], 0.01, C.steel, 5), bar([-0.27, 0.72, 0.2], [-0.33, 0.84, 0.2], 0.01, C.steel, 5), bar([-0.33, 0.84, -0.2], [-0.33, 0.84, 0.2], 0.012, C.steel, 6));
  [0.24, 0.4, 0.56].forEach((y, i) => g.add(at(box(0.44, 0.13, 0.008, i === 1 ? C.sky : C.cream), 0, y, 0.19), at(box(0.12, 0.014, 0.016, C.steel), 0, y + 0.03, 0.198)));
  [[-0.2, -0.14], [0.2, -0.14], [-0.2, 0.14], [0.2, 0.14]].forEach(([x, z]) => g.add(at(cyl(0.04, 0.04, 0.03, C.dark, 10), x, 0.04, z, PI / 2, 0, 0), bar([x, 0.06, z], [x, 0.12, z], 0.008, C.steel, 4)));
  g.add(at(cyl(0.035, 0.035, 0.09, C.white, 10), -0.12, 0.795, -0.08), at(cyl(0.036, 0.036, 0.02, C.orange, 10), -0.12, 0.85, -0.08), at(cyl(0.03, 0.03, 0.07, C.sky, 10), -0.03, 0.785, -0.1), at(rbox(0.16, 0.03, 0.12, C.steel, 0.008), 0.12, 0.765, 0.04), at(rbox(0.1, 0.05, 0.07, C.white, 0.01), 0.12, 0.8, 0.04), at(box(0.04, 0.012, 0.004, C.red), 0.12, 0.826, 0.04, PI / 2, 0, 0), at(box(0.012, 0.04, 0.004, C.red), 0.12, 0.826, 0.04, PI / 2, 0, 0));
  return g; }
function sideTable() { return grp(at(rbox(0.36, 0.03, 0.36, C.wood, 0.01), 0, 0.5, 0), ...[[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14]].map(([x, z]) => at(cyl(0.016, 0.014, 0.5, C.woodDark, 6), x, 0.25, z)), at(rbox(0.3, 0.02, 0.3, C.wood, 0.008), 0, 0.2, 0),
  at(lathe([[0, 0], [0.04, 0], [0.065, 0.09], [0.03, 0.18], [0.04, 0.2], [0, 0.2]], C.sky, 12), 0.02, 0.515, 0), ...[[0, 0.36, 0, C.orange], [0.06, 0.3, 0.03, C.yellow], [-0.05, 0.31, -0.03, C.white]].flatMap(([x, y, z, m]) => [bar([0.02, 0.7, 0], [0.02 + x, 0.515 + y, z], 0.005, C.greenDark, 4), at(sph(0.04, m), 0.02 + x, 0.515 + y, z)]), at(rbox(0.16, 0.035, 0.12, C.red, 0.008), -0.03, 0.228, 0.02)); }

/* ---------- ricerca ---------- */
function labBench(len = 2.3) {
  const g = grp(at(rbox(len, 0.05, 0.62, C.white, 0.015), 0, 0.78, 0), at(rbox(len - 0.1, 0.03, 0.5, C.grey, 0.01), 0, 0.2, 0), at(rbox(len - 0.16, 0.26, 0.02, C.grey, 0.008), 0, 0.62, -0.28));
  [-len / 2 + 0.06, len / 2 - 0.06].forEach(x => [-0.26, 0.26].forEach(z => g.add(at(box(0.045, 0.78, 0.045, C.dim), x, 0.39, z))));
  const y = 0.805;
  // oscilloscopio
  g.add(at(rbox(0.34, 0.24, 0.2, C.cream, 0.02), -len / 2 + 0.34, y + 0.12, -0.1), at(rbox(0.19, 0.15, 0.01, C.screen, 0.006), -len / 2 + 0.29, y + 0.13, 0.002), tube([[-len / 2 + 0.21, y + 0.12, 0.01], [-len / 2 + 0.25, y + 0.17, 0.01], [-len / 2 + 0.29, y + 0.08, 0.01], [-len / 2 + 0.33, y + 0.16, 0.01], [-len / 2 + 0.37, y + 0.12, 0.01]], 0.005, C.ledGreen),
    ...[0, 1, 2].map(i => at(cyl(0.016, 0.016, 0.02, C.dim, 10), -len / 2 + 0.445, y + 0.06 + i * 0.055, 0.005, PI / 2, 0, 0)));
  // monitor con lo scheletro del robot
  g.add(at(rbox(0.5, 0.32, 0.025, C.dark, 0.012), -0.05, y + 0.3, -0.16), at(box(0.46, 0.28, 0.004, C.screen), -0.05, y + 0.3, -0.146), bar([-0.05, y, -0.18], [-0.05, y + 0.2, -0.18], 0.018, C.dim, 6), at(rbox(0.2, 0.015, 0.14, C.dim, 0.006), -0.05, y + 0.008, -0.16),
    bar([-0.13, y + 0.2, -0.142], [-0.05, y + 0.3, -0.142], 0.006, C.ledOrange, 4), bar([-0.05, y + 0.3, -0.142], [0.04, y + 0.26, -0.142], 0.006, C.ledOrange, 4), bar([-0.05, y + 0.3, -0.142], [-0.03, y + 0.4, -0.142], 0.006, C.ledOrange, 4), at(sph(0.014, C.ledOrange), -0.05, y + 0.3, -0.142), at(sph(0.014, C.ledOrange), -0.03, y + 0.4, -0.142), at(sph(0.014, C.ledOrange), -0.13, y + 0.2, -0.142), at(sph(0.014, C.ledOrange), 0.04, y + 0.26, -0.142),
    at(rbox(0.3, 0.014, 0.1, C.dim, 0.005), -0.05, y + 0.007, 0.12));
  // braccio in prova, saldatore, scatole di pezzi
  g.add(at(rbox(0.26, 0.03, 0.26, C.dim, 0.01), len / 2 - 0.5, y + 0.015, -0.03), at(cobotArm(0.62, [0.2, 1.2, 0.9]), len / 2 - 0.5, y + 0.03, -0.03),
    at(rbox(0.12, 0.09, 0.14, C.blue, 0.015), 0.42, y + 0.045, 0.1), bar([0.52, y + 0.02, 0.12], [0.6, y + 0.13, 0.16], 0.008, C.orange, 5), at(cyl(0.05, 0.05, 0.03, C.steel, 12), 0.6, y + 0.015, 0.16),
    P(up(cardbox(0.3, 0.2, 0.26), 0.215), -len / 2 + 0.4, 0, 0.1), at(rbox(0.36, 0.16, 0.3, C.orange, 0.02), 0.2, 0.295, 0), at(rbox(0.36, 0.16, 0.3, C.grey, 0.02), 0.62, 0.295, 0), at(cyl(0.11, 0.11, 0.07, C.rubber, 16), len / 2 - 0.3, 0.25, 0.02));
  return g;
}
function whiteboard() {
  const g = grp(at(rbox(1.5, 1.0, 0.035, C.steel, 0.012), 0, 1.2, 0), at(box(1.42, 0.92, 0.006, C.paper), 0, 1.2, 0.019), at(rbox(1.0, 0.025, 0.07, C.steel, 0.008), 0, 0.69, 0.045), at(rbox(0.1, 0.02, 0.022, C.orange, 0.006), -0.2, 0.71, 0.05), at(rbox(0.1, 0.02, 0.022, C.dark, 0.006), 0.0, 0.71, 0.05));
  [-0.68, 0.68].forEach(x => g.add(at(box(0.04, 1.7, 0.04, C.dim), x, 0.87, 0), at(box(0.04, 0.04, 0.5, C.dim), x, 0.05, 0), at(cyl(0.035, 0.035, 0.03, C.dark, 10), x, 0.035, 0.23, 0, 0, PI / 2), at(cyl(0.035, 0.035, 0.03, C.dark, 10), x, 0.035, -0.23, 0, 0, PI / 2)));
  // lo schizzo: uno scheletro di robot, giunti e link
  const z = 0.024, pts = { a: [-0.42, 0.95], b: [-0.42, 1.22], c: [-0.3, 1.42], d: [-0.12, 1.3], e: [-0.52, 0.86], f: [-0.32, 0.86] };
  [['a', 'b'], ['b', 'c'], ['c', 'd'], ['a', 'e'], ['a', 'f']].forEach(([p, q]) => g.add(bar([...pts[p], z], [...pts[q], z], 0.007, C.dark, 4)));
  Object.values(pts).forEach(p => g.add(at(cyl(0.022, 0.022, 0.006, C.orange, 12), p[0], p[1], z, PI / 2, 0, 0)));
  [[0.12, 1.5, 0.4], [0.12, 1.42, 0.3], [0.12, 1.34, 0.36], [0.12, 1.14, 0.22], [0.12, 1.06, 0.34], [0.12, 0.98, 0.28]].forEach(([x, y, l]) => g.add(at(box(l, 0.014, 0.004, C.dim), x + l / 2, y, z)));
  g.add(at(box(0.22, 0.2, 0.004, C.yellow), 0.5, 0.95, z, 0, 0, 0.06), at(box(0.2, 0.16, 0.004, C.sky), 0.24, 0.92, z, 0, 0, -0.05), bar([0.1, 1.24, z], [0.6, 1.24, z], 0.005, C.orange, 4));
  return g;
}
function serverRack() { const g = grp(at(rbox(0.6, 1.7, 0.62, C.dark, 0.02), 0, 0.85, 0), at(box(0.5, 1.56, 0.006, C.screen), 0, 0.85, 0.312)), r = rng(21);
  for (let i = 0; i < 12; i++) { const y = 0.16 + i * 0.125; g.add(at(box(0.46, 0.09, 0.01, i % 4 === 3 ? C.mid : C.dim), 0, y, 0.316)); for (let k = 0; k < 4; k++) if (r() > 0.25) g.add(at(box(0.02, 0.014, 0.006, r() > 0.3 ? C.ledGreen : C.ledOrange), -0.19 + k * 0.035, y + 0.02, 0.323)); g.add(at(box(0.2, 0.012, 0.006, C.mid), 0.1, y - 0.01, 0.322)); }
  return g; }
function printer3dOld() { const g = grp(at(rbox(0.5, 0.05, 0.46, C.dark, 0.015), 0, 0.025, 0), at(rbox(0.5, 0.04, 0.46, C.dark, 0.015), 0, 0.6, 0), at(rbox(0.34, 0.012, 0.34, C.steel, 0.006), 0, 0.1, 0), at(rbox(0.1, 0.07, 0.08, C.orange, 0.015), 0.04, 0.4, 0), bar([-0.2, 0.42, 0], [0.2, 0.42, 0], 0.01, C.steel, 6), at(cyl(0.004, 0.012, 0.03, C.steel, 6), 0.04, 0.35, 0));
  [[-0.22, -0.2], [0.22, -0.2], [-0.22, 0.2], [0.22, 0.2]].forEach(([x, z]) => g.add(at(box(0.03, 0.56, 0.03, C.dim), x, 0.32, z)));
  g.add(at(sph(0.07, C.orange, 1, 0.85, 0.95), -0.02, 0.165, 0.02), at(cyl(0.05, 0.06, 0.02, C.orange, 12), -0.02, 0.115, 0.02), at(cyl(0.1, 0.1, 0.05, C.orange, 18), -0.3, 0.42, 0, 0, 0, PI / 2), at(cyl(0.11, 0.11, 0.008, C.dim, 18), -0.33, 0.42, 0, 0, 0, PI / 2), at(cyl(0.11, 0.11, 0.008, C.dim, 18), -0.27, 0.42, 0, 0, 0, PI / 2));
  return g; }
function smallTable(w = 0.7, d = 0.55, h = 0.6) { return grp(at(rbox(w, 0.04, d, C.wood, 0.012), 0, h, 0), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => at(box(0.04, h, 0.04, C.woodDark), a * (w / 2 - 0.05), h / 2, b * (d / 2 - 0.05)))); }
function tripod() { const g = grp(at(rbox(0.16, 0.1, 0.1, C.dark, 0.02), 0, 1.22, 0), at(cyl(0.035, 0.04, 0.07, C.dim, 12), 0, 1.22, 0.08, PI / 2, 0, 0), at(sph(0.012, C.ledOrange), 0.06, 1.25, 0.052), at(cyl(0.02, 0.02, 0.2, C.dim, 8), 0, 1.07, 0));
  [0, 1, 2].forEach(i => { const a = i * 2.094 + 0.5; g.add(bar([0, 1.0, 0], [Math.cos(a) * 0.32, 0, Math.sin(a) * 0.32], 0.012, C.dim, 6)); }); return g; }

/* ---------- studio ---------- */
function officeChair() { const g = grp(at(cyl(0.022, 0.022, 0.3, C.steel, 8), 0, 0.25, 0), at(rbox(0.44, 0.07, 0.42, C.dark, 0.03), 0, 0.44, 0), at(rbox(0.4, 0.44, 0.06, C.dark, 0.028), 0, 0.76, -0.2, -0.1, 0, 0), bar([0, 0.42, -0.16], [0, 0.6, -0.22], 0.018, C.dim, 6));
  for (let i = 0; i < 5; i++) { const a = i * 1.2566; g.add(bar([0, 0.1, 0], [Math.cos(a) * 0.26, 0.05, Math.sin(a) * 0.26], 0.016, C.dim, 6), at(sph(0.03, C.dark), Math.cos(a) * 0.26, 0.03, Math.sin(a) * 0.26)); }
  [-1, 1].forEach(s => g.add(bar([s * 0.22, 0.44, -0.02], [s * 0.24, 0.6, -0.02], 0.012, C.dim, 6), at(rbox(0.05, 0.025, 0.24, C.dim, 0.01), s * 0.24, 0.61, 0.0))); return g; }
function easel() { const g = grp(bar([-0.4, 0, 0.12], [-0.3, 1.7, -0.05], 0.018, C.wood, 6), bar([0.4, 0, 0.12], [0.3, 1.7, -0.05], 0.018, C.wood, 6), bar([0, 0, -0.5], [0, 1.6, -0.06], 0.016, C.wood, 6), at(rbox(0.9, 0.03, 0.06, C.wood, 0.008), 0, 0.62, 0.11),
  at(rbox(1.05, 0.8, 0.03, C.card, 0.01), 0, 1.06, 0.06, -0.1, 0, 0));
  const z = 0.082, t = -0.1, pin = (x, y, w, h, m, r = 0) => { const yy = 1.06 + y, zz = z - y * 0.1; g.add(at(box(w, h, 0.004, m), x, yy, zz, t, 0, r), at(sph(0.014, C.orange), x, yy + h / 2 - 0.02, zz + 0.004)); };
  pin(-0.3, 0.12, 0.28, 0.36, C.paper, 0.04); pin(0.08, 0.18, 0.3, 0.22, C.sky, -0.03); pin(0.33, -0.12, 0.22, 0.28, C.paper, 0.05); pin(-0.02, -0.16, 0.26, 0.2, C.yellow, -0.02); pin(-0.36, -0.22, 0.16, 0.16, C.paper, -0.06);
  // lo schizzo di un robot sul foglio grande
  g.add(at(torus(0.05, 0.006, C.dark), -0.3, 1.26, 0.07, t, 0, 0), at(box(0.09, 0.12, 0.005, C.dim), -0.3, 1.12, 0.086, t, 0, 0), at(cyl(0.022, 0.022, 0.006, C.orange, 10), -0.3, 1.26, 0.072, PI / 2 + t, 0, 0));
  return g; }
function tubeBin() { const g = grp(lathe([[0, 0], [0.13, 0], [0.16, 0.42], [0.145, 0.42], [0.12, 0.03], [0, 0.03]], C.dim, 16)); [[0, 0, 0.75, 0.05], [0.06, 0.04, 0.62, -0.1], [-0.05, 0.05, 0.68, 0.12], [-0.03, -0.06, 0.55, -0.05]].forEach(([x, z, h, t], i) => g.add(at(cyl(0.035, 0.035, h, i % 2 ? C.paper : C.sky, 10), x, h / 2 + 0.04, z, t, 0, t))); return g; }
function wasteBin() { return grp(lathe([[0, 0], [0.11, 0], [0.14, 0.3], [0.128, 0.3], [0.1, 0.03], [0, 0.03]], C.mid, 16), at(sph(0.06, C.paper, 1, 0.8, 1), 0.02, 0.26, 0), at(sph(0.05, C.paper, 1, 0.8, 1), -0.05, 0.24, 0.03)); }
const mug = (m = C.orange) => grp(at(cyl(0.04, 0.035, 0.085, m, 14), 0, 0.043, 0), at(torus(0.028, 0.008, m), 0.05, 0.045, 0), at(cyl(0.033, 0.033, 0.004, C.woodDark, 12), 0, 0.083, 0));
const books = (n = 3) => grp(...Array.from({ length: n }, (_, i) => at(rbox(0.24 - i * 0.02, 0.04, 0.17, [C.blue, C.orange, C.cream, C.green][i % 4], 0.008), (i % 2) * 0.015, 0.02 + i * 0.041, 0, 0, (i - 1) * 0.12, 0)));
function deskLamp() { return grp(at(cyl(0.08, 0.085, 0.02, C.dark, 16), 0, 0.01, 0), bar([0, 0.02, 0], [-0.06, 0.3, 0], 0.01, C.dark, 6), bar([-0.06, 0.3, 0], [0.12, 0.46, 0], 0.01, C.dark, 6), at(cyl(0.035, 0.08, 0.1, C.orange, 14), 0.15, 0.43, 0, 0, 0, -0.9), at(sph(0.03, C.ledWhite), 0.17, 0.4, 0)); }

/* ============================================================
   Oggetti aggiunti nella v0.4: più varietà, per scene più grandi e più piene
   ============================================================ */
const tape = (len, mat = C.yellow, w = 0.06) => at(box(len, 0.004, w, mat), 0, 0.003, 0);          // segno a terra
function forkliftOld() {                                                  // carrello elevatore, forche verso +z
  const g = grp(at(rbox(0.62, 0.34, 0.95, C.orange, 0.06), 0, 0.36, -0.1), at(rbox(0.6, 0.3, 0.34, C.dark, 0.05), 0, 0.42, -0.5),
    at(rbox(0.4, 0.07, 0.4, C.dark, 0.03), 0, 0.56, -0.12), at(rbox(0.38, 0.36, 0.06, C.dark, 0.025), 0, 0.76, -0.3, -0.12, 0, 0),
    bar([0, 0.55, 0.2], [0, 0.82, 0.1], 0.014, C.dim, 6), at(torus(0.09, 0.014, C.dark), 0, 0.84, 0.09, PI / 2 - 0.5, 0, 0), at(rbox(0.66, 0.03, 0.7, C.dim, 0.012), 0, 1.5, -0.15));
  [[-0.3, 0.18], [0.3, 0.18], [-0.3, -0.5], [0.3, -0.5]].forEach(([x, z]) => g.add(at(box(0.035, 0.95, 0.035, C.dim), x, 1.02, z)));
  [-0.33, 0.33].forEach(x => g.add(at(cyl(0.15, 0.15, 0.1, C.rubber, 16), x, 0.15, 0.28, 0, 0, PI / 2), at(cyl(0.12, 0.12, 0.1, C.rubber, 16), x, 0.12, -0.5, 0, 0, PI / 2), at(cyl(0.07, 0.07, 0.105, C.yellow, 12), x, 0.15, 0.28, 0, 0, PI / 2)));
  [-0.2, 0.2].forEach(x => g.add(at(box(0.05, 1.7, 0.06, C.dim), x, 0.87, 0.44), at(rbox(0.09, 0.03, 0.8, C.steel, 0.01), x, 0.1, 0.88)));
  g.add(at(box(0.5, 0.04, 0.05, C.dim), 0, 1.7, 0.44), at(box(0.5, 0.3, 0.03, C.dim), 0, 0.28, 0.47), at(sph(0.035, C.ledOrange), 0.2, 1.55, -0.4), at(box(0.3, 0.1, 0.006, C.paper), 0, 0.42, -0.672));
  return g;
}
function barrier(len = 1.6) {                                          // parapetto giallo e nero
  const g = grp(at(rbox(len, 0.07, 0.05, C.yellow, 0.015), 0, 0.5, 0), at(rbox(len, 0.07, 0.05, C.yellow, 0.015), 0, 0.26, 0));
  [-len / 2 + 0.04, len / 2 - 0.04].forEach(x => g.add(at(rbox(0.07, 0.56, 0.07, C.yellow, 0.015), x, 0.28, 0), at(rbox(0.16, 0.02, 0.16, C.dark, 0.006), x, 0.01, 0)));
  for (let x = -len / 2 + 0.25; x < len / 2 - 0.1; x += 0.3) g.add(at(box(0.08, 0.072, 0.052, C.dark), x, 0.5, 0));
  return g;
}
function palletStack(n = 5) { const g = new THREE.Group(); for (let i = 0; i < n; i++) g.add(P(up(pallet(), i * 0.086), (i % 2) * 0.02, 0, (i % 3 - 1) * 0.04)); return g; }
function workbench() {
  const g = grp(at(rbox(1.5, 0.06, 0.62, C.wood, 0.015), 0, 0.8, 0), at(rbox(1.4, 0.03, 0.5, C.steel, 0.01), 0, 0.22, 0), at(rbox(1.5, 0.5, 0.03, C.steel, 0.01), 0, 1.1, -0.3));
  [-0.7, 0.7].forEach(x => [-0.27, 0.27].forEach(z => g.add(at(box(0.05, 0.8, 0.05, C.dim), x, 0.4, z))));
  g.add(at(rbox(0.14, 0.1, 0.2, C.blue, 0.02), -0.5, 0.88, 0.12), at(rbox(0.16, 0.07, 0.05, C.blue, 0.015), -0.5, 0.95, 0.2), bar([-0.6, 0.9, 0.26], [-0.4, 0.9, 0.26], 0.01, C.steel, 6),
    at(rbox(0.36, 0.16, 0.2, C.red, 0.025), 0.4, 0.91, -0.05), at(rbox(0.2, 0.02, 0.03, C.dark, 0.008), 0.4, 1.0, -0.05), P(up(cardbox(0.3, 0.2, 0.26), 0.235), 0.35, 0.02, 0.1), at(cyl(0.11, 0.11, 0.07, C.rubber, 16), -0.35, 0.27, 0));
  [[-0.5, 0.16, C.dim], [-0.3, 0.22, C.orange], [-0.12, 0.14, C.dim], [0.08, 0.2, C.steel], [0.3, 0.12, C.dim], [0.5, 0.18, C.orange]].forEach(([x, h, m]) => g.add(at(box(0.035, h, 0.02, m), x, 1.27 - h / 2, -0.28)));
  return g;
}
function handTruck() { return grp(bar([-0.17, 0.08, 0], [-0.17, 1.15, -0.22], 0.016, C.red, 6), bar([0.17, 0.08, 0], [0.17, 1.15, -0.22], 0.016, C.red, 6), bar([-0.17, 1.15, -0.22], [0.17, 1.15, -0.22], 0.016, C.red, 6), bar([-0.17, 0.6, -0.11], [0.17, 0.6, -0.11], 0.012, C.red, 6),
  at(rbox(0.4, 0.02, 0.24, C.steel, 0.008), 0, 0.03, 0.12), at(cyl(0.1, 0.1, 0.05, C.rubber, 14), -0.2, 0.1, -0.05, 0, 0, PI / 2), at(cyl(0.1, 0.1, 0.05, C.rubber, 14), 0.2, 0.1, -0.05, 0, 0, PI / 2), P(up(cardbox(0.34, 0.3, 0.22), 0.04), 0, 0.12), P(up(cardbox(0.32, 0.24, 0.22), 0.345), 0, 0.11, 0.1)); }

function treeOld(h = 2.2, seed = 3) {
  const r = rng(seed), g = grp(at(cyl(0.07, 0.12, h * 0.5, C.woodDark, 10), 0, h * 0.25, 0), bar([0, h * 0.42, 0], [0.22, h * 0.62, 0.1], 0.04, C.woodDark, 6), bar([0, h * 0.4, 0], [-0.2, h * 0.6, -0.12], 0.04, C.woodDark, 6));
  [[0, 0.78, 0, 0.52], [0.34, 0.68, 0.14, 0.38], [-0.32, 0.7, -0.14, 0.4], [0.05, 0.64, -0.34, 0.34], [-0.06, 0.95, 0.06, 0.36], [-0.05, 0.63, 0.34, 0.33]].forEach(([x, y, z, q], i) => g.add(at(sph(q, i % 2 ? C.green : C.greenDark, 1, 0.88, 1), x, h * y, z)));
  for (let i = 0; i < 8; i++) { const a = r() * 6.28, y = h * (0.6 + r() * 0.3), q = 0.4 + r() * 0.14; g.add(at(sphLo(0.045, C.red), Math.cos(a) * q, y, Math.sin(a) * q)); }
  return g;
}
function scarecrowOld() { return grp(at(rbox(0.06, 1.5, 0.06, C.woodDark, 0.015), 0, 0.75, 0), at(rbox(1.0, 0.05, 0.05, C.woodDark, 0.015), 0, 1.15, 0), at(rbox(0.36, 0.44, 0.16, C.red, 0.05), 0, 1.02, 0), at(rbox(0.3, 0.07, 0.08, C.red, 0.02), -0.3, 1.15, 0), at(rbox(0.3, 0.07, 0.08, C.red, 0.02), 0.3, 1.15, 0), at(rbox(0.32, 0.2, 0.14, C.blue, 0.04), 0, 0.72, 0),
  at(sph(0.13, C.tape), 0, 1.4, 0), at(cyl(0.24, 0.24, 0.012, C.straw, 18), 0, 1.49, 0), at(cyl(0.02, 0.12, 0.14, C.straw, 14), 0, 1.56, 0), at(sph(0.05, C.straw, 1.3, 0.7, 1), -0.5, 1.15, 0), at(sph(0.05, C.straw, 1.3, 0.7, 1), 0.5, 1.15, 0), at(sph(0.012, C.dark), -0.04, 1.42, 0.12), at(sph(0.012, C.dark), 0.04, 1.42, 0.12)); }
function sack(m = C.tape) { return grp(at(sph(0.17, m, 1, 1.25, 0.8), 0, 0.2, 0), at(cyl(0.03, 0.06, 0.07, m, 8), 0, 0.43, 0), at(torus(0.045, 0.008, C.woodDark), 0, 0.41, 0, PI / 2, 0, 0)); }
function pumpkin(s = 1) { const g = grp(at(sph(0.13, C.orange, 1, 0.75, 1), 0, 0.1, 0), at(sph(0.1, C.orange, 1.28, 0.8, 0.6), 0, 0.1, 0), at(sph(0.1, C.orange, 0.6, 0.8, 1.28), 0, 0.1, 0), at(cyl(0.012, 0.018, 0.06, C.greenDark, 6), 0, 0.215, 0)); g.scale.setScalar(s); return g; }
function trough() { return grp(at(slabBox(0.9, 0.24, 0.36, C.woodDark), 0, 0.3, 0), at(rbox(0.82, 0.02, 0.28, C.water, 0.006), 0, 0.33, 0), ...[-0.36, 0.36].map(x => at(rbox(0.06, 0.2, 0.4, C.woodDark, 0.012), x, 0.1, 0)),
  at(cyl(0.025, 0.03, 0.8, C.dim, 8), 0.55, 0.4, 0), bar([0.55, 0.78, 0], [0.4, 0.7, 0], 0.02, C.dim, 6), bar([0.55, 0.7, 0], [0.75, 0.9, 0], 0.012, C.dim, 6)); }
function signpost(m = C.wood) { return grp(at(rbox(0.06, 1.1, 0.06, C.woodDark, 0.012), 0, 0.55, 0), at(rbox(0.5, 0.16, 0.03, m, 0.01), 0.12, 0.95, 0.03, 0, 0, 0.04), at(rbox(0.42, 0.14, 0.03, m, 0.01), -0.1, 0.74, 0.03, 0, 0, -0.05), at(box(0.3, 0.02, 0.004, C.woodDark), 0.12, 0.95, 0.047), at(box(0.24, 0.02, 0.004, C.woodDark), -0.1, 0.74, 0.047)); }
function windPump() {                                                  // pompa a vento da fattoria: traliccio e girante
  const g = new THREE.Group(), h = 2.6;
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => g.add(bar([a * 0.36, 0, b * 0.36], [a * 0.07, h, b * 0.07], 0.018, C.dim, 6)));
  [0.6, 1.3, 2.0].forEach(y => { const q = 0.36 - 0.29 * y / h; [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]].forEach(([a, b, c, e]) => g.add(bar([a * q, y, b * q], [c * q, y, e * q], 0.01, C.dim, 5))); });
  g.add(at(rbox(0.16, 0.14, 0.3, C.dim, 0.03), 0, h + 0.05, 0), at(cyl(0.05, 0.05, 0.08, C.steel, 10), 0, h + 0.05, 0.19, PI / 2, 0, 0), at(rbox(0.02, 0.3, 0.46, C.red, 0.008), 0, h + 0.1, -0.42), at(torus(0.5, 0.008, C.dim), 0, h + 0.05, 0.21));
  for (let i = 0; i < 10; i++) { const a = i * PI / 5, b = grp(at(box(0.13, 0.4, 0.008, C.steel), 0, 0.3, 0, 0, 0.3, 0)); b.rotation.z = a; b.position.set(0, h + 0.05, 0.21); g.add(b); }
  return g;
}

function buoy(m = C.red) { return grp(at(sph(0.2, m, 1, 0.8, 1), 0, 0.18, 0), at(cyl(0.21, 0.21, 0.05, C.white, 18), 0, 0.18, 0), at(cyl(0.02, 0.02, 0.5, C.dim, 6), 0, 0.55, 0), at(sph(0.04, C.ledOrange), 0, 0.82, 0), at(torus(0.06, 0.01, C.steel), 0, 0.38, 0, PI / 2, 0, 0)); }
function anchor() { return grp(bar([0, 0.03, -0.3], [0, 0.03, 0.3], 0.022, C.dim, 8), bar([-0.13, 0.03, 0.2], [0.13, 0.03, 0.2], 0.016, C.dim, 6), at(torus(0.05, 0.012, C.dim), 0, 0.03, 0.36, PI / 2, 0, 0), at(torus(0.2, 0.022, C.dim, PI), 0, 0.03, -0.1, PI / 2, 0, 0)); }
function net() { const g = new THREE.Group(), r = rng(31); for (let i = 0; i < 7; i++) g.add(at(torus(0.12 + r() * 0.1, 0.01, C.greenDark), (r() - 0.5) * 0.3, 0.02 + i * 0.012, (r() - 0.5) * 0.3, PI / 2 + (r() - 0.5) * 0.3, 0, 0)); [[0.2, 0.1], [-0.15, 0.2], [0.05, -0.22]].forEach(([x, z]) => g.add(at(sph(0.04, C.orange), x, 0.09, z))); return g; }
function quayCraneOld() {                                                 // gruetta da banchina, braccio verso +x
  return grp(at(rbox(0.5, 0.3, 0.5, C.concrete, 0.03), 0, 0.15, 0), at(cyl(0.09, 0.11, 1.5, C.yellow, 12), 0, 1.05, 0), bar([0, 1.75, 0], [1.3, 2.15, 0], 0.045, C.yellow, 8), bar([0, 1.3, 0], [0.7, 1.95, 0], 0.02, C.dim, 6), bar([0, 1.75, 0], [-0.4, 1.65, 0], 0.04, C.yellow, 8), at(rbox(0.26, 0.2, 0.24, C.dim, 0.03), -0.42, 1.62, 0),
    bar([1.28, 2.14, 0], [1.28, 1.2, 0], 0.006, C.dark, 4), at(torus(0.05, 0.014, C.steel, PI * 1.4), 1.28, 1.13, 0), at(rbox(0.18, 0.14, 0.16, C.dark, 0.02), 0.12, 1.9, 0), at(box(0.3, 0.06, 0.004, C.dark), 0, 0.2, 0.252));
}
function bench() {
  const g = grp(...[0.0, 0.11, 0.22].map(z => at(rbox(1.3, 0.035, 0.09, C.wood, 0.01), 0, 0.42, z - 0.11)), ...[0.58, 0.72].map(y => at(rbox(1.3, 0.09, 0.03, C.wood, 0.01), 0, y, -0.2, -0.15, 0, 0)));
  [-0.55, 0.55].forEach(x => g.add(at(rbox(0.05, 0.42, 0.34, C.dim, 0.012), x, 0.21, 0), bar([x, 0.4, -0.17], [x, 0.8, -0.23], 0.02, C.dim, 6))); return g;
}

function sofaOld(mat = C.blue) { return grp(at(rbox(1.5, 0.2, 0.58, mat, 0.06), 0, 0.3, 0), at(rbox(0.68, 0.1, 0.48, C.cream, 0.045), -0.36, 0.42, 0.04), at(rbox(0.68, 0.1, 0.48, C.cream, 0.045), 0.36, 0.42, 0.04), at(rbox(1.5, 0.62, 0.16, mat, 0.07), 0, 0.6, -0.25, -0.12, 0, 0), at(rbox(0.14, 0.38, 0.58, mat, 0.055), -0.78, 0.45, 0), at(rbox(0.14, 0.38, 0.58, mat, 0.055), 0.78, 0.45, 0),
  ...[[-0.68, -0.22], [0.68, -0.22], [-0.68, 0.22], [0.68, 0.22]].map(([x, z]) => at(cyl(0.025, 0.02, 0.2, C.woodDark, 8), x, 0.1, z)), at(rbox(0.3, 0.22, 0.1, C.orange, 0.045), -0.45, 0.58, -0.1, -0.25, 0, 0.12), at(rbox(0.3, 0.22, 0.1, C.yellow, 0.045), 0.4, 0.58, -0.1, -0.25, 0, -0.1)); }
const rug = (r = 1.3, m = C.cream, m2 = C.orange) => grp(at(cyl(r, r, 0.012, m, 44), 0, 0.006, 0), at(torus(r * 0.86, 0.012, m2), 0, 0.012, 0, PI / 2, 0, 0), at(torus(r * 0.5, 0.01, m2), 0, 0.012, 0, PI / 2, 0, 0));
function tvStand() { return grp(at(rbox(1.2, 0.36, 0.36, C.wood, 0.02), 0, 0.24, 0), ...[-0.5, 0.5].map(x => at(box(0.05, 0.06, 0.3, C.woodDark), x, 0.03, 0)), at(box(0.55, 0.26, 0.006, C.woodDark), -0.29, 0.24, 0.182), at(box(0.55, 0.26, 0.006, C.woodDark), 0.29, 0.24, 0.182),
  at(rbox(1.0, 0.6, 0.04, C.dark, 0.015), 0, 0.78, 0), at(box(0.94, 0.54, 0.004, C.screen), 0, 0.78, 0.022), at(rbox(0.3, 0.02, 0.16, C.dark, 0.008), 0, 0.43, 0), at(box(0.06, 0.08, 0.03, C.dark), 0, 0.46, 0), at(sph(0.008, C.ledOrange), 0.44, 0.52, 0.024)); }
function chair(mat = C.wood) { const g = grp(at(rbox(0.38, 0.04, 0.38, mat, 0.012), 0, 0.44, 0), at(rbox(0.36, 0.04, 0.34, C.cream, 0.015), 0, 0.475, 0), at(rbox(0.38, 0.3, 0.035, mat, 0.012), 0, 0.82, -0.175, -0.08, 0, 0));
  [[-0.16, -0.16, 0.95], [0.16, -0.16, 0.95], [-0.16, 0.16, 0.44], [0.16, 0.16, 0.44]].forEach(([x, z, h]) => g.add(at(box(0.035, h, 0.035, C.woodDark), x, h / 2, z))); return g; }
function gameTable() {
  const g = grp(at(rbox(0.8, 0.04, 0.8, C.wood, 0.012), 0, 0.7, 0), ...[[-0.34, -0.34], [0.34, -0.34], [-0.34, 0.34], [0.34, 0.34]].map(([x, z]) => at(box(0.045, 0.7, 0.045, C.woodDark), x, 0.35, z)), at(rbox(0.36, 0.012, 0.36, C.woodDark, 0.004), 0, 0.726, 0));
  for (let i = 0; i < 16; i++) { const x = (i % 4) - 1.5, z = Math.floor(i / 4) - 1.5; if ((i + Math.floor(i / 4)) % 2) g.add(at(box(0.085, 0.004, 0.085, C.cream), x * 0.085, 0.734, z * 0.085)); }
  [[-0.13, -0.13, C.dark], [0.04, 0.13, C.white], [0.13, -0.04, C.dark], [-0.04, 0.04, C.white], [0.13, 0.13, C.white]].forEach(([x, z, m]) => g.add(at(cyl(0.012, 0.022, 0.06, m, 8), x, 0.765, z)));
  g.add(at(cyl(0.038, 0.03, 0.07, C.white, 12), 0.3, 0.755, -0.26), at(rbox(0.16, 0.012, 0.22, C.paper, 0.004), -0.28, 0.727, 0.2, 0, 0.3, 0));
  return g;
}
function ivPoleOld() { const g = grp(at(cyl(0.012, 0.012, 1.7, C.steel, 8), 0, 0.9, 0), bar([-0.12, 1.72, 0], [0.12, 1.72, 0], 0.008, C.steel, 5), at(rbox(0.1, 0.18, 0.04, C.glass, 0.015), 0.1, 1.6, 0), tube([[0.1, 1.5, 0], [0.12, 1.2, 0.03], [0.06, 0.95, 0.06]], 0.005, C.glass));
  for (let i = 0; i < 5; i++) { const a = i * 1.2566; g.add(bar([0, 0.06, 0], [Math.cos(a) * 0.24, 0.04, Math.sin(a) * 0.24], 0.012, C.steel, 5), at(sph(0.025, C.dark), Math.cos(a) * 0.24, 0.025, Math.sin(a) * 0.24)); } return g; }

function workDesk(seed = 1) {
  const g = grp(at(rbox(1.6, 0.05, 0.72, C.white, 0.015), 0, 0.74, 0), at(rbox(0.05, 0.72, 0.66, C.grey, 0.015), -0.74, 0.36, 0), at(rbox(0.05, 0.72, 0.66, C.grey, 0.015), 0.74, 0.36, 0), at(rbox(0.4, 0.5, 0.6, C.grey, 0.015), 0.5, 0.3, 0));
  [-0.32, 0.26].forEach((x, i) => { const m = grp(at(rbox(0.56, 0.34, 0.025, C.dark, 0.01), 0, 0.29, 0), at(box(0.52, 0.3, 0.004, C.screen), 0, 0.29, 0.014), at(box(0.04, 0.16, 0.03, C.dim), 0, 0.07, -0.02), at(rbox(0.2, 0.014, 0.14, C.dim, 0.005), 0, 0.007, -0.02),
    bar([-0.12, 0.24, 0.018], [0.0, 0.34, 0.018], 0.005, i ? C.ledGreen : C.ledOrange, 4), bar([0.0, 0.34, 0.018], [0.12, 0.26, 0.018], 0.005, i ? C.ledGreen : C.ledOrange, 4)); m.position.set(x, 0.765, -0.2); m.rotation.y = i ? -0.22 : 0.22; g.add(m); });
  g.add(at(rbox(0.42, 0.016, 0.14, C.dim, 0.005), -0.05, 0.773, 0.12), at(rbox(0.06, 0.02, 0.1, C.dim, 0.008), 0.28, 0.775, 0.14), P(up(mug(seed % 2 ? C.orange : C.white), 0.765), -0.55, 0.15), P(up(books(2), 0.765), 0.56, 0.1, 0.4));
  return g;
}
function cobotCell() { return grp(at(rbox(0.6, 0.7, 0.6, C.grey, 0.03), 0, 0.35, 0), at(rbox(0.66, 0.04, 0.66, C.dim, 0.012), 0, 0.72, 0), at(box(0.5, 0.06, 0.004, C.yellow), 0, 0.3, 0.302), at(cobotArm(1.0, [0.5, 0.9, 1.1]), 0, 0.74, 0), at(cyl(0.03, 0.03, 0.03, C.red, 12), 0.22, 0.6, 0.31, PI / 2, 0, 0)); }
function testCourse() { return grp(at(rbox(1.6, 0.06, 1.0, C.grey, 0.015), 0, 0.03, 0), at(rbox(0.6, 0.02, 0.9, C.mid, 0.008), 1.08, 0.045, 0, 0, 0, -0.1), ...[[-0.5, -0.3], [-0.1, 0.25], [0.4, -0.15]].map(([x, z]) => at(cyl(0.05, 0.05, 0.3, C.orange, 12), x, 0.21, z)), at(box(1.5, 0.004, 0.04, C.yellow), 0, 0.062, 0.42), at(box(1.5, 0.004, 0.04, C.yellow), 0, 0.062, -0.42)); }
function mocapPost() { return grp(at(cyl(0.14, 0.16, 0.03, C.dark, 16), 0, 0.015, 0), at(cyl(0.016, 0.016, 2.0, C.dim, 8), 0, 1.0, 0), at(rbox(0.14, 0.1, 0.12, C.dark, 0.02), 0, 2.0, 0.05, 0.5, 0, 0), at(torus(0.035, 0.008, C.ledOrange), 0, 1.98, 0.115, 0.5, 0, 0)); }

function draftingTable() { return grp(at(rbox(1.3, 0.04, 0.85, C.white, 0.012), 0, 0.98, 0, 0.3, 0, 0), at(box(1.0, 0.004, 0.62, C.paper), 0, 1.003, 0.006, 0.3, 0, 0), bar([-0.5, 0, -0.3], [-0.5, 0.88, -0.2], 0.022, C.dim, 6), bar([0.5, 0, -0.3], [0.5, 0.88, -0.2], 0.022, C.dim, 6), bar([-0.5, 0, 0.3], [-0.5, 0.82, 0.1], 0.022, C.dim, 6), bar([0.5, 0, 0.3], [0.5, 0.82, 0.1], 0.022, C.dim, 6), bar([-0.5, 0.25, 0], [0.5, 0.25, 0], 0.016, C.dim, 6),
  at(box(0.9, 0.012, 0.03, C.dim), 0, 1.03, 0, 0.3, 0, 0), at(rbox(0.5, 0.01, 0.3, C.sky, 0.003), -0.15, 1.012, 0, 0.3, 0, 0.1), at(cyl(0.012, 0.012, 0.2, C.orange, 6), 0.4, 0.96, 0.3, 0.3, 0, PI / 2)); }
function coffeeTable() { return grp(at(rbox(0.9, 0.04, 0.5, C.wood, 0.015), 0, 0.36, 0), ...[[-0.38, -0.2], [0.38, -0.2], [-0.38, 0.2], [0.38, 0.2]].map(([x, z]) => at(cyl(0.018, 0.014, 0.36, C.dim, 6), x, 0.18, z)), P(up(books(2), 0.38), -0.2, 0.02, 0.3), P(up(mug(C.white), 0.38), 0.2, -0.08), at(rbox(0.26, 0.012, 0.18, C.dim, 0.005), 0.18, 0.386, 0.1, 0, -0.3, 0)); }
function coatRack() { const g = grp(at(cyl(0.18, 0.2, 0.03, C.dark, 16), 0, 0.015, 0), at(cyl(0.02, 0.02, 1.7, C.woodDark, 8), 0, 0.87, 0)); for (let i = 0; i < 5; i++) { const a = i * 1.2566; g.add(bar([0, 1.6, 0], [Math.cos(a) * 0.16, 1.72, Math.sin(a) * 0.16], 0.012, C.woodDark, 5)); }
  g.add(at(rbox(0.3, 0.5, 0.12, C.navy, 0.05), 0.1, 1.38, 0.08, 0, 0.5, 0), at(sph(0.1, C.orange, 1, 0.6, 1), -0.1, 1.76, -0.08)); return g; }
function plotter() { return grp(at(rbox(1.3, 0.22, 0.36, C.cream, 0.04), 0, 1.0, 0), at(rbox(1.0, 0.03, 0.1, C.dark, 0.01), 0, 1.02, 0.17), at(box(0.9, 0.5, 0.004, C.paper), 0, 0.72, 0.2, 0.12, 0, 0), ...[-0.55, 0.55].flatMap(x => [at(box(0.05, 0.9, 0.05, C.dim), x, 0.45, 0), at(box(0.05, 0.04, 0.5, C.dim), x, 0.03, 0)]), bar([-0.55, 0.3, 0], [0.55, 0.3, 0], 0.014, C.dim, 6), at(box(0.1, 0.05, 0.005, C.screen), 0.5, 1.06, 0.185), at(sph(0.01, C.ledGreen), 0.42, 1.06, 0.19)); }
function modelShelf() {
  const g = grp(at(rbox(1.2, 0.04, 0.3, C.wood, 0.01), 0, 0.9, 0), at(rbox(1.2, 0.04, 0.3, C.wood, 0.01), 0, 0.45, 0), at(rbox(1.2, 0.04, 0.3, C.wood, 0.01), 0, 0.03, 0), ...[-0.58, 0.58].map(x => at(rbox(0.04, 0.9, 0.3, C.wood, 0.01), x, 0.47, 0)));
  [[-0.4, 0.92, C.white], [0.0, 0.92, C.orange], [0.38, 0.92, C.grey], [-0.3, 0.47, C.orange], [0.2, 0.47, C.white]].forEach(([x, y, m], i) => { const k = (i % 3) * 0.04; g.add(at(rbox(0.14, 0.1 + k, 0.12, m, 0.03), x, y + 0.05 + k / 2, 0), at(sph(0.05, i % 2 ? C.white : C.grey), x, y + 0.14 + k, 0), at(sph(0.012, C.ledOrange), x, y + 0.145 + k, 0.045)); });
  g.add(P(up(books(3), 0.05), -0.25, 0.0, 0.1), P(up(cardbox(0.26, 0.2, 0.22, false), 0.05), 0.3, 0)); return g;
}

function cnc() {                                                       // macchina chiusa, con la finestra illuminata. Fronte verso +z
  return grp(at(rbox(1.5, 1.5, 1.0, C.grey, 0.05), 0, 0.78, 0), at(rbox(1.5, 0.1, 1.02, C.dim, 0.02), 0, 0.06, 0), at(rbox(0.8, 0.6, 0.02, C.screen, 0.015), -0.18, 0.95, 0.5), at(box(0.7, 0.03, 0.006, C.ledWhite), -0.18, 1.2, 0.512), at(rbox(0.3, 0.42, 0.06, C.dark, 0.02), 0.52, 1.0, 0.52), at(box(0.22, 0.16, 0.006, C.screen), 0.52, 1.08, 0.552), at(box(0.16, 0.012, 0.004, C.ledOrange), 0.52, 1.1, 0.556), at(box(0.1, 0.012, 0.004, C.ledGreen), 0.5, 1.06, 0.556),
    at(cyl(0.03, 0.03, 0.03, C.red, 12), 0.52, 0.86, 0.555, PI / 2, 0, 0), at(box(1.4, 0.05, 0.006, C.orange), 0, 0.3, 0.502), at(rbox(0.5, 0.1, 0.5, C.dim, 0.02), 0.3, 1.58, 0), P(up(signalTower(), 1.53), -0.55, -0.3));
}
function safetyFence(len = 2.0) {
  const g = new THREE.Group(), n = Math.max(1, Math.round(len / 1.0)), st = len / n;
  for (let i = 0; i <= n; i++) g.add(at(rbox(0.05, 1.3, 0.05, C.yellow, 0.012), -len / 2 + i * st, 0.65, 0), at(rbox(0.14, 0.02, 0.14, C.dark, 0.006), -len / 2 + i * st, 0.01, 0));
  for (let i = 0; i < n; i++) { const x0 = -len / 2 + i * st + 0.05, x1 = x0 + st - 0.1; [0.15, 1.2].forEach(y => g.add(bar([x0, y, 0], [x1, y, 0], 0.01, C.dim, 5)));
    for (let k = 0; k <= 6; k++) { const x = x0 + (x1 - x0) * k / 6; g.add(bar([x, 0.15, 0], [x, 1.2, 0], 0.005, C.dim, 4)); } for (let y = 0.36; y < 1.2; y += 0.21) g.add(bar([x0, y, 0], [x1, y, 0], 0.005, C.dim, 4)); }
  return g;
}
function agv() { return grp(at(rbox(0.7, 0.16, 0.5, C.white, 0.05), 0, 0.14, 0), at(rbox(0.72, 0.03, 0.52, C.dark, 0.012), 0, 0.05, 0), at(box(0.5, 0.02, 0.006, C.ledOrange), 0, 0.14, 0.252), at(rbox(0.6, 0.02, 0.42, C.dim, 0.008), 0, 0.23, 0), at(cyl(0.05, 0.05, 0.04, C.dark, 14), 0.26, 0.25, 0.16), P(up(cardbox(0.36, 0.24, 0.3), 0.24), -0.05, 0, 0.1)); }
function pedestalArm(q = [0.4, 1.0, 1.0]) { return grp(at(cyl(0.2, 0.24, 0.5, C.dim, 18), 0, 0.25, 0), at(cyl(0.26, 0.26, 0.03, C.dark, 18), 0, 0.515, 0), at(cobotArm(1.1, q), 0, 0.53, 0)); }

/* ============================================================
   Gli ambienti (v0.4: area più ampia del 50%, più oggetti)
   Regole di posa: le cose alte stanno dietro (-x e -z), quelle basse davanti (+x e +z).
   'meet': mascotte a (-0.55, 0), cliente a (0.75, 0); il corridoio d'uscita, verso +x a z ≈ 1.7, resta libero.
   'work': dietro al cliente (x da -1.5 a 6, z sotto -2) restano liberi il posto della nuvola e della flotta;
           il robot arriva da -x, tra z = 1 e z = 3.
   ============================================================ */
/* ---------- arredi veri: modelli low poly scelti a mano, alleggeriti con tools/prop_glb.py (autori in CREDITI.md).
   Nei file sono già in unità di scena, con l'origine al centro della base e il davanti verso +Z. Se un file manca, resta l'arredo fatto a mano ---------- */
const PROP = {};
const PROP_NAMES = ['forklift', 'tractor', 'scarecrow', 'wheelbarrow', 'wheelchair', 'ship', 'container_yellow', 'container_blue', 'container_red', 'crane', 'pallet',
  'plant_tall', 'plant_snake', 'plant_small', 'printer_bambu', 'printer_resin', 'ivpole', 'sofa', 'bed', 'vitals', 'bedtable', 'pallet_truck', 'tree_a', 'tree_b'];
export function preloadProps(loader, base = 'assets/models/arredi/') {
  const one = k => new Promise(done => loader.load(base + k + '.glb', g => {
    g.scene.traverse(o => { if (o.isMesh && o.material) { const m = o.material; m.metalness = 0; m.roughness = Math.max(0.62, m.roughness ?? 0.7); m.envMapIntensity = 0.5;
      if (m.transparent && m.map) { m.transparent = false; m.alphaTest = 0.5; m.depthWrite = true; } } });       // le foglie ritagliate dalla texture: taglio netto, niente ordinamento delle trasparenze
    PROP[k] = g.scene; done(); }, undefined, () => done()));
  return Promise.all(PROP_NAMES.map(one));
}
const prop = (k, s = 1) => { if (!PROP[k]) return null; const c = PROP[k].clone(true); if (s !== 1) c.scale.multiplyScalar(s); return grp(c); };
const Q = (o, ...a) => o ? P(o, ...a) : null;                             // per gli arredi che esistono solo come modello: se manca, niente
const forklift = () => prop('forklift') || forkliftOld();                 // forche verso +z
const tractor = () => prop('tractor') || tractorOld();                    // muso verso +z
const scarecrow = () => prop('scarecrow') || scarecrowOld();
const wheelbarrow = () => prop('wheelbarrow') || wheelbarrowOld();        // manici verso -z
const wheelchair = () => prop('wheelchair') || wheelchairOld();           // guarda +z
const boat = () => prop('ship', 2) || boatOld();                          // prua verso +x, banchina dal lato +z. Lunga 14,4: il doppio di come esce dal file
const palletJack = () => prop('pallet_truck') || palletJackOld();         // forche verso +z
const tree = (h = 2.2, seed = 3) => prop(seed % 2 ? 'tree_a' : 'tree_b', h / 2.2) || treeOld(h, seed);
const quayCrane = () => prop('crane') || quayCraneOld();                  // braccio verso +x
const pallet = () => prop('pallet') || palletOld();
const printer3d = () => prop('printer_bambu') || printer3dOld();
const resinPrinter = () => prop('printer_resin');
const ivPole = () => prop('ivpole') || ivPoleOld();
const sofa = mat => prop('sofa') || sofaOld(mat);                         // schienale verso -z
const plant = (kind = 0, s = 1) => prop(['plant_tall', 'plant_snake', 'plant_small'][kind] || 'plant_tall', s) || plantOld(kind, s);
const container = mat => prop(mat === C.blue ? 'container_blue' : mat === C.orange || mat === C.red ? 'container_red' : 'container_yellow') || containerOld(mat);      // lungo x
const hospitalBed = () => prop('bed'), vitals = () => prop('vitals'), bedTable = () => prop('bedtable');

const set = (...items) => { const g = bake(grp(...items.filter(Boolean))); g.traverse(o => { if (o.material === WATER) { o.castShadow = false; o.renderOrder = 3; } }); return g; };       // l'acqua non fa ombra sul suo fondale

const ENV = {
  // ---- MANIFATTURA: magazzino di fabbrica ----
  factory: v => v === 'meet' ? set(
    P(rack(2.8, 1.8, 2), -1.0, -3.7), P(rack(2.6, 1.8, 11), 2.1, -3.7), P(rack(2.4, 1.8, 7), -4.1, -2.0, PI / 2), P(rack(2.4, 1.8, 13), -4.1, 0.9, PI / 2),
    P(tape(6.4), 0.4, -3.05), P(tape(5.6), -3.45, -0.5, PI / 2), P(drum(C.blue), -3.5, -3.6), P(drum(C.yellow), -3.0, -3.95), P(drum(C.blue), -3.95, -4.05),
    P(forklift(), -2.9, -2.0, -0.85), P(palletLoad(3, 2), 3.2, -2.1, 0.12), P(palletStack(5), 4.2, -2.9, 0.3), P(handTruck(), 2.1, -2.5, -0.5), P(extinguisher(), 0.55, -3.2),
    P(cardbox(0.4, 0.3, 0.34), -0.4, -2.6, 0.3), P(up(cardbox(0.3, 0.2, 0.26), 0.302), -0.42, -2.62, -0.2), P(cardbox(0.3, 0.24, 0.28), 0.15, -2.8, -0.4),
    P(workbench(), 4.6, -0.9, -PI / 2), P(cone(), 3.6, -0.2), P(barrel(), 4.4, -4.0),
    P(conveyor(2.4, 3), -2.0, 3.2), P(palletJack(), -2.5, 1.7, 2.3), P(barrier(1.6), 0.3, 3.9), P(cone(), 1.3, 3.3), P(cone(), -3.4, 2.5), P(palletLoad(6, 1), -3.9, 3.4, -0.2), P(cardbox(0.36, 0.26, 0.3), -0.5, 3.0, 0.5))
    : set(P(rack(2.8, 1.8, 5), -3.9, -4.7), P(rack(2.4, 1.8, 9), -6.4, -2.7, PI / 2), P(tape(4.6), -3.9, -4.0), P(palletLoad(8, 2), -5.2, -2.7, 0.15), P(conveyor(2.2, 3), -2.9, -2.9, PI / 2), P(forklift(), -4.4, -1.1, 2.2),
      P(cone(), -1.9, -1.9), P(drum(C.blue), -5.9, -4.5), P(drum(C.yellow), -5.4, -4.85), P(palletStack(4), -6.5, -0.4, 0.2), P(cardbox(0.36, 0.26, 0.3), -2.1, -4.1, 0.4),
      P(palletLoad(4, 1), 5.6, 0.9, -0.2), P(palletJack(), 5.9, -0.8, 0.4), P(palletStack(4), 6.7, 2.3, 0.2), P(cardbox(0.36, 0.28, 0.3), 4.9, -2.4, 0.4), P(drum(C.yellow), 6.8, -2.3), P(cone(), 4.7, 2.3), P(barrier(1.6), 7.2, 0.2, PI / 2), P(handTruck(), 5.2, 3.1, 0.8), P(workbench(), 7.0, -3.9, -0.4)),

  // ---- AGRICOLTURA: campo di granturco, staccionata, trattore d'epoca ----
  agri: v => v === 'meet' ? set(
    cornField(-5.0, -2.5, -4.2, 1.0, 9), cornField(-1.8, 1.7, -4.7, -3.3, 14, 0.5, 0.46), P(tractor(), 2.3, -1.9, PI / 2 - 0.35), P(windPump(), 4.0, -4.1, -0.6), P(tree(2.4, 3), -5.3, 2.7),
    P(fence(4.2), -2.5, 3.4), P(fence(3.0), 4.5, -2.3, PI / 2), P(scarecrow(), -1.9, -1.5, 0.7), P(wheelbarrow(), -0.2, -2.3, PI / 2 + 0.3), P(sack(), 0.9, -2.6), P(sack(C.straw), 1.25, -2.85, 0.5),
    P(hayBale(true), -1.9, 2.0, 0.3), P(hayBale(false), -3.0, 2.2, 0.15), P(up(hayBale(false), 0.3), -2.97, 2.18, -0.25), P(hayBale(false), -3.75, 2.35, -0.1), P(hayBale(true), -1.2, 2.75, 1.2),
    P(produce(), -0.4, 2.6, 0.2), P(produce(0.4, 0.2, 0.32, [C.corn, C.corn, C.leaf]), 0.3, 2.9, -0.3), P(pumpkin(), 0.95, 3.3), P(pumpkin(0.8), 1.25, 3.05), P(pumpkin(1.2), 0.55, 3.5), P(signpost(), 2.0, 3.7, -0.5),
    P(milkCan(), 2.9, -0.6), P(milkCan(), 3.15, -0.35), P(trough(), 4.0, -0.4, PI / 2 - 0.2))
    : set(cornField(-6.2, -2.2, -5.0, -2.4, 5, 0.5, 0.43), P(hayBale(true), -1.9, -1.6, 0.4), P(wheelbarrow(), -2.9, -1.4, 0.6), P(fence(3.6), -6.9, -3.4, PI / 2), P(scarecrow(), -4.3, -1.7, 0.5), P(tree(2.3, 5), -6.7, -0.4), P(sack(), -5.4, -1.3), P(sack(C.straw), -5.75, -1.1, 0.4),
      P(tractor(), 5.8, -1.2, -0.5), P(hayBale(true), 5.2, 1.2, 0.5), P(hayBale(false), 6.2, 1.7, -0.2), P(up(hayBale(false), 0.3), 6.22, 1.72, 0.3), P(produce(), 4.8, -2.6, 0.3), P(milkCan(), 6.9, 0.3), P(trough(), 7.1, -2.4, PI / 2), P(windPump(), 7.7, -4.5, -0.4), P(pumpkin(), 4.7, 2.6), P(pumpkin(0.8), 5.0, 2.9), P(fence(3.0), 6.3, 3.7, 0.1)),

  // ---- MARITTIMO: banchina del porto con il peschereccio ormeggiato. Barca e container sono in scala con le pedine ----
  sea: v => v === 'meet' ? set(
    P(water(20, 7.6, 4), -0.2, -6.65), P(kerb(20), -0.2, -2.7), P(up(boat(), 0.02), -0.8, -4.55, 0.01), P(bollard(), -2.7, -2.3), P(bollard(), 2.0, -2.3),
    tube([[-2.7, 0.2, -2.3], [-2.75, 0.5, -2.75], [-2.9, 1.55, -3.3]], 0.016, C.straw), tube([[2.0, 0.2, -2.3], [2.1, 0.5, -2.75], [2.25, 1.55, -3.3]], 0.016, C.straw),
    P(up(dinghy(), 0.02), 8.6, -3.7, 0.25), P(buoy(), 6.9, -8.9), P(buoy(C.yellow), -7.2, -9.4), P(quayCrane(), 4.1, -2.3, -PI / 2, 1.5),
    P(container(C.blue), -7.4, 1.2, PI / 2 + 0.04), P(up(container(C.orange), 1.622), -7.4, 1.05, PI / 2 - 0.03), P(container(C.navy), -9.3, 1.6, PI / 2), P(up(seagull(), 3.245), -7.3, 2.0, 1.2), P(up(seagull(), 0.31), 2.0, -2.3, 2.4),
    P(lampPost(), -3.6, -2.35, PI), P(lampPost(), 6.2, -2.35, PI), P(ropeCoil(), -0.4, -1.9), P(ropeCoil(), 1.2, -1.5),
    P(crate(0.44, 0.3, 0.36), -2.6, 1.9, 0.3), P(up(lobsterPot(), 0.3), -2.6, 1.9, 0.5), P(lobsterPot(), -3.3, 2.7, -0.3), P(lobsterPot(), -2.0, 3.0, 0.6), P(fishBox(), -1.5, 2.4, -0.15), P(up(fishBox(false), 0.145), -1.48, 2.42, 0.1), P(fishBox(), -0.6, 3.0, 0.35),
    P(net(), -3.0, 3.7), P(anchor(), -0.9, 3.8, 0.7), P(crate(0.34, 0.24, 0.3), 0.4, 3.4, 0.5),
    P(barrel(), 6.0, -1.4), P(barrel(), 6.45, -0.95), P(lifeRing(), 5.6, -2.3, -0.3), P(bench(), 5.9, 0.6, -PI / 2))
    : set(P(water(25, 7.6, 6), -1.5, -7.5), P(kerb(25), -1.5, -3.55), P(up(boat(), 0.02), -5.2, -5.4, 0.01), P(bollard(), -7.8, -3.15), P(bollard(), -3.2, -3.15),
      tube([[-7.8, 0.2, -3.15], [-7.85, 0.5, -3.6], [-8.05, 1.55, -4.15]], 0.016, C.straw), tube([[-3.2, 0.2, -3.15], [-3.15, 0.5, -3.6], [-2.95, 1.55, -4.15]], 0.016, C.straw), P(up(seagull(), 0.31), -3.2, -3.15, 2.4),
      P(up(dinghy(), 0.02), 8.6, -4.6, -0.2), P(buoy(), -11.4, -10.2), P(buoy(C.yellow), 8.4, -9.6), P(quayCrane(), -1.2, -3.15, -PI / 2, 1.5),
      P(crate(0.44, 0.3, 0.36), -4.9, -1.5, 0.3), P(up(lobsterPot(), 0.3), -4.9, -1.5, 0.5), P(fishBox(), -3.9, -1.6, -0.2), P(net(), -5.9, -0.7), P(container(C.navy), -8.6, -0.4, PI / 2), P(up(container(C.orange), 1.622), -8.6, -0.55, PI / 2 + 0.04),
      P(barrel(), 5.6, 0.6), P(barrel(), 6.1, -0.1), P(barrel(), 6.3, 0.8), P(lifeRing(), 6.4, -3.1, -0.2), P(ropeCoil(), 4.9, -2.6), P(fishBox(), 5.2, 2.0, 0.4), P(up(fishBox(false), 0.145), 5.22, 2.02, 0.1), P(lampPost(), 7.6, -3.2, PI), P(anchor(), 5.9, 3.0, 0.4), P(bench(), 7.2, 1.6, -PI / 2)),

  // ---- SANITÀ: la sala comune di una residenza per anziani ----
  health: v => v === 'meet' ? set(
    P(rug(1.9), 0.1, 0.1), P(tvStand(), -1.6, -3.95), P(sofa(C.blue), -1.6, -2.2, PI), P(teaTable(), -1.6, -3.05), P(armchair(C.green), -3.3, -3.0, PI / 2 - 0.3), P(floorLamp(), -3.4, -4.05),
    P(bookshelf(1.5, 1.7, 5), 1.0, -4.0), P(bookshelf(1.2, 1.7, 8), 2.5, -4.0), P(plant(0), 3.8, -3.6), P(wheelchair(), 3.2, -1.7, -0.7), P(ivPole(), 4.0, -2.4), P(plant(1, 1.1), -4.7, -1.7),
    P(gameTable(), -3.7, 0.5), P(chair(), -3.7, -0.2), P(chair(), -3.7, 1.2, PI), P(chair(), -4.45, 0.5, PI / 2),
    P(walker(), -2.6, 2.3, PI / 2 + 0.3), P(medCart(), -1.5, 3.2, 0.2), P(sideTable(), 0.2, 3.5), P(plant(2, 0.9), -4.5, 2.2), P(armchair(C.blue), -3.8, 3.4, PI / 2 + 0.9), P(plant(2, 0.8), 4.4, -0.5))
    : set(P(rug(1.6), -3.9, -2.9), P(bookshelf(1.4, 1.7, 9), -3.6, -4.8), P(tvStand(), -5.5, -4.6, 0.3), P(sofa(C.blue), -5.6, -2.6, PI / 2), P(teaTable(), -3.9, -2.9), P(armchair(C.green), -2.4, -3.7, -0.35), P(floorLamp(), -6.3, -3.9), P(plant(0), -2.2, -4.9),
      P(gameTable(), -6.4, -0.3), P(chair(), -6.4, 0.45, PI), P(chair(), -5.65, -0.3, -PI / 2),
      P(wheelchair(), 5.8, 0.4, -1.0), P(plant(2, 0.9), 6.8, -1.2), P(walker(), 5.2, -2.6, 0.4), P(medCart(), 6.4, 2.0, -0.5), P(armchair(C.blue), 7.4, 0.6, -PI / 2), P(ivPole(), 6.0, 3.9), P(sideTable(), 7.2, -2.6), Q(hospitalBed(), 7.3, 3.2, -PI / 2), Q(vitals(), 8.1, 4.4, -0.5), Q(bedTable(), 6.0, 2.6, 0.3)),

  // ---- RICERCA: laboratorio di robotica ----
  rnd: v => v === 'meet' ? set(
    P(labBench(2.3), 0.5, -3.8), P(workDesk(1), 3.2, -3.7), P(officeChair(), 3.1, -2.9, PI), P(plant(1, 0.9), 2.0, -4.0), P(serverRack(), -3.8, -3.8), P(serverRack(), -3.15, -3.8), P(stool(), 0.3, -3.0),
    P(whiteboard(), -4.2, -1.0, PI / 2), P(binRack(1.6, 1.7, 6), -4.3, 1.7, PI / 2), P(cobotCell(), -2.1, -2.4, 0.4), P(toolTrolley(), -2.9, 0.7, 0.6),
    P(testCourse(), 3.4, -1.3, 0.15), P(mocapPost(), 2.2, -2.3, 0.8), P(mocapPost(), 4.8, -2.4, -0.8), P(mocapPost(), 4.9, -0.3, -2.2),
    P(smallTable(), -2.7, 2.7), P(up(printer3d(), 0.62), -2.7, 2.7, -0.3), P(smallTable(0.5, 0.45), -3.7, 2.2), Q(resinPrinter() && up(resinPrinter(), 0.62), -3.7, 2.2, 0.4), P(cableReel(), -1.4, 3.1, 0.5), P(crate(0.4, 0.28, 0.32, C.grey), -0.5, 3.4, 0.2), P(tripod(), -3.8, 3.2, 0.8), P(cardbox(0.34, 0.26, 0.3), 0.4, 3.6, -0.3), P(cardbox(0.3, 0.22, 0.26), -1.6, 2.2, 0.6))
    : set(P(labBench(2.2), -3.7, -4.8), P(binRack(1.6, 1.7, 6), -5.9, -4.7), P(serverRack(), -6.5, -3.2, PI / 2), P(serverRack(), -6.5, -2.55, PI / 2), P(stool(), -3.3, -4.0), P(cableReel(), -2.0, -2.4, 0.5), P(plant(1, 0.9), -2.0, -4.9), P(cobotCell(), -5.0, -1.4, 0.8), P(workDesk(2), -6.6, -0.2, PI / 2),
      P(whiteboard(), 6.9, -1.2, -PI / 2 + 0.25), P(tripod(), 5.7, 1.6, 0.4), P(crate(0.4, 0.28, 0.32, C.grey), 5.1, -2.8, -0.2), P(smallTable(), 6.6, 3.0), P(up(printer3d(), 0.62), 6.6, 3.0, -0.4), P(smallTable(0.5, 0.45), 5.3, 3.6), Q(resinPrinter() && up(resinPrinter(), 0.62), 5.3, 3.6, 0.3), P(testCourse(), 5.9, 0.2, PI / 2 + 0.1), P(mocapPost(), 4.9, -1.3, 0.6), P(mocapPost(), 7.1, 1.6, -2.4)),
};
export const makeEnv = (market, variant) => (ENV[market] || ENV.factory)(variant);

/* ---------- gli arredi dello studio vero, ricavati dalle foto ---------- */
const SCREEN_ON = new THREE.MeshStandardMaterial({ color: 0x18222e, emissive: 0x4472a8, emissiveIntensity: 0.85, roughness: 0.3 });
function longTable(n = 3, w = 1.74, dd = 1.0) {                       // piani bianchi accostati, su gambe di profilato d'alluminio
  const g = new THREE.Group(), L = n * w;
  for (let i = 0; i < n; i++) g.add(at(rbox(w - 0.008, 0.05, dd, C.white, 0.012), -L / 2 + (i + 0.5) * w, 0.75, 0), at(box(w - 0.03, 0.014, dd - 0.02, C.wood), -L / 2 + (i + 0.5) * w, 0.72, 0));
  for (let i = 0; i <= n; i++) { const x = -L / 2 + i * w + (i === 0 ? 0.14 : i === n ? -0.14 : 0); g.add(at(box(0.045, 0.71, 0.045, C.steel), x, 0.355, -dd / 2 + 0.1), at(box(0.045, 0.71, 0.045, C.steel), x, 0.355, dd / 2 - 0.1), at(box(0.045, 0.045, dd - 0.2, C.steel), x, 0.09, 0), at(box(0.045, 0.045, dd - 0.2, C.steel), x, 0.69, 0)); }
  return g;
}
function imac(w = 0.9) {                                              // schermo tutto-in-uno bianco, come quello della mascotte. Guarda verso +z
  return grp(at(rbox(w, w * 0.6, 0.035, C.white, 0.015), 0, w * 0.5, 0), at(box(w * 0.94, w * 0.47, 0.01, SCREEN_ON), 0, w * 0.545, 0.02), at(box(w * 0.4, 0.012, 0.004, C.paper), -w * 0.2, w * 0.66, 0.027), at(box(w * 0.28, 0.012, 0.004, C.paper), -w * 0.26, w * 0.6, 0.027),
    at(rbox(w * 0.2, w * 0.3, 0.03, C.grey, 0.01), 0, w * 0.15, -0.06, 0.22, 0, 0), at(rbox(w * 0.34, 0.02, w * 0.22, C.grey, 0.008), 0, 0.01, -0.03));
}
function tvShelf() {                                                  // la parete attrezzata in fondo: ante bianche, montanti d'alluminio, ripiani in legno, TV al centro. Fronte verso +z
  const W = 2.7, g = grp(at(rbox(W, 0.74, 0.4, C.white, 0.012), 0, 0.37, 0), at(rbox(W, 0.03, 0.34, C.wood, 0.008), 0, 1.86, -0.02), at(rbox(W / 3 - 0.06, 0.03, 0.34, C.wood, 0.008), -W / 3, 1.3, -0.02), at(rbox(W / 3 - 0.06, 0.03, 0.34, C.wood, 0.008), W / 3, 1.3, -0.02));
  for (let i = 1; i < 4; i++) g.add(at(box(0.008, 0.68, 0.006, C.grey), -W / 2 + i * W / 4, 0.37, 0.201));
  [-W / 2 + 0.03, -W / 6, W / 6, W / 2 - 0.03].forEach(x => g.add(at(box(0.035, 1.34, 0.035, C.steel), x, 1.41, -0.16)));
  g.add(at(rbox(1.2, 0.68, 0.04, C.dark, 0.012), 0, 1.28, 0.02), at(box(1.15, 0.63, 0.004, SCREEN_ON), 0, 1.28, 0.042), at(box(0.5, 0.02, 0.005, C.paper), -0.15, 1.34, 0.046), at(box(0.34, 0.014, 0.005, C.paper), -0.23, 1.28, 0.046));
  // gli oggetti sui ripiani: modellini, libri, scatole, la navicella in alto a destra
  g.add(at(rbox(0.36, 0.22, 0.06, C.navy, 0.01), 0.05, 1.99, 0, -0.12, 0, 0), at(lathe([[0, 0], [0.05, 0], [0.035, 0.12], [0.012, 0.2], [0, 0.2]], C.red, 10), -0.95, 1.875, 0), at(rbox(0.5, 0.05, 0.16, C.mid, 0.02), 0.95, 1.9, 0.0, 0, 0.15, 0), at(rbox(0.16, 0.03, 0.1, C.mid, 0.01), 0.9, 1.94, 0),
    ...[-1.15, -0.98, -0.82].map((x, i) => at(rbox(0.11, 0.1 + i * 0.03, 0.1, [C.grey, C.white, C.dark][i], 0.02), x, 1.365 + i * 0.015, 0)), at(sph(0.05, C.white), -0.98, 1.5, 0), at(rbox(0.18, 0.2, 0.03, C.red, 0.008), -0.72, 0.85, 0.1, -0.15, 0, 0), ...[0, 1, 2, 3].map(i => at(rbox(0.035, 0.2 - (i % 2) * 0.03, 0.15, [C.blue, C.yellow, C.cream, C.navy][i], 0.005), -1.2 + i * 0.04, 0.84, 0.05)),
    at(sph(0.05, C.white, 1, 1.2, 1), -0.25, 0.8, 0.1), at(sph(0.05, C.white, 1, 1.2, 1), -0.1, 0.8, 0.1), at(rbox(0.3, 0.2, 0.26, C.white, 0.02), 0.95, 1.415, 0), at(box(0.2, 0.13, 0.004, C.screen), 0.92, 1.42, 0.132), at(lathe([[0, 0], [0.055, 0], [0.06, 0.14], [0.04, 0.2], [0, 0.2]], C.dark, 12), 0.62, 0.74, 0.05),
    at(cyl(0.03, 0.03, 0.2, C.mid, 8), 0.95, 1.975, -0.08), at(rbox(0.5, 0.02, 0.3, C.green, 0.006), 0.2, 0.75, 0.0));
  return g;
}
function softbox() {                                                  // luce da studio ottagonale, su stativo. Guarda verso +z, un po' in basso
  const g = grp(at(cyl(0.016, 0.02, 1.9, C.dark, 8), 0, 0.95, 0)); [0, 1, 2].forEach(i => { const a = i * 2.094 + 0.4; g.add(bar([0, 0.5, 0], [Math.cos(a) * 0.36, 0, Math.sin(a) * 0.36], 0.012, C.dark, 6)); });
  const head = grp(at(cyl(0.42, 0.1, 0.42, C.dark, 8), 0, 0, 0.21, PI / 2, 0, 0), at(cyl(0.4, 0.4, 0.012, C.ledWhite, 8), 0, 0, 0.424, PI / 2, 0, 0), at(rbox(0.12, 0.12, 0.16, C.dim, 0.02), 0, 0, -0.06)); at(head, 0, 1.95, 0.05, 0.35, 0, 0); g.add(head);
  return g;
}
const blackBin = () => grp(lathe([[0, 0], [0.13, 0], [0.16, 0.42], [0.146, 0.42], [0.12, 0.03], [0, 0.03]], C.dark, 16));
const bottle = () => grp(at(cyl(0.032, 0.034, 0.16, C.sky, 10), 0, 0.08, 0), at(cyl(0.014, 0.03, 0.04, C.sky, 10), 0, 0.18, 0), at(cyl(0.016, 0.016, 0.02, C.blue, 8), 0, 0.21, 0), at(cyl(0.0345, 0.0345, 0.05, C.blue, 10), 0, 0.09, 0));

/* lo studio di Unconventional Minds, ricostruito dalle foto (muri a parte): coordinate rispetto a x = B.x, z = 0.
   Il tavolo lungo bianco corre lungo x, centrato a z = -0.6, piano a 0.775; il posto della mascotte è a x = 0, dal lato +z.
   Niente sedie, niente tappeto e niente oggetti neri sul tavolo: solo tre schermi bianchi tipo iMac più quello della mascotte (scelta di UM).
   In fondo (a -x) la parete attrezzata con la TV; dietro (a z = -3.3) la parete di policarbonato e, oltre, l'officina.
   La pedana del robot è a (1.75, 0.55) e lo scaffale degli attuatori a (2.1, -1.0); la mascotte arriva da -x a z ≈ 1.7. */
export function makeStudio() {
  const Y = 0.776, T = -1.85;                                         // T = centro del tavolo lungo x
  const on = (o, x, z, ry = 0) => P(up(o, Y), x, z, ry);
  return set(P(longTable(3), T, -0.6),
    on(imac(), -3.8, -0.66, 0.14), on(imac(), -2.6, -0.7, -0.08), on(imac(), -1.4, -0.66, 0.16),                  // tre schermi, più quello della mascotte a x = -0.1
    on(bottle(), -4.2, -0.3), on(mug(C.white), -3.1, -0.28), on(mug(), 0.72, -0.4), on(books(3), -1.95, -0.3, 0.3), on(rbox(0.07, 0.05, 0.07, C.orange, 0.012), -0.85, -0.3, 0.4),
    on(rbox(0.26, 0.02, 0.19, C.paper, 0.004), -0.55, -0.42, 0.2), on(rbox(0.02, 0.012, 0.13, C.orange, 0.004), -0.5, -0.4, 0.9),
    P(tvShelf(), -5.75, -0.6, PI / 2), P(softbox(), -5.4, 1.5, PI / 2 + 0.55), P(softbox(), -5.4, -2.6, PI / 2 - 0.5),
    P(plant(1, 1.3), 1.3, -3.02), P(plant(1, 1.15), 3.3, -3.0), P(blackBin(), 0.45, -3.05), P(tripod(), 3.95, -2.6, 0.6), P(plant(2, 0.8), -4.9, 2.0), P(cardbox(0.34, 0.26, 0.3), 4.6, -1.9, 0.4), P(up(cardbox(0.3, 0.2, 0.26), 0.262), 4.62, -1.92, -0.2));
}
/* l'officina, oltre la parete: banchi, stampanti, scaffali, l'area di prova segnata a terra e la pedana del robot fermo in un angolo */
export const WORKSHOP = { corner: [-4.2, -6.3], door: [1.7, 2.8], wallZ: -3.3 };
export function makeWorkshop() {
  const [cx, cz] = WORKSHOP.corner;
  return set(P(workbench(), -3.9, -7.8), P(workbench(), -2.2, -7.8), P(binRack(1.9, 1.7, 31), -0.3, -7.9), P(cabinet(), 1.25, -7.9), P(stool(), -2.9, -7.1), P(palletLoad(21, 1), 4.6, -4.6, 0.2),
    P(workbench(), -4.6, -3.85, PI), P(smallTable(), 0.85, -3.9), P(up(printer3d(), 0.62), 0.85, -3.9, 0.1), P(smallTable(), -5.6, -5.7, PI / 2), P(up(printer3d(), 0.62), -5.6, -5.7, PI / 2), P(toolTrolley(), -5.4, -6.9, 0.5),
    P(tape(3.9), -0.55, -4.25), P(tape(3.9), -0.55, -6.55), P(tape(2.3), -2.5, -5.4, PI / 2), P(tape(2.3), 1.4, -5.4, PI / 2), P(mocapPost(), -2.9, -4.5, 0.7), P(mocapPost(), 1.6, -6.9, -2.4),
    at(cyl(0.8, 0.83, 0.04, C.grey, 40), cx, 0.02, cz), at(torus(0.72, 0.012, C.orange), cx, 0.043, cz, PI / 2, 0, 0), P(cableReel(), 4.3, -6.0, 0.3), P(partsCart(), 3.9, -8.0, 0.2), P(cardbox(0.36, 0.28, 0.3), 2.3, -7.9, 0.3),
    P(up(rbox(0.3, 0.14, 0.16, C.dark, 0.02), 0.07), -1.3, -7.05), P(up(rbox(0.3, 0.14, 0.16, C.dark, 0.02), 0.07), -0.8, -7.05), at(box(0.1, 0.012, 0.004, C.ledGreen), -1.3, 0.1, -6.968), at(box(0.1, 0.012, 0.004, C.ledGreen), -0.8, 0.1, -6.968));
}
/* la parete tra studio e officina, come nelle foto: telaio d'alluminio, lastre di policarbonato lattiginose che lasciano intravedere l'officina,
   appunti a pennarello sul lato dello studio, e una porta scorrevole lasciata mezza aperta */
export function makeGlassWall() {
  const g = new THREE.Group(), Z = WORKSHOP.wallZ, H = 2.2, frame = [], [d0, d1] = WORKSHOP.door, r = rng(47);
  const poly = new THREE.MeshStandardMaterial({ color: 0xf1f4f2, transparent: true, opacity: 0.3, roughness: 0.55, depthWrite: false, side: THREE.DoubleSide });
  const ink = new THREE.MeshBasicMaterial({ color: 0x3d5f93, transparent: true, opacity: 0.75, depthWrite: false });
  const pane = (w, h, x, y, z = Z) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.016), poly); q.position.set(x, y, z); q.renderOrder = 2; g.add(q); };
  const mark = (w, h, x, y) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.002), ink); q.position.set(x, y, Z + 0.011); q.renderOrder = 3; g.add(q); };
  const run = (x0, x1, notes) => { const n = Math.max(1, Math.round((x1 - x0) / 1.2)), st = (x1 - x0) / n;
    for (let i = 0; i <= n; i++) frame.push(at(box(0.045, H, 0.055, C.steel), x0 + i * st, H / 2, Z));
    frame.push(at(box(x1 - x0 + 0.045, 0.05, 0.06, C.steel), (x0 + x1) / 2, H - 0.025, Z), at(box(x1 - x0 + 0.045, 0.07, 0.06, C.steel), (x0 + x1) / 2, 0.035, Z), at(box(x1 - x0, 0.03, 0.05, C.steel), (x0 + x1) / 2, 1.75, Z));
    for (let i = 0; i < n; i++) { const cx = x0 + (i + 0.5) * st; pane(st - 0.045, H - 0.12, cx, H / 2 + 0.01);
      if (notes && i > 0 && i < n) {                                  // schemi a blocchi e liste, come sulla parete vera
        for (let k = 0; k < 3; k++) { const bx = cx + (r() - 0.5) * (st - 0.5), by = 0.85 + r() * 0.7, bw = 0.16 + r() * 0.12, bh = 0.09; mark(bw, 0.008, bx, by + bh / 2); mark(bw, 0.008, bx, by - bh / 2); mark(0.008, bh, bx - bw / 2, by); mark(0.008, bh, bx + bw / 2, by); mark(0.008, 0.12, bx, by - bh / 2 - 0.06); }
        for (let k = 0; k < 4; k++) mark(0.14 + r() * 0.2, 0.008, cx - st * 0.18 + r() * 0.1, 1.62 - k * 0.055);
      } } };
  run(-6.3, d0, true); run(d1, 5.4, false);
  frame.push(at(box(d1 - d0, 0.05, 0.06, C.steel), (d0 + d1) / 2, H - 0.025, Z), at(box(d1 - d0 + 1.2, 0.035, 0.03, C.steel), (d0 + d1) / 2 + 0.5, H - 0.1, Z + 0.05));
  pane(d1 - d0 - 0.05, H - 0.2, d1 + 0.32, H / 2 - 0.03, Z + 0.05);                                     // l'anta scorrevole, mezza aperta
  frame.push(at(box(0.04, H - 0.2, 0.03, C.steel), d1 - 0.22, H / 2 - 0.03, Z + 0.05), at(box(0.04, H - 0.2, 0.03, C.steel), d1 + 0.86, H / 2 - 0.03, Z + 0.05));
  g.add(bake(grp(...frame)));
  return g;
}
/* la dark factory: coordinate rispetto al centro del banco (x = C.x, z = 0). Luci proprie: strisce e spie accese.
   Il robot scende davanti al banco (+z) e parte verso +x: quel corridoio resta libero. */
export function makeFactory(benchY) {
  return set(P(binRack(1.9, 1.7, 4), -2.4, -3.4), P(binRack(1.9, 1.7, 17), -0.3, -3.4), P(binRack(1.9, 1.7, 23), 1.8, -3.4), P(cabinet(), 3.2, -3.6), P(cnc(), 4.6, -2.0, -PI / 4), P(cableReel(), 5.2, -3.7, 0.3),
    P(up(signalTower(), benchY), 1.5, -0.56), P(mobileCobot([0.5, 0.35, 0.25]) || pedestalArm([0.6, 1.1, 0.9]), -3.6, -1.5, 0.6), P(partsCart(), -3.2, -0.3, PI / 2), P(toolTrolley(), -4.0, 1.5, 0.5), P(palletLoad(11, 2), -4.5, -2.7, 0.1), P(drum(C.dim), -3.95, -3.7),
    P(safetyFence(3.0), -5.3, -0.6, PI / 2), P(lightPost(), -3.0, 2.7), P(lightPost(), 4.3, -0.3), P(lightPost(), -5.0, 2.6), P(lightPost(), 3.0, -4.3),
    P(conveyor(2.4, 3), -2.1, 3.6), P(agv(), 1.7, 4.1, 0.3), P(cone(), 3.3, 3.8), P(tape(5.4), 0, 2.85), P(tape(4.6), -2.7, 0.55, PI / 2), P(tape(4.6), 2.7, 0.55, PI / 2), P(mobileCobot([-0.4, 0.55, 0.1]) || pedestalArm([-0.5, 1.2, 0.8]), 3.3, -1.5, -0.8));
}

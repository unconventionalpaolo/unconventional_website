import * as THREE from 'three';
import { GLTFLoader } from './vendor/GLTFLoader.js';
import { C, M, V, mesh, at, grp, box, rbox, cyl, sph, grain } from './kit.js?v=83';
import { makeClient, makeFounder, makeFairy, makeCloud, pawnBase, preloadPawns } from './pawns.js?v=83';
import { makeRobot, SPEC, makeLift, preloadRobots, makeCobot } from './robots.js?v=83';
import { makeEnv, makeStudio, makeFactory, makeWorkshop, makeGlassWall, WORKSHOP, preloadProps } from './envs.js?v=83';
import { makePost } from './post.js?v=83';

/* ============================================================
   Unconventional Minds — diorama, PROVA A BLOCCHI v0.3
   La storia va sempre avanti, in linea: incontro → studio → fabbrica → cliente → robot.
   Novità: il selettore dei mercati. Cambia il cliente, l'ambiente e il robot che nasce.
   Niente pavimenti né muri. p = posizione nella storia, da 0 a 11.
   ============================================================ */

const $ = (s, r = document) => r.querySelector(s);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp01 = x => Math.min(1, Math.max(0, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = k => k * k * (3 - 2 * k);
const seg = (x, a, b) => clamp01((x - a) / (b - a));
const eseg = (x, a, b) => ease(seg(x, a, b));
const LAST = 11;
const EMAIL = 'info@unconventionalminds.it';       // segnaposto, da confermare

/* ---------- i mercati: chi è il cliente, che problema ha, che robot nasce (testi provvisori) ---------- */
const MARKETS = [
  { id: 'health', robot: 'd1n0',
    en: { label: 'Healthcare', who: 'Care home director', pain: '“Staff time is our scarcest resource.”', is: 'this one is D1N0', part: "D1N0's head", place: 'at work in the care home' },
    it: { label: 'Sanità', who: 'Direttore sanitario', pain: '«Il tempo del personale è la risorsa più scarsa.»', is: 'questo è D1N0', part: 'la testa di D1N0', place: 'al lavoro nella RSA' } },
  { id: 'sea', robot: 'n3m0',
    en: { label: 'Maritime', who: 'Port operator', pain: '“Underwater inspections are slow, costly and risky.”', is: 'this one is N3M0', part: "N3M0's sensor head", place: 'at work on the quay' },
    it: { label: 'Marittimo', who: 'Operatore portuale', pain: '«Le ispezioni subacquee sono lente, costose e rischiose.»', is: 'questo è N3M0', part: 'la testa sensori di N3M0', place: 'al lavoro in banchina' } },
  { id: 'factory', robot: 'amr',
    en: { label: 'Manufacturing', who: 'Production manager', pain: '“Moving parts between stations eats skilled hours.”', is: 'concept: a mobile base with an arm', part: 'the arm on the mobile base', place: 'at work on the shop floor' },
    it: { label: 'Manifattura', who: 'Direttore di produzione', pain: '«Spostare i pezzi tra le postazioni brucia ore di personale qualificato.»', is: 'concept: base mobile con braccio', part: 'il braccio sulla base mobile', place: 'al lavoro in reparto' } },
  { id: 'agri', robot: 'rover',
    en: { label: 'Agriculture', who: 'Farmer', pain: '“At harvest there are never enough hands.”', is: 'concept: a field rover with an arm', part: "the rover's camera head", place: 'at work in the field' },
    it: { label: 'Agricoltura', who: 'Agricoltore', pain: '«Al raccolto le braccia non bastano mai.»', is: 'concept: rover da campo con braccio', part: 'la testa con le camere del rover', place: 'al lavoro nel campo' } },
  { id: 'rnd', robot: 's3m1',
    en: { label: 'R&D', who: 'Head of R&D', pain: '“We lose months building the robot before the research starts.”', is: 'this one is S3M1', part: "S3M1's chest and arms", place: 'at work in the lab' },
    it: { label: 'Ricerca', who: 'Responsabile R&D', pain: '«Perdiamo mesi a costruire il robot prima di iniziare la ricerca.»', is: 'questo è S3M1', part: 'il busto con le braccia di S3M1', place: 'al lavoro in laboratorio' } },
];
const MK = Object.fromEntries(MARKETS.map(m => [m.id, m]));
// le quattro sezioni del sito: ognuna copre tre battute della storia
const SECTIONS = [['Discover', 0], ['Design', 3], ['Develop', 6], ['Deploy', 9]];

/* ---------- testi delle battute (inglese principale, italiano). {chiave} = dipende dal mercato ---------- */
const TEXT = {
  en: [
    { k: 'UNCONVENTIONAL MINDS', t: 'The right robot for the right job.', b: 'We design, build and deliver purpose-built robots, for any industry. Pick your scenario in the bar above, then scroll to see how one is born.', n: 'scroll ↓' },
    { k: '01 · LISTEN', t: 'It starts with your problem.', b: "You tell us what slows your work down: where, how often, what doesn't work today. Together we define the problem, and how a robot could solve it.", n: '{pain}' },
    { k: '02 · BRIEF', t: 'From a conversation to a brief.', b: 'The job, the environment, the payload. That is all the design needs to start.', n: '' },
    { k: '03 · DESIGN', t: 'Generative AI designs the robot.', b: "From a digital twin of your problem, our models study the task and generate the robot's topology: a skeleton of joints and links.", n: 'digital twin → topology → skeleton' },
    { k: '04 · HARDWARE', t: 'Every joint picks its muscle.', b: 'Each joint of the skeleton gets an actuator from our hardware ecosystem: modular, already tested, ready to order. Nothing is invented from scratch.', n: 'FR4ME HW' },
    { k: '05 · THE RIGHT ROBOT', t: 'The skeleton becomes a robot.', b: 'Mobile robots, manipulators, or both. They move things, collect data, handle coarse and fine manipulation. The right robot for the right task.', n: '{is}' },
    { k: '06 · FABRICATION', t: 'Built by robots, on demand.', b: 'The design goes straight to production. Standard modules, assembled where the lights can stay low.', n: '' },
    { k: '07 · ASSEMBLY', t: 'Robots building robots.', b: 'Every robot is made from our modular hardware. Here two arms mount {part}.', n: '' },
    { k: '08 · THE SOUL', t: 'Then we give it a soul.', b: 'We install FR4ME, our operating system: everything that turns a robot into a product. And our own human-robot interaction system, which gives it a character people can read.', n: 'FR4ME OS + HRI' },
    { k: '09 · DELIVERY', t: 'It rolls out, straight to you.', b: 'Tested, delivered, at work where you work.', n: '{place}' },
    { k: '10 · ALWAYS CONNECTED', t: 'Delivery is not the end.', b: 'Every robot stays connected to our cloud. It receives over-the-air updates, sends its data back, and the whole fleet is managed from one place.', n: 'cloud · OTA · fleet' },
    { k: '11 · YOURS NEXT', t: 'D1N0, N3M0, S3M1. The next one is yours.', b: 'Three robots in the making. Click one to read its story. The fourth pedestal is waiting for your job.', n: '', cta: 'Tell us about your job' },
  ],
  it: [
    { k: 'UNCONVENTIONAL MINDS', t: 'Il robot giusto per il lavoro giusto.', b: 'Progettiamo, costruiamo e consegniamo robot su misura, per qualsiasi settore. Scegli il tuo scenario nella barra in alto, poi scorri per vedere come ne nasce uno.', n: 'scorri ↓' },
    { k: '01 · ASCOLTO', t: 'Si parte dal tuo problema.', b: 'Ci racconti cosa rallenta il tuo lavoro: dove, quante volte, cosa non funziona oggi. Insieme definiamo il problema, e come un robot potrebbe risolverlo.', n: '{pain}' },
    { k: '02 · BRIEF', t: 'Da una conversazione a un brief.', b: "Il lavoro, l'ambiente, il carico. Al progetto basta questo per partire.", n: '' },
    { k: '03 · PROGETTO', t: "L'AI generativa progetta il robot.", b: 'Dal digital twin del tuo problema, i nostri modelli studiano il compito e generano la topologia del robot: uno scheletro di giunti e link.', n: 'digital twin → topologia → scheletro' },
    { k: '04 · HARDWARE', t: 'Ogni giunto sceglie il suo muscolo.', b: 'A ogni giunto dello scheletro viene assegnato un attuatore del nostro ecosistema hardware: modulare, già collaudato, pronto da ordinare. Niente si inventa da zero.', n: 'FR4ME HW' },
    { k: '05 · IL ROBOT GIUSTO', t: 'Lo scheletro diventa un robot.', b: 'Robot mobili, manipolatori, o tutti e due. Spostano cose, raccolgono dati, fanno manipolazione grossolana e fine. Il robot giusto per il compito giusto.', n: '{is}' },
    { k: '06 · FABBRICAZIONE', t: 'Costruito da robot, a richiesta.', b: 'Il progetto va dritto in produzione. Moduli standard, assemblati dove le luci possono restare basse.', n: '' },
    { k: '07 · ASSEMBLAGGIO', t: 'Robot che costruiscono robot.', b: 'Ogni robot nasce dal nostro hardware modulare. Qui due braccia montano {part}.', n: '' },
    { k: "08 · L'ANIMA", t: "Poi gli diamo un'anima.", b: 'Installiamo FR4ME, il nostro sistema operativo: tutto ciò che fa di un robot un prodotto. E il nostro sistema di interazione uomo-robot, che gli dà un carattere che le persone sanno leggere.', n: 'FR4ME OS + HRI' },
    { k: '09 · CONSEGNA', t: 'Esce da solo, dritto da te.', b: 'Collaudato, consegnato, al lavoro dove lavori tu.', n: '{place}' },
    { k: '10 · SEMPRE CONNESSO', t: 'La consegna non è la fine.', b: 'Ogni robot resta connesso al nostro cloud. Riceve gli aggiornamenti a distanza, rimanda i suoi dati, e tutta la flotta si gestisce da un posto solo.', n: 'cloud · OTA · flotta' },
    { k: '11 · IL PROSSIMO È IL TUO', t: 'D1N0, N3M0, S3M1. Il prossimo è il tuo.', b: 'Tre robot in lavorazione. Clicca su uno per leggere la sua storia. Il quarto piedistallo aspetta il tuo lavoro.', n: '', cta: 'Raccontaci il tuo lavoro' },
  ],
};

/* ---------- schede dei robot (testi provvisori: da validare) ---------- */
const ROBOTS = [
  { id: 'd1n0', name: 'D1N0', images: [],
    en: { tag: 'A companion for senior care', story: [['The job', 'In care homes, staff time is the scarcest resource. Someone has to keep residents company, remind, check in, and call a person when needed.'], ['The robot', 'A mobile companion with a character you can read: it speaks with sound, light and motion, so people understand it at a glance.'], ['Where it stands', 'Prototype phase. Pilot with a group of care homes planned for Q1 2027.']] },
    it: { tag: "Un compagno per l'assistenza agli anziani", story: [['Il lavoro', 'Nelle RSA il tempo del personale è la risorsa più scarsa. Qualcuno deve fare compagnia, ricordare, controllare, e chiamare una persona quando serve.'], ['Il robot', 'Un compagno mobile con un carattere che si legge: parla con suoni, luce e movimento, e le persone lo capiscono al primo sguardo.'], ['A che punto è', 'Fase di prototipo. Pilota con un gruppo di RSA previsto per il Q1 2027.']] } },
  { id: 'n3m0', name: 'N3M0', images: [],
    en: { tag: 'Hands and eyes underwater', story: [['The job', 'Inspecting and handling things underwater is slow, expensive and risky for divers.'], ['The robot', 'A snake-like arm with thrusters, a gripper and a lidar. It reaches where people should not go.'], ['Where it stands', 'Design phase, with industrial and academic partners. Prototype planned for Q2 2027.']] },
    it: { tag: "Mani e occhi sott'acqua", story: [['Il lavoro', "Ispezionare e manipolare sott'acqua è lento, costoso e rischioso per i sub."], ['Il robot', 'Un braccio snodato con propulsori, una pinza e un lidar. Arriva dove le persone non dovrebbero andare.'], ['A che punto è', "Fase di progetto, con partner industriali e accademici. Prototipo previsto per il Q2 2027."]] } },
  { id: 's3m1', name: 'S3M1', images: [],
    en: { tag: 'A semi-humanoid for research', story: [['The job', 'Research labs lose months building the robot before they can start the actual research.'], ['The robot', 'A semi-humanoid on wheels, built on FR4ME and released as open source.'], ['Where it stands', 'Design completed, commissioned by a private company. Prototype planned for Q1 2027.']] },
    it: { tag: 'Un semi-umanoide per la ricerca', story: [['Il lavoro', 'I laboratori perdono mesi a costruire il robot prima di poter iniziare la ricerca vera.'], ['Il robot', 'Un semi-umanoide su ruote, costruito su FR4ME e rilasciato open source.'], ['A che punto è', "Progetto completato, commissionato da un'azienda privata. Prototipo previsto per il Q1 2027."]] } },
  { id: 'yours', name: '?', images: null,
    en: { tag: 'This pedestal is waiting for your job', story: [['The job', 'Tell us what slows you down: where, how often, what does not work today.'], ['The robot', 'We design it around that job, with our modular hardware and FR4ME.'], ['Next step', 'A conversation with people.']], cta: 'Tell us about your job' },
    it: { tag: 'Questo piedistallo aspetta il tuo lavoro', story: [['Il lavoro', 'Raccontaci cosa ti rallenta: dove, quante volte, cosa non funziona oggi.'], ['Il robot', 'Lo progettiamo intorno a quel lavoro, con il nostro hardware modulare e FR4ME.'], ['Prossimo passo', 'Una conversazione con le persone.']], cta: 'Raccontaci il tuo lavoro' } },
];
const GALLERY = { en: ['sketch', 'design', 'photo'], it: ['schizzo', 'design', 'foto'] };

/* ---------- i popup di approfondimento (testi provvisori: da validare). Si aprono dai fumetti del cliente e dagli attuatori ---------- */
const INFO = {
  problem: { glyph: '!',
    en: { k: 'WHAT WE ASK YOU · 1', t: 'The job that slows you down', s: [['The data', 'Which task it is, where it happens, how often, who does it today and what goes wrong when it fails.'], ['Why we need it', 'A robot built around a real task works. One built around a generic idea does not.']] },
    it: { k: 'COSA TI CHIEDIAMO · 1', t: 'Il lavoro che ti rallenta', s: [['I dati', 'Quale compito è, dove si svolge, quante volte, chi lo fa oggi e cosa succede quando va storto.'], ['Perché ci servono', "Un robot costruito intorno a un compito vero funziona. Uno costruito intorno a un'idea generica no."]] } },
  context: { glyph: '?',
    en: { k: 'WHAT WE ASK YOU · 2', t: 'Everything around the job', s: [['The data', 'The space, the people nearby, the objects to handle, the systems the robot must talk to, the safety rules of your site.'], ['Why we need it', 'They decide the body: mobile, manipulator or both; how big, how strong, how careful.']] },
    it: { k: 'COSA TI CHIEDIAMO · 2', t: 'Tutto ciò che sta intorno al lavoro', s: [['I dati', 'Lo spazio, le persone vicine, gli oggetti da maneggiare, i sistemi con cui il robot deve parlare, le regole di sicurezza del tuo sito.'], ['Perché ci servono', 'Decidono il corpo: mobile, manipolatore o tutti e due; quanto grande, quanto forte, quanto delicato.']] } },
  cost: { glyph: '€',
    en: { k: 'WHAT WE ASK YOU · 3', t: 'What the problem costs you today', s: [['The data', 'The exact cost of each pain point: hours lost, errors, downtime, orders you cannot take.'], ['Why we need it', 'With the real number we size the solution: a robot whose cost fits the problem, and a return on investment that makes sense.'], ['What you get back', 'A proposal that states what it costs and what it gives back.']] },
    it: { k: 'COSA TI CHIEDIAMO · 3', t: 'Quanto ti costa oggi il problema', s: [['I dati', 'Il costo esatto di ogni punto dolente: ore perse, errori, fermi, ordini che non riesci a prendere.'], ['Perché ci servono', "Con il numero vero dimensioniamo la soluzione: un robot dal costo adeguato al problema, e un ritorno sull'investimento che ha senso."], ['Cosa ti torna', 'Una proposta che dice quanto costa e quanto rende.']] } },
  hw: { glyph: '+', images: [], gallery: { en: ['actuators', 'boards', 'architecture'], it: ['attuatori', 'schede', 'architettura'] },
    en: { k: 'FR4ME HW', t: 'One hardware family, many bodies', s: [['Actuators', 'A family of actuators in several sizes, from small joints to wheel drives. Every joint of a robot picks its own from the shelf.'], ['Electronics', 'Control and power electronics are modules too: the same boards drive different robots.'], ['One interface', 'Every module talks to FR4ME OS through the same hardware layer, so the software does not change when the body does.'], ['Why it matters', 'Nothing starts from scratch: a new robot is a new combination of parts that are already tested.']] },
    it: { k: 'FR4ME HW', t: 'Una sola famiglia hardware, tanti corpi', s: [['Attuatori', 'Una famiglia di attuatori in più taglie, dai giunti piccoli alle ruote motrici. Ogni giunto del robot prende il suo dallo scaffale.'], ['Elettronica', "Anche l'elettronica di controllo e di potenza è a moduli: le stesse schede muovono robot diversi."], ['Una sola interfaccia', 'Ogni modulo parla con FR4ME OS attraverso lo stesso strato hardware: il software non cambia quando cambia il corpo.'], ['Perché conta', 'Niente parte da zero: un robot nuovo è una combinazione nuova di pezzi già collaudati.']] } },
};


/* ---------- renderer ---------- */
const canvas = $('#scene');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); }
catch (e) { console.warn('WebGL non disponibile', e); document.body.classList.add('no-3d'); }
if (renderer) { const l0 = new GLTFLoader(); Promise.all([preloadRobots(l0), preloadPawns(l0), preloadProps(l0)]).then(start); }       // prima i modelli veri di D1N0 e S3M1, poi la scena

function start() {
  const PR = Math.min(devicePixelRatio || 1, 1.75);
  renderer.setPixelRatio(PR);
  const Q = new URLSearchParams(location.search), small = innerWidth < 760;
  renderer.shadowMap.enabled = true;
  const SHM = Q.get('shadow') || 'pcf';
  renderer.shadowMap.type = SHM === 'vsm' ? THREE.VSMShadowMap : SHM === 'soft' ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;      // ombre con il bordo sfumato
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.26;                      // i bianchi non bruciano, l'arancione resta arancione
  renderer.info.autoReset = false;
  const post = Q.get('fx') === '0' ? null : makePost(renderer, { samples: small ? 0 : 4 });
  const scene = new THREE.Scene();
  const BG_DAY = new THREE.Color(0xdcd9d3), BG_DARK = new THREE.Color(0x27241f), bg = new THREE.Color();
  scene.fog = new THREE.Fog(0xd8d2c6, 48, 96);
  const camera = new THREE.PerspectiveCamera(20, 1, 3, 170);
  const CAM_DIR = new THREE.Vector3(1, 0.92, 1).normalize();
  const CAM_RIGHT = new THREE.Vector3(1, 0, -1).normalize();      // destra dello schermo, nel mondo

  // luce da modellino: una sola luce calda e radente che fa ombre lunghe e morbide, un cielo freddo che le schiarisce, un controluce leggero
  const L = { hemi: 0.34, key: 1.12, rim: 0.14, env: 0.32 };
  const hemi = new THREE.HemisphereLight(0xe8eaf0, 0xe2c8a2, L.hemi); scene.add(hemi);
  const key = new THREE.DirectionalLight(0xffe4bf, L.key);
  key.castShadow = true; key.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 70 });
  key.shadow.bias = -0.0002; key.shadow.normalBias = 0.05; key.shadow.radius = +(Q.get('sr') || (SHM === 'vsm' ? 3 : 2.4)); key.shadow.blurSamples = 12;
  const rim = new THREE.DirectionalLight(0xcfe0ff, L.rim);
  scene.add(key, key.target, rim, rim.target);
  // un ambiente morbido per i riflessi: dà alle pedine l'aria di plastica verniciata
  const envScene = new THREE.Scene();
  envScene.add(new THREE.Mesh(new THREE.SphereGeometry(20, 16, 8), new THREE.MeshBasicMaterial({ color: 0xbdb7ab, side: THREE.BackSide })));
  { const p = new THREE.Mesh(new THREE.PlaneGeometry(22, 22), new THREE.MeshBasicMaterial({ color: 0xffffff })); p.position.y = 12; p.rotation.x = Math.PI / 2; envScene.add(p); }
  const envOf = r => { const pm = new THREE.PMREMGenerator(r), t = pm.fromScene(envScene, 0.035).texture; pm.dispose(); return t; };
  const env1 = envOf(renderer); let env2 = null; scene.environment = env1; scene.environmentIntensity = L.env;

  const white = C.white, grey = C.grey, mid = C.mid, dark = C.dark, orange = C.orange;
  const groundMat = grain(new THREE.MeshStandardMaterial({ color: 0xdcd9d3, roughness: 1, envMapIntensity: 0 }), 0.05, 11);      // carta, con la sua grana
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), groundMat);
  ground.rotation.x = -Math.PI / 2; ground.position.x = 40; ground.receiveShadow = true; scene.add(ground);

  /* ---------- le cinque postazioni, tutte in linea lungo X ---------- */
  const A = V(0, 0, 0), B = V(18, 0, -0.6), C_ = V(36, 0, 0), E = V(57, 0, 0), F = V(79, 0, 0);
  const BENCH_Y = 0.86;
  const loader = new GLTFLoader();

  // A · l'incontro: la mascotte (modello vero) e il cliente del mercato scelto
  const mascot = makeFounder(); scene.add(mascot);       // la pedina di Unconventional (nel codice si chiama ancora "mascot": prima c'era la mascotte)
  const CLIENT_A = V(0.75, 0, 0), CLIENT_E = V(E.x + 0.75, 0, 0), MASCOT_E = V(E.x + 2.15, 0, -0.35);

  // B · lo studio: scrivania con il computer tipo iMac, e l'arredo
  // il tavolo lungo dello studio è negli arredi (envs.js); qui restano il computer della mascotte e ciò che si anima
  const screenMat = new THREE.MeshStandardMaterial({ color: 0x1d1c1a, emissive: 0xf0e6d6, emissiveIntensity: 0.05, roughness: 0.3 });
  const imac = grp(at(rbox(1.0, 0.6, 0.035, white, 0.015), 0, 0.5, 0), at(box(0.94, 0.47, 0.01, screenMat), 0, 0.545, 0.02), at(rbox(0.2, 0.3, 0.03, grey, 0.01), 0, 0.15, -0.06), at(rbox(0.34, 0.02, 0.22, grey, 0.008), 0, 0.01, -0.03));
  imac.children[2].rotation.x = 0.22; imac.position.set(B.x - 0.1, 0.775, B.z - 0.18); imac.rotation.y = 0.32; scene.add(imac);
  scene.add(at(rbox(0.5, 0.02, 0.16, white, 0.008), B.x - 0.02, 0.785, B.z + 0.2), at(rbox(0.07, 0.03, 0.11, white, 0.012), B.x + 0.4, 0.79, B.z + 0.2));
  const studio = makeStudio(); studio.position.set(B.x, 0, 0); scene.add(studio);
  // oltre la parete semitrasparente c'è l'officina, con i robot che girano
  const workshop = makeWorkshop(); workshop.position.set(B.x, 0, 0); scene.add(workshop);
  const glassWall = makeGlassWall(); glassWall.position.set(B.x, 0, 0); scene.add(glassWall);
  const LAB = V(B.x + WORKSHOP.corner[0], 0.04, WORKSHOP.corner[1]);                        // l'angolo del robot fermo: cambia con lo scenario
  // SCR4P: base di un robot aspirapolvere, corpo superiore arancione, display grigio con gli occhi squadrati. Due esemplari in giro per il laboratorio
  const scrMat = { base: M(0x2e2c2a, { roughness: 0.5, grain: 0 }), upper: M(0xec5e28, { roughness: 0.6, grain: 0 }), dark: M(0x1c1b1a, { roughness: 0.5, grain: 0 }),
    screen: new THREE.MeshStandardMaterial({ color: 0x8d8d8b, emissive: 0x9c9c9a, emissiveIntensity: 0.6, roughness: 0.35 }), eye: new THREE.MeshBasicMaterial({ color: 0x141414 }) };
  const loop = pts => new THREE.CatmullRomCurve3(pts.map(([x, z]) => V(B.x + x, 0, z)), true, 'catmullrom', 0.5);
  const scr4ps = [
    { curve: loop([[-2.0, -4.9], [-0.5, -4.7], [0.8, -5.0], [0.9, -6.0], [-0.3, -6.2], [-1.9, -6.1]]), speed: 0.034, off: 0.1 },                                   // gira nell'area di prova
    { curve: loop([[2.05, -4.9], [2.05, -3.3], [1.5, -2.45], [-1.0, -2.62], [-3.4, -2.6], [-4.0, -2.4], [-3.4, -2.2], [-1.0, -2.22], [1.6, -2.2], [2.45, -3.3], [2.6, -4.7], [2.3, -5.3]]), speed: 0.022, off: 0.55 },   // passa dalla porta e fa un giro dietro le sedie, lungo la parete
  ].map(s => { s.g = new THREE.Group(); s.eyes = []; scene.add(s.g); return s; });
  loader.load('assets/models/scr4p.glb', gltf => scr4ps.forEach(s => {
    const m = gltf.scene.clone(true); m.scale.setScalar(0.85); m.position.y = 0.062;         // 41 cm veri, nella stessa scala degli altri robot, sul suo piedistallo
    { const b = pawnBase(0.2); b.castShadow = b.receiveShadow = true; s.g.add(b); }
    m.traverse(o => { if (o.isMesh) { const k = ['base', 'upper', 'screen', 'dark'].find(n => (o.name + '|' + (o.parent ? o.parent.name : '')).includes(n)) || 'upper'; o.material = scrMat[k]; o.castShadow = true; o.receiveShadow = true; if (!o.geometry.attributes.normal) o.geometry.computeVertexNormals(); } });
    [-1, 1].forEach(sd => { const e = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.032, 0.004), scrMat.eye); e.position.set(sd * 0.025, 0.352, 0.1325); m.add(e); s.eyes.push(e); });
    s.g.add(m);
  }), undefined, err => console.warn('modello non caricato: scr4p.glb', err));
  const screenGlow = new THREE.PointLight(0xfff1dc, 0, 3, 2); screenGlow.position.set(B.x, 1.3, B.z + 0.2); scene.add(screenGlow);
  const PAD = V(B.x + 1.75, 0, 0.55);
  scene.add(at(cyl(0.6, 0.63, 0.05, white, 44), PAD.x, 0.025, PAD.z));

  // la linea che esce dal monitor
  const lineCurve = new THREE.CatmullRomCurve3([V(B.x + 0.05, 1.33, B.z - 0.1), V(B.x + 0.7, 1.75, B.z + 0.3), V(PAD.x - 0.35, 1.35, PAD.z - 0.2), V(PAD.x, 0.12, PAD.z)]);
  const glowMat = new THREE.MeshBasicMaterial({ color: 0xec5e28, transparent: true });
  const lineGeo = new THREE.TubeGeometry(lineCurve, 60, 0.016, 6);
  const aiLine = new THREE.Mesh(lineGeo, glowMat); scene.add(aiLine);
  const lineCount = lineGeo.index.count;

  // lo scaffale dell'ecosistema hardware, con gli attuatori veri
  const RACK = V(PAD.x + 0.35, 0, PAD.z - 1.55);
  const rack = grp(at(rbox(2.3, 0.06, 0.5, white, 0.015), 0, 0.5, 0), at(rbox(0.06, 0.5, 0.44, grey, 0.015), -1.05, 0.25, 0), at(rbox(0.06, 0.5, 0.44, grey, 0.015), 1.05, 0.25, 0));
  rack.position.copy(RACK); scene.add(rack);
  // tipo di attuatore: file, dimensione in mostra, posto sullo scaffale
  const KINDS = { ruota: ['ruota.glb', 0.3, -0.92], att_122: ['att_122.glb', 0.32, -0.52], att_96: ['att_96.glb', 0.27, -0.15], att_76: ['att_76.glb', 0.23, 0.2], att_53: ['att_53.glb', 0.19, 0.52], att_48: ['att_48.glb', 0.15, 0.82] };
  const actMat = M(0x201f1d, { roughness: 0.42, grain: 0 }), wheelMat = M(0x2b2927, { roughness: 0.6, grain: 0 });       // gli attuatori sono neri
  const AX = { x: V(1, 0, 0), y: V(0, 1, 0), z: V(0, 0, 1) };
  function fitModel(src, size, axis, mat) {             // centra, scala e orienta l'asse del motore
    const root = src.clone(true);
    root.traverse(o => { if (o.isMesh) { o.material = mat; o.castShadow = true; o.receiveShadow = true; } });
    const up = new THREE.Group(); up.rotation.x = -Math.PI / 2; up.add(root);                // i modelli sono Z-up, in millimetri
    const bb = new THREE.Box3().setFromObject(up), s = bb.getSize(V(0, 0, 0)), c = bb.getCenter(V(0, 0, 0));
    up.position.sub(c);
    const dims = [s.x, s.y, s.z], thin = dims.indexOf(Math.min(...dims));
    const orient = new THREE.Group(); orient.add(up);
    orient.quaternion.setFromUnitVectors(V(thin === 0 ? 1 : 0, thin === 1 ? 1 : 0, thin === 2 ? 1 : 0), AX[axis]);
    const outer = new THREE.Group(); outer.add(orient); outer.scale.setScalar(size / Math.max(...dims));
    return outer;
  }
  // un attuatore: il contenitore c'è subito, il modello arriva quando è caricato (o un cilindro, se non si carica)
  const act = { src: {}, bad: {}, wait: {} };
  const dummy = (size, axis, k) => { const c = cyl(size / 2, size / 2, size * 0.4, k === 'ruota' ? wheelMat : actMat); if (axis === 'x') c.rotation.z = Math.PI / 2; if (axis === 'z') c.rotation.x = Math.PI / 2; return c; };
  const fillAct = (h, k, size, axis) => h.add(act.bad[k] ? dummy(size, axis, k) : fitModel(act.src[k], size, axis, k === 'ruota' ? wheelMat : actMat));
  function actuator(kind, size, axis) { const h = new THREE.Group(); if (act.src[kind] || act.bad[kind]) fillAct(h, kind, size, axis); else (act.wait[kind] = act.wait[kind] || []).push([h, size, axis]); return h; }
  const shelfItems = {};
  Object.entries(KINDS).forEach(([k, [, size, x]]) => { const h = actuator(k, size, k === 'ruota' ? 'z' : 'y'); h.position.set(x, 0.53 + size * 0.2, 0); rack.add(h); shelfItems[k] = { holder: h, size, world: V(RACK.x + x, 0.53 + size * 0.2, RACK.z) }; });
  Object.entries(KINDS).forEach(([k, [file]]) => {
    const done = () => { (act.wait[k] || []).forEach(([h, size, axis]) => fillAct(h, k, size, axis)); act.wait[k] = []; };
    loader.load('assets/models/' + file, g => {
      const src = g.scene;
      if (k === 'ruota') { const drop = []; src.traverse(o => { if (o.isMesh && ![0, 1, 8, 9, 10].includes(+(o.name.split('_').pop()))) drop.push(o); }); drop.forEach(o => o.parent.remove(o)); }
      src.traverse(o => { if (o.isMesh && !o.geometry.attributes.normal) o.geometry.computeVertexNormals(); });
      act.src[k] = src; done();
    }, undefined, err => { console.warn('modello non caricato: ' + file, err); act.bad[k] = true; done(); });
  });

  // lo scheletro di un robot: giunti (pallini), link, e gli attuatori che volano dallo scaffale ai giunti
  const skelMat = new THREE.MeshBasicMaterial({ color: 0xec5e28, transparent: true });
  const nodeGeo = new THREE.SphereGeometry(0.045, 12, 8), linkSkGeo = new THREE.CylinderGeometry(0.014, 0.014, 1, 8); linkSkGeo.translate(0, 0.5, 0);
  function buildSkeleton(spec, root) {
    const g = new THREE.Group(); g.position.set(PAD.x, 0.05, PAD.z); g.rotation.y = Math.PI / 4; root.add(g);
    const nodes = {}, links = [], flyers = [];
    Object.entries(spec.SK).forEach(([n, p]) => { const s = new THREE.Mesh(nodeGeo, skelMat); s.position.set(...p); g.add(s); nodes[n] = s; });
    spec.LINKS.forEach(([a, b]) => {
      const pa = V(...spec.SK[a]), pb = V(...spec.SK[b]), len = pa.distanceTo(pb);
      const holder = new THREE.Group(); holder.position.copy(pa); holder.quaternion.setFromUnitVectors(V(0, 1, 0), pb.clone().sub(pa).normalize());
      const c = new THREE.Mesh(linkSkGeo, skelMat); c.scale.y = len; holder.add(c); g.add(holder); links.push(holder);
    });
    g.updateMatrixWorld(true);
    spec.JOINTS.forEach(([joint, kind, size, axis]) => { const h = actuator(kind, size, axis); g.add(h); flyers.push({ holder: h, joint, kind, from: g.worldToLocal(shelfItems[kind].world.clone()), to: V(...spec.SK[joint]) }); });
    return { group: g, nodes, links, flyers };
  }

  // C · il banco di lavoro (dark factory): banco, braccia, faretti, e l'officina intorno
  scene.add(at(rbox(3.3, 0.12, 1.4, mid, 0.03), C_.x, BENCH_Y - 0.06, 0), at(rbox(0.14, 0.74, 1.2, dark, 0.03), C_.x - 1.45, 0.37, 0), at(rbox(0.14, 0.74, 1.2, dark, 0.03), C_.x + 1.45, 0.37, 0),
    at(rbox(2.76, 0.05, 1.1, C.dim, 0.02), C_.x, 0.2, 0), at(box(3.2, 0.03, 0.012, orange), C_.x, BENCH_Y - 0.06, 0.702));
  const factory = makeFactory(BENCH_Y); factory.position.set(C_.x, 0, 0); scene.add(factory);
  // due S3M1 con il torso telescopico prendono i contenitori dagli scaffali
  const lifts = [[-1.5, [0.71, 1.08], 0], [1.25, [1.08, 0.71], 0.41]].map(([x, levels, off]) => { const l = makeLift(); l.group.position.set(C_.x + x, 0, -2.45); l.group.rotation.y = Math.PI; scene.add(l.group); return Object.assign(l, { levels, off }); });
  const spots = [-0.8, 0.8].map(dx => { const s = new THREE.SpotLight(0xffe2bf, 0, 14, 0.86, 0.9, 1.5); s.position.set(C_.x + dx, 4.2, 1.2); s.target.position.set(C_.x + dx * 0.5, BENCH_Y, 0); scene.add(s, s.target); return s; });
  const fill = new THREE.PointLight(0xff8a45, 0, 11, 2); fill.position.set(C_.x, 1.6, -1.2); scene.add(fill);
  const front = new THREE.PointLight(0xffeedd, 0, 9, 2); front.position.set(C_.x + 1.9, BENCH_Y + 0.75, 2.1); scene.add(front);        // riempie da davanti il pezzo sul banco: senza, sotto i faretti la sua parte bassa resta nera
  const L1 = 0.78, L2 = 0.72, SH = 0.22;
  function makeArm(x, z) {
    /* le braccia che montano i robot sono bracci collaborativi veri, più grandi di quello del concept: stessa famiglia, taglia maggiore */
    const cb = makeCobot(L1 / 0.425);
    if (cb) { cb.group.position.set(x, BENCH_Y, z); scene.add(cb.group); return { set(t) { cb.reach(t.x - x, t.y - BENCH_Y, t.z - z); } }; }
    const root = new THREE.Group(); root.position.set(x, BENCH_Y, z);
    const yaw = new THREE.Group(); yaw.position.y = SH;
    const upper = new THREE.Group(), fore = new THREE.Group(); fore.position.x = L1;
    upper.add(at(rbox(L1, 0.1, 0.1, orange, 0.03), L1 / 2, 0, 0), at(cyl(0.085, 0.085, 0.15, dark, 18), 0, 0, 0, Math.PI / 2, 0, 0), fore);
    fore.add(at(rbox(L2, 0.08, 0.08, white, 0.025), L2 / 2, 0, 0), at(cyl(0.07, 0.07, 0.13, dark, 18), 0, 0, 0, Math.PI / 2, 0, 0), at(rbox(0.06, 0.16, 0.16, dark, 0.02), L2, 0, 0), at(rbox(0.1, 0.03, 0.05, C.dim, 0.01), L2 + 0.07, 0.06, 0), at(rbox(0.1, 0.03, 0.05, C.dim, 0.01), L2 + 0.07, -0.06, 0));
    yaw.add(upper); root.add(at(cyl(0.17, 0.2, SH, dark), 0, SH / 2, 0), at(cyl(0.2, 0.22, 0.03, C.dim), 0, 0.015, 0), yaw); scene.add(root);
    const origin = V(x, BENCH_Y + SH, z);
    return { set(t) {
      const dx = t.x - origin.x, dy = t.y - origin.y, dz = t.z - origin.z, r = Math.hypot(dx, dz);
      const d = Math.min(L1 + L2 - 0.02, Math.max(0.15, Math.hypot(r, dy)));
      yaw.rotation.y = Math.atan2(-dz, dx);
      upper.rotation.z = Math.atan2(dy, r) + Math.acos(Math.min(1, Math.max(-1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
      fore.rotation.z = -(Math.PI - Math.acos(Math.min(1, Math.max(-1, (L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2)))));
    } };
  }
  const armL = makeArm(C_.x - 0.95, -0.2), armR = makeArm(C_.x + 0.95, -0.2);
  const fairy = makeFairy(); scene.add(fairy);
  const FAIRY_POS = V(C_.x - 0.75, BENCH_Y, 0.48);
  const sparks = Array.from({ length: 10 }, () => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffc27a, transparent: true })); scene.add(s); return s; });
  const soulLight = new THREE.PointLight(0xff9a55, 0, 4, 2); scene.add(soulLight);

  // E · il cliente, dopo la fabbrica: il robot arriva, e resta connesso al cloud
  const cloud = makeCloud(); scene.add(cloud);
  const CLOUD_POS = V(E.x + 1.35, 0, -2.6), CLOUD_TOP = V(E.x + 1.35, 2.85, -2.6);
  const linkMat = new THREE.MeshBasicMaterial({ color: 0x6f6a62, transparent: true });
  const linkGeo = new THREE.CylinderGeometry(0.009, 0.009, 1, 6); linkGeo.translate(0, 0.5, 0);
  const UP = V(0, 1, 0);
  const camT = V(0, 0, 0), tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), tmp3 = V(0, 0, 0), headW = V(0, 0, 0);
  const makeLink = () => { const m = new THREE.Mesh(linkGeo, linkMat); scene.add(m); return m; };
  function setLink(m, a, b) { m.position.copy(a); tmp3.copy(b).sub(a); const len = tmp3.length(); m.quaternion.setFromUnitVectors(UP, tmp3.normalize()); m.scale.set(1, len, 1); }
  const packMat = new THREE.MeshBasicMaterial({ color: 0xec5e28, transparent: true }), dataMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true });
  const makePacket = up => { const m = up ? new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), dataMat) : new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.075, 0.075), packMat); scene.add(m); return m; };
  const mainLink = makeLink(), mainDown = [0, 1, 2].map(() => makePacket(false)), mainUp = [0, 1].map(() => makePacket(true));
  const FLEET = [[-1.0, -5.3], [1.1, -6.1], [3.3, -6.1], [5.4, -5.3]];
  const fleetFx = FLEET.map(() => ({ link: makeLink(), down: makePacket(false) }));

  /* ---------- tutto ciò che dipende dal mercato: cliente, ambienti, robot, scheletro, flotta ---------- */
  const path = pts => new THREE.CatmullRomCurve3(pts.map(p => V(...p)));
  const bundles = {};
  function getBundle(id) {
    if (bundles[id]) return bundles[id];
    const mk = MK[id], spec = SPEC[mk.robot], root = new THREE.Group(); root.visible = false; scene.add(root);
    const client = makeClient(id), envA = makeEnv(id, 'meet'), envE = makeEnv(id, 'work'); envA.position.copy(A); envE.position.copy(E);
    const design = makeRobot(mk.robot, true); design.group.position.set(PAD.x, 0.05, PAD.z); design.group.rotation.y = Math.PI / 4;
    const robot = makeRobot(mk.robot);
    const lab = makeRobot(mk.robot); lab.group.position.copy(LAB); lab.group.rotation.y = 0.7; lab.glow.emissiveIntensity = 0.5;       // il robot fermo nell'angolo dell'officina
    const fleet = FLEET.map(([dx, dz]) => { const r = makeRobot(mk.robot); r.group.position.set(E.x + dx, 0, dz); r.group.rotation.y = 0.5; r.group.scale.setScalar(0.001); r.group.traverse(o => { o.castShadow = false; }); root.add(r.group); /* la flotta è piccola e lontana: niente ombre, costano troppo */ return { r, pos: V(E.x + dx, 0.5, dz) }; });
    root.add(client, envA, envE, design.group, robot.group, lab.group);
    const sk = buildSkeleton(spec, root);
    root.traverse(o => { if (o.isLight) o.layers.enable(1); });
    return (bundles[id] = { id, mk, spec, root, client, envA, envE, design, robot, fleet, sk, orbitR: spec.orbit, robotGo: path([[C_.x, 0, 1.55], [C_.x + 5.5, 0, 2.5], [E.x - 5.4, 0, 2.1], [CLIENT_E.x - spec.orbit, 0, 0]]) });
  }

  // F · la vetrina: i tre robot veri, cliccabili
  const showX = [-3.0, -1.0, 1.0, 3.0];
  const peds = showX.map(x => { const p = at(cyl(0.6, 0.64, 0.18, white, 44), F.x + x, 0.09, F.z); scene.add(p); return p; });
  const show = ['d1n0', 'n3m0', 's3m1'].map((id, i) => { const r = makeRobot(id), g = r.group; r.glow.emissiveIntensity = 1.5; g.position.set(F.x + showX[i], 0.18, F.z); g.scale.setScalar(0.001); scene.add(g); return g; });
  const yourRing = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.02, 8, 40), new THREE.MeshBasicMaterial({ color: 0xec5e28, transparent: true })); yourRing.rotation.x = Math.PI / 2; yourRing.position.set(F.x + showX[3], 0.2, F.z); scene.add(yourRing);
  function sprite(ch, color = '#ec5e28', bubble = false) {      // bubble: un fumetto bianco, sempre in primo piano
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    if (bubble) { x.fillStyle = '#ffffff'; x.strokeStyle = '#2c2a27'; x.lineWidth = 6; x.beginPath(); x.arc(64, 64, 56, 0, Math.PI * 2); x.fill(); x.stroke(); }
    x.fillStyle = color; x.font = 'bold ' + (bubble ? 78 : 104) + 'px Helvetica, Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ch, 64, bubble ? 69 : 70);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: !bubble, fog: false })); s.scale.setScalar(0.42); if (bubble) s.renderOrder = 10; return s;
  }
  const yourMark = sprite('?'); yourMark.position.set(F.x + showX[3], 0.75, F.z); scene.add(yourMark);
  const focusObjs = [[show[0], peds[0]], [show[1], peds[1]], [show[2], peds[2]], [yourRing, yourMark, peds[3]]];
  const hits = showX.map((x, i) => { const h = new THREE.Mesh(new THREE.SphereGeometry(0.8, 10, 8), new THREE.MeshBasicMaterial({ visible: false })); h.position.set(F.x + x, 0.75, F.z); h.userData.i = i; scene.add(h); return h; });
  // zone cliccabili sullo scaffale dell'hardware e sugli attuatori montati
  const hwHits = [[2.5, 0.62, 0.7, RACK.x, 0.62, RACK.z], [1.3, 1.5, 1.3, PAD.x, 0.78, PAD.z]].map(([w, h, dd, x, y, z]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, dd), new THREE.MeshBasicMaterial({ visible: false })); m.position.set(x, y, z); scene.add(m); return m; });
  // le luci illuminano anche il livello del robot in primo piano
  [hemi, key, rim, screenGlow, soulLight, fill, front, ...spots].forEach(l => l.layers.enable(1));

  /* ---------- stato ---------- */
  const startMarket = (() => { const m = new URLSearchParams(location.search).get('m'); return MK[m] ? m : 'health'; })();
  const S = { p: 0, target: 0, lang: 'en', shown: -1, last: performance.now(), pin: null, focus: null, drawn: null, fk: 0, spin: [0, 0, 0], market: startMarket, popAt: -9, info: null, infoAt: 0, bub: 64 };
  let cur = getBundle(S.market); cur.root.visible = true;

  /* ---------- etichette HTML che seguono il 3D ---------- */
  const tagsEl = $('#tags');
  const tags = [];
  function addTag(text, pos, cls, on, click) {
    const e = document.createElement(click ? 'button' : 'span'); e.className = 'tag' + (cls ? ' ' + cls : ''); if (click) { e.type = 'button'; e.addEventListener('click', click); }
    tagsEl.appendChild(e); const t = { e, pos, on, text }; tags.push(t); return t;
  }
  ROBOTS.slice(0, 3).forEach((r, i) => addTag(() => r.name, V(F.x + showX[i], 1.75, F.z), '', p => eseg(p, 10.6, 10.9), () => focus(i)));
  addTag(l => (l === 'it' ? 'il tuo?' : 'yours?'), V(F.x + showX[3], 1.25, F.z), 'you', p => eseg(p, 10.75, 10.95), () => focus(3));
  // i fumetti sopra il cliente: il problema, il contesto, il costo. Ognuno apre il suo popup
  const bubbles = ['problem', 'context', 'cost'].map((key, n) => { const t = addTag(() => INFO[key].glyph, V(CLIENT_A.x, 1.5, 0), 'bubble', p => eseg(p, 0.25 + n * 0.16, 0.45 + n * 0.16) * (1 - eseg(p, 1.15, 1.5)), () => openInfo(key)); t.e.dataset.info = key; t.e.dataset.n = n; t.off = [0, 0]; return t; });       // tutti ancorati alla testa del cliente; l'arco si fa in pixel, così resta ordinato da ogni inquadratura
  { const t = addTag(() => 'FR4ME HW  +', V(RACK.x, 1.12, RACK.z), '', p => eseg(p, 3.1, 3.3) * (1 - eseg(p, 5.05, 5.3)), () => openInfo('hw')); t.e.dataset.info = 'hw'; }
  addTag(() => 'CLOUD', V(CLOUD_TOP.x, 3.75, CLOUD_TOP.z), 'soft', p => eseg(p, 9.35, 9.55) * (1 - eseg(p, 10.3, 10.6)));
  const otaTag = addTag(() => 'OTA ↓', V(0, 0, 0), '', p => eseg(p, 9.6, 9.75) * (1 - eseg(p, 10.3, 10.6)));
  addTag(l => (l === 'it' ? 'FLOTTA' : 'FLEET'), V(E.x + 2.2, 1.0, -6.7), 'soft', p => eseg(p, 9.85, 10) * (1 - eseg(p, 10.3, 10.6)));

  /* ---------- percorsi e camera: un fotogramma chiave per battuta ---------- */
  const mascotGo = path([[-0.55, 0, 0], [2.2, 0, 1.7], [B.x - 3.4, 0, 1.7], [B.x, 0, 0.5]]);
  const CAM = [
    [[-0.2, 0.9, -0.5], 22.5], [[0.05, 0.85, -0.3], 19], [[B.x - 1.5, 0.95, -2.6], 26], [[B.x + 0.9, 0.75, -0.2], 16], [[B.x + 1.7, 0.8, -0.2], 14], [[B.x + 1.6, 0.7, 0.3], 13.5],
    [[C_.x, 1.0, -0.5], 20.5], [[C_.x, 1.05, 0], 14.5], [[C_.x, 1.15, 0.1], 13], [[E.x + 0.2, 0.85, -1.0], 20.5], [[E.x + 1.2, 1.4, -2.7], 24.5], [[F.x, 0.65, F.z - 0.1], 19],
  ];

  const MZ = [1, 0.7, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1];       // su telefono, nella battuta dell'ascolto la camera si avvicina: le pedine e i fumetti si leggono meglio
  const trackEl = $('#track'), pageEl = $('#about');
  const maxScroll = () => Math.max(1, trackEl.offsetHeight - innerHeight);                  /* la storia finisce con la pista: sotto, la pagina scorre come un sito classico */
  const story0 = () => trackEl.offsetTop;                                                    /* la storia comincia dove finisce l'apertura */
  const readScroll = () => { S.target = S.pin != null ? S.pin : clamp01((scrollY - story0()) / maxScroll()) * LAST; };
  addEventListener('scroll', readScroll, { passive: true }); readScroll();
  const goTo = k => scrollTo({ top: story0() + (k / LAST) * maxScroll(), behavior: reduce ? 'auto' : 'smooth' });
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && S.info) { closeInfo(); return; }
    if (e.key === 'Escape' && S.focus != null) { unfocus(); return; }
    if (S.focus != null) return;
    if (S.inPage || scrollY < story0() - 2 || (e.target.closest && e.target.closest('input,textarea'))) return;             /* nella pagina classica e nei campi del modulo i tasti restano del browser */
    if (e.target.closest && e.target.closest('button,a,select') && e.key !== 'PageDown' && e.key !== 'PageUp') return;
    const k = Math.round(S.target);
    if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); goTo(Math.min(LAST, k + 1)); }
    if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); goTo(Math.max(0, k - 1)); }
  });

  /* ---------- testi negli angoli, e il selettore dei mercati ---------- */
  const el = { kicker: $('#kicker'), title: $('#title'), body: $('#body'), note: $('#note'), cta: $('#cta'), dots: $('#dots'), sections: $('#sections'), mBtn: $('#market-btn'), mLabel: $('#market-label'), menu: $('#market-menu') };
  const corners = [...document.querySelectorAll('.tl,.bl,.br')];
  TEXT.en.forEach((_, i) => { const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Step ' + i); b.addEventListener('click', () => goTo(i)); li.appendChild(b); el.dots.appendChild(li); });
  // il menu dello scenario: un pulsante e un elenco fatti a mano, nello stesso vetro satinato della barra (quello del browser non si può vestire)
  MARKETS.forEach(m => { const li = document.createElement('li'), b = document.createElement('button'); li.setAttribute('role', 'presentation'); b.type = 'button'; b.setAttribute('role', 'option'); b.dataset.m = m.id;
    b.addEventListener('click', () => { setMarket(m.id); closeMenu(true); }); li.appendChild(b); el.menu.appendChild(li); });
  const opts = () => [...el.menu.querySelectorAll('button')];
  function placeMenu() { const r = el.mBtn.getBoundingClientRect(), w = Math.max(r.width, 200); el.menu.style.minWidth = w + 'px'; el.menu.style.top = (r.bottom + 10) + 'px'; el.menu.style.left = Math.max(10, Math.min(r.left, innerWidth - w - 10)) + 'px'; }
  function openMenu() { placeMenu(); el.menu.hidden = false; el.mBtn.setAttribute('aria-expanded', 'true'); requestAnimationFrame(() => el.menu.classList.add('on')); (opts().find(b => b.dataset.m === S.market) || opts()[0]).focus({ preventScroll: true }); }
  function closeMenu(refocus) { if (el.menu.hidden) return; el.menu.classList.remove('on'); el.menu.hidden = true; el.mBtn.setAttribute('aria-expanded', 'false'); if (refocus) el.mBtn.focus({ preventScroll: true }); }
  el.mBtn.addEventListener('click', () => (el.menu.hidden ? openMenu() : closeMenu(true)));
  el.mBtn.addEventListener('keydown', e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); openMenu(); } });
  el.menu.addEventListener('keydown', e => {
    const list = opts(), i = list.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); list[(i + 1) % list.length].focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); list[(i - 1 + list.length) % list.length].focus(); }
    else if (e.key === 'Home') { e.preventDefault(); list[0].focus(); }
    else if (e.key === 'End') { e.preventDefault(); list[list.length - 1].focus(); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeMenu(true); }
    else if (e.key === 'Tab') closeMenu(false);
  });
  addEventListener('pointerdown', e => { if (!el.menu.hidden && !e.target.closest('#market-menu,#market-btn')) closeMenu(false); });
  addEventListener('resize', () => { if (!el.menu.hidden) placeMenu(); });
  addEventListener('scroll', () => closeMenu(false), { passive: true });
  SECTIONS.forEach(([name, beat]) => { const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.textContent = name; b.addEventListener('click', () => goTo(beat)); li.appendChild(b); el.sections.appendChild(li); });
  /* dopo Deploy una barretta, poi le due voci della pagina classica in fondo */
  { const sep = document.createElement('li'); sep.className = 'sep'; sep.setAttribute('aria-hidden', 'true'); el.sections.appendChild(sep); }
  const PAGES = [['about', 'About us', 'Chi siamo'], ['contact', 'Contacts', 'Contatti']].map(([id, en, it]) => { const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.dataset.en = en; b.dataset.it = it; b.textContent = en;
    b.addEventListener('click', () => { if (S.focus != null) unfocus(); scrollTo({ top: document.getElementById(id).getBoundingClientRect().top + scrollY - (id === 'about' ? 0 : 110), behavior: (reduce || !S.inPage) ? 'auto' : 'smooth' }); });       /* da dentro la storia si salta: scorrere dodici battute di corsa non serve a nessuno */ li.appendChild(b); el.sections.appendChild(li); return { id, b }; });
  const pageLang = () => document.querySelectorAll('[data-en]').forEach(n => { n.textContent = n.dataset[S.lang] || n.dataset.en; });
  const markPage = () => { const inPage = pageEl.getBoundingClientRect().top < innerHeight * 0.5, inContact = inPage && document.getElementById('contact').getBoundingClientRect().top < innerHeight * 0.6;
    PAGES.forEach(p => p.b.setAttribute('aria-current', String(inPage && (p.id === 'contact') === inContact))); S.inPage = inPage;
    if (inPage) [...el.sections.querySelectorAll('button')].slice(0, SECTIONS.length).forEach(b => b.setAttribute('aria-current', 'false')); else if (S.wasInPage) S.shown = -1;
    S.wasInPage = inPage; };
  addEventListener('scroll', markPage, { passive: true });
  { const f = $('#contact-form'), note = $('#form-note'); f.addEventListener('submit', e => { e.preventDefault(); note.textContent = !f.checkValidity() ? (S.lang === 'it' ? 'Mancano nome, email o messaggio.' : 'Name, email or message is missing.') : (S.lang === 'it' ? 'Prova: il modulo non è ancora collegato, non è stato inviato nulla.' : 'Preview: the form is not connected yet, nothing was sent.'); }); }
  $('#wordmark').addEventListener('click', e => { e.preventDefault(); unfocus(); scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });       /* il logo riporta all'apertura */
  const tpl = s => (s || '').replace(/\{(\w+)\}/g, (_, k) => cur.mk[S.lang][k] || '');
  function fillText(k) {
    const x = TEXT[S.lang][k];
    el.kicker.textContent = x.k; el.title.textContent = x.t; el.body.textContent = tpl(x.b); el.note.textContent = tpl(x.n);
    el.cta.hidden = !x.cta; if (x.cta) el.cta.textContent = x.cta;
    [...el.dots.querySelectorAll('button')].forEach((b, i) => b.setAttribute('aria-current', String(i === k)));
    [...el.sections.querySelectorAll('button')].slice(0, SECTIONS.length).forEach((b, i) => b.setAttribute('aria-current', String(!S.inPage && i === Math.min(SECTIONS.length - 1, Math.floor(k / 3)))));
    tags.forEach(t => { t.e.textContent = t.text(S.lang); if (t.e.dataset.info) t.e.setAttribute('aria-label', INFO[t.e.dataset.info][S.lang].t); });
    el.mLabel.textContent = MK[S.market][S.lang].label; el.mBtn.setAttribute('aria-label', 'Scenario: ' + MK[S.market][S.lang].label);
    [...el.menu.querySelectorAll('button')].forEach(b => { b.textContent = MK[b.dataset.m][S.lang].label; b.setAttribute('aria-selected', String(b.dataset.m === S.market)); });
  }
  let swapTimer;
  function showStep(k, instant) {
    if (k === S.shown && !instant) return;
    S.shown = k; clearTimeout(swapTimer);
    if (instant || reduce) { corners.forEach(c => c.classList.remove('swap')); fillText(k); return; }
    corners.forEach(c => c.classList.add('swap'));
    swapTimer = setTimeout(() => { fillText(k); corners.forEach(c => c.classList.remove('swap')); }, 260);
  }
  function setMarket(id) {
    if (!MK[id] || id === S.market) return;
    cur.root.visible = false; cur = getBundle(id); cur.root.visible = true; S.market = id; S.popAt = performance.now() / 1000;
    showStep(Math.max(0, S.shown), true);
  }
  document.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => {
    S.lang = b.dataset.lang; document.documentElement.lang = S.lang;
    document.querySelectorAll('.lang button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    showStep(S.shown, true); if (S.focus != null) fillPanel(S.focus); if (S.info) fillInfo(S.info); pageLang();
  }));
  showStep(0, true);
  // gli altri mercati si preparano in sottofondo, uno alla volta, così il cambio è immediato
  { const q = MARKETS.map(m => m.id).filter(id => id !== S.market); const next = () => { const id = q.shift(); if (!id) return; getBundle(id); setTimeout(next, 350); }; setTimeout(next, 1500); }

  /* ---------- robot in primo piano: scheda a lato, il resto sfocato ---------- */
  const panel = $('#panel'), focusCanvas = $('#focus');
  let r2 = null; const cam2 = camera.clone();
  function setLayer(objs, n) { objs.forEach(o => o.traverse(x => x.layers.set(n))); }
  function fillPanel(i) {
    const r = ROBOTS[i], x = r[S.lang];
    $('#panel-name').textContent = r.id === 'yours' ? (S.lang === 'it' ? 'IL TUO ROBOT' : 'YOUR ROBOT') : r.name;
    $('#panel-tag').textContent = x.tag;
    const st = $('#panel-story'); st.textContent = '';
    x.story.forEach(([h, t]) => { const a = document.createElement('h3'); a.textContent = h; const b = document.createElement('p'); b.textContent = t; st.append(a, b); });
    const g = $('#panel-gallery'); g.textContent = ''; g.hidden = r.images === null;
    if (r.images !== null) {
      const list = r.images.length ? r.images : GALLERY[S.lang];
      list.forEach(item => { const f = document.createElement('figure'); if (r.images.length) { f.className = 'has'; const im = document.createElement('img'); im.src = 'assets/robots/' + r.id + '/' + item; im.alt = r.name; f.appendChild(im); } else f.textContent = item; g.appendChild(f); });
    }
    const c = $('#panel-cta'); c.hidden = !x.cta; if (x.cta) { c.textContent = x.cta; c.href = 'mailto:' + EMAIL; }
  }
  function focus(i) {
    if (S.p < LAST - 0.45) return;
    if (!r2) { r2 = new THREE.WebGLRenderer({ canvas: focusCanvas, antialias: true, alpha: true }); r2.setPixelRatio(PR); r2.setClearColor(0x000000, 0); r2.setSize(innerWidth, innerHeight, false); r2.toneMapping = renderer.toneMapping; r2.toneMappingExposure = renderer.toneMappingExposure; env2 = envOf(r2); }
    if (S.drawn != null && S.drawn !== i) setLayer(focusObjs[S.drawn], 0);
    setLayer(focusObjs[i], 1); S.drawn = i; S.focus = i; S.info = null; panel.classList.remove('info');
    fillPanel(i); panel.hidden = false; requestAnimationFrame(() => panel.classList.add('on'));
    document.body.classList.add('focus'); document.documentElement.style.overflow = 'hidden'; focusCanvas.style.display = 'block';
    $('#panel-close').focus({ preventScroll: true });
  }
  function unfocus() {
    if (S.focus == null) return;
    S.focus = null; panel.classList.remove('on'); setTimeout(() => { if (S.focus == null) panel.hidden = true; }, 360);
    document.body.classList.remove('focus'); document.documentElement.style.overflow = '';
  }
  /* popup di approfondimento: lo stesso vetro satinato, senza spostare la camera. Si chiude con ×, Esc, un clic fuori, o scorrendo */
  function fillInfo(key) {
    const dta = INFO[key], x = dta[S.lang];
    $('#panel-name').textContent = x.k; $('#panel-tag').textContent = x.t;
    const st = $('#panel-story'); st.textContent = '';
    x.s.forEach(([h, t]) => { const a = document.createElement('h3'); a.textContent = h; const b = document.createElement('p'); b.textContent = t; st.append(a, b); });
    const g = $('#panel-gallery'); g.textContent = ''; g.hidden = !dta.gallery;
    if (dta.gallery) (dta.images.length ? dta.images : dta.gallery[S.lang]).forEach(item => { const f = document.createElement('figure'); if (dta.images.length) { f.className = 'has'; const im = document.createElement('img'); im.src = 'assets/info/' + key + '/' + item; im.alt = x.t; f.appendChild(im); } else f.textContent = item; g.appendChild(f); });
    $('#panel-cta').hidden = true;
  }
  function openInfo(key) {
    if (S.focus != null) return;
    S.info = key; S.infoAt = S.p; fillInfo(key); panel.classList.add('info'); panel.hidden = false; requestAnimationFrame(() => panel.classList.add('on'));
    $('#panel-close').focus({ preventScroll: true });
  }
  function closeInfo() {
    if (!S.info) return;
    S.info = null; panel.classList.remove('on'); setTimeout(() => { if (!S.info && S.focus == null) { panel.hidden = true; panel.classList.remove('info'); } }, 360);
  }
  $('#panel-close').addEventListener('click', () => { unfocus(); closeInfo(); });
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  // zone cliccabili nella scena: i robot in vetrina, lo scaffale dell'hardware e gli attuatori sui giunti
  const hot = [...hits.map(m => ({ mesh: m, on: p => p > LAST - 0.45, go: () => focus(m.userData.i) })), ...hwHits.map(m => ({ mesh: m, on: p => p > 3.1 && p < 5.1, go: () => openInfo('hw') }))];
  const hitAt = e => { ptr.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ptr, camera); const live = hot.filter(h => h.on(S.p)); if (!live.length) return null; const h = ray.intersectObjects(live.map(x => x.mesh), false)[0]; return h ? live.find(x => x.mesh === h.object) : null; };
  canvas.addEventListener('pointermove', e => { canvas.style.cursor = hitAt(e) ? 'pointer' : ''; });
  canvas.addEventListener('click', e => { const h = hitAt(e); if (h) h.go(); else { unfocus(); closeInfo(); } });

  /* ---------- dimensioni ---------- */
  let portrait = 1;
  function resize() {
    const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); if (post) post.setSize(w, h); if (r2) r2.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    portrait = w / h < 0.8 ? 1.9 : w / h < 1.25 ? 1.3 : 1; readScroll();
    S.bub = w < 760 ? 46 : Math.min(76, Math.max(48, h * 0.064)); tagsEl.style.setProperty('--bubble', S.bub + 'px');       // i fumetti crescono con lo schermo
  }
  addEventListener('resize', resize); resize();

  /* ============================================================
     La storia: tutto in funzione di p (e del mercato scelto)
     ============================================================ */
  function pawnOn(obj, curve, u, hops) {
    curve.getPointAt(clamp01(u), tmp); obj.position.copy(tmp);
    obj.position.y = (u > 0 && u < 1) ? Math.abs(Math.sin(Math.PI * u * hops)) * 0.14 : 0;
    if (u > 0.001 && u < 0.999) { curve.getTangentAt(clamp01(u), tmp2); obj.rotation.y = Math.atan2(tmp2.x, tmp2.z); }
  }
  function update(p, time, dt) {
    const { client, envA, envE, design, robot, fleet, sk, spec } = cur;
    // --- luce: giorno ovunque, penombra solo in fabbrica ---
    const f = eseg(p, 5.15, 5.85) * (1 - eseg(p, 8.05, 8.5));
    hemi.intensity = lerp(L.hemi, 0.09, f); key.intensity = lerp(L.key, 0.12, f); rim.intensity = lerp(L.rim, 0.06, f); S.env = scene.environmentIntensity = lerp(L.env, 0.07, f);
    spots.forEach(s => { s.intensity = lerp(0, 90, f); }); fill.intensity = f * 7; front.intensity = f * 9;
    bg.copy(BG_DAY).lerp(BG_DARK, f); renderer.setClearColor(bg); scene.fog.color.copy(bg); groundMat.color.copy(bg);
    document.body.classList.toggle('dark', f > 0.5);

    // --- quando si cambia mercato, cliente e ambiente "atterrano" ---
    const pk = reduce ? 1 : clamp01((time - S.popAt) / 0.5), po = 1 - Math.pow(1 - pk, 3), ps = lerp(0.86, 1, po);
    envA.scale.setScalar(ps); envE.scale.setScalar(ps); client.scale.setScalar(lerp(0.7, 1, po));
    envA.position.y = envE.position.y = (1 - po) * 0.35;

    // --- 0→1 · il cliente espone i problemi ---
    bubbles.forEach((t, n) => { const b = S.bub; t.off[0] = (n - 1) * 1.2 * b + (portrait > 1.5 ? 0.65 : 0.25) * b; t.off[1] = -(n === 1 ? 1.05 : 0.3) * b - 4 * Math.sin(time * 2 + n); });       // ad arco sopra la testa del cliente, un po' verso destra per non coprire la mascotte
    if (S.info && Math.abs(p - S.infoAt) > 0.7) closeInfo();

    // --- il laboratorio vive da sé: gli SCR4P girano, e ogni tanto sbattono gli occhi ---
    scr4ps.forEach(s => { const u = (time * s.speed + s.off) % 1; s.curve.getPointAt(u, tmp); s.g.position.copy(tmp); s.curve.getTangentAt(u, tmp2); s.g.rotation.y = Math.atan2(tmp2.x, tmp2.z); const shut = (time * 0.37 + s.off * 7) % 1 > 0.955; s.eyes.forEach(e => { e.scale.y = shut ? 0.12 : 1; }); });
    // --- in fabbrica, gli S3M1 salgono a uno scaffale, prendono un contenitore, lo portano a un altro ---
    lifts.forEach(l => { const u = (time / 11 + l.off) % 1, up = u < 0.5, ph = (u * 2) % 1, k = ease(clamp01(ph / 0.7)), [a, b] = l.levels;
      l.set(up ? lerp(a, b, k) : lerp(b, a, k), up ? ph > 0.88 : ph < 0.88); l.group.position.z = -2.45 - 0.13 * Math.sin(Math.PI * clamp01((ph - 0.76) / 0.24)); });

    // --- mascotte e cliente: all'inizio all'incontro; dopo la fabbrica aspettano più avanti ---
    if (p < 5.6) {
      client.position.copy(CLIENT_A); client.rotation.y = -Math.PI / 2;
      client.rotation.z = 0;                                              /* le pedine dei clienti stanno ferme: niente ondeggiare */
      const u = eseg(p, 1.1, 1.9); pawnOn(mascot, mascotGo, u, 7);
      if (u <= 0.001) mascot.rotation.y = Math.PI / 2; if (u >= 0.999) mascot.rotation.y = Math.PI + 0.3;
    } else {
      client.position.copy(CLIENT_E); client.rotation.y = -Math.PI / 2; client.rotation.z = 0;
      mascot.position.copy(MASCOT_E); mascot.rotation.y = -Math.PI / 2 - 0.25;
    }

    // --- 2→3 · il monitor si accende, parte la linea, nasce lo scheletro ---
    const on = eseg(p, 1.85, 2.2); screenMat.emissiveIntensity = lerp(0.05, 1.1, on); screenGlow.intensity = on * 2.2 * (1 - f);
    const lineT = eseg(p, 2.15, 2.55), fadeDesign = 1 - eseg(p, 5.1, 5.4);
    lineGeo.setDrawRange(0, Math.floor(lineCount * lineT / 3) * 3); glowMat.opacity = fadeDesign * (0.75 + 0.25 * Math.sin(time * 6));
    aiLine.visible = lineT > 0 && fadeDesign > 0.01;
    const toRobot = eseg(p, 4.15, 4.65);
    const nL = sk.links.length, nF = sk.flyers.length, lStep = 0.42 / Math.max(1, nL - 1), fStep = 0.56 / Math.max(1, nF - 1), bStep = 0.36 / Math.max(1, nF - 1);
    sk.links.forEach((h, n) => { const g = eseg(p, 2.5 + n * lStep, 2.62 + n * lStep); h.scale.set(1, Math.max(0.001, g), 1); h.visible = g > 0; });
    skelMat.opacity = (1 - toRobot) * fadeDesign; sk.group.visible = p > 2.4 && fadeDesign > 0.01;
    sk.group.rotation.y = Math.PI / 4 + (p > 2.5 ? Math.sin(time * 0.8) * 0.25 * (1 - eseg(p, 3.0, 3.25)) : 0);

    // --- 3→4 · gli attuatori veri lasciano lo scaffale e prendono il posto dei pallini ---
    const rackIn = eseg(p, 3.02, 3.25) * fadeDesign; rack.scale.setScalar(Math.max(0.001, rackIn)); rack.visible = rackIn > 0.01;
    Object.values(shelfItems).forEach((s, n) => { s.holder.rotation.y = time * 0.5 + n; s.holder.scale.setScalar(1); });
    sk.flyers.forEach((fl, n) => {
      const a = eseg(p, 3.3 + n * fStep, 3.52 + n * fStep);
      const node = sk.nodes[fl.joint], born = eseg(p, 2.48 + n * bStep, 2.56 + n * bStep);
      node.scale.setScalar(Math.max(0.001, born * (1 - a)));                                       // il pallino lascia il posto
      fl.holder.visible = a > 0.001 && fadeDesign > 0.01;
      fl.holder.position.lerpVectors(fl.from, fl.to, a); fl.holder.position.y += Math.sin(Math.PI * a) * 0.35;
      fl.holder.scale.setScalar(Math.max(0.001, fadeDesign * (1 - toRobot * 0.999) * (0.6 + 0.4 * a) * (1 + 0.25 * Math.sin(Math.PI * a))));
      fl.holder.rotation.y = (1 - a) * 2.5;
      const pick = Math.sin(Math.PI * seg(p, 3.26 + n * fStep, 3.4 + n * fStep)); if (pick > 0) shelfItems[fl.kind].holder.scale.setScalar(1 + 0.3 * pick);   // sullo scaffale, il pezzo scelto si fa notare
    });

    // --- 4→5 · lo scheletro con i suoi attuatori diventa il robot (di progetto) ---
    const dOp = toRobot * fadeDesign; design.group.visible = dOp > 0.01;
    design.mats.forEach(m => { m.opacity = dOp; }); design.group.scale.setScalar(lerp(0.94, 1, toRobot));
    design.group.rotation.y = Math.PI / 4 + 0.35 * Math.sin(time * 0.7) * eseg(p, 4.7, 4.95);
    design.glow.emissiveIntensity = 1.5 * toRobot;

    // --- 6→7 · le braccia montano l'ultimo pezzo; 7→8 · la fatina; 8→9 · il robot va avanti, dal cliente ---
    const lift = eseg(p, 6.1, 6.45), over = eseg(p, 6.4, 6.7), down = eseg(p, 6.68, 6.92), release = eseg(p, 6.92, 7.1);
    const soul = eseg(p, 7.55, 7.85), leave = seg(p, 8.0, 9.0), R = cur.orbitR, rg = robot.group;
    if (leave <= 0) { rg.position.set(C_.x, BENCH_Y, 0); rg.rotation.y = (spec.benchYaw ?? Math.PI / 4) + 0.12 * Math.sin(time * 4) * soul * (1 - eseg(p, 7.9, 8.0)); }
    else {
      const hop = eseg(leave, 0.0, 0.16), run = eseg(leave, 0.16, 0.7), orbit = eseg(leave, 0.7, 1.0);
      if (run <= 0) { rg.position.set(C_.x, lerp(BENCH_Y, 0, hop) + Math.sin(Math.PI * hop) * 0.35, lerp(0, 1.55, hop)); rg.rotation.y = lerp(spec.benchYaw ?? Math.PI / 4, Math.PI / 2, hop); }
      else if (orbit <= 0) { cur.robotGo.getPointAt(run, tmp); rg.position.copy(tmp); cur.robotGo.getTangentAt(run, tmp2); rg.rotation.y = Math.atan2(tmp2.x, tmp2.z); }
      else { const a = Math.PI + orbit * Math.PI * 2.25; /* un giro e un ottavo: si ferma di fianco al cliente, a sinistra nello schermo */ rg.position.set(CLIENT_E.x + Math.cos(a) * R, 0, CLIENT_E.z - Math.sin(a) * R); rg.rotation.y = orbit >= 1 ? (spec.endYaw ?? Math.PI * 0.25) : Math.atan2(-Math.sin(a), -Math.cos(a)); }
    }
    const [hx, hy, hz] = spec.headRest, [gx, gy] = spec.grip, top = Math.min(1.55, Math.max(hy + 0.3, 1.15));
    { const [fx, fz] = spec.headFrom || [0, 0.72]; robot.head.position.set(lerp(hx + fx, hx, over), lerp(lerp(spec.headFloor, top, lift), hy, down), lerp(hz + fz, hz, over)); }       /* il pezzo parte appoggiato sul banco, accanto al robot */
    robot.head.rotation.y = 0.35 * Math.sin(time * 2.2) * soul;
    const ota = eseg(p, 9.55, 9.7);
    robot.glow.emissiveIntensity = soul * (1.6 + 0.4 * Math.sin(time * 5) + ota * 0.8 * Math.max(0, Math.sin(time * 3.8)));
    robot.mood(p > 8.8);                                      // arrivato dal cliente, D1N0 fa gli occhi contenti
    robot.head.getWorldPosition(headW);
    const rest = 1 - (1 - release) * eseg(p, 6.0, 6.12);
    armL.set(tmp2.set(lerp(headW.x - gx, C_.x - 1.2, rest), lerp(headW.y + gy, BENCH_Y + 0.9, rest), lerp(headW.z, -0.62, rest)));
    armR.set(tmp2.set(lerp(headW.x + gx, C_.x + 1.2, rest), lerp(headW.y + gy, BENCH_Y + 0.9, rest), lerp(headW.z, -0.62, rest)));
    headW.y += gy * 0.5;

    const fIn = eseg(p, 7.05, 7.4), fOut = eseg(p, 7.9, 8.1);
    fairy.visible = fIn > 0 && fOut < 1;
    fairy.position.set(FAIRY_POS.x, BENCH_Y + (1 - fIn) * 3.2 + fOut * 3.2, FAIRY_POS.z);
    fairy.rotation.y = 0.9 + 0.25 * Math.sin(time * 1.5); fairy.rotation.z = -0.22 * eseg(p, 7.4, 7.55) * (1 - eseg(p, 7.75, 7.9));
    const cast = seg(p, 7.42, 7.72); fairy.userData.star.getWorldPosition(tmp2);
    sparks.forEach((s, n) => { const u = clamp01(cast * 1.5 - n * 0.05); s.visible = u > 0 && u < 1; s.position.lerpVectors(tmp2, headW, u); s.position.y += Math.sin(Math.PI * u) * (0.25 + (n % 3) * 0.08); s.position.x += Math.sin(n * 2.1 + time * 3) * 0.05; s.material.opacity = 1 - u * 0.4; });
    soulLight.position.copy(headW); soulLight.intensity = soul * 3 * (0.5 + f * 0.5) * (1 - eseg(p, 8.3, 8.6));

    // --- 9→10 · sempre connesso: la nuvola, gli aggiornamenti che scendono, la flotta ---
    const cIn = eseg(p, 9.08, 9.4); cloud.visible = cIn > 0; cloud.position.set(CLOUD_POS.x, (1 - cIn) * 4.5, CLOUD_POS.z);
    tmp.copy(CLOUD_TOP); tmp.y += cloud.position.y + 0.05 * Math.sin(time * 1.3);
    const linkOn = eseg(p, 9.35, 9.6); linkMat.opacity = 0.75; packMat.opacity = 1; dataMat.opacity = 0.95;
    mainLink.visible = linkOn > 0.01; if (mainLink.visible) { tmp2.lerpVectors(tmp, headW, linkOn); setLink(mainLink, tmp, tmp2); }
    mainDown.forEach((m, n) => { const u = (time * 0.42 + n / 3) % 1; m.visible = ota > 0.5; m.position.lerpVectors(tmp, headW, u); m.rotation.set(time * 2, time * 1.5, 0); });
    mainUp.forEach((m, n) => { const u = (time * 0.3 + n / 2) % 1; m.visible = ota > 0.5; m.position.lerpVectors(headW, tmp, u); m.position.x += 0.07; });
    otaTag.pos.lerpVectors(tmp, headW, 0.5); otaTag.pos.x += 0.55;
    fleet.forEach((fl, n) => {
      const a = eseg(p, 9.62 + n * 0.08, 9.8 + n * 0.08), fx = fleetFx[n];
      fl.r.group.scale.setScalar(Math.max(0.001, a * 0.5 * (1 + 0.15 * Math.sin(Math.PI * a)))); fl.r.group.visible = a > 0.01;
      fl.r.glow.emissiveIntensity = a * (1.2 + 0.6 * Math.sin(time * 3 + n * 1.7));
      fx.link.visible = a > 0.5; if (fx.link.visible) setLink(fx.link, tmp, fl.pos);
      const u = (time * 0.35 + n * 0.23) % 1; fx.down.visible = a > 0.9; fx.down.position.lerpVectors(tmp, fl.pos, u); fx.down.scale.setScalar(0.7);
    });

    // --- 10→11 · la vetrina ---
    show.forEach((g, n) => {
      const a = eseg(p, 10.3 + n * 0.12, 10.5 + n * 0.12);
      g.scale.setScalar(Math.max(0.001, a * 1.15 * (1 + 0.12 * Math.sin(Math.PI * a))));
      if (S.focus === n) S.spin[n] += dt * 0.6;
      g.rotation.y = Math.PI / 4 + S.spin[n] + 0.25 * Math.sin(time * 0.6 + n) * (S.focus === n ? 0 : 1);
    });
    const you = eseg(p, 10.7, 10.95); yourRing.material.opacity = you * (0.5 + 0.5 * Math.sin(time * 3)); yourRing.scale.setScalar(1 + 0.08 * Math.sin(time * 3)); yourMark.material.opacity = you; yourMark.position.y = 0.75 + 0.06 * Math.sin(time * 2);

    // --- camera ---
    const i = Math.min(LAST - 1, Math.floor(p)), l = p - i, k = eseg(l, 0.12, 0.88);
    const [ta, da] = CAM[i], [tb, db] = CAM[i + 1];
    camT.set(lerp(ta[0], tb[0], k), lerp(ta[1], tb[1], k), lerp(ta[2], tb[2], k));
    if (i === 8) {                                             // la camera segue il robot verso il cliente
      const w = eseg(l, 0.1, 0.3) * (1 - eseg(l, 0.8, 1));
      camT.x = lerp(camT.x, rg.position.x, w); camT.z = lerp(camT.z, rg.position.z * 0.5, w); camT.y = lerp(camT.y, 0.6, w);
    }
    let dist = lerp(da, db, k) * portrait * (portrait > 1.5 ? lerp(MZ[i], MZ[i + 1], k) : 1);
    S.fk += ((S.focus != null ? 1 : 0) - S.fk) * (1 - Math.exp(-6 * dt)); if (reduce) S.fk = S.focus != null ? 1 : 0;
    if (S.fk > 0.002 && S.drawn != null) {                    // primo piano sul robot scelto, spostato a sinistra per fare posto alla scheda
      const e = ease(S.fk);
      tmp.set(F.x + showX[S.drawn], 0.82, F.z).addScaledVector(CAM_RIGHT, portrait > 1.5 ? 0 : 1.05); if (portrait > 1.5) tmp.y -= 0.9;
      camT.lerp(tmp, e); dist = lerp(dist, 6.6 * portrait, e);
    } else if (S.drawn != null && S.focus == null) { setLayer(focusObjs[S.drawn], 0); S.drawn = null; focusCanvas.style.display = 'none'; }
    camera.position.copy(camT).addScaledVector(CAM_DIR, dist); camera.lookAt(camT);
    if (window.__introShift && S.pin == null) camera.position.y += window.__introShift * dist * 0.4208;
    { const pt = pageEl.getBoundingClientRect().top; if (pt < innerHeight && S.pin == null && S.focus == null) camera.position.y -= (1 - Math.max(0, pt) / innerHeight) * dist * 0.4208; }       /* in fondo si continua a scendere: la camera va giù insieme alla tavola che sale, così il diorama esce in alto come un mondo solo */       /* l'apertura: si arriva dall'alto. La camera sta più su di tanti schermi quanti ne mancano, guardando nella stessa direzione */
    key.position.copy(camT).add(tmp.set(-17, 14.5, 9.5)); key.target.position.copy(camT); rim.position.copy(camT).add(tmp.set(10, 7, 13)); rim.target.position.copy(camT); camera.updateMatrixWorld();
    canvas.style.filter = S.fk > 0.01 ? `blur(${(S.fk * 7).toFixed(1)}px) brightness(${(1 - S.fk * 0.08).toFixed(2)})` : '';

    // --- etichette ---
    tags.forEach(t => { tmp.copy(t.pos).project(camera); t.e.style.left = ((tmp.x + 1) / 2 * innerWidth + (t.off ? t.off[0] : 0)) + 'px'; t.e.style.top = ((1 - tmp.y) / 2 * innerHeight + (t.off ? t.off[1] : 0)) + 'px'; const o = t.on(p); t.e.style.opacity = o; t.e.style.visibility = o > 0.02 ? 'visible' : 'hidden'; });

    showStep(Math.round(p));
  }

  function frame(now) {
    requestAnimationFrame(frame);
    if (pageEl.getBoundingClientRect().top <= 0 || (window.__introCover && S.frames > 4 && S.pin == null)) { S.last = now; return; }       /* sotto l'apertura o la pagina classica la scena non si vede; i primi fotogrammi servono a preparare gli shader */
    S.frames = (S.frames || 0) + 1;                    /* la pagina classica copre tutta la scena: inutile disegnarla */
    const raw = (now - S.last) / 1000; S.last = now; const dt = Math.min(0.1, raw);
    if (S.focus == null) readScroll();
    S.p = reduce ? S.target : S.p + (S.target - S.p) * (1 - Math.exp(-7 * Math.min(0.5, raw)));
    if (Math.abs(S.target - S.p) < 0.0005) S.p = S.target;
    update(S.p, now / 1000, dt);
    renderer.info.reset(); camera.layers.set(0); scene.environment = env1;
    if (post) post.render(scene, camera); else { renderer.setRenderTarget(null); renderer.render(scene, camera); }
    if (r2 && S.drawn != null) { cam2.copy(camera); cam2.layers.set(1); scene.environment = env2; r2.render(scene, cam2); scene.environment = env1; }
  }
  requestAnimationFrame(frame);
  document.body.classList.add('ready');                                    /* la scena è pronta: l'apertura può lasciarla vedere */
  window.__dio = { S, goTo, focus, unfocus, setMarket, openInfo, closeInfo, set: v => { S.pin = v; S.target = S.p = v; }, info: () => renderer.info.render, bundles, post, lights: { L, hemi, key, rim } };     // per le prove
}

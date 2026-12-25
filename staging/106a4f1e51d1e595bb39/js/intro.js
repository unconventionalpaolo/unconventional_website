/* I titoli che si costruiscono (classe "vt"): quello d'apertura e quelli delle sezioni in fondo. Ogni pezzo si compone come in un
   programma di disegno vettoriale, e il modo dice la parola. I testi stanno in copy.md ("[build] We build [draw] custom"): copy.js li mette in
   data-t-en / data-t-it, dove i pezzi sono separati da ";" e ognuno è "modo:parole":
     build = le lettere arrivano smontate, in contorno, e si assemblano          draw  = il contorno si traccia e sotto compare la quota, come in un disegno su misura
     scale = la parola nasce piccola dentro il riquadro di selezione e si ingrandisce, con la percentuale che sale
     joint = ruota in posizione attorno a un giunto, come il segmento di un braccio          click = un cursore arriva, clicca, e la parola si riempie: a richiesta
     plain = solo contorno e riempimento.   Un "!" dopo il modo mette il pezzo in arancione.
   data-t-delay e data-t-step (secondi) dicono quando parte il primo pezzo e ogni quanto il successivo. compose() prepara, play() fa partire. */
const VT = (() => {
  const NS = 'http://www.w3.org/2000/svg', el = (t, c, txt) => { const e = document.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; };
  const lang = () => document.documentElement.lang === 'it' ? 'it' : 'en';
  function compose(title) {
    const st = title._vt || (title._vt = { timers: [], counters: [], played: false });
    st.timers.forEach(clearTimeout); st.timers = []; st.counters = [];
    const d0 = parseFloat(title.dataset.tDelay || 0.15), step = parseFloat(title.dataset.tStep || 0.46);
    const spec = (title.dataset[lang() === 'it' ? 'tIt' : 'tEn'] || '').split(';').map(p => { const k = p.indexOf(':'); return [p.slice(0, k).trim(), p.slice(k + 1).trim()]; });
    title.classList.remove('on', 'done'); title.textContent = ''; title.setAttribute('aria-label', spec.map(p => p[1]).join(' '));
    spec.forEach(([kind0, words], n) => {
      const hot = kind0.endsWith('!'), kind = kind0.replace('!', ''), d = d0 + n * step;
      const u = el('span', 'u k-' + kind + (hot ? ' accent' : '')), rig = el('span', 'rig'), fill = el('span', 'fill'); u.style.setProperty('--d', d + 's'); u.setAttribute('aria-hidden', 'true');
      if (kind === 'build') {                                     // lettere smontate: ognuna parte da un punto suo, storta, e va al suo posto
        [...words].forEach((ch, i) => { if (ch === ' ') { fill.appendChild(document.createTextNode(' ')); return; }
          const l = el('span', 'l', ch), a = i * 2.4 + n; l.style.setProperty('--i', i); l.style.setProperty('--x', (Math.sin(a) * 0.55).toFixed(2) + 'em'); l.style.setProperty('--y', (Math.cos(a * 1.7) * 0.5 - 0.15).toFixed(2) + 'em'); l.style.setProperty('--r', (Math.sin(a * 2.3) * 24).toFixed(0) + 'deg'); fill.appendChild(l); });
        rig.appendChild(fill);
      } else {
        fill.textContent = words; rig.appendChild(fill);
        const svg = document.createElementNS(NS, 'svg'), tx = document.createElementNS(NS, 'text'); svg.setAttribute('class', 'ol'); tx.textContent = words; tx.setAttribute('x', '0'); svg.appendChild(tx); rig.appendChild(svg);
        if (kind === 'scale') { const box = el('span', 'box'); for (let i = 0; i < 4; i++) box.appendChild(el('i')); const lab = el('b', 'lab', '40%'); box.appendChild(lab); rig.appendChild(box); st.counters.push([lab, d]); }
        if (kind === 'draw') { const dim = el('span', 'dim'); dim.appendChild(el('b', 'lab', '')); rig.appendChild(dim); }
        if (kind === 'joint') rig.appendChild(el('span', 'joint'));
        if (kind === 'click') { rig.appendChild(el('span', 'ring')); const c = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path'); c.setAttribute('class', 'cursor'); c.setAttribute('viewBox', '0 0 24 24'); p.setAttribute('d', 'M4 2 L4 19 L8.6 14.9 L11.6 21.6 L14.4 20.3 L11.4 13.8 L17.6 13.4 Z'); c.appendChild(p); rig.appendChild(c); }
      }
      u.appendChild(rig); title.appendChild(u); title.appendChild(document.createTextNode(' '));
    });
    st.len = d0 + (spec.length - 1) * step + Math.max(2.1, 1.5 + 0.045 * Math.max(...spec.map(p => p[1].length)));       // quanto dura tutta la composizione
    fit(title);
  }
  /* la linea di base del testo SVG va messa dove sta quella del testo vero: si misura con una sonda. La quota prende la larghezza vera della parola */
  function fit(title) {
    /* una parola lunga non deve uscire dal titolo (le parole non vanno a capo a metà): se serve, il carattere si rimpicciolisce quanto basta */
    title.style.fontSize = ''; { const max = title.clientWidth; let wide = 0; title.querySelectorAll('.u').forEach(u => { wide = Math.max(wide, u.offsetWidth); });
      if (max > 0 && wide > max) title.style.fontSize = (parseFloat(getComputedStyle(title).fontSize) * max / wide * 0.97).toFixed(1) + 'px'; }
    title.querySelectorAll('.rig').forEach(rig => {
      const svg = rig.querySelector('svg.ol'); if (!svg) return;
      const probe = el('span'); probe.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline'; const fill = rig.querySelector('.fill'); fill.appendChild(probe);
      const r = rig.getBoundingClientRect(), b = probe.getBoundingClientRect(); fill.removeChild(probe); svg.querySelector('text').setAttribute('y', (b.top - r.top).toFixed(1));
      const lab = rig.querySelector('.dim .lab'); if (lab) lab.textContent = Math.round(r.width) + ' × ' + Math.round(r.height);
    });
  }
  function play(title) {
    const st = title._vt; if (!st) return; st.played = true;
    title.classList.remove('on', 'done'); void title.offsetWidth; title.classList.add('on');           // l'animazione riparte da capo
    st.timers.forEach(clearTimeout); st.timers = [setTimeout(() => finish(title), st.len * 1000)];
    st.counters.forEach(([lab, d]) => { const t0 = d * 1000 + 120, dur = 900; for (let k = 0; k <= 12; k++) st.timers.push(setTimeout(() => { const e = k / 12, s = 1 - Math.pow(1 - e, 3); lab.textContent = Math.round(40 + 60 * s) + '%'; }, t0 + dur * k / 12)); });
  }
  /* a composizione finita il titolo resta fermo, senza più animazioni addosso: se il browser lo nasconde e lo rimostra (succede tornando in cima), non ricomincia da metà */
  function finish(title) { const st = title._vt; if (!st || !st.played) return; st.timers.forEach(clearTimeout); st.timers = []; title.classList.add('done'); title.classList.remove('on'); }
  const all = () => [...document.querySelectorAll('.vt')];
  const refresh = title => { const was = title._vt && title._vt.played; compose(title); if (was) play(title); };      // testo o misure cambiati: chi era già partito riparte
  addEventListener('resize', () => all().forEach(fit));
  new MutationObserver(() => all().forEach(refresh)).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  return { compose, fit, play, finish, refresh, all };
})();

/* L'apertura, prima del diorama. È un unico mondo in verticale: in alto il cielo con il titolo, sotto un banco di nuvole di carta
   (disegnate a matita e ritagliate, sovrapposte su quattro file per dare profondità), sotto ancora il diorama.
   Scorrendo si scende: il titolo esce in alto, il banco di nuvole attraversa lo schermo, e da sotto sale la scena 3D,
   perché intanto la camera vera scende sul diorama (window.__introShift, letto da diorama.js). Nessuna dissolvenza.
   Non dipende dal 3D: parte subito, mentre diorama.js carica i modelli. Quando la scena è pronta, il body prende la classe "ready". */
(() => {
  const intro = document.getElementById('intro'), space = document.getElementById('intro-space');
  if (!intro || !space) return;
  const skyEl = intro.querySelector('.intro-sky'), title = document.getElementById('intro-title'), cue = document.getElementById('intro-cue'), cueText = document.getElementById('cue-text'), bank = document.getElementById('intro-clouds');
  const lang = () => document.documentElement.lang === 'it' ? 'it' : 'en';

  /* ---------- il titolo: si costruisce pezzo per pezzo (VT, qui sopra) appena i caratteri sono pronti ---------- */
  COPY.ready.then(() => { VT.compose(title); setCue();       /* i testi arrivano da copy.md: si aspetta che siano letti */
    (document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1400))]) : Promise.resolve()).then(() => { VT.all().forEach(VT.refresh); let gone = false; const go = () => { if (gone) return; gone = true; intro.classList.add('on'); VT.play(title); }; requestAnimationFrame(go); setTimeout(go, 500); }); });       /* il timer è una sicurezza: dove il browser non disegna fotogrammi (scheda in secondo piano, alcuni robot dei motori di ricerca) il titolo parte lo stesso */
  new MutationObserver(() => setCue()).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  /* ---------- il banco di nuvole: uno strato orizzontale largo quanto lo schermo, su quattro file sovrapposte.
     i = quale disegno, x = centro in % della larghezza, w = larghezza, y = quota rispetto al centro del banco (positivo = più in basso).
     w e y sono nella stessa unità (un centesimo della larghezza dello schermo, mai meno di 5,2 px), così il banco tiene le proporzioni anche su telefono.
     d = quanto la fila corre rispetto al banco: quelle lontane restano indietro, quelle vicine passano più svelte ---------- */
  const ROWS = [
    { cls: 'far', d: 0.8, c: [[4, 3, 24, -17], [7, 20, 28, -19, 1], [2, 37, 22, -15], [3, 54, 26, -18, 1], [4, 70, 30, -20], [7, 86, 26, -16], [2, 99, 22, -18, 1]] },
    { cls: 'mid', d: 1.0, c: [[1, -3, 44, -3], [8, 21, 46, -1, 1], [5, 45, 42, -4], [1, 69, 46, -2, 1], [8, 93, 44, -3]] },
    { cls: 'mid2', d: 1.0, c: [[5, 8, 44, 5, 1], [6, 33, 46, 7], [8, 57, 46, 4], [5, 82, 44, 6], [1, 105, 46, 5, 1]] },
    { cls: 'near', d: 1.25, c: [[8, 3, 62, 15], [5, 35, 56, 18, 1], [2, 62, 40, 11], [8, 86, 58, 17, 1], [5, 108, 50, 15]] },       // niente basi dritte sul bordo di sotto
  ];
  const N = 'assets/img/nuvole/n', CL = [];
  ROWS.forEach(r => r.c.forEach(([i, x, w, y, flip], k) => {
    const o = document.createElement('div'), s = document.createElement('div'), im = document.createElement('img');
    o.className = 'cloud ' + r.cls; o.style.left = x + '%'; s.className = 'float'; s.style.animationDuration = (6 + ((CL.length * 37) % 50) / 10) + 's'; s.style.animationDelay = -(CL.length * 1.7) + 's';
    im.src = N + i + '.webp'; im.alt = ''; im.decoding = 'async'; if (flip) im.style.transform = 'scaleX(-1)';
    s.appendChild(im); o.appendChild(s); bank.appendChild(o); CL.push({ el: o, w, y, d: r.d });
  }));

  /* ---------- la discesa. Le quote sono in altezze di schermo: 0 è il bordo alto all'inizio, BAND è il centro del banco di nuvole.
     cam = di quanto si è scesi. Il cielo (il foglio chiaro) finisce al centro del banco, dietro le due file di mezzo: sotto c'è la scena 3D ---------- */
  const BAND = 1.72, END = -0.98;                                // END = dove sta il centro del banco, rispetto al centro dello schermo, quando si è arrivati
  const cl = v => Math.min(1, Math.max(0, v));
  const settle = x => x >= 0.25 ? x - 0.125 : x * x / 0.5;       // la camera scende alla velocità delle nuvole e frena solo all'ultimo
  let shown = true, lastT = -1, lastReady = null, lastW = 0, U = 14;
  function setCue() { const ready = document.body.classList.contains('ready'); if (COPY.has('intro.scroll')) cueText.textContent = COPY.get(ready ? 'intro.scroll' : 'intro.loading', lang()); cue.classList.toggle('wait', !ready); }
  function size() { U = Math.max(innerWidth / 100, 5.2); CL.forEach(c => { c.el.style.width = (c.w * U).toFixed(1) + 'px'; }); lastW = innerWidth; }
  function update() {
    const pinned = window.__dio && window.__dio.S && window.__dio.S.pin != null;                     // nelle prove a scena fissa l'apertura si toglie di mezzo
    const ready = document.body.classList.contains('ready'), h = space.offsetHeight || 1, t = pinned ? 1 : cl(scrollY / h);
    if (innerWidth !== lastW) size();
    if (t === lastT && ready === lastReady) return; lastT = t; if (ready !== lastReady) { lastReady = ready; setCue(); }
    const vh = innerHeight, rel0 = BAND - 0.5, rel = rel0 + (END - rel0) * t;                         // centro del banco rispetto al centro dello schermo
    window.__introShift = t >= 1 ? 0 : settle(rel - END);                                             // di quanti schermi la scena 3D sta ancora sotto: diorama.js alza la camera di conseguenza
    document.body.classList.toggle('arriving', t < 0.94);                                             // didascalie e indicatori del diorama compaiono all'arrivo
    if (t >= 1) { if (shown) { intro.hidden = true; shown = false; VT.finish(title); } window.__introCover = false; return; }
    if (!shown) { intro.hidden = false; shown = true; }
    const edge = (0.5 + rel) * vh;                                                                    // dove finisce il cielo
    skyEl.style.height = Math.max(0, edge).toFixed(1) + 'px'; window.__introCover = edge >= vh + 2;   // finché il cielo copre tutto, il 3D non disegna
    const cam = (rel0 - rel) * vh; title.style.transform = 'translate(-50%, calc(-50% - ' + (cam * 0.92).toFixed(1) + 'px))';
    cue.style.opacity = 1 - cl((t - 0.01) / 0.05);
    CL.forEach(c => { c.el.style.transform = 'translate3d(-50%, ' + ((0.5 + rel * c.d) * vh + c.y * U).toFixed(1) + 'px, 0) translateY(-50%)'; });
  }
  addEventListener('scroll', update, { passive: true }); addEventListener('resize', () => { lastT = -1; update(); });
  new MutationObserver(update).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  cue.style.opacity = 1; window.__introCover = true; window.__introShift = settle(BAND - 0.5 - END); size(); setCue(); update();
  setInterval(update, 400);                                      // per accorgersi delle prove a scena fissa (window.__dio.set)
})();

/* Sotto il diorama si continua a scendere sullo stesso fondo: chi siamo, il team, i contatti.
   Ogni pezzo compare quando arriva sullo schermo: i titoli si costruiscono come quello d'apertura (VT), i testi con una passata, le schede con un piccolo salto. */
(() => {
  const page = document.getElementById('about'); if (!page) return;
  COPY.ready.then(() => VT.all().forEach(t => { if (!t._vt) VT.compose(t); }));
  const show = e => { e.classList.add('in'); if (e.classList.contains('vt')) COPY.ready.then(() => { if (!e._vt) VT.compose(e); VT.play(e); }); };
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } }), { threshold: 0.2, rootMargin: '0px 0px -7% 0px' }) : null;
  page.querySelectorAll('.vt, .tx, .pop, .page-kicker').forEach(b => io ? io.observe(b) : show(b));
})();

/* La barra, i menu a tendina e la lingua. Non dipendono dal 3D: funzionano subito, mentre diorama.js carica i modelli.
   Le voci della barra sono scritte in index.html (così la barra non compare mai vuota) e copy.js le aggiorna da copy.md.
   Verso diorama.js partono due eventi sul document: "um:lang" (detail = en | it) e "um:market" (detail = id del mercato).
   Chi arriva dopo legge UI.market.value e UI.lang(). */
window.UI = (() => {
  const $ = s => document.querySelector(s), reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LAST = 11, lang = () => document.documentElement.lang === 'it' ? 'it' : 'en', dio = () => window.__dio;

  /* ---------- menu a tendina: un pulsante e un elenco fatti a mano, nello stesso vetro della barra (quello del browser non si può vestire).
     L'elenco aperto è largo quanto il pulsante; sta fuori dalla barra e dal modulo, così il suo vetro sfoca ciò che ha dietro ---------- */
  function dropdown({ btn, options, value, fit, aria, onPick }) {
    const label = btn.querySelector('span'), menu = document.createElement('ul'); menu.className = 'menu glass'; menu.hidden = true; menu.id = btn.id + '-list'; menu.setAttribute('role', 'listbox'); document.body.appendChild(menu);
    btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', menu.id);
    const items = options.map(([v, k]) => { const li = document.createElement('li'), b = document.createElement('button'); li.setAttribute('role', 'presentation'); b.type = 'button'; b.setAttribute('role', 'option'); b.dataset.v = v; b.dataset.k = k;
      b.addEventListener('click', () => { const changed = v !== api.value; set(v); close(true); if (onPick) onPick(v, changed); }); li.appendChild(b); menu.appendChild(li); return b; });
    const keyOf = v => (options.find(o => o[0] === v) || options[0])[1];
    const api = { value, set, open, close, refresh, btn, menu, isOpen: () => !menu.hidden, text: () => label.textContent.trim() };
    function refresh() {                                          // testi nella lingua della pagina; se serve, il pulsante prende la larghezza della voce più lunga, così non cambia mai misura
      items.forEach(b => { b.textContent = COPY.get(b.dataset.k); b.setAttribute('aria-selected', String(b.dataset.v === api.value)); });
      label.dataset.k = keyOf(api.value); label.textContent = COPY.get(label.dataset.k);
      btn.setAttribute('aria-label', COPY.get(aria) + ': ' + label.textContent);
      if (fit) { const cs = getComputedStyle(btn), c = (dropdown.c = dropdown.c || document.createElement('canvas').getContext('2d')); c.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
        const w = Math.max(...options.flatMap(o => ['en', 'it'].map(l => c.measureText(COPY.get(o[1], l)).width))); btn.style.width = Math.ceil(w + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + 4) + 'px'; }
    }
    function set(v) { api.value = v; refresh(); }
    function place() { const r = btn.getBoundingClientRect(), h = menu.offsetHeight, up = r.bottom + 6 + h > innerHeight - 8 && r.top - 6 - h > 8;
      menu.style.width = r.width + 'px'; menu.style.left = r.left + 'px'; menu.style.top = (up ? r.top - 6 - h : r.bottom + 6) + 'px'; }
    function open() { menu.hidden = false; place(); btn.setAttribute('aria-expanded', 'true'); requestAnimationFrame(() => menu.classList.add('on')); (items.find(b => b.dataset.v === api.value) || items[0]).focus({ preventScroll: true }); mark(); }
    function close(refocus) { if (menu.hidden) return; menu.classList.remove('on'); menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); if (refocus) btn.focus({ preventScroll: true }); mark(); }
    btn.addEventListener('click', () => (menu.hidden ? open() : close(true)));
    btn.addEventListener('keydown', e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(); } });
    menu.addEventListener('keydown', e => {
      const i = items.indexOf(document.activeElement), go = n => { e.preventDefault(); items[(n + items.length) % items.length].focus(); };
      if (e.key === 'ArrowDown') go(i + 1); else if (e.key === 'ArrowUp') go(i - 1); else if (e.key === 'Home') go(0); else if (e.key === 'End') go(-1);
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); } else if (e.key === 'Tab') close(false);
    });
    addEventListener('pointerdown', e => { if (!menu.hidden && !menu.contains(e.target) && !btn.contains(e.target)) close(false); });
    addEventListener('resize', () => { if (COPY.has(options[0][1])) refresh(); if (!menu.hidden) place(); });
    addEventListener('scroll', () => close(false), { passive: true });
    return api;
  }

  /* ---------- lo scenario (nella barra) e "Sono" (nel modulo) ---------- */
  const MARKETS = ['health', 'sea', 'factory', 'agri', 'rnd'], asked = new URLSearchParams(location.search).get('m');
  const emit = (n, d) => document.dispatchEvent(new CustomEvent(n, { detail: d }));
  let picked = false;                                             // chi ha già scelto un mercato non ha più bisogno dell'invito
  const market = dropdown({ btn: $('#market-btn'), options: MARKETS.map(m => [m, 'market.' + m + '.label']), value: MARKETS.includes(asked) ? asked : 'health', fit: true, aria: 'a11y.scenario', onPick: v => { picked = true; emit('um:market', v); mark(); } });
  const who = dropdown({ btn: $('#who-btn'), options: ['company', 'investor', 'other'].map(v => [v, 'form.who.' + v]), value: 'company', aria: 'form.who' });

  /* ---------- le voci della barra ---------- */
  const track = $('#track'), page = $('#about'), hint = $('#market-hint'), bar = $('#sections');
  const calm = () => { const d = dio(); if (d) { d.unfocus(); d.closeInfo(); } };       // prima di spostarsi si chiude quello che è aperto
  const inPage = () => page.getBoundingClientRect().top < innerHeight * 0.5;
  const NAV = {
    home() { calm(); scrollTo({ top: 0, behavior: 'auto' }); const t = $('#intro-title'); setTimeout(() => VT.play(t), 60); },       // riporta alla primissima schermata e fa ripartire il titolo
    story(k) { calm(); scrollTo({ top: track.offsetTop + (k / LAST) * Math.max(1, track.offsetHeight - innerHeight), behavior: reduce ? 'auto' : 'smooth' }); },
    page(id) { const far = !inPage(); calm(); scrollTo({ top: document.getElementById(id === 'about' ? 'about-in' : id).getBoundingClientRect().top + scrollY - 150, behavior: (reduce || far) ? 'auto' : 'smooth' }); },       // da dentro la storia si salta: scorrere dodici battute di corsa non serve a nessuno
  };
  bar.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const n = b.dataset.nav; if (n === 'home') NAV.home(); else if (n === 'about' || n === 'contact') NAV.page(n); else NAV.story(+n); });

  $('#wordmark').addEventListener('click', e => { e.preventDefault(); NAV.home(); });

  /* quale voce è accesa, e se mostrare l'invito a scegliere il mercato (solo nelle due battute con il cliente) */
  let state = '';
  function mark() {
    const d = dio(), pin = d && d.S.pin != null ? d.S.pin : null, p = pin != null ? pin : LAST * (scrollY - track.offsetTop) / Math.max(1, track.offsetHeight - innerHeight);
    const here = pin == null && inPage() ? (document.getElementById('contact').getBoundingClientRect().top < innerHeight * 0.6 ? 'contact' : 'about') : p < -0.35 ? 'home' : String(Math.min(9, 3 * Math.floor(Math.round(Math.max(0, p)) / 3)));
    const invite = !picked && !market.isOpen() && p > -0.06 && p < 1.5 && document.body.classList.contains('ready');
    if (here + invite === state) return; state = here + invite;
    bar.querySelectorAll('button').forEach(b => b.setAttribute('aria-current', String(b.dataset.nav === here)));
    hint.classList.toggle('on', invite); if (invite) placeHint();
  }
  function placeHint() {                                          // sotto il menu, centrato sulla sua larghezza; su telefono lì c'è il titolo, e resta solo la linea a sinistra del menu
    const r = market.btn.getBoundingClientRect(), side = innerWidth <= 760, cx = r.left + r.width / 2; hint.classList.toggle('side', side); hint.classList.toggle('light', market.value === 'sea');
    hint.style.left = side ? (r.left - 44) + 'px' : cx + 'px'; hint.style.top = (side ? r.top + r.height / 2 : bar.closest('nav').getBoundingClientRect().bottom + 12) + 'px';
    hint.style.maxWidth = side ? '' : Math.min(250, 2 * (innerWidth - cx) - 24) + 'px';
  }
  hint.addEventListener('click', () => market.open());
  addEventListener('scroll', mark, { passive: true }); addEventListener('resize', () => { state = ''; mark(); });
  new MutationObserver(mark).observe(document.body, { attributes: true, attributeFilter: ['class'] });

  /* ---------- la lingua ---------- */
  const langs = [...document.querySelectorAll('.lang button')];
  langs.forEach(b => b.addEventListener('click', () => { if (b.dataset.lang === lang()) return; document.documentElement.lang = b.dataset.lang; langs.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    COPY.ready.then(() => { COPY.apply(document); market.refresh(); who.refresh(); emit('um:lang', lang()); state = ''; mark(); }); }));

  COPY.ready.then(() => { const r = () => { market.refresh(); who.refresh(); state = ''; mark(); }; r(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(r); });       // i caratteri cambiano la larghezza delle voci
  mark();
  return { dropdown, market, who, lang, go: NAV, mark };
})();

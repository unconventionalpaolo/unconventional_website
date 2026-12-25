/* Tutti i testi del sito stanno in copy.md (inglese e italiano). Questo script lo legge all'apertura e li mette in pagina.
   Formato di copy.md, dalla prima riga "## " in giù:
     - Etichetta libera `chiave.del.testo`
       - EN: testo inglese
       - IT: testo italiano            (se manca, in italiano vale l'inglese)
   Nella pagina: data-k="chiave" riempie il testo, data-k-aria="chiave" l'aria-label, data-kt="chiave" un titolo animato (vedi VT in intro.js),
   scritto in copy.md come "[build] We build [draw] custom [click!] on demand.".
   Gli script usano COPY.ready (una promessa), poi COPY.get(chiave, lingua) e COPY.has(chiave).
   Un testo non trovato compare in pagina come [chiave]; in locale un riquadro in basso a sinistra dice che cosa manca. */
window.COPY = (() => {
  const src = (document.currentScript && document.currentScript.dataset.src) || 'copy.md';
  const data = {}, problems = [], missed = new Set();
  const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const lang = () => document.documentElement.lang === 'it' ? 'it' : 'en';

  function parse(text) {
    let key = null, on = false;
    text.replace(/^﻿/, '').split(/\r?\n/).forEach((line, i) => {
      if (/^##\s/.test(line)) on = true;
      if (!on) return;                                                    // le istruzioni in testa non si leggono
      const v = line.match(/^\s*(?:[-*]\s*)?(EN|IT)\s*:\s?(.*)$/i);
      if (v) { if (key) data[key][v[1].toLowerCase()] = v[2].trim(); else problems.push('riga ' + (i + 1) + ': testo senza nome sopra'); return; }
      const k = line.match(/^\s*[-*]\s.*`([A-Za-z0-9_.]+)`\s*$/);
      if (k) { key = k[1]; if (data[key]) problems.push('riga ' + (i + 1) + ': nome ripetuto ' + key); else data[key] = {}; return; }
      if (/^#{1,6}\s/.test(line)) key = null;
    });
  }
  const has = key => !!data[key] && (data[key].en != null || data[key].it != null);
  function get(key, l) {
    const e = data[key];
    if (!e || (e.en == null && e.it == null)) { if (!missed.has(key)) { missed.add(key); report(); } return '[' + key + ']'; }
    l = l || lang();
    return e[l] != null ? e[l] : (e.en != null ? e.en : e.it);
  }
  /* "[build] We build [click!] on demand." → "build:We build;click!:on demand." (il formato che legge VT) */
  const KINDS = ['build', 'draw', 'scale', 'joint', 'click', 'plain'];
  function spec(key, l) {
    const s = get(key, l), out = [];
    s.replace(/\[\s*([a-z]+)(!?)\s*\]([^\[]*)/gi, (_, kind, hot, words) => { kind = kind.toLowerCase(); if (!KINDS.includes(kind)) { problems.push(key + ': modo sconosciuto [' + kind + ']'); kind = 'plain'; } if (words.trim()) out.push(kind + hot + ':' + words.trim().replace(/;/g, ',')); });
    return out.length ? out.join(';') : 'plain:' + s.replace(/;/g, ',');
  }
  function apply(root) {
    root = root || document;
    root.querySelectorAll('[data-k]').forEach(n => { n.textContent = get(n.dataset.k); });
    root.querySelectorAll('[data-k-aria]').forEach(n => n.setAttribute('aria-label', get(n.dataset.kAria)));
    root.querySelectorAll('[data-kt]').forEach(n => { n.dataset.tEn = spec(n.dataset.kt, 'en'); n.dataset.tIt = spec(n.dataset.kt, 'it'); });
    if (has('meta.title')) document.title = get('meta.title');
    const d = document.querySelector('meta[name="description"]'); if (d && has('meta.description')) d.setAttribute('content', get('meta.description'));
  }
  /* in locale, un riquadro dice che cosa non torna in copy.md: chi corregge i testi non deve aprire la console */
  let box = null, queued = false;
  function report() {
    if (queued) return; queued = true;
    setTimeout(() => {
      queued = false;
      const lines = problems.concat([...missed].map(k => 'non trovo ' + k));
      if (!lines.length) return;
      console.warn('copy.md:\n' + lines.join('\n'));
      if (!local || !document.body) return;
      if (!box) { box = document.createElement('pre'); box.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:99;max-width:460px;max-height:40vh;overflow:auto;margin:0;padding:12px 14px;border-radius:12px;background:#1a1a1a;color:#fff;font:12px/1.5 ui-monospace,Consolas,monospace;white-space:pre-wrap'; document.body.appendChild(box); }
      box.textContent = 'copy.md\n' + lines.slice(0, 30).join('\n') + (lines.length > 30 ? '\n… e altri ' + (lines.length - 30) : '');
    }, 300);
  }
  const api = { get, has, spec, apply, problems, data, ready: null };
  const load = () => fetch(src, { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(r.status); return r.text(); });
  api.ready = load().catch(() => new Promise(r => setTimeout(r, 600)).then(load))            // un secondo tentativo, poi si va avanti lo stesso
    .then(parse, e => problems.push('non riesco a leggere ' + src + ' (' + e.message + ')'))
    .then(() => { apply(document); report(); return api; });
  return api;
})();

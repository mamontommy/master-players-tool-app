// Applica tema, fondo e colore salvati prima del primo disegno, per evitare il lampo di colori sbagliati
// (gli stessi attributi di applyPreferencesToDocument; il resto lo applica l'app appena parte).
// È un file e non uno script in pagina perché la Content Security Policy del sito non ammette codice in pagina
// (enterprise, tappa 5: scripts/csp/lib.mjs). index.html lo carica nell'intestazione, senza `defer`: deve girare
// prima che il browser disegni.
(function () {
  try {
    var d = document.documentElement.dataset;
    var p = JSON.parse(localStorage.getItem('mpt:preferences') || '{}') || {};
    var t = p.theme || localStorage.getItem('mpt:theme');
    if (t === 'light' || t === 'dark') d.theme = t;
    if (p.ground === 'paper') d.ground = 'paper';
    if (typeof p.accent === 'string' && /^[a-z][a-z0-9-]{0,23}$/.test(p.accent)) d.accent = p.accent;
  } catch (e) {}
})();

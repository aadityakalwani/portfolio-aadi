/* fig.1 concepts (branch preview). ?fig1=a|b|c picks one; with no parameter this file does nothing.
   a and c: tap a tile or row to fill the readout. b: a schematic drive plays once in view, then holds. */
(function () {
  var pick = document.documentElement.getAttribute('data-fig1');
  if (!pick) return;
  var fig = document.getElementById('fig1-' + pick);
  if (!fig) return;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function goLabel(href) {
    if (href === '#builds') return 'See it in More builds';
    if (href === '#contact') return 'Get in touch';
    return 'Read the case';
  }

  /* a and c share one readout pattern */
  var read = fig.querySelector('.fx-read');
  if (read) {
    var rMeta = read.querySelector('[data-r-meta]');
    var rName = read.querySelector('[data-r-name]');
    var rLine = read.querySelector('[data-r-line]');
    var rGo = read.querySelector('[data-r-go]');
    var taps = fig.querySelectorAll('[data-tap]');
    var show = function (btn) {
      for (var k = 0; k < taps.length; k++) taps[k].setAttribute('aria-pressed', taps[k] === btn ? 'true' : 'false');
      rMeta.textContent = btn.getAttribute('data-meta') || btn.getAttribute('data-span');
      rName.textContent = btn.getAttribute('data-name');
      rLine.textContent = btn.getAttribute('data-line');
      var href = btn.getAttribute('data-href');
      rGo.setAttribute('href', href);
      rGo.firstChild.nodeValue = goLabel(href);
    };
    for (var t = 0; t < taps.length; t++) {
      taps[t].addEventListener('click', function () { show(this); });
      if (pick === 'a') taps[t].style.transitionDelay = (still ? 0 : t * 22) + 'ms';
    }
    /* the delay is only for the entrance; drop it once the tiles are in so taps feel instant */
    if (pick === 'a') setTimeout(function () { for (var q = 0; q < taps.length; q++) taps[q].style.transitionDelay = ''; }, 2500);
    if (taps[0]) rGo.firstChild.nodeValue = goLabel(taps[0].getAttribute('data-href'));
  }

  /* b: one schematic drive. True charge falls from 92% to 30%; coulomb counting drifts to ~6% high; the model stays within 1%. */
  var gg = fig.querySelector('[data-gg]');
  if (!gg) return;
  var rows = gg.querySelectorAll('.gg-row');
  var trueN = gg.querySelector('[data-g-true-n]');
  var prog = gg.querySelector('[data-g-prog]');
  var replay = gg.querySelector('[data-g-replay]');
  var W = 296, X0 = 4, T0 = 92, T1 = 30, DUR = 7000;

  function truth(t) { return T0 - (T0 - T1) * t + 0.9 * Math.sin(t * Math.PI * 7) * t * (1 - t) * 4; }
  function setRow(row, est, tr) {
    var fill = row.querySelector('[data-g-fill]');
    var gap = row.querySelector('[data-g-gap]');
    var line = row.querySelector('[data-g-true]');
    var fx = est / 100 * W, tx = tr / 100 * W;
    fill.setAttribute('width', fx.toFixed(1));
    gap.setAttribute('x', (X0 + Math.min(fx, tx)).toFixed(1));
    gap.setAttribute('width', Math.abs(fx - tx).toFixed(1));
    line.setAttribute('d', 'M' + (X0 + tx).toFixed(1) + ' -2V42');
    row.querySelector('[data-g-read]').textContent = Math.round(est) + '%';
  }
  function frame(t) {
    var tr = t >= 1 ? T1 : truth(t);
    var cc = t >= 1 ? 36 : tr + 6 * t;
    var ml = t >= 1 ? 30.3 : tr + 0.55 * Math.sin(t * 31) * Math.min(1, t * 6);
    trueN.textContent = Math.round(tr);
    setRow(rows[0], cc, tr);
    setRow(rows[1], ml, tr);
    prog.style.transform = 'scaleX(' + t.toFixed(3) + ')';
  }
  function run() {
    gg.setAttribute('data-run', '');
    replay.hidden = true;
    var start = null;
    function step(now) {
      if (start === null) start = now;
      var t = Math.min(1, (now - start) / DUR);
      frame(t);
      if (t < 1) requestAnimationFrame(step);
      else { gg.removeAttribute('data-run'); replay.hidden = false; }
    }
    requestAnimationFrame(step);
  }
  frame(1);
  if (still) return;
  replay.addEventListener('click', run);
  var io = new IntersectionObserver(function (ents) {
    if (ents[0].isIntersecting) { io.disconnect(); run(); }
  }, { threshold: 0.6 });
  io.observe(gg);
})();

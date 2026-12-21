/* fig.1 on phones: tap a row to fill the readout below the chart. */
(function () {
  var fig = document.querySelector('figure.fig1');
  var read = fig && fig.querySelector('.fx-read');
  if (!read) return;
  var rMeta = read.querySelector('[data-r-meta]');
  var rName = read.querySelector('[data-r-name]');
  var rLine = read.querySelector('[data-r-line]');
  var rGo = read.querySelector('[data-r-go]');
  var rows = fig.querySelectorAll('[data-tap]');

  function goLabel(href) {
    if (href === '#builds') return 'See it in More builds';
    if (href === '#contact') return 'Get in touch';
    return 'Read the case';
  }
  function show(btn) {
    for (var k = 0; k < rows.length; k++) rows[k].setAttribute('aria-pressed', rows[k] === btn ? 'true' : 'false');
    rMeta.textContent = btn.getAttribute('data-span');
    rName.textContent = btn.getAttribute('data-name');
    rLine.textContent = btn.getAttribute('data-line');
    var href = btn.getAttribute('data-href');
    rGo.setAttribute('href', href);
    rGo.firstChild.nodeValue = goLabel(href);
  }
  for (var i = 0; i < rows.length; i++) rows[i].addEventListener('click', function () { show(this); });
})();

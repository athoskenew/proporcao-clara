/* Figura viva: redesenha a cada cálculo com os números que app.js já calculou. */
(function () {
  'use strict';
  var fig = function (id, inner, box) { var el = document.getElementById(id || 'fig'); if (el) el.innerHTML = '<svg viewBox="0 0 ' + (box || '480 180') + '">' + inner + '</svg>'; };
  var R = function (x, y, w, h, c, r, more) { return '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + Math.max(0, w).toFixed(1) + '" height="' + Math.max(0, h).toFixed(1) + '" rx="' + (r == null ? 6 : Math.min(r, w / 2, h / 2)).toFixed(1) + '" class="' + c + '"' + (more || '') + '/>'; };
  var X = function (x, y, s, c, a) { return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '"' + (c ? ' class="' + c + '"' : '') + (a ? ' text-anchor="' + a + '"' : '') + '>' + s + '</text>'; };
  var nf = function (n, d) { return n.toLocaleString('pt-BR', { maximumFractionDigits: d == null ? 2 : d }); };
  var brl = function (n) { return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); };
  // Dois pares de barras. Na direta crescem juntos; na inversa, um cresce e o outro encolhe.
  function row(y, a, b, ma, mb, la, lb, last, ghost) {
    var wa = 205 * a / ma, wb = 205 * b / mb;
    return R(0, y, 225, 46, 'fs', 12) + R(5, y + 5, Math.max(wa + 10, 12), 36, ghost ? 'fg' : 'f1', 9, '') + R(255, y, 225, 46, 'fs', 12) + R(260, y + 5, Math.max(wb + 10, 12), 36, ghost ? 'fg' : last ? 'f2' : 'fl', 9, '') +
      X(0, y + 66, la) + X(255, y + 66, lb, last ? 'b' : '');
  }
  Kit.onCalc(function (d) {
    var inv = d.mode === 'inversa', ok = d.x != null;
    document.getElementById('result-value').classList.toggle('txt', !ok);
    var a1 = ok ? d.a1 : inv ? 5 : 4, b1 = ok ? d.b1 : inv ? 6 : 4, a2 = ok ? d.a2 : inv ? 6 : 7, x = ok ? d.x : inv ? 5 : 7;
    var ma = Math.max(a1, a2), mb = Math.max(b1, x), f = function (n) { return nf(n, 6); };
    fig('fig', row(0, a1, b1, ma, mb, ok ? 'A1 = ' + f(a1) : 'A1', ok ? 'B1 = ' + f(b1) : 'B1', false, !ok) + row(88, a2, x, ma, mb, ok ? 'A2 = ' + f(a2) : 'A2', ok ? 'x ' + (d.approx ? '≈ ' : '= ') + f(x) : 'x', true, !ok), '480 160');
  });
})();

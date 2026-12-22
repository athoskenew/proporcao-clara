(function () {
  'use strict';

  var MAX_INPUT = 1e12;
  var MAX_RESULT = 1e15;

  function parseNumber(raw) {
    if (typeof raw !== 'string') return { ok: false, reason: 'empty' };
    var s = raw.replace(/\s+/g, '');
    if (!s) return { ok: false, reason: 'empty' };
    if (/^[+-]/.test(s)) {
      if (s.charAt(0) === '-') return { ok: false, reason: 'non_positive' };
      s = s.slice(1);
    }
    var normalized = null;
    if (/^\d+$/.test(s)) {
      normalized = s;
    } else if (/^\d+[.,]\d+$/.test(s)) {
      // Single separator -> decimal
      normalized = s.replace(',', '.');
    } else if (/^\d{1,3}(?:\.\d{3})+(?:,\d+)?$/.test(s)) {
      // pt-BR thousand dots + optional comma decimal (e.g. 1.234,56)
      normalized = s.replace(/\./g, '').replace(',', '.');
    } else if (/^\d{1,3}(?:,\d{3})+(?:\.\d+)?$/.test(s)) {
      // US thousand commas + optional dot decimal (e.g. 1,234.56)
      normalized = s.replace(/,/g, '');
    } else {
      return { ok: false, reason: 'format' };
    }

    var n = Number(normalized);
    if (!Number.isFinite(n)) return { ok: false, reason: 'format' };
    if (n <= 0) return { ok: false, reason: 'non_positive' };
    if (n > MAX_INPUT) return { ok: false, reason: 'overflow' };
    return { ok: true, value: n };
  }

  function computeRuleOfThree(mode, a1, b1, a2) {
    var x = mode === 'inversa' ? (a1 * b1) / a2 : (b1 * a2) / a1;
    if (!Number.isFinite(x) || x <= 0 || x > MAX_RESULT) {
      return { ok: false, reason: 'overflow' };
    }
    var rounded6 = Number(x.toFixed(6));
    var isApprox = Math.abs(x - rounded6) > 1e-12;
    return { ok: true, x: x, isApprox: isApprox };
  }

  function fmt(n) {
    return n.toLocaleString('pt-BR', { maximumFractionDigits: 6 });
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { parseNumber: parseNumber, computeRuleOfThree: computeRuleOfThree };
    return;
  }

  var elA1 = document.getElementById('val-a1');
  if (!elA1) return;
  var elB1 = document.getElementById('val-b1');
  var elA2 = document.getElementById('val-a2');
  var modo = document.getElementById('modo');
  var inverseNote = document.getElementById('inverse-note');
  var btnExample = document.getElementById('btn-exemplo');
  var btnClear = document.getElementById('btn-limpar');

  var resTag = document.getElementById('result-tag');
  var resValue = document.getElementById('result-value');
  var resFormula = document.getElementById('result-formula');
  var resNote = document.getElementById('result-note');

  var mode = 'direta';

  function errorText(reason) {
    if (reason === 'non_positive') return 'Informe um valor maior que zero.';
    if (reason === 'overflow') return 'Use um valor até 1.000.000.000.000.';
    return 'Formato inválido. Use números positivos com vírgula ou ponto decimal (ex.: 12,50 ou 1.234,56).';
  }

  function updateLabels() {
    if (mode === 'direta') {
      elA1.setAttribute('label', 'A1 — Quantidade 1');
      elB1.setAttribute('label', 'B1 — Resultado correspondente');
      elA2.setAttribute('label', 'A2 — Quantidade 2');
      inverseNote.hidden = true;
    } else {
      elA1.setAttribute('label', 'A1 — Pessoas (grandeza 1)');
      elB1.setAttribute('label', 'B1 — Dias (grandeza inversa)');
      elA2.setAttribute('label', 'A2 — Nova quantidade');
      inverseNote.hidden = false;
    }
  }

  function render() {
    var rawA1 = elA1.value;
    var rawB1 = elB1.value;
    var rawA2 = elA2.value;

    var allEmpty = !rawA1.trim() && !rawB1.trim() && !rawA2.trim();
    if (allEmpty) {
      [elA1, elB1, elA2].forEach(function (el) { Kit.error(el, ''); });
      Kit.show({ mode: mode });
      resTag.textContent = mode === 'direta' ? 'Proporção direta' : 'Proporção inversa';
      resValue.textContent = 'Aguardando os 3 valores';
      resFormula.textContent = mode === 'direta' ? 'x = (B1 × A2) ÷ A1' : 'x = (A1 × B1) ÷ A2';
      resNote.textContent = mode === 'direta'
        ? 'Preencha A1, B1 e A2 com valores positivos para calcular x (ou clique em "Carregar exemplo").'
        : 'Preencha A1, B1 e A2 para calcular a proporção inversa (alterar o modo muda a fórmula mantendo seus números).';
      return;
    }

    var pA1 = parseNumber(rawA1);
    var pB1 = parseNumber(rawB1);
    var pA2 = parseNumber(rawA2);

    var checks = [
      { el: elA1, p: pA1, name: 'A1' },
      { el: elB1, p: pB1, name: 'B1' },
      { el: elA2, p: pA2, name: 'A2' }
    ];

    var hasErr = false;
    var missing = [];
    checks.forEach(function (c) {
      if (c.p.ok) {
        Kit.error(c.el, '');
      } else if (c.p.reason === 'empty') {
        Kit.error(c.el, '');
        missing.push(c.name);
      } else {
        Kit.error(c.el, errorText(c.p.reason));
        hasErr = true;
      }
    });

    if (hasErr || missing.length) Kit.show({ mode: mode });
    if (hasErr) {
      resTag.textContent = 'Verifique as entradas';
      resValue.textContent = 'Sem resultado';
      resFormula.textContent = mode === 'direta' ? 'x = (B1 × A2) ÷ A1' : 'x = (A1 × B1) ÷ A2';
      resNote.textContent = 'Corrija os campos destacados com valores positivos válidos.';
      return;
    }

    if (missing.length > 0) {
      resTag.textContent = mode === 'direta' ? 'Proporção direta' : 'Proporção inversa';
      resValue.textContent = 'Falta preencher ' + missing.join(', ');
      resFormula.textContent = mode === 'direta' ? 'x = (B1 × A2) ÷ A1' : 'x = (A1 × B1) ÷ A2';
      resNote.textContent = 'Informe os três valores positivos para calcular x.';
      return;
    }

    var calc = computeRuleOfThree(mode, pA1.value, pB1.value, pA2.value);
    if (!calc.ok) {
      resTag.textContent = 'Resultado fora do limite';
      resValue.textContent = 'Sem resultado';
      resFormula.textContent = 'Resultado excede o limite numérico seguro.';
      resNote.textContent = 'Reduza a ordem de grandeza dos valores informados.';
      return;
    }
    Kit.show({ mode: mode, a1: pA1.value, b1: pB1.value, a2: pA2.value, x: calc.x, approx: calc.isApprox });
    resTag.textContent = mode === 'direta' ? 'Resultado — Proporção direta' : 'Resultado — Proporção inversa';
    resValue.textContent = (calc.isApprox ? 'x ≈ ' : 'x = ') + fmt(calc.x);
    if (mode === 'direta') {
      resFormula.textContent = 'x = (' + fmt(pB1.value) + ' × ' + fmt(pA2.value) + ') ÷ ' + fmt(pA1.value) + ' = ' + fmt(calc.x);
      resNote.textContent = (calc.isApprox ? 'Valor exibido com arredondamento de até 6 casas decimais. ' : '')
        + 'O resultado assume uma proporção direta constante entre as grandezas.';
    } else {
      resFormula.textContent = 'x = (' + fmt(pA1.value) + ' × ' + fmt(pB1.value) + ') ÷ ' + fmt(pA2.value) + ' = ' + fmt(calc.x);
      resNote.textContent = (calc.isApprox ? 'Valor exibido com arredondamento de até 6 casas decimais. ' : '')
        + 'O resultado assume produto constante (mesma tarefa ou condição fixa).';
    }
  }

  modo.addEventListener('change', function () {
    mode = modo.value;
    updateLabels();
    render();
  });

  [elA1, elB1, elA2].forEach(function (el) {
    el.addEventListener('input', render);
  });

  btnExample.addEventListener('click', function () {
    if (mode === 'direta') {
      elA1.value = '4';
      elB1.value = '50';
      elA2.value = '7';
    } else {
      elA1.value = '5';
      elB1.value = '18';
      elA2.value = '6';
    }
    render();
  });

  btnClear.addEventListener('click', function () {
    elA1.value = '';
    elB1.value = '';
    elA2.value = '';
    render();
  });

  updateLabels();
  render();
})();

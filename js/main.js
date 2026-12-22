import { makeMatrix, resize, readMatrix, sameSize, add, sub, scalar, mul } from './matrix.js';
import { renderMatrix, dimsText, showError, getOp, clearMarks, markCell, renderCode } from './ui.js';

const code = {
  add: ['for (int i = 0; i < rows; i++) {', '  for (int j = 0; j < cols; j++) {',
        '    C[i][j] = A[i][j] + B[i][j];', '  }', '}'],
  sub: ['for (int i = 0; i < rows; i++) {', '  for (int j = 0; j < cols; j++) {',
        '    C[i][j] = A[i][j] - B[i][j];', '  }', '}'],
  scalar: ['for (int i = 0; i < rows; i++) {', '  for (int j = 0; j < cols; j++) {',
        '    C[i][j] = k * A[i][j];', '  }', '}'],
  mul: [
    'for (int i = 0; i < aRows; i++) {',
    '  for (int j = 0; j < bCols; j++) {',
    '    C[i][j] = 0;',
    '    for (int k = 0; k < aCols; k++) {',
    '      C[i][j] += A[i][k] * B[k][j];',
    '    }',
    '  }',
    '}',
  ],
};
const rule = {
  add: 'Addition: A and B must have same dimensions (m x n).',
  sub: 'Subtraction: A and B must have same dimensions (m x n).',
  scalar: 'Scalar: k * A gives same dimensions as A.',
  mul: 'Multiplication: A columns must equal B rows (m x n) * (n x p) = (m x p).',
};

let A = [[1, 2, 3], [4, 5, 6], [7, 8, 9]];
let B = [[1, 2, 3], [4, 5, 6], [7, 8, 9]];
let timer = null;
const el = {
  a: document.getElementById('matrix-a'), b: document.getElementById('matrix-b'), c: document.getElementById('matrix-c'),
  aDim: document.getElementById('a-dim'), bDim: document.getElementById('b-dim'), err: document.getElementById('error'),
  code: document.getElementById('code'), scalarWrap: document.getElementById('scalar-wrap'), scalar: document.getElementById('scalar'),
  bWrap: document.getElementById('b-wrap'), rule: document.getElementById('rule'), speed: document.getElementById('speed'),
};

const sync = () => { A = readMatrix(el.a); B = readMatrix(el.b); };
const delay = () => 1100 - Number(el.speed.value) * 100; // 1=1000ms, 10=100ms
function stopAnim() {
  if (timer) { clearTimeout(timer); timer = null; }
  clearMarks();
  renderCode(el.code, code[getOp()], -1);
}
function paint() {
  const op = getOp();
  renderMatrix(el.a, A, true);
  renderMatrix(el.b, B, true);
  el.aDim.textContent = dimsText(A);
  el.bDim.textContent = dimsText(B);
  el.scalarWrap.hidden = op !== 'scalar';
  el.bWrap.hidden = op === 'scalar';
  el.rule.textContent = rule[op];
  renderCode(el.code, code[op], -1);
  showError(el.err, '');
  const cCols = op === 'mul' && A[0].length === B.length ? B[0].length : A[0].length;
  renderMatrix(el.c, makeMatrix(A.length, cCols, 0), false);
}
function setA(r, c) { stopAnim(); sync(); A = resize(A, Math.max(1, r), Math.max(1, c)); paint(); }
function setB(r, c) { stopAnim(); sync(); B = resize(B, Math.max(1, r), Math.max(1, c)); paint(); }

document.getElementById('a-add-row').onclick = () => setA(A.length + 1, A[0].length);
document.getElementById('a-rem-row').onclick = () => setA(A.length - 1, A[0].length);
document.getElementById('a-add-col').onclick = () => setA(A.length, A[0].length + 1);
document.getElementById('a-rem-col').onclick = () => setA(A.length, A[0].length - 1);
document.getElementById('b-add-row').onclick = () => setB(B.length + 1, B[0].length);
document.getElementById('b-rem-row').onclick = () => setB(B.length - 1, B[0].length);
document.getElementById('b-add-col').onclick = () => setB(B.length, B[0].length + 1);
document.getElementById('b-rem-col').onclick = () => setB(B.length, B[0].length - 1);
document.querySelectorAll('input[name="op"]').forEach(r =>
  r.addEventListener('change', () => { stopAnim(); sync(); paint(); })
);

function compute(show = true) {
  sync();
  const op = getOp();
  if ((op === 'add' || op === 'sub') && !sameSize(A, B)) {
    throw new Error(`A (${dimsText(A)}) and B (${dimsText(B)}) must have the same dimensions.`);
  }
  if (op === 'mul' && A[0].length !== B.length) {
    throw new Error(`Cannot multiply ${dimsText(A)} by ${dimsText(B)}: A columns (${A[0].length}) must equal B rows (${B.length}).`);
  }
  if (op === 'scalar' && !Number.isFinite(Number(el.scalar.value))) {
    throw new Error('k must be a number.');
  }
  const C = op === 'add' ? add(A, B)
    : op === 'sub' ? sub(A, B)
    : op === 'scalar' ? scalar(Number(el.scalar.value), A)
    : mul(A, B);
  if (show) renderMatrix(el.c, C, false);
  return C;
}
document.getElementById('compute').onclick = () => {
  stopAnim();
  try { compute(true); showError(el.err, ''); }
  catch (e) { el.c.innerHTML = ''; showError(el.err, e.message); }
};
document.getElementById('stop').onclick = stopAnim;

function buildSteps() {
  sync();
  const op = getOp();
  const C = compute(false);
  renderMatrix(el.c, C, false);
  const steps = [];
  const aRows = A.length, aCols = A[0].length;
  const bRows = B.length, bCols = B[0].length; // validated: aCols === bRows

  if (op === 'add' || op === 'sub' || op === 'scalar') {
    for (let i = 0; i < aRows; i++) {
      for (let j = 0; j < aCols; j++) {
        steps.push({ line: 2, marks: [
          { m: 'a', i, j, c: 'hl-a' },
          ...(op !== 'scalar' ? [{ m: 'b', i, j, c: 'hl-b' }] : []),
          { m: 'c', i, j, c: 'hl-c' },
        ] });
      }
    }
  } else {
    for (let i = 0; i < aRows; i++) {
      for (let j = 0; j < bCols; j++) {
        steps.push({ line: 2, marks: [{ m: 'c', i, j, c: 'hl-c' }] }); // C[i][j] = 0
        for (let k = 0; k < aCols; k++) {
          steps.push({ line: 4, marks: [
            { m: 'a', i, j: k, c: 'hl-a' },
            { m: 'b', i: k, j, c: 'hl-b' },
            { m: 'c', i, j, c: 'hl-c' },
          ] });
        }
      }
    }
  }
  return steps;
}
document.getElementById('animate').onclick = () => {
  stopAnim();
  try {
    const steps = buildSteps();
    showError(el.err, '');
    let n = 0;
    const tick = () => {
      clearMarks();
      if (n >= steps.length) { renderCode(el.code, code[getOp()], -1); timer = null; return; }
      const s = steps[n++];
      renderCode(el.code, code[getOp()], s.line);
      s.marks.forEach(x => markCell(el[x.m], x.i, x.j, x.c));
      timer = setTimeout(tick, delay());
    };
    tick();
  } catch (e) { el.c.innerHTML = ''; showError(el.err, e.message); }
};

paint();

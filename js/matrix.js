export const makeMatrix = (r, c, fill = 0) => Array.from({ length: r }, () => Array(c).fill(fill));

export function resize(m, r, c) {
  return Array.from({ length: r }, (_, i) =>
    Array.from({ length: c }, (_, j) => (m[i] && m[i][j] != null ? m[i][j] : 0))
  );
}

export function readMatrix(container) {
  return [...container.querySelectorAll('tr')].map(tr =>
    [...tr.querySelectorAll('input')].map(inp => Number(inp.value))
  );
}

export function sameSize(a, b) { return a.length === b.length && a[0].length === b[0].length; }

export function add(a, b) { return a.map((row, i) => row.map((v, j) => v + b[i][j])); }
export function sub(a, b) { return a.map((row, i) => row.map((v, j) => v - b[i][j])); }
export function scalar(k, a) { return a.map(row => row.map(v => k * v)); }

export function mul(a, b) {
  const aRows = a.length, aCols = a[0].length;
  const bRows = b.length, bCols = b[0].length;
  if (aCols !== bRows) {
    throw new Error(`A columns (${aCols}) must equal B rows (${bRows}) for multiplication.`);
  }
  const C = makeMatrix(aRows, bCols, 0);
  for (let i = 0; i < aRows; i++) {
    for (let j = 0; j < bCols; j++) {
      for (let k = 0; k < aCols; k++) {
        C[i][j] += a[i][k] * b[k][j];
      }
    }
  }
  return C;
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function tokenClass(t) {
  if (/^(for|int)$/.test(t)) return 'kw';
  if (/^\d+$/.test(t)) return 'num';
  if (/^[ABC]$/.test(t)) return 'mat';
  if (/^[A-Za-z_]\w*$/.test(t)) return 'var';
  if (/^[+\-*/<>=]+$/.test(t)) return 'op';
  return '';
}

export function highlightC(line) {
  return line
    .split(/(\b(?:for|int)\b|\b\d+\b|\b[A-Za-z_]\w*\b|[+\-*/<>=]+)/g)
    .map((part) => {
      const cls = tokenClass(part);
      const text = esc(part);
      return cls ? `<span class="${cls}">${text}</span>` : text;
    })
    .join('');
}

export function renderMatrix(container, matrix, editable = true) {
  const t = document.createElement('table');
  matrix.forEach((row, r) => {
    const tr = document.createElement('tr');
    row.forEach((val, c) => {
      const td = document.createElement('td');
      td.dataset.r = r;
      td.dataset.c = c;
      if (editable) {
        const inp = document.createElement('input');
        inp.type = 'number';
        inp.step = 'any';
        inp.value = val;
        td.appendChild(inp);
      } else {
        td.textContent = String(Number.isFinite(val) ? +Number(val).toFixed(6) : val);
      }
      tr.appendChild(td);
    });
    t.appendChild(tr);
  });
  container.innerHTML = '';
  container.appendChild(t);
}

export const dimsText = (m) => `${m.length} x ${m[0].length}`;
export const showError = (el, msg = '') => { el.textContent = msg; };
export const getOp = () => document.querySelector('input[name="op"]:checked').value;

export function clearMarks(root = document) {
  root.querySelectorAll('.hl-a,.hl-b,.hl-c,.hl-sum')
    .forEach(e => e.classList.remove('hl-a', 'hl-b', 'hl-c', 'hl-sum'));
}

export function markCell(container, r, c, cls) {
  const td = container.querySelector(`td[data-r="${r}"][data-c="${c}"]`);
  if (td) td.classList.add(cls);
}

export function renderCode(el, lines, active) {
  el.innerHTML = lines
    .map((l, i) => `<div class="code-line ${i === active ? 'active' : ''}">${highlightC(l)}</div>`)
    .join('');
}

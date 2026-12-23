// The pages work without this file. It adds: copying, choosing an agent on the board of commands, choosing a check.
const $$ = (q, el = document) => [...el.querySelectorAll(q)];

// copy buttons
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-copy]');
  if (!b) return;
  const word = b.firstChild;
  const text = b.parentElement.querySelector('code').textContent;
  try { await navigator.clipboard.writeText(text); word.data = 'Copied'; } catch { word.data = 'Select it'; getSelection().selectAllChildren(b.parentElement.querySelector('code')); }
  clearTimeout(b.wait);
  b.wait = setTimeout(() => { word.data = 'Copy'; }, 1600);
});

// on a phone the groups of strips are folded, except the first one
const small = matchMedia('(max-width: 39.99rem)');
const folds = $$('[data-fold]');
const setFold = (box, open) => {
  box.querySelector('h3 button')?.setAttribute('aria-expanded', String(open));
  box.lastElementChild.hidden = !open;
};
const layFolds = () => folds.forEach((box, i) => {
  const h = box.firstElementChild;
  const name = h.dataset.name ??= h.textContent;
  box.classList.toggle('folds', small.matches);
  h.textContent = name;
  if (small.matches) {
    const b = document.createElement('button');
    const n = document.createElement('span');
    b.type = 'button';
    b.textContent = name;
    n.textContent = box.lastElementChild.childElementCount;
    b.append(n);
    h.replaceChildren(b);
    b.addEventListener('click', () => setFold(box, b.getAttribute('aria-expanded') !== 'true'));
  }
  setFold(box, !small.matches || i === 0);
}); // the first group of all is open: the strips of "Plan"
layFolds();
small.addEventListener('change', layFolds);

// a link to a strip or an agent opens the group around it, and the strip
const openTarget = () => {
  const el = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  const box = el && el.closest('[data-fold]');
  if (!box) return;
  if (box.lastElementChild.hidden) setFold(box, true);
  if (el instanceof HTMLDetailsElement) el.open = true;
  el.scrollIntoView({ block: 'center' });
};
addEventListener('hashchange', openTarget);
openTarget();

// the board of commands: agents are columns
const board = document.querySelector('[data-calls-board]');
if (board) {
  const names = $$('.names button', board);
  const strips = $$('.strip', board);
  const say = board.querySelector('[data-say]');
  const quiet = say.innerHTML;
  const cells = names.map((_, i) => strips.map((s) => s.querySelector('.boxes').children[i]));
  let hot = -1;
  const light = (i) => {
    if (i === hot) return;
    for (const [n, on] of [[hot, false], [i, true]]) if (n >= 0) { names[n].classList.toggle('hot', on); cells[n].forEach((c) => c.classList.toggle('hot', on)); }
    hot = i;
  };
  board.addEventListener('pointermove', (e) => {
    const cell = e.target.closest('.boxes > i, .names button');
    light(cell ? [...cell.parentNode.children].indexOf(cell) : -1);
  });
  board.addEventListener('pointerleave', () => light(-1));
  const pick = (b) => {
    const on = b && b.getAttribute('aria-pressed') !== 'true';
    names.forEach((n) => n.setAttribute('aria-pressed', String(on && n === b)));
    board.classList.toggle('picked', Boolean(on));
    cells.forEach((column, i) => column.forEach((c) => c.classList.toggle('chosen', Boolean(on) && names[i] === b)));
    strips.forEach((s) => s.classList.toggle('calls', Boolean(on) && s.dataset.calls.split(' ').includes(b.dataset.agent)));
    if (!on) { say.innerHTML = quiet; return; }
    const p = document.createElement('p');
    const name = document.createElement('b');
    name.textContent = b.dataset.agent;
    p.append(name, ` ${b.dataset.text}. Called by ${b.dataset.by} of the commands.`);
    say.replaceChildren(p);
  };
  names.forEach((b) => b.addEventListener('click', () => pick(b)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && board.classList.contains('picked')) pick(null); });
}

// the check lists: one note for the chosen check, and a mark on it in every run
for (const el of $$('[data-checks]')) {
  const marks = $$('[data-check]', el);
  const notes = $$('[data-for]', el);
  const show = (id) => {
    marks.forEach((m) => m.classList.toggle('is', m.dataset.check === id));
    notes.forEach((n) => n.classList.toggle('hid', n.dataset.for !== id));
  };
  el.addEventListener('click', (e) => {
    const m = e.target.closest('[data-check]');
    if (!m || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    el.classList.add('asked');
    show(m.dataset.check);
  });
  show(notes.find((n) => !n.classList.contains('hid')).dataset.for);
}

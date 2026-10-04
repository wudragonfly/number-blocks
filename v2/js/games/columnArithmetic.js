// Column arithmetic: place value, changing one place, then guided written sums.
import { el, bi } from '../core/ui.js';
import { askEq, stateEq } from '../core/i18n.js';
import { randInt, numberChoices } from '../core/util.js';

const PLACES = [
  { value: 100, name: { zh: '百位', en: 'Hundreds' }, unit: { zh: '1 个百 = 100', en: '1 hundred = 100' } },
  { value: 10, name: { zh: '十位', en: 'Tens' }, unit: { zh: '1 个十 = 10', en: '1 ten = 10' } },
  { value: 1, name: { zh: '个位', en: 'Ones' }, unit: { zh: '1 个一 = 1', en: '1 one = 1' } },
];

const digit = (n, place) => Math.floor(n / place) % 10;
const placeName = (place) => PLACES.find((p) => p.value === place).name;

function placeGrid(n, { showAll = true, focus = null } = {}) {
  const grid = el('div', { class: 'column-place-grid' });
  for (const place of PLACES) {
    const visible = showAll || place.value < 100;
    grid.appendChild(el('div', { class: `column-place${focus === place.value ? ' is-focus' : ''}${visible ? '' : ' is-hidden'}` },
      bi(place.name),
      el('strong', {}, String(digit(n, place.value))),
      bi(place.unit, { cls: 'column-unit' })
    ));
  }
  return grid;
}

function vertical(n, op = null, other = null, answer = null, width = 3) {
  const grid = el('div', { class: 'column-written', style: { '--column-width': String(width) } });
  const cells = { top: {}, bottom: {}, answer: {}, marker: {} };
  for (let col = width - 1; col >= 0; col--) {
    const place = 10 ** col;
    const header = el('span', { class: 'column-written-head' }, bi(placeName(place)));
    grid.appendChild(header);
  }
  for (let col = width - 1; col >= 0; col--) {
    const place = 10 ** col;
    cells.marker[place] = el('span', { class: 'column-written-marker' });
    grid.appendChild(cells.marker[place]);
  }
  for (let col = width - 1; col >= 0; col--) {
    const place = 10 ** col;
    cells.top[place] = el('span', { class: 'column-written-digit' }, col === width - 1 && digit(n, place) === 0 ? '' : String(digit(n, place)));
    grid.appendChild(cells.top[place]);
  }
  if (op) {
    grid.appendChild(el('span', { class: 'column-written-op' }, op));
    for (let col = width - 1; col >= 0; col--) {
      const place = 10 ** col;
      cells.bottom[place] = el('span', { class: 'column-written-digit' }, other < place ? '' : String(digit(other, place)));
      grid.appendChild(cells.bottom[place]);
    }
  }
  grid.appendChild(el('span', { class: 'column-written-line' }));
  for (let col = width - 1; col >= 0; col--) {
    const place = 10 ** col;
    cells.answer[place] = el('span', { class: 'column-written-digit column-answer' }, answer == null ? '?' : String(digit(answer, place)));
    grid.appendChild(cells.answer[place]);
  }
  return { grid, cells };
}

function placeRound(roundIndex) {
  const examples = [
    [237, 100], [354, 10], [426, 1], [582, 100], [715, 10],
  ];
  const [n, place] = examples[roundIndex % examples.length];
  const d = digit(n, place);
  const answer = d * place;
  const label = placeName(place);
  return {
    prompt: { zh: `${n} 的${label.zh}上的 ${d} 表示多少？`, en: `What is the value of ${d} in the ${label.en.toLowerCase()} place of ${n}?` },
    speak: { zh: `${n} 的${label.zh}上的 ${d} 表示多少？`, en: `What is the value of ${d} in the ${label.en.toLowerCase()} place of ${n}?` },
    input: 'choices',
    choices: [d, d * 10, d * 100].filter((v, i, arr) => arr.indexOf(v) === i).sort(() => Math.random() - 0.5).map((value) => ({ value })),
    answer,
    board(boardEl) {
      boardEl.classList.add('column-intro-board');
      const written = vertical(n, '+', 111, n + 111);
      written.cells.top[place].classList.add('is-focus');
      boardEl.appendChild(el('div', { class: 'column-lesson' },
        el('div', { class: 'board-note' }, bi({ zh: '竖式中，相同数位上下对齐，从个位开始算。', en: 'Line up the same places; start with the ones.' })),
        written.grid,
        placeGrid(n, { focus: place }),
        el('div', { class: 'board-note' }, bi({ zh: `每个${label.zh}是 ${place}。`, en: `Each ${label.en.toLowerCase().slice(0, -1)} is worth ${place}.` }))
      ));
    },
    hint(boardEl) {
      boardEl.querySelector('.column-place.is-focus')?.classList.add('is-hint');
    },
    explain: { zh: `${d} 个 ${place} 是 ${answer}。`, en: `${d} groups of ${place} make ${answer}.` },
    answerText: { zh: String(answer), en: String(answer) },
  };
}

function digitWheel(start, increases) {
  const track = el('span', { class: 'column-wheel-track' });
  for (let offset = -2; offset <= 2; offset++) {
    track.appendChild(el('span', { class: 'column-wheel-digit' }, String((start + offset + 10) % 10)));
  }
  const wheel = el('span', { class: `column-wheel ${increases ? 'roll-up' : 'roll-down'}`, 'aria-hidden': 'true' }, track);
  return wheel;
}

function changeRound(i) {
  const deltas = [1, -1, 10, -10, 100, -100];
  const delta = deltas[i % deltas.length];
  const place = Math.abs(delta);
  const sign = delta > 0 ? '+' : '−';
  const base = randInt(2, 7) * 100 + randInt(2, 7) * 10 + randInt(2, 7);
  const answer = base + delta;
  const name = placeName(place);
  let written;
  let placeCards;
  let schedule;
  let shown = false;

  function showAnswer() {
    if (shown) return;
    shown = true;
    const start = digit(base, place);
    const increases = delta > 0;
    const resultWheel = digitWheel(start, increases);
    const cardWheel = digitWheel(start, increases);
    const changedCell = written.cells.answer[place];
    const focusedCard = placeCards.querySelector('.column-place.is-focus');
    const changedCard = focusedCard.querySelector('strong');
    changedCell.replaceChildren(resultWheel);
    changedCard.replaceWith(cardWheel);
    focusedCard.classList.add('is-rolling');
    // Let the starting digit paint before the one-notch movement begins.
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    schedule(() => {
      resultWheel.classList.add('is-rolling');
      cardWheel.classList.add('is-rolling');
    }, reducedMotion ? 0 : 80);
    schedule(() => {
      changedCell.replaceChildren(String(digit(answer, place)));
      changedCell.classList.add('is-changed');
      cardWheel.replaceWith(el('strong', {}, String(digit(answer, place))));
      focusedCard.classList.remove('is-rolling');
      for (let col = 0; col < 3; col++) {
        const cell = written.cells.answer[10 ** col];
        if (cell === changedCell) continue;
        cell.textContent = String(digit(answer, 10 ** col));
        cell.classList.add('is-filled');
      }
    }, reducedMotion ? 0 : 1450);
  }

  return {
    prompt: `${base} ${sign} ${place} = ?`,
    speak: askEq(base, delta > 0 ? '+' : '-', place),
    input: 'choices',
    choices: numberChoices(answer, { min: 100, max: 999, near: [base, answer + 1, answer - 1, answer + 10, answer - 10, answer + 100, answer - 100] }).map((value) => ({ value })),
    answer,
    board(boardEl, api) {
      boardEl.classList.add('column-change-board');
      schedule = api.schedule;
      written = vertical(base, sign, place, null);
      written.cells.top[place].classList.add('is-focus');
      written.cells.answer[place].classList.add('is-focus');
      placeCards = placeGrid(base, { focus: place });
      const note = el('div', { class: 'board-note' }, bi({
        zh: `${sign}${place}：只让${name.zh}${delta > 0 ? '加' : '减'} 1。`,
        en: `${sign}${place}: ${delta > 0 ? 'add' : 'subtract'} 1 in the ${name.en.toLowerCase()} place.`,
      }));
      boardEl.appendChild(el('div', { class: 'column-lesson' },
        written.grid,
        placeCards,
        note
      ));
    },
    hint() { written.cells.top[place].classList.add('is-hint'); },
    onCorrect: showAnswer,
    reveal: showAnswer,
    explain: stateEq(base, delta > 0 ? '+' : '-', place, answer),
    answerText: { zh: String(answer), en: String(answer) },
    correctDelay: 3600,
    revealDelay: 3600,
  };
}

function operands(width, regroup, addition) {
  // Reject numbers whose column work does not match this level.
  for (let tries = 0; tries < 300; tries++) {
    const a = width === 2 ? randInt(23, 88) : randInt(123, 888);
    const b = width === 2 ? randInt(11, 76) : randInt(111, 766);
    const result = addition ? a + b : a - b;
    if (result < 10 ** (width - 1) || result >= 10 ** width) continue;
    let events = 0;
    let pending = 0;
    for (let col = 0; col < width; col++) {
      const da = digit(a, 10 ** col);
      const db = digit(b, 10 ** col);
      const raw = addition ? da + db + pending : da - pending - db;
      pending = addition ? Number(raw >= 10) : Number(raw < 0);
      events += pending;
    }
    if (pending || (regroup ? events !== 1 : events !== 0)) continue;
    return [a, b];
  }
  // Deterministic valid fallback should a constrained random run ever miss.
  if (width === 2) return addition ? (regroup ? [47, 25] : [34, 22]) : (regroup ? [54, 27] : [76, 32]);
  return addition ? (regroup ? [247, 325] : [234, 321]) : (regroup ? [453, 227] : [765, 321]);
}

function writtenRound(width, regroup, i) {
  const addition = i % 2 === 0;
  const [a, b] = operands(width, regroup, addition);
  const op = addition ? '+' : '−';
  const answer = addition ? a + b : a - b;
  let column = 0;
  let pending = 0;
  let note;
  let written;
  let apiRef;
  let transitioning = false;

  function focus() {
    for (const place of [1, 10, 100]) {
      written.cells.answer[place]?.classList.toggle('is-focus', place === 10 ** column);
      written.cells.top[place]?.classList.toggle('is-focus', place === 10 ** column);
      written.cells.bottom[place]?.classList.toggle('is-focus', place === 10 ** column);
    }
    const place = 10 ** column;
    const name = placeName(place);
    const extra = pending
      ? (addition
        ? { zh: '记得加上进来的 1。', en: 'Include the carried 1.' }
        : { zh: '这一位已经借走 1。', en: 'This place already lent 1.' })
      : { zh: '先算这一列。', en: 'Solve this column first.' };
    note.replaceChildren(bi({ zh: `算${name.zh}：${extra.zh}`, en: `Solve ${name.en.toLowerCase()}: ${extra.en}` }));
  }

  function press(value) {
    if (apiRef.isLocked() || transitioning || column >= width) return;
    const place = 10 ** column;
    const top = digit(a, place);
    const bottom = digit(b, place);
    const raw = addition ? top + bottom + pending : top - pending - bottom;
    const nextPending = addition ? Number(raw >= 10) : Number(raw < 0);
    const expected = (raw + 10) % 10;
    if (value !== expected) { apiRef.wrong(); return; }
    apiRef.sfx.pop(column);
    const cell = written.cells.answer[place];
    cell.textContent = String(value);
    cell.classList.add('is-filled');
    if (nextPending && column + 1 < width) {
      const nextPlace = 10 ** (column + 1);
      written.cells.marker[nextPlace].textContent = addition ? '+1' : '−1';
      written.cells.marker[nextPlace].classList.add('is-shown');
      note.replaceChildren(bi(addition
        ? { zh: `满 10，向${placeName(nextPlace).zh}进 1。`, en: `10 ones of this place make 1 ${placeName(nextPlace).en.toLowerCase().slice(0, -1)}. Carry 1.` }
        : { zh: `不够减，从${placeName(nextPlace).zh}借 1，当作 10。`, en: `Borrow 1 from the ${placeName(nextPlace).en.toLowerCase()} place; it becomes 10 here.` }));
    }
    pending = nextPending;
    column++;
    if (column === width) apiRef.correct();
    else {
      transitioning = true;
      apiRef.schedule(() => { focus(); transitioning = false; }, 700);
    }
  }

  return {
    prompt: `${a} ${op} ${b} = ?`,
    speak: askEq(a, addition ? '+' : '-', b),
    input: 'custom',
    answer,
    board(boardEl, api) {
      apiRef = api;
      written = vertical(a, op, b, null, width);
      note = el('div', { class: 'board-note column-step-note' });
      const keys = el('div', { class: 'column-digit-keys' });
      for (let d = 0; d <= 9; d++) {
        keys.appendChild(el('button', { class: 'column-digit-key', onClick: () => press(d), 'aria-label': String(d) }, String(d)));
      }
      boardEl.appendChild(el('div', { class: 'column-lesson column-practice' }, written.grid, note, keys));
      focus();
      api.setKeyHandler((key) => {
        if (!/^[0-9]$/.test(key)) return false;
        press(Number(key));
        return true;
      });
    },
    hint() {
      const place = 10 ** column;
      const x = digit(a, place) - (addition ? 0 : pending);
      const y = digit(b, place);
      note.replaceChildren(bi(addition
        ? { zh: `${x} + ${y}${pending ? ' + 1' : ''}，写个位数字。`, en: `${x} + ${y}${pending ? ' + 1' : ''}; write the ones digit here.` }
        : { zh: `${x} − ${y}${x < y ? '，不够就借 10' : ''}。`, en: `${x} − ${y}${x < y ? '; borrow 10 first' : ''}.` }));
      written.cells.answer[place].classList.add('is-hint');
    },
    onCorrect() { note.replaceChildren(bi({ zh: `${a} ${op} ${b} = ${answer}`, en: `${a} ${op} ${b} = ${answer}` })); },
    reveal() {
      for (let col = 0; col < width; col++) written.cells.answer[10 ** col].textContent = String(digit(answer, 10 ** col));
      note.replaceChildren(bi({ zh: `${a} ${op} ${b} = ${answer}`, en: `${a} ${op} ${b} = ${answer}` }));
    },
    explain: stateEq(a, addition ? '+' : '-', b, answer),
    answerText: { zh: String(answer), en: String(answer) },
    correctDelay: 2200,
  };
}

export default {
  id: 'column-arithmetic',
  levelCount: 6,
  rounds: (level) => level === 2 ? 6 : 5,
  levelHints: {
    1: { zh: '认识竖式与百、十、个位', en: 'Written form & place value' },
    2: { zh: '观察 ±1、±10、±100', en: 'Watch ±1, ±10, ±100' },
    3: { zh: '两位数 · 不进位、不退位', en: '2 digits · no regrouping' },
    4: { zh: '三位数 · 不进位、不退位', en: '3 digits · no regrouping' },
    5: { zh: '两位数 · 进位与退位', en: '2 digits · carry & borrow' },
    6: { zh: '三位数 · 进位与退位', en: '3 digits · carry & borrow' },
  },
  makeRound(level, i) {
    if (level === 1) return placeRound(i);
    if (level === 2) return changeRound(i);
    return writtenRound(level === 3 || level === 5 ? 2 : 3, level >= 5, i);
  },
};

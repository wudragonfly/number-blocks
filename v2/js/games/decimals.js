// decimals.js — fraction-first decimal games.
import { el, bi, fracEl } from '../core/ui.js';
import { fracBar, hundredGrid, numberLine } from '../core/shapes.js';
import { decWords } from '../core/i18n.js';
import { pick, pickN, shuffle } from '../core/util.js';

const PINK = '#ec008c';
const decimal = (n) => n === 10 ? '1' : '0.' + n;
// Decimal game values stop at hundredths. Never expose JavaScript float tails to a child.
const formatDecimal = (value) => String(Math.round(Number(value) * 100) / 100);
const choiceSet = (answer, wrongs) => shuffle([answer, ...pickN([...new Set(wrongs.map(String))].filter((v) => v !== String(answer)), 2)])
  .map((value) => ({ value, label: value }));
const values = (answer, wrongs) => shuffle([answer, ...pickN([...new Set(wrongs)].filter((v) => String(v) !== String(answer)), 2)]);

function button(value, handler) {
  const node = el('button', { class: 'strategy-choice' }, String(value));
  node.addEventListener('click', () => handler(node));
  return node;
}

// The help route is deliberately solved by the child: whole -> tenths -> decimal.
function tenthsLesson(boardEl, api, n) {
  const answer = decimal(n);
  const directFeedback = el('div', { class: 'strategy-feedback', 'aria-live': 'polite' });
  const directChoices = el('div', { class: 'strategy-choice-grid' });
  const direct = el('div', { class: 'strategy-direct-panel' },
    bi({ zh: '请选择这个分数的另一种写法', en: 'Choose another way to write this fraction' }),
    directChoices, directFeedback);
  const guided = el('div', { class: 'strategy-guided', hidden: '' });
  const toggle = el('button', { class: 'strategy-direct-toggle', 'aria-expanded': 'false' },
    bi({ zh: '我需要帮助', en: 'I need help' }));
  const lesson = el('div', { class: 'strategy-demo decimal-lesson' },
    el('div', { class: 'decimal-equivalence' }, fracEl(n, 10), el('span', {}, '='), el('span', { class: 'decimal-blank' }, '?')),
    toggle, direct, guided);
  let isGuided = false;
  let step = 0;
  let finished = false;
  const wrongDecimal = [decimal(Math.max(1, n - 1)), decimal(n === 9 ? 1 : n + 1), '0.0' + n, String(n)];

  choiceSet(answer, wrongDecimal).forEach(({ value }) => directChoices.appendChild(button(value, (node) => {
    if (finished || api.isLocked()) return;
    if (value === answer) {
      finished = true;
      node.classList.add('is-correct');
      lesson.querySelector('.decimal-blank').textContent = answer;
      api.submit(answer, null);
      return;
    }
    node.disabled = true;
    node.classList.add('is-wrong', 'anim-wobble');
    api.registerAttempt();
    const hint = { zh: '每一格都是十分之一。需要的话，点“我需要帮助”。', en: 'Each piece is one tenth. Tap “I need help” for steps.' };
    directFeedback.replaceChildren(bi(hint));
    api.speak(hint);
  })));

  const steps = [
    { ask: { zh: '这个完整长条平均分成几份？', en: 'How many equal parts make one whole bar?' }, answer: 10,
      choices: values(10, [5, 8, 9, 100]), hint: { zh: '数一数所有的小格子。', en: 'Count all the little pieces.' },
      done: { zh: '一整个分成 10 份。', en: 'One whole is split into 10 parts.' } },
    { ask: { zh: '其中涂色的是几份？', en: 'How many parts are shaded?' }, answer: n,
      choices: values(n, [Math.max(1, n - 1), n === 9 ? 8 : n + 1, 10]), hint: { zh: '只数粉色的小格子。', en: 'Count only the pink pieces.' },
      done: { zh: '所以它是 ' + n + '/10。', en: 'So it is ' + n + '/10.' } },
    { ask: { zh: n + '/10 也可以写成哪个小数？', en: 'Which decimal also means ' + n + '/10?' }, answer,
      choices: values(answer, wrongDecimal), hint: { zh: '十分之几，就在小数点后写几。', en: 'For tenths, write the count after the decimal point.' },
      done: { zh: n + '/10 = ' + answer + '。', en: n + '/10 = ' + answer + '.' } },
  ];
  function renderStep() {
    const current = steps[step];
    const panel = el('div', { class: 'strategy-challenge' },
      el('div', { class: 'strategy-question' }, bi({ zh: '第 ' + (step + 1) + '/3 步：' + current.ask.zh, en: 'Step ' + (step + 1) + ' of 3: ' + current.ask.en })),
      el('div', { class: 'strategy-choice-grid' }), el('div', { class: 'strategy-feedback', 'aria-live': 'polite' }));
    const grid = panel.querySelector('.strategy-choice-grid');
    const feedback = panel.querySelector('.strategy-feedback');
    current.choices.forEach((value) => grid.appendChild(button(value, (node) => {
      if (finished || api.isLocked()) return;
      if (String(value) !== String(current.answer)) {
        node.disabled = true;
        node.classList.add('is-wrong', 'anim-wobble');
        api.registerAttempt();
        feedback.replaceChildren(bi(current.hint));
        api.speak(current.hint);
        return;
      }
      node.classList.add('is-correct');
      grid.querySelectorAll('button').forEach((item) => { item.disabled = true; });
      feedback.replaceChildren(bi(current.done));
      api.sfx.correct();
      api.speak(current.done);
      if (step === 2) {
        finished = true;
        lesson.querySelector('.decimal-blank').textContent = answer;
        api.schedule(() => api.submit(answer, null), 450);
      } else api.schedule(() => { step++; renderStep(); }, 500);
    })));
    guided.replaceChildren(panel);
  }
  toggle.addEventListener('click', () => {
    if (finished || api.isLocked()) return;
    isGuided = !isGuided;
    direct.hidden = isGuided;
    guided.hidden = !isGuided;
    toggle.setAttribute('aria-expanded', String(isGuided));
    toggle.replaceChildren(bi(isGuided ? { zh: '我会了，直接答题', en: 'I know it — answer directly' } : { zh: '我需要帮助', en: 'I need help' }));
    api.sfx.tap();
    if (isGuided && !guided.childElementCount) renderStep();
  });
  boardEl.appendChild(el('div', { class: 'board-col' },
    fracBar(10, n, { width: 460, height: 62, color: PINK }),
    el('div', { class: 'board-note' }, bi({ zh: '同一块长条，可以有两种名字', en: 'The same bar can have two names' })),
    lesson));
}

function tenthsRound() {
  const n = pick([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  const answer = decimal(n);
  return {
    prompt: { zh: '这个分数也可以写成哪个小数？', en: 'Which decimal means the same fraction?' },
    speak: { zh: '这个分数也可以写成哪个小数？', en: 'Which decimal means the same fraction?' },
    input: 'custom', answer, board: (boardEl, api) => tenthsLesson(boardEl, api, n), hint: () => {},
    explain: { zh: n + '/10 就是 ' + answer, en: n + '/10 is ' + answer }, answerText: { zh: answer, en: answer },
  };
}

const PAIRS = [[1, 2, '0.5'], [1, 4, '0.25'], [3, 4, '0.75'], [1, 5, '0.2'], [2, 5, '0.4'],
  [3, 5, '0.6'], [1, 10, '0.1'], [7, 10, '0.7'], [9, 10, '0.9']];
function fractionMatchRound() {
  const [num, den, answer] = pick(PAIRS);
  const wrongs = pickN(PAIRS.filter((item) => item[2] !== answer), 2).map((item) => item[2]);
  return {
    prompt: { zh: '哪个小数和这个分数一样大？', en: 'Which decimal is the same size as this fraction?' },
    speak: { zh: '哪个小数和这个分数一样大？', en: 'Which decimal is the same size as this fraction?' },
    choices: shuffle([{ value: answer }, ...wrongs.map((value) => ({ value }))]), answer,
    board(boardEl) { boardEl.appendChild(el('div', { class: 'board-col' }, fracBar(den, num, { width: 440, height: 62, color: PINK }),
      fracEl(num, den), el('div', { class: 'board-note' }, bi({ zh: '找同样大的小数', en: 'Find the decimal with the same amount' })))); },
    hint(boardEl) { boardEl.appendChild(el('div', { class: 'board-note anim-pop' }, bi({ zh: num + '/' + den + ' = ?/10 或 ?/100', en: num + '/' + den + ' can be renamed in tenths or hundredths' }))); },
    explain: { zh: num + '/' + den + ' 等于 ' + answer, en: num + '/' + den + ' equals ' + answer }, answerText: { zh: answer, en: answer },
  };
}

function numberLineRound() {
  const value = pick([0.2, 0.5, 0.8, 1.1, 1.4, 1.7, 1.9]);
  const answer = formatDecimal(value);
  return {
    prompt: { zh: '箭头指的是哪个小数？', en: 'What decimal is the arrow pointing to?' },
    speak: { zh: '箭头指的是哪个小数？', en: 'What decimal is the arrow pointing to?' },
    choices: choiceSet(answer, [formatDecimal(Math.max(0, value - 0.1)), formatDecimal(Math.min(2, value + 0.1)), formatDecimal(value < 1 ? value + 1 : value - 1)]), answer,
    board(boardEl) { boardEl.appendChild(el('div', { class: 'board-col' }, numberLine({ max: 2, ticks: 20, mark: value, labelEvery: 10 }),
      el('div', { class: 'board-note' }, bi({ zh: '每个小刻度是 0.1', en: 'Each small tick is 0.1' })))); },
    hint(boardEl) { boardEl.appendChild(el('div', { class: 'board-note anim-pop' }, bi({ zh: '先看它在 0、1 还是 2 的哪一边。', en: 'First see whether it is between 0 and 1, or 1 and 2.' }))); },
    explain: decWords(value), answerText: { zh: answer, en: answer },
  };
}

function compareRound() {
  const [left, right] = pick([[0.4, 0.7], [0.5, 0.45], [0.09, 0.2], [0.8, 0.08], [0.3, 0.29]]);
  const bigger = Math.max(left, right);
  return {
    prompt: { zh: '哪个小数大？点一点！', en: 'Which decimal is bigger? Tap it!' },
    speak: { zh: '哪个小数大？', en: 'Which decimal is bigger?' }, input: 'custom', answer: formatDecimal(bigger),
    board(boardEl, api) {
      const row = el('div', { class: 'compare-row' });
      shuffle([left, right]).forEach((value) => {
        const card = el('button', { class: 'compare-card' }, hundredGrid(Math.round(value * 100), { cellPx: 13, color: PINK }).el, formatDecimal(value));
        card.addEventListener('click', () => { if (!api.isLocked()) { card.classList.add(value === bigger ? 'picked-right' : 'picked-wrong'); api.submit(formatDecimal(value), null); } });
        row.appendChild(card);
      });
      boardEl.appendChild(el('div', { class: 'board-col' }, row));
    },
    hint(boardEl) { boardEl.appendChild(el('div', { class: 'board-note anim-pop' }, bi({ zh: '看图：谁涂的格子更多？', en: 'Look at the pictures: which has more shaded squares?' }))); },
    explain: { zh: formatDecimal(bigger) + ' 更大', en: formatDecimal(bigger) + ' is bigger' }, answerText: { zh: formatDecimal(bigger), en: formatDecimal(bigger) },
  };
}

function decimalAddRound() {
  const [a, b] = pick([[0.2, 0.3], [0.4, 0.2], [0.5, 0.4], [0.6, 0.3], [0.7, 0.2]]);
  const answer = formatDecimal(a + b);
  const oneMoreTenth = formatDecimal(a + b + 0.1);
  const oneTenthOfSum = formatDecimal((a + b) / 10);
  const difference = formatDecimal(Math.abs(a - b));
  return {
    prompt: { zh: String(a) + ' + ' + b + ' = ?', en: String(a) + ' + ' + b + ' = ?' },
    speak: { zh: decWords(a).zh + '加' + decWords(b).zh + '等于多少？', en: 'What is ' + decWords(a).en + ' plus ' + decWords(b).en + '?' },
    choices: choiceSet(answer, [difference, oneMoreTenth, oneTenthOfSum]), answer,
    board(boardEl) {
      const first = Math.round(a * 10); const second = Math.round(b * 10);
      const bar = fracBar(10, first, { width: 440, height: 60, color: PINK });
      bar.querySelectorAll('.frac-seg').forEach((segment, index) => { if (index >= first && index < first + second) { segment.classList.add('shaded'); segment.style.background = '#f7941d'; } });
      boardEl.appendChild(el('div', { class: 'board-col' }, bar, el('div', { class: 'board-note' }, bi({ zh: '粉色 ' + a + ' + 橙色 ' + b, en: 'Pink ' + a + ' + orange ' + b }))));
    },
    hint(boardEl) { boardEl.appendChild(el('div', { class: 'board-note anim-pop' }, bi({ zh: '把十分之一的格子合在一起数。', en: 'Count the tenths pieces together.' }))); },
    explain: { zh: a + ' 加 ' + b + ' 等于 ' + answer, en: a + ' plus ' + b + ' equals ' + answer }, answerText: { zh: answer, en: answer },
  };
}

export default {
  id: 'decimals', rounds: 5,
  levelHints: {
    1: { zh: '十分之几 · 分数的新名字', en: 'Tenths · a new name for fractions' },
    2: { zh: '分数变小数', en: 'Fractions become decimals' },
    3: { zh: '小数在数线上', en: 'Decimals on a number line' },
    4: { zh: '看图比大小', en: 'Compare with pictures' },
    5: { zh: '十分之一加法', en: 'Adding tenths' },
  },
  celebrants: () => pickN([10, 5, 2, 4, 8], 3),
  makeRound(level) {
    if (level === 1) return tenthsRound();
    if (level === 2) return fractionMatchRound();
    if (level === 3) return numberLineRound();
    if (level === 4) return compareRound();
    return decimalAddRound();
  },
};

// Counting grows from equal jumps to changing and alternating patterns.
import { el, bi } from '../core/ui.js';
import { randInt, pick, pickN, numberChoices } from '../core/util.js';

export function makePattern(level, roundIndex = 0) {
  const step = level === 1 ? [2, 5, 10][roundIndex % 3] : pick([2, 3, 4, 5, 10]);
  const length = level === 7 ? 7 : 6;
  let jumps = Array(length - 1).fill(step);
  if (level === 3) jumps = jumps.map(v => -v);
  if (level === 6) {
    const first = randInt(1, 3);
    jumps = jumps.map((_, i) => first + i);
  }
  if (level === 7) {
    const a = randInt(1, 4);
    const b = a + randInt(1, 3);
    jumps = jumps.map((_, i) => i % 2 ? b : a);
  }
  const span = jumps.reduce((a, b) => a + b, 0);
  const start = level === 1 ? step * randInt(0, Math.floor((100 - span) / step))
    : level === 3 ? randInt(-span, 100) : randInt(1, 100 - span);
  const sequence = [start];
  for (const jump of jumps) sequence.push(sequence.at(-1) + jump);
  const missing = level === 4 ? randInt(1, length - 2) : length - 1;
  return { sequence, jumps, missing, ruleQuestion: level === 5 };
}

function patternRound(level, roundIndex) {
  const { sequence, jumps, missing, ruleQuestion } = makePattern(level, roundIndex);
  const answer = ruleQuestion ? jumps[0] : sequence[missing];
  const visible = sequence.map((v, i) => !ruleQuestion && i === missing ? '?' : v);
  const rule = level === 6
    ? { zh: `每次多跳1：${jumps.map(v => `加${v}`).join('、')}`, en: `Each jump grows by 1: ${jumps.map(v => `+${v}`).join(', ')}` }
    : level === 7
      ? { zh: `轮流加${jumps[0]}、加${jumps[1]}`, en: `Alternate adding ${jumps[0]} and ${jumps[1]}` }
      : { zh: `每次${jumps[0] < 0 ? '减' : '加'}${Math.abs(jumps[0])}`, en: `${jumps[0] < 0 ? 'Subtract' : 'Add'} ${Math.abs(jumps[0])} each time` };
  const question = ruleQuestion
    ? { zh: '每次都加同一个数，加的是几？', en: 'The same amount is added each time. How much?' }
    : level === 4 ? { zh: '每次跳一样远，中间少了哪个数？', en: 'Equal jumps: which number is missing?' }
      : level === 6 ? { zh: '每次比上次多跳1，下一个数是几？', en: 'Each jump grows by 1. What comes next?' }
        : level === 7 ? { zh: '两种步长轮流跳，下一个数是几？', en: 'Two jumps take turns. What comes next?' }
          : { zh: `${level <= 3 ? rule.zh + '，' : ''}下一个数是几？`, en: `${level <= 3 ? rule.en + '. ' : ''}What comes next?` };
  const prompt = question;
  const speak = question;
  const completed = { zh: `${rule.zh}。${sequence.join('，')}`, en: `${rule.en}. ${sequence.join(', ')}` };
  const spokenRule = level === 6
    ? { zh: '每次多跳1', en: 'Each jump grows by 1' }
    : rule;
  const answerSpeech = ruleQuestion ? spokenRule : {
    zh: `答案是${answer}。${spokenRule.zh}。`,
    en: `The answer is ${answer}. ${spokenRule.en}.`,
  };
  let blank;
  let help;
  function reveal() {
    if (blank) { blank.textContent = String(answer); blank.classList.add('is-filled'); }
    if (help) help.hidden = true;
  }
  return {
    prompt, speak, answer,
    choices: numberChoices(answer, { min: 0, max: ruleQuestion ? 12 : 100,
      near: [answer - 1, answer + 1, answer - Math.abs(jumps[0]), answer + Math.abs(jumps[0])] }).map(value => ({ value })),
    board(boardEl, api) {
      const row = el('div', { class: 'count-sequence' });
      visible.forEach((value, i) => {
        const card = el('div', { class: `count-number${value === '?' ? ' is-missing' : ''}` }, String(value));
        if (value === '?') blank = card;
        row.appendChild(card);
        if (i < visible.length - 1) row.appendChild(el('span', { class: 'count-arrow', 'aria-hidden': 'true' }, '→'));
      });
      const hint = el('div', { class: 'board-note' });
      hint.hidden = true;
      help = el('button', { class: 'strategy-direct-toggle' }, bi({ zh: '我需要帮助', en: 'I need help' }));
      help.addEventListener('click', () => {
        if (api.isLocked()) return;
        const clue = ruleQuestion
          ? { zh: `比较前两个数：${sequence[0]} 加几等于 ${sequence[1]}？`, en: `Compare the first two: ${sequence[0]} plus what makes ${sequence[1]}?` }
          : level === 6 || level === 7
            ? { zh: `先看已经走过的步长：${jumps.slice(0, missing - 1).join('、')}。再想下一步。`, en: `Look at the earlier jumps: ${jumps.slice(0, missing - 1).join(', ')}. What jump follows?` }
            : { zh: `${rule.zh}。从空格前面的数再跳一步试试。`, en: `${rule.en}. Try one jump from the number before the blank.` };
        hint.replaceChildren(bi(clue));
        hint.hidden = false;
        api.speak(clue);
      });
      boardEl.appendChild(el('div', { class: 'board-col' }, row, help, hint));
    },
    onCorrect: reveal,
    reveal,
    completedPrompt: completed,
    completedSpeak: answerSpeech,
    explain: answerSpeech,
    answerText: { zh: String(answer), en: String(answer) },
  };
}

export default {
  id: 'counting',
  rounds: 5,
  levelHints: {
    1: { zh: '跳着数 · 2、5、10', en: 'Skip count · 2, 5 & 10' },
    2: { zh: '换个起点 · 一样的步长', en: 'Equal jumps · any starting number' },
    3: { zh: '倒着跳 · 越跳越小', en: 'Skip count backwards' },
    4: { zh: '补上缺数 · 等距跳跃', en: 'Equal jumps · fill the gap' },
    5: { zh: '发现步长 · 等差数列', en: 'Find the step · equal differences' },
    6: { zh: '步长长大 · 每次多跳1', en: 'Growing jumps · one more each time' },
    7: { zh: '交替跳跃 · 两种步长', en: 'Alternating jumps · two steps' },
  },
  celebrants: () => pickN([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 3),
  makeRound: patternRound,
};

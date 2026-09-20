// Smart splits: the child solves each transformation before the next is shown.
import { el, bi } from '../core/ui.js';
import { randInt, pick, pickN, numberChoices, shuffle } from '../core/util.js';

const pair = (zh, en) => ({ zh, en });
function step(question, answer, prompt, hint, choices) {
  return { question, answer, prompt, hint, choices, equation: question.replace('?', String(answer)) };
}

function transferSteps(a, b) {
  const target = Math.ceil(a / 10) * 10;
  const gap = target - a;
  const rest = b - gap;
  return [
    step(`${a} + ? = ${target}`, gap,
      pair(`把${a}凑成${target}，要移来多少？`, `How much moves to ${a} to make ${target}?`),
      pair(`想一想，${a}离${target}还差多少。`, `How far is ${a} from ${target}?`)),
    step(`${a} + ${b} = ${target} + ?`, rest,
      pair(`左边多了${gap}，右边要剩多少？`, `The first addend gains ${gap}. What remains in the other?`),
      pair(`从${b}里拿走${gap}，总数才不变。`, `Take ${gap} away from ${b} to keep the same total.`)),
    step(`${target} + ${rest} = ?`, a + b,
      pair('现在用整十数算出结果。', 'Now add using the round ten.'),
      pair('先加十位，再加个位。', 'Add the tens, then the ones.')),
  ];
}

function compensationSteps(a, b, subtract) {
  const target = Math.ceil(b / 10) * 10;
  const gap = target - b;
  const interim = subtract ? a - target : a + target;
  const answer = subtract ? a - b : a + b;
  const op = subtract ? '−' : '+';
  const correction = subtract ? '+' : '−';
  return [
    step(`${a} ${op} ${target} = ?`, interim,
      pair(`先${subtract ? '减' : '加'}整十数${target}。`, `First ${subtract ? 'subtract' : 'add'} ${target}.`),
      pair('只改变十位，个位先不变。', 'Change the tens; keep the ones.')),
    step(`${a} ${op} ${b} = ${interim} ${correction} ?`, gap,
      pair(subtract ? '刚才多减了多少？把它加回来。' : '刚才多加了多少？把它减回去。',
        subtract ? 'How much extra did we subtract? Add it back.' : 'How much extra did we add? Take it back.'),
      pair(`比较${b}和${target}相差多少。`, `Find the difference between ${b} and ${target}.`)),
    step(`${interim} ${correction} ${gap} = ?`, answer,
      pair('调整以后，答案是几？', 'What is the answer after adjusting?'),
      pair(subtract ? '多减了，所以要加回来。' : '多加了，所以要减回去。',
        subtract ? 'We subtracted too much, so add back.' : 'We added too much, so subtract.')),
  ];
}

export function makeLesson(level) {
  let a, b, answer, expression, paths;
  if (level === 1) {
    a = 10 * randInt(1, 7) + randInt(3, 8);
    const gap = 10 - a % 10;
    b = randInt(gap + 1, 9); // Always requires a real split across a ten.
    const rest = b - gap;
    const target = a + gap;
    answer = a + b;
    expression = `${a} + ${b}`;
    paths = [{ name: pair('拆数凑整', 'Split to make a ten'), steps: [
      step(`${a} + ? = ${target}`, gap,
        pair(`先把${a}凑成${target}。`, `First bring ${a} up to ${target}.`),
        pair('看看个位，还差几就到下一个十？', 'How many more ones reach the next ten?')),
      step(`${b} = ${gap} + ?`, rest,
        pair(`把${b}拆开，拿出${gap}，还剩多少？`, `Split ${b}: after taking ${gap}, what remains?`),
        pair(`用${b}减去${gap}。`, `Subtract ${gap} from ${b}.`)),
      step(`${target} + ${rest} = ?`, answer,
        pair('凑好整十，再加剩下的。', 'Add the remaining part to the round ten.'),
        pair('整十数加上剩下的个位。', 'Add the remaining ones to the tens.')),
    ] }];
  } else if (level === 2) {
    a = 10 * randInt(1, 5) + pick([7, 8, 9]);
    b = 10 * randInt(1, Math.floor((99 - a) / 10) - 1) + randInt(3, 9);
    answer = a + b;
    expression = `${a} + ${b}`;
    paths = [{ name: pair('移一移，和不变', 'Move some, keep the total'), steps: transferSteps(a, b) }];
  } else if (level === 3) {
    const target = 10 * randInt(2, 7);
    b = target - pick([1, 2, 3]);
    a = randInt(target + 1, 99);
    answer = a - b;
    expression = `${a} − ${b}`;
    paths = [{ name: pair('先多减，再补回', 'Subtract a ten, then add back'), steps: compensationSteps(a, b, true) }];
  } else if (level === 4) {
    const ones = randInt(2, 8);
    a = 10 * randInt(1, 4) + ones;
    const c = 10 - ones;
    // Exactly one pair sums to a multiple of ten.
    b = pick(Array.from({ length: 29 }, (_, i) => i + 11)
      .filter(v => (v + a) % 10 !== 0 && (v + c) % 10 !== 0));
    const values = shuffle([a, b, c]);
    const pairs = [[0, 1], [0, 2], [1, 2]].map(([i, j], value) => ({
      value, label: `${values[i]} + ${values[j]}`, sum: values[i] + values[j],
    }));
    const chosen = pairs.find(p => p.sum % 10 === 0);
    answer = a + b + c;
    expression = values.join(' + ');
    paths = [{ name: pair('找一对，先凑整', 'Find a pair that makes a ten'), steps: [
      { question: expression, answer: chosen.value, choices: pairs,
        prompt: pair('哪两个数先相加，能凑成整十？', 'Which pair makes a multiple of ten?'),
        hint: pair('找个位相加等于10的两个数。', 'Find two ones digits that add to 10.'),
        equation: chosen.label },
      step(`${chosen.label} = ?`, a + c,
        pair('这一对合起来是多少？', 'What is the total of this pair?'),
        pair('个位凑成10，别忘了加上原来的十位。', 'The ones make ten; include the original tens.')),
      step(`${a + c} + ${b} = ?`, answer,
        pair('再加上剩下的数。', 'Now add the remaining number.'),
        pair('先加十位，再加个位。', 'Add the tens, then the ones.')),
    ] }];
  } else {
    a = 10 * randInt(1, 4) + pick([7, 8, 9]);
    b = 10 * randInt(1, 3) + pick([7, 8, 9]);
    answer = a + b;
    expression = `${a} + ${b}`;
    paths = [
      { name: pair('移一移，和不变', 'Move some, keep the total'), steps: transferSteps(a, b) },
      { name: pair('先多加，再减回', 'Add a ten, then take back'), steps: compensationSteps(a, b, false) },
    ];
  }
  return { expression, answer, paths };
}

function strategyRound(level) {
  const lesson = makeLesson(level);
  const completed = `${lesson.expression} = ${lesson.answer}`;
  return {
    input: 'custom', answer: lesson.answer,
    prompt: `${lesson.expression} = ?`,
    speak: pair('怎样算更方便？', 'How can we make this easier?'),
    completedPrompt: completed,
    completedSpeak: pair(`答案是${lesson.answer}。`, `The answer is ${lesson.answer}.`),
    board(boardEl, api) {
      let path = lesson.paths.length === 1 ? lesson.paths[0] : null;
      let index = 0;
      let busy = false;
      let activeButtons = [];
      const trail = el('div', { class: 'strategy-trail', 'aria-live': 'polite' });
      const challenge = el('div', { class: 'strategy-challenge' });
      const method = el('div', { class: 'strategy-method' });
      const counter = el('div', { class: 'strategy-step-count' });
      boardEl.appendChild(el('div', { class: 'strategy-demo smart-splits' },
        el('div', { class: 'strategy-head' }, method, counter), trail, challenge));

      function renderStep(announce = false) {
        const current = path.steps[index];
        method.replaceChildren(bi(path.name));
        counter.textContent = `${index + 1} / ${path.steps.length}`;
        const feedback = el('div', { class: 'strategy-feedback', 'aria-live': 'polite' });
        const hint = el('button', { class: 'strategy-direct-toggle', 'aria-expanded': 'false' },
          bi(pair('我需要帮助', 'I need help')));
        hint.addEventListener('click', () => {
          if (busy || api.isLocked()) return;
          feedback.replaceChildren(bi(current.hint));
          hint.setAttribute('aria-expanded', 'true');
          api.speak(current.hint);
        });
        const choices = current.choices || numberChoices(current.answer, { min: 0, max: 100 });
        const grid = el('div', { class: 'strategy-choice-grid' });
        activeButtons = choices.map((choice, i) => {
          const value = typeof choice === 'object' ? choice.value : choice;
          const label = typeof choice === 'object' ? choice.label : choice;
          const button = el('button', { class: 'strategy-choice', 'aria-keyshortcuts': String(i + 1) }, String(label));
          button.addEventListener('click', () => {
            if (busy || api.isLocked() || button.disabled) return;
            if (value !== current.answer) {
              api.registerAttempt();
              api.sfx.wrong();
              button.disabled = true;
              button.classList.add('is-wrong');
              const retry = pair('再想一想，也可以看提示。', 'Try again, or ask for a hint.');
              feedback.replaceChildren(bi(retry));
              api.speak(retry);
              return;
            }
            busy = true;
            activeButtons.forEach(b => { b.disabled = true; });
            button.classList.add('is-correct');
            api.sfx.pop(index);
            trail.appendChild(el('div', { class: 'strategy-trail-item' }, `✓ ${current.equation}`));
            if (index === path.steps.length - 1) {
              hint.disabled = true;
              api.correct();
            } else api.schedule(() => { index++; busy = false; renderStep(true); }, 450);
          });
          grid.appendChild(button);
          return button;
        });
        challenge.replaceChildren(
          el('div', { class: 'strategy-prompt' }, bi(current.prompt)),
          el('div', { class: 'strategy-question' }, current.question), grid, hint, feedback);
        if (announce) api.speak(current.prompt);
      }
      if (path) renderStep();
      else {
        method.replaceChildren(bi(pair('选一种方法，两种都可以', 'Choose a method — both work')));
        const grid = el('div', { class: 'smart-methods' });
        activeButtons = lesson.paths.map(option => {
          const button = el('button', { class: 'btn' }, bi(option.name));
          button.addEventListener('click', () => {
            if (path || api.isLocked()) return;
            path = option;
            renderStep(true);
          });
          grid.appendChild(button);
          return button;
        });
        challenge.appendChild(grid);
      }
      api.setKeyHandler?.(key => {
        if (!/^[1-3]$/.test(key) || busy || api.isLocked()) return false;
        const button = activeButtons[Number(key) - 1];
        if (!button || button.disabled) return false;
        button.click();
        return true;
      });
    },
  };
}

export default {
  id: 'composition', rounds: 5,
  levelHints: {
    1: pair('拆数凑整 · 先到下一个十', 'Split to reach the next ten'),
    2: pair('移一移 · 和不变', 'Move some · keep the total'),
    3: pair('巧做减法 · 多减再补回', 'Subtract extra · add back'),
    4: pair('三个数 · 找一对先凑整', 'Three numbers · find a pair'),
    5: pair('一题多解 · 选择你的方法', 'Two ways · choose your method'),
  },
  celebrants: () => pickN([2, 3, 4, 5, 6, 7, 8, 9, 10], 3),
  makeRound: strategyRound,
};

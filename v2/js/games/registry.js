// registry.js — one entry per game; adding a game starts here (DESIGN.md §12).
import { renderBlockChar } from '../core/blocks.js';
import { el } from '../core/ui.js';
import { fracPie, fracBar } from '../core/shapes.js';

export const GAMES = [
  {
    id: 'counting',
    name: { zh: '数数与规律', en: 'Counting & Patterns' },
    tagline: { zh: '跳着数，发现数字的规律！', en: 'Skip, jump and discover patterns!' },
    ages: '5-9',
    levelCount: 7,
    color: '#f7941d',
    icon: () => renderBlockChar(3, { size: 20, say: false }),
    load: () => import('./counting.js'),
  },
  {
    id: 'composition',
    name: { zh: '巧拆巧算', en: 'Smart Splits' },
    tagline: { zh: '换个想法，算得更轻松！', en: 'Find an easier way to calculate!' },
    ages: '6-9',
    color: '#ffd100',
    icon: () => el('span', { class: 'board-row no-wrap', style: { gap: '4px', alignItems: 'flex-end' } },
      renderBlockChar(2, { size: 15, say: false }),
      renderBlockChar(3, { size: 15, say: false }),
      renderBlockChar(5, { size: 15, say: false })
    ),
    load: () => import('./composition.js'),
  },
  {
    id: 'addition',
    name: { zh: '加法', en: 'Addition' },
    tagline: { zh: '合在一起变大数！', en: 'Blocks join to make more!' },
    ages: '4-9',
    levelCount: 7,
    color: '#3db54a',
    icon: () => el('span', { class: 'board-row no-wrap', style: { gap: '5px', alignItems: 'flex-end' } },
      renderBlockChar(2, { size: 16, say: false }),
      el('b', { style: { fontSize: '26px' } }, '+'),
      renderBlockChar(3, { size: 16, say: false })
    ),
    load: () => import('./addition.js'),
  },
  {
    id: 'subtraction',
    name: { zh: '减法', en: 'Subtraction' },
    tagline: { zh: '跳走几个，还剩几个？', en: 'Some hop away — how many left?' },
    ages: '4-9',
    levelCount: 9,
    color: '#ee3a30',
    icon: () => renderBlockChar(5, { size: 17, ghostTop: 2, say: false }),
    load: () => import('./subtraction.js'),
  },
  {
    id: 'column-arithmetic',
    name: { zh: '竖式加减法', en: 'Column Addition & Subtraction' },
    tagline: { zh: '看懂数位，一列一列算！', en: 'Understand place value, then solve each column!' },
    ages: '7-10',
    levelCount: 6,
    color: '#18a999',
    icon: () => el('span', { class: 'column-card-icon' },
      el('span', {}, ' 24'), el('span', {}, '+13'), el('span', {}, ' 37')),
    load: () => import('./columnArithmetic.js'),
  },
  {
    id: 'multiplication',
    name: { zh: '乘法', en: 'Multiplication' },
    tagline: { zh: '排成方阵数得快！', en: 'Arrays make counting fast!' },
    ages: '6-10',
    color: '#5c5cc5',
    icon: () => renderBlockChar(6, { size: 17, arrangement: 'array', cols: 3, say: false }),
    load: () => import('./multiplication.js'),
  },
  {
    id: 'division',
    name: { zh: '除法', en: 'Division' },
    tagline: { zh: '平均分一分！', en: 'Share the blocks fairly!' },
    ages: '7-10',
    color: '#2d9cdb',
    icon: () => el('span', { class: 'board-row no-wrap', style: { gap: '5px', alignItems: 'center' } },
      renderBlockChar(8, { size: 13, arrangement: 'array', cols: 4, say: false }),
      el('b', { style: { fontSize: '26px' } }, '÷')
    ),
    load: () => import('./division.js'),
  },
  {
    id: 'fractions',
    name: { zh: '分数', en: 'Fractions' },
    tagline: { zh: '切一切，分一分！', en: 'Cut it up, share it out!' },
    ages: '6-10',
    color: '#8e5bd1',
    icon: () => fracPie(4, 1, { size: 62, color: '#8e5bd1' }),
    load: () => import('./fractions.js'),
  },
  {
    id: 'decimals',
    name: { zh: '小数', en: 'Decimals' },
    tagline: { zh: '分数也可以这样写！', en: 'Fractions have decimal names too!' },
    ages: '7-10',
    color: '#ec008c',
    icon: () => fracBar(10, 5, { width: 110, height: 30, color: '#ec008c' }),
    load: () => import('./decimals.js'),
  },
  {
    id: 'memory',
    levelCount: 7,
    name: { zh: '记忆配对', en: 'Memory Match' },
    tagline: { zh: '翻一翻，找朋友！', en: 'Flip cards, find the pairs!' },
    ages: '3-10',
    color: '#8d99ae',
    icon: () => el('span', { class: 'board-row no-wrap', style: { gap: '6px' } },
      el('span', { style: { width: '34px', height: '46px', borderRadius: '8px', background: 'linear-gradient(145deg,#5c5cc5,#7d7de0)', border: '3px solid #fff', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '20px' } }, '?'),
      renderBlockChar(2, { size: 15, say: false })
    ),
    load: () => import('./memory.js'),
  },
];

export function getGameMeta(id) {
  return GAMES.find((g) => g.id === id) || null;
}

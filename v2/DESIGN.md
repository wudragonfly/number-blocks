# Number Blocks 数字方块 — Design Document

A bilingual (中文/English), Numberblocks-inspired math playground for kids aged 3–10.
Static site, zero build step, deployable straight to GitHub Pages, designed for desktop
and iPad browsers.

---

## 1. Goals & lessons from v1

**Goals**

- Make math *feel* like play: living block characters, sound, motion, celebration.
- Cover the full arc from age 3 to 10: counting → composition → + − × ÷ → fractions →
  decimals & percent.
- Bilingual by design (Chinese / English / Both), with voice everywhere.
- One shared engine so a new game is ~one file, not a new website.

**What v1 got wrong (github.com/wudragonfly/number-blocks)**

| v1 problem | v2 answer |
|---|---|
| 6 standalone HTML pages, ~7,400 lines, CSS+JS fully duplicated per page | SPA: one `index.html`, shared core modules, each game is a single ES module |
| Blocks were plain colored squares | Parametric SVG characters: faces, moods, limbs, blinking, per-number identity |
| Only counting/composition/+/−/× | 10 games through written arithmetic and decimals, with 5–9 difficulty levels |
| Per-page ad-hoc settings | One settings store + one settings UI (global + per-game sections) |
| No progress, no reward loop | Stars per game/level, streaks, confetti, celebration screens |
| Full page reload between games; audio re-unlock every page | Hash-routed SPA: audio unlocked once, instant navigation |

## 2. Audience, pedagogy & difficulty model

Most games have **levels 1–5**; Addition and Memory Match extend to **level 7** and Subtraction to
**level 9** for guided mental-math strategies. Levels are *per-game progressions*, not ages; each game
card shows a recommended age range, and each level shows a bilingual descriptor
(e.g. Addition L2 = "和 ≤ 10 · Sums to 10"). A **global default level** seeds any game
the child hasn't played; each game remembers its own level afterwards.

Feedback policy (uniform across games):

1. Wrong answer #1 → gentle wobble + encouraging voice line + **hint** (visual aid).
2. Wrong answer #2 → **reveal** the answer with a spoken explanation, then move on.
3. Correct → chime, confetti burst, characters celebrate, rotating praise lines.
4. 3-correct streak → bonus fanfare. End of session → star screen (always ≥ 1 star:
   3★ ≥ 90% first-try accuracy, 2★ ≥ 65%, else 1★).

Sessions are short by design: **5 rounds** per quiz at every level, except the
six-change place-value lesson in Column Addition & Subtraction.
Memory Match remains one complete board.

Guided strategy rounds do not reveal the calculation automatically. The child answers
each split or partial equation, and only a correct choice unlocks the next animation.
A wrong choice is removed and a non-revealing visual/counting hint is shown; the child
still completes the step rather than being advanced to the answer.
Every guided addition/subtraction round starts with three final-answer choices and
speaks only the original problem. “I need help” reveals the guided steps and speaks
the active step. Children can switch back to direct answers without losing step progress. Wrong direct choices
count against first-try accuracy and are disabled; a correct final answer completes the
round immediately with the same original-equation display and spoken answer.
In bilingual mode, the original problem is spoken in both languages; step instructions
are spoken only after the child requests help.
Spoken segments have a 400 ms pause between them, including the step instruction,
its equation, and language changes.
Every active step automatically speaks its instruction and equation, provides a replay
button, and leaves each completed equation tappable for spoken review. Hints are spoken too.
After the final strategy step, the original problem displays its answer and the complete
equation is spoken once. The next round waits for the reading to finish, including both
languages in bilingual mode, with a timeout fallback if speech cannot complete.

## 3. Information architecture

```
#/               Home — hero parade of characters 1–10 (tappable), game grid
#/game/<id>      A game (level pill, round dots, board, input area)
Settings modal   Reachable from every page (gear). Game pages add that game's section.
```

Header (persistent): Home button ← · page title · 🔊 quick mute · ⚙ settings.
Back to the main page = Home button or browser Back (hash history).

## 4. Tech stack & constraints

- **Vanilla ES modules.** No build, no dependencies. `index.html` + `css/*` + `js/*`.
  Games are lazy-loaded with dynamic `import()`.
- **Hash routing** (`#/game/addition`) — works on GitHub Pages with zero 404 config,
  relative paths only, so it runs at `user.github.io/repo/` or any subpath.
- **Targets:** iPadOS Safari 15+, desktop Chrome/Safari/Firefox/Edge. Touch-first,
  keyboard-enhanced (number keys, 1–4 for choices, Enter).
- **Persistence:** `localStorage` under `nb.*` keys. No network calls at all — the site
  is fully self-contained and works offline once loaded (PWA manifest included for
  "Add to Home Screen"; a service worker is future work).

## 5. Visual design system

**World:** the Numberlandia feel — sky-gradient background, drifting CSS clouds, sun,
green grass footer. Game boards sit on a soft white rounded card for readability.

**Typography:** `ui-rounded` / system rounded stack + `PingFang SC` for Chinese.
No webfonts (offline-friendly, fast). Big sizes: prompts ≥ 28px, choices ≥ 32px.

**Touch:** minimum 64px targets, choice buttons ≥ 88px tall, `touch-action:
manipulation`, no text selection on boards, safe-area insets, `dvh` + `--vh` fallback.

**Number identity palette** (CSS vars `--nb1…--nb10`, used everywhere):

| n | color | n | color |
|---|---|---|---|
| 1 | red `#ee3a30` | 6 | indigo `#5c5cc5` |
| 2 | orange `#f7941d` | 7 | rainbow (one hue per block) |
| 3 | yellow `#ffd100` | 8 | magenta `#ec008c` |
| 4 | green `#3db54a` | 9 | grey `#8d99ae` |
| 5 | blue `#2d9cdb` | 10 | red + white band |

Numbers > 10 render as **place-value composites**: same-unit ten-rods + a ones tower
with one face on the lead rod — one big character, show-style.

**Motion:** transform/opacity only. Idle bounce, blink loop, pop-in, celebrate-jump,
wrong-wobble, merge/split animations. `prefers-reduced-motion` disables idle motion.

## 6. Character renderer (`js/core/blocks.js`)

`renderBlockChar(n, opts) → <span class="nb-char">…<svg>` — the heart of the look.

- **Arrangements:** `tower` (1-wide stack, canonical character), `array {cols}`
  (multiplication), `tenframe` (counting), `rod` (horizontal).
- **Unit block:** rounded square, chunky darker border, top highlight — cartoon depth.
- **Face** on the top block: white eyes + pupils + shine; **One has one eye**;
  **Four has square eyes**; everyone else round. Moods: `happy, excited, sad,
  surprised, ghost` (unknown quantity: dashed outline + "?" face).
- **Limbs** (optional): stick arms/hands and feet for hero-size characters.
- Blink via CSS animation with per-instance random delay; every character carries
  `data-say` so tapping it speaks its number (see §7).
- Also exports: `renderTensOnes(n)` (place value), `renderTenFrames(n)`,
  `numberColor(n) → {main, dark, light}`.

**IP note:** characters are an original parametric homage to the show's visual grammar
(stacked unit cubes, color-coded numbers, one eye for One) for personal, educational
use — no official assets, names, or logos are copied. Not affiliated with or endorsed
by the rights holders.

## 7. Audio system (`js/core/audio.js`)

- **Voice: Web Speech API.** Voice pick order — saved preference → best-known local
  voice (en: Samantha/Karen/Daniel…, zh: Tingting/婷婷/Meijia…) → any matching lang.
  Voice pickers live in Settings; rate control (slow/normal) for young ears.
- `speak({en, zh})` respects the language mode: `zh` / `en` speak one language;
  `both` speaks 中文 first, then English via the native utterance queue.
- **Wedge-proofing:** speak defers ~80ms after `cancel()` (same-tick cancel→speak
  drops/wedges on WebKit; rapid re-speaks collapse to the latest), `resume()` is
  poked on every tap and by a 1.5s watchdog while speaking (cures stuck-paused
  engines and Chrome's stalled queue; a >20s "short" utterance forces a reset),
  and in-flight utterances are strongly referenced (Chrome GC bug).
- **iOS unlock:** first `pointerdown` anywhere resumes the `AudioContext` and primes
  `speechSynthesis` with an empty utterance; re-primed on `visibilitychange`. Because
  this is an SPA, unlocking happens once per visit.
- **SFX: WebAudio-synthesized** (zero asset files): `tap`, `pop(i)` (rising pentatonic
  notes while counting — the do-re-mi effect), `correct` (major arpeggio), `wrong`
  (soft, kind), `flip`, `whoosh`, `star`, `win` (fanfare).
- **Tap-anything-speaks:** a delegated listener speaks any element with
  `data-say-en`/`data-say-zh` and plays `tap`. All characters and key visuals get it.
- Settings: master / voice / SFX toggles, rate, per-language voice choice.
  Navigation cancels any ongoing speech.

## 8. i18n (`js/core/i18n.js`)

- Modes: `zh` | `en` | `both` (default `both`). `both` renders 中文 primary +
  English secondary (CSS controls visibility via `body[data-lang]`), and speaks
  中文 → English.
- All strings are `{en, zh}` pairs; `ui.bi()` renders them; games never hardcode text.
- **Verbalizers** (needed because TTS can't read "3/4" or "0.35" correctly):
  - `numWords(n)` → "twenty-three" / 「二十三」 (0–9999)
  - `fracWords(a, b)` → "three quarters" / 「四分之三」
  - `decWords(x)` → "three point one four" / 「三点一四」
  - `pctWords(p)` → "thirty-five percent" / 「百分之三十五」
  - equation helpers for `a + b = ?`, `a × b = ?`, etc.

## 9. Settings (`js/core/settings.js`, `nb.settings`)

```js
{
  language: 'both' | 'zh' | 'en',
  audio: { master, voice, sfx, rate, voiceEn, voiceZh },
  defaultLevel: 1..5,           // seeds games never played; per-game levels may go higher
  perGame: { [id]: { level, ...gameOptions } }
}
```

One modal UI: 语言 Language → 声音 Sound → 难度 Default level → (when opened inside a
game) that game's level + its declared options → reset progress. Games declare extra
options *declaratively* (`extraSettings: [{key, label, options}]`) and the modal
renders them — no per-game settings UI code. Changes broadcast via a subscribe API;
the current page re-renders text/voices live.

## 10. Game engine (`js/core/quiz.js`)

`runQuiz(container, game, {level})` owns the loop; a game module is data + a
round factory:

```js
export default {
  id, name, rounds: 5,
  levelCount?: 5,                                  // defaults to hint count
  levelHints: { 1: {en,zh}, … },                   // shown in level picker
  extraSettings?: [...],
  makeRound(level, roundIndex) => ({
    prompt: {en, zh},              // shown + spoken
    board(el, api),                // draw visuals; api: speak, sfx, submit(v), correct(), wrong()
    input: 'choices'|'numpad'|'custom',
    choices?: [{label|node, value, say?}],
    answer?: value,
    hint?(el), reveal?(el),        // feedback policy hooks (§2)
    explain?: {en, zh},
    onCorrect?(el)                 // e.g. play the merge animation
  })
}
```

The engine renders round dots, speaks prompts, builds choice buttons or a big numpad,
enforces the hint→reveal policy, tracks first-try accuracy and streaks, then shows the
star **end screen** (replay / next level / home). `endScreen()` is exported separately
so board-style games (Memory Match) reuse it. Progress (`js/core/progress.js`,
`nb.progress`) records stars/best per game+level; home tiles show total stars.

## 11. Game specifications

**counting · 数数与规律** (ages 5–9) — Five questions per session, all values within
0–100. L1 skip by 2/5/10 · L2 equal jumps from arbitrary starts · L3 backwards jumps ·
L4 missing interior term · L5 identify the constant difference · L6 jumps grow by 1 ·
L7 alternate two distinct positive jumps. Changing-pattern tasks name the rule family
to avoid ambiguous guessing. Help is opt-in; completed sequences stay visible. Speech reads only the question,
then the answer and a short rule, without reciting the sequence.
Progress schema 5 archives former Counting results as `countingBasics`.

**composition · 巧拆巧算 / Smart Splits** (ages 6–9) — Five rounds, with three
child-solved strategy steps in each. L1 split to reach the next ten · L2 transfer
between addends while preserving the total · L3 subtract a round ten and add back ·
L4 choose the unique pair that makes a multiple of ten, then add the remaining term ·
L5 choose either transfer or addition compensation for the same problem.
All operands, intermediate values and results stay within 0–100. Later steps stay
hidden until the current step is solved; mistakes allow retries and count toward
stars. Help is opt-in, speech is short, and completed transformations stay visible.
These are transformation exercises rather than final-answer shortcuts. Schema 6
archives earlier Number Bonds results under `compositionBasics`.

**addition · 加法** (ages 4–9) — Two characters walk together and **merge** into the
sum after you answer.
L1 sums ≤ 5 · L2 ≤ 10 · L3 crossing ten with interactive 凑十法 · L4 two-digit without
carrying · L5 two-digit plus one-digit carrying by solving each make-the-next-ten step · L6
two-digit plus two-digit carrying with the same interactive strategy · L7 three addends with
a make-ten pair.

**subtraction · 减法** (ages 4–9) — Blocks hop away; what's left?
L1 within 5 · L2 within 10 · L3 interactive 破十法 within 20 · L4 interactive 平十法
within 20 · L5 two-digit without regrouping, solved by splitting and subtracting tens then
ones · L6 two-digit regrouping with 借十法 · L7 two-digit regrouping with 破十法 · L8
two-digit regrouping with 平十法 · L9 two-digit minus two-digit with regrouping,
subtracting tens first and bridging through a ten for the remaining ones.
Every strategy step waits for the child to choose an answer.

**column-arithmetic · 竖式加减法** (ages 7–10) — First show a written sum with
hundreds, tens, and ones aligned, and identify the value of each digit. Then
animate how ±1, ±10, and ±100 changes exactly one place after the answer:
the changed digit rolls up one notch for addition or down one notch for
subtraction, then the written result appears. L3–L6 practice two-
then three-digit written addition and subtraction, first without regrouping and
then with one carry or borrow. Children enter each result digit from right to
left; carry and borrow marks appear above the affected column.

**multiplication · 乘法** (ages 6–10) — Arrays and equal groups build row-by-row with
sound; skip counting aloud.
L1 equal groups & skip count 2/5/10 · L2 tables 2·3·4·5·10 · L3 all tables to 9×9 ·
L4 missing factor & squares · L5 2-digit × 1-digit via tens/ones partial arrays.
Extra setting: choose which tables to practice.

**division · 除法** (ages 7–10) — Sharing: blocks fly one-by-one onto plates;
leftovers shrug (remainders).
L1 halves within 10 · L2 ÷2/÷5/÷10 · L3 all table facts · L4 remainders · L5 2-digit ÷
1-digit with remainder.

**fractions · 分数** (ages 6–10) — Bar, pie and set models; shade, identify, compare.
L1 halves & quarters · L2 unit fractions to 1/8 (shade it yourself) · L3 non-unit +
same-denominator compare · L4 equivalents & fraction of a set · L5 add same-denominator
& mixed numbers intro.

**decimals · 小数** (ages 7–10) — A fraction-first introduction: a ten-part bar
shows that 3/10 and 0.3 name the same amount. L1 offers direct answers plus an
optional, child-solved three-step bridge (ten equal parts -> shaded parts -> decimal),
so help never simply reveals an answer. L2 matches familiar fractions to decimals ·
L3 places tenths on a 0–2 number line · L4 compares visual models · L5 adds tenths.
Percent is intentionally deferred until this meaning is secure.

**memory · 记忆配对** (ages 3–10) — Classic flip-and-match board; every flip speaks
the card. Pairs by level: L1 numeral↔character 1–5 (6 cards) · L2 1–10 (12) ·
L3 1–10 (16 cards, 8 pairs) · L4 1–10 (20 cards, all 10 pairs) ·
L5 sum↔total (12) · L6 product↔total (16) · L7 fraction↔percent↔decimal (16).
Extra setting: pair theme override. Stars by move efficiency.

## 12. File structure & how to add a game

```
index.html            css/base.css        js/main.js           js/games/registry.js
manifest.json         css/components.css  js/core/storage.js   js/games/counting.js
assets/favicon.svg    css/blocks.css      js/core/settings.js  … one file per game
DESIGN.md  README.md  css/games.css       js/core/i18n.js  audio.js  blocks.js
.nojekyll                                 ui.js  quiz.js  confetti.js  progress.js  router.js
```

**Add a new game checklist:** ① create `js/games/<id>.js` exporting the contract in
§10 · ② add one entry to `registry.js` (id, bilingual name, tagline, ages, color,
icon) · ③ done — routing, settings, level picker, stars, audio, i18n all come free.

## 13. QA plan

- Serve locally (`python3 -m http.server`), drive with a headless browser: screenshot
  home + every game at desktop (1280×800) and iPad (1024×768 landscape, 768×1024
  portrait); click through full rounds of several games; zero console errors allowed.
- Manual: iPad Safari — audio unlock, TTS zh/en voices, both-mode sequencing,
  add-to-home-screen, orientation change mid-game.
- State: settings & stars survive reload; browser Back exits a game to Home.

## 14. Risks & future work

- **TTS voice availability varies** by device → voice picker + graceful silence +
  everything readable on screen. | **Both-mode chaining on iOS** → timer fallback.
- Future: service-worker offline cache, per-child profiles, adaptive difficulty,
  recorded voice packs behind the same `speak()` API, more games (clock, money,
  comparison, negative numbers), Numberblocks-style "figure it out" video moments.

export default `
:host {
  --fg: #1b1b1b;
  --bg: #fff;
  --muted: #4d5256;
  --line: #bcc1c6;
  --key: #dfe2e5;
  --accent: #2f6fbd;
  --entry: #174a8c;
  --peer: #eef2f7;
  --same: #cfe0f5;
  --selected: #b3d1f4;
  --problem: #b3261e;
  --win: #8fd19a;
  /* Fills the box it's given, and measures itself by it */
  display: block;
  position: relative;
  height: 100%;
  min-height: 240px;
  overflow: auto;
  container-type: size;
  background: var(--bg);
  color: var(--fg);
  font-family: system-ui, sans-serif;
}
@media (prefers-color-scheme: dark) {
  :host {
    --fg: #f2f2f2;
    --bg: #17181a;
    --muted: #b4b9bd;
    --line: #4a4e52;
    --key: #45494d;
    --entry: #9cc6ff;
    --peer: #24282d;
    --same: #29405c;
    --selected: #315378;
    --problem: #ffa299;
    --win: #2f7a3c;
  }
}
* { box-sizing: border-box; }
[hidden] { display: none !important; }

.game {
  /* As wide as the box allows once everything else has its height */
  --board: max(240px, min(100cqw - 16px, 100cqh - 244px, 560px));
  display: grid;
  grid-template-columns: var(--board);
  justify-content: center;
  gap: 10px;
  padding: 10px 8px;
}
header { display: flex; align-items: center; gap: 8px; }
h1 { flex: 1; margin: 0; font-size: 22px; }

button {
  min-height: 38px;
  padding: 0 14px;
  border: 0;
  border-radius: 6px;
  background: var(--key);
  color: var(--fg);
  font: 600 15px system-ui, sans-serif;
  cursor: pointer;
  touch-action: manipulation;
  user-select: none;
  -webkit-user-select: none;
}
.cell:focus-visible, button:focus-visible { outline: 3px solid #4b8fe2; outline-offset: 1px; }
button:disabled, button[aria-disabled=true] { opacity: .45; cursor: default; }
button[aria-pressed=true] { background: var(--accent); color: #fff; }
@media (hover: hover) { button:not(:disabled, [aria-disabled=true]):hover { filter: brightness(.93); } }
.primary { background: var(--accent); color: #fff; }

.status { display: flex; justify-content: space-between; align-items: center; gap: 12px; font-size: 14px; }
.status span { color: var(--muted); }
.status b { font-variant-numeric: tabular-nums; }
.status button { min-height: 32px; font-size: 14px; }
.message { min-height: 20px; margin: 0; font-size: 15px; font-weight: 600; line-height: 20px; text-align: center; }

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: 0;
  overflow: hidden;
  clip-path: inset(50%);
}

.stage { position: relative; }
.board {
  display: grid;
  grid-template-rows: repeat(9, 1fr);
  aspect-ratio: 1;
  overflow: hidden;
  border: 2px solid var(--fg);
  border-radius: 8px;
  container-type: inline-size;
  user-select: none;
  -webkit-user-select: none;
}
.paused .board { border-color: var(--line); }
.paused .row { visibility: hidden; }
.resume { position: absolute; inset: 0; display: grid; place-content: center; justify-items: center; gap: 12px; }
.resume p { margin: 0; font-size: 18px; font-weight: 600; }

.row { display: grid; grid-template-columns: repeat(9, 1fr); min-height: 0; }
.row:not(:last-child) { border-bottom: 1px solid var(--line); }
.row:nth-child(3), .row:nth-child(6) { border-bottom: 2px solid var(--fg); }
.cell {
  display: grid;
  place-items: center;
  min-width: 0;
  min-height: 0;
  color: var(--entry);
  font-size: 7cqw;
  line-height: 1;
  cursor: pointer;
  touch-action: manipulation;
}
.cell:not(:last-child) { border-right: 1px solid var(--line); }
.cell:nth-child(3), .cell:nth-child(6) { border-right: 2px solid var(--fg); }
.digit { font-weight: 500; }
.given { color: var(--fg); }
.given .digit { font-weight: 700; }
.peer { background: var(--peer); }
.same { background: var(--same); }
.selected { background: var(--selected); outline: 2px solid var(--accent); outline-offset: -2px; }
.cell:focus-visible { outline: 3px solid var(--accent); outline-offset: -3px; }
/* Underlined too, so problems don't show by color alone */
.problem { color: var(--problem); }
.problem .digit { text-decoration: underline wavy; text-decoration-thickness: .06em; text-underline-offset: .1em; }
.notes {
  display: grid;
  grid-template: repeat(3, 1fr) / repeat(3, 1fr);
  place-items: center;
  width: 92%;
  height: 92%;
  color: var(--muted);
  font-size: 2.9cqw;
}
.notes i { font-style: normal; }
.notes .match { color: var(--entry); font-weight: 800; }

.controls { display: grid; gap: 10px; }
.tools { display: grid; grid-template-columns: repeat(5, 1fr); gap: 5px; }
.tools button { min-height: 40px; padding: 0; font-size: 14px; }
.digits { display: grid; grid-template-columns: repeat(9, 1fr); gap: 4px; }
.digits button { display: grid; place-content: center; gap: 2px; min-width: 0; height: 54px; padding: 0; font-size: 22px; line-height: 1; }
.digits small { color: var(--muted); font-size: 11px; font-weight: 500; }
.digits .done { opacity: .4; }

/* Wide or short boxes: controls beside the board */
@container (min-width: 800px) or ((orientation: landscape) and (max-height: 500px)) {
  .game {
    --board: max(240px, min(100cqw - 270px, 100cqh - 20px, 620px));
    grid-template: auto auto auto 1fr / var(--board) minmax(220px, 280px);
    gap: 10px 24px;
  }
  .stage { grid-area: 1 / 1 / 5 / 2; }
  .controls { align-content: start; }
  .digits { grid-template-columns: repeat(3, 1fr); gap: 6px; }
  .digits button { height: clamp(38px, 11cqh, 68px); }
  .tools { grid-template-columns: repeat(6, 1fr); gap: 6px; }
  .tools button { grid-column: span 2; }
  .tools button:nth-child(n+4) { grid-column: span 3; }
}
@container (min-width: 800px) and (min-height: 501px) {
  .game { padding-top: 20px; --board: min(100cqw - 300px, 100cqh - 40px, 620px); }
}
@container (orientation: landscape) and (max-height: 500px) {
  .game, .controls { gap: 6px 16px; }
  .digits button { height: 38px; grid-template-columns: auto auto; align-items: baseline; gap: 6px; }
  .tools button { min-height: 34px; }
}

/* The start screen. Every measure is of the box, so Play is in the same place in every game. */
.start {
  position: absolute;
  inset: 0;
  z-index: 2;
  overflow: hidden;
  background: var(--bg);
  color: var(--fg);
  text-align: center;
  user-select: none;
  -webkit-user-select: none;
}
.start canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.main { position: absolute; inset: 0; }
.main[inert] { visibility: hidden; } /* under a page that's open */
.top {
  position: absolute;
  inset: 0 12px auto;
  height: 50cqh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2.5cqh;
}
.start h1 { flex: none; font-size: min(12cqw, 14cqh); line-height: 1; }
.start h1 svg { display: block; fill: currentColor; }
.top p { margin: 0; font-size: clamp(13px, 2.6cqh, 17px); opacity: .85; }
.play {
  --height: clamp(46px, 10cqh, 60px);
  position: absolute;
  top: 53cqh;
  left: calc(50% - 100px);
  width: 200px;
  height: var(--height);
  background: var(--go, var(--accent));
  color: var(--on-go, #fff);
  font-size: clamp(20px, 4cqh, 26px);
}
/* From Play down to the links */
.under {
  position: absolute;
  inset: calc(53cqh + clamp(46px, 10cqh, 60px)) 8px calc(2.5cqh + 48px);
  display: flex;
  flex-wrap: wrap;
  align-content: flex-start;
  justify-content: center;
  gap: 6px;
  padding-top: 2cqh;
  overflow: auto;
}
.choices { display: contents; }
.under button { min-height: 44px; padding: 0 14px; }
.under [aria-pressed=true] { background: var(--go, var(--accent)); color: var(--on-go, #fff); }
.links { position: absolute; inset: auto 8px 2.5cqh; display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; }
.links button { min-height: 44px; padding: 0 12px; }
.sub {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 5cqh 16px;
  overflow: auto;
  background: var(--veil, var(--bg));
}
/* In the middle, or from the top if it's too long to fit */
.sub h2 { margin: auto 0 12px; font-size: 26px; }
.sub > p { max-width: 420px; margin: 0 0 16px; line-height: 1.5; white-space: pre-line; }
.sub .scores-panel { width: min(310px, 100%); }
.sub > button { flex: none; min-height: 44px; margin-bottom: auto; padding: 0 14px; }
@container (max-height: 400px) {
  .links { bottom: 4px; }
  .links button, .under button { min-height: 36px; }
  .under { bottom: 42px; gap: 4px; padding-top: 4px; }
}
@container (max-width: 340px) {
  .links { gap: 4px; }
  .links button { padding: 0 7px; font-size: 14px; }
}
.start { --key: color-mix(in srgb, var(--fg) 14%, var(--bg)); --veil: color-mix(in srgb, var(--bg) 88%, transparent); }
.start h1 svg { width: min(80cqw, 96cqh); }

/* Over the game only, dimming it, as the page around it stays in use */
dialog {
  position: absolute;
  inset: 0;
  z-index: 1;
  width: min(340px, calc(100% - 32px));
  height: fit-content;
  max-height: calc(100% - 20px);
  margin: auto;
  overflow: auto;
  box-shadow: 0 0 0 100vmax rgb(0 0 0 / .45);
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--bg);
  color: var(--fg);
}
h2 { margin: 0 0 12px; font-size: 20px; }
dialog p { margin: 0 0 14px; }
.totals { display: flex; justify-content: space-around; margin: 0 0 16px; text-align: center; }
.totals div { display: flex; flex-direction: column-reverse; }
.totals dt { font-size: 12px; }
.totals dd { margin: 0; font-size: 26px; font-weight: 700; }
.levels { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 8px; }
.levels button { min-height: 44px; }
.wide { display: block; width: 100%; }
.wide + .wide { margin-top: 8px; }

/* High scores */
.boards { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; margin-bottom: 12px; }
.boards button { padding: 0; font-size: 14px; }
.scores { margin-bottom: 16px; }
.scores p { margin-bottom: 10px; }
.scores form { display: flex; justify-content: center; gap: 8px; margin-bottom: 14px; }
.slots { --slot: 38px; width: calc(var(--slot) * 3); overflow: clip; border-radius: 6px; }
.slots:focus-within { outline: 3px solid #4b8fe2; outline-offset: 2px; }
.scores input {
  /* A letter in each slot. One slot wider than what shows, or the space after the last letter scrolls the first out of view. */
  display: block;
  width: calc(var(--slot) * 4);
  height: 44px;
  padding: 0 0 0 calc((var(--slot) - 4px - 1ch) / 2);
  border: 0;
  border-radius: 0;
  outline: none;
  background: linear-gradient(90deg, var(--key) calc(100% - 4px), transparent 0) 0 0 / var(--slot) 100%;
  color: var(--fg);
  font: 700 26px ui-monospace, monospace;
  letter-spacing: calc(var(--slot) - 1ch);
  text-transform: uppercase;
}
.tabs { display: flex; gap: 4px; margin-bottom: 8px; }
.tabs button { flex: 1; min-height: 32px; padding: 0 4px; font-size: 13px; background: none; }
.tabs [aria-pressed=true] { background: var(--key); color: var(--fg); }
.scores ol { margin: 0; padding: 0; list-style: none; counter-reset: place; font-variant-numeric: tabular-nums; }
.scores li { display: flex; gap: 10px; padding: 3px 8px; border-radius: 4px; counter-increment: place; }
.scores li::before { content: counter(place); width: 2ch; text-align: right; opacity: .6; }
.scores li span { flex: 1; text-align: left; }
.scores .new { background: var(--accent); color: #fff; }
.scores .none { justify-content: center; opacity: .6; }
.scores .none::before { content: none; }
`;

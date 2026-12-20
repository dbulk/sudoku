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
button[aria-disabled=true] { opacity: .45; cursor: default; }
button[aria-pressed=true] { background: var(--accent); color: #fff; }
@media (hover: hover) { button:not([aria-disabled=true]):hover { filter: brightness(.93); } }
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
.close { width: 100%; }
`;

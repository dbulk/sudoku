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
  display: block;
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
  /* As wide as the window allows once everything else has its height */
  --board: max(240px, min(100vw - 16px, 100vh - 244px, 560px));
  display: grid;
  grid-template-columns: var(--board);
  justify-content: center;
  gap: 10px;
  padding: 10px 8px;
}
@supports (height: 100dvh) {
  .game { --board: max(240px, min(100vw - 16px, 100dvh - 244px, 560px)); }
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

/* Wide or short windows: controls beside the board */
@media (min-width: 800px), (orientation: landscape) and (max-height: 500px) {
  .game {
    --board: max(240px, min(100vw - 270px, 100vh - 20px, 620px));
    grid-template: auto auto auto 1fr / var(--board) minmax(220px, 280px);
    gap: 10px 24px;
  }
  .stage { grid-area: 1 / 1 / 5 / 2; }
  .controls { align-content: start; }
  .digits { grid-template-columns: repeat(3, 1fr); gap: 6px; }
  .digits button { height: clamp(38px, 11vh, 68px); }
  .tools { grid-template-columns: repeat(6, 1fr); gap: 6px; }
  .tools button { grid-column: span 2; }
  .tools button:nth-child(n+4) { grid-column: span 3; }
}
@media (min-width: 800px) and (min-height: 501px) {
  .game { padding-top: 20px; --board: min(100vw - 300px, 100vh - 40px, 620px); }
}
@media (orientation: landscape) and (max-height: 500px) {
  .game, .controls { gap: 6px 16px; }
  .digits button { height: 38px; grid-template-columns: auto auto; align-items: baseline; gap: 6px; }
  .tools button { min-height: 34px; }
}

dialog {
  width: min(340px, calc(100vw - 32px));
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--bg);
  color: var(--fg);
}
dialog::backdrop { background: rgb(0 0 0 / .45); }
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

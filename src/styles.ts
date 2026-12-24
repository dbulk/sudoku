import { baseStyles, dialogStyles, scoreStyles, startStyles } from '@dbulk/game-shell';

const styles = `
:host {
  --muted: #4d5256;
  --line: #bcc1c6;
  --entry: #174a8c;
  --peer: #eef2f7;
  --same: #cfe0f5;
  --selected: #b3d1f4;
  --problem: #b3261e;
  --win: #8fd19a;
}
@media (prefers-color-scheme: dark) {
  :host {
    --muted: #b4b9bd;
    --line: #4a4e52;
    --entry: #9cc6ff;
    --peer: #24282d;
    --same: #29405c;
    --selected: #315378;
    --problem: #ffa299;
    --win: #2f7a3c;
  }
}

.game {
  /* As wide as the box allows once everything else has its height */
  --board: max(calc(240 * var(--px)), min(100cqw - calc(16 * var(--px)), 100cqh - calc(244 * var(--px))));
  display: grid;
  grid-template-columns: var(--board);
  justify-content: center;
  gap: calc(10 * var(--px));
  padding: calc(10 * var(--px)) calc(8 * var(--px));
}

.cell:focus-visible, button:focus-visible { outline: 3px solid #4b8fe2; outline-offset: 1px; }
button[aria-pressed=true] { background: var(--accent); color: #fff; }

/* Struck through when it's off. On is how it usually is, so it doesn't stand out. */
button.music { min-width: calc(38 * var(--px)); padding: 0; font-size: calc(20 * var(--px)); }
button.music[aria-pressed=true] { background: var(--key); color: var(--fg); }
button.music[aria-pressed=false] { background: linear-gradient(to top right, transparent 47%, var(--fg) 47% 53%, transparent 53%) center / calc(24 * var(--px)) calc(24 * var(--px)) no-repeat var(--key); }
@container (max-width: 860px) {
  header { gap: calc(6 * var(--px)); }
  header button:not(.music) { padding: 0 calc(7 * var(--px)); font-size: calc(14 * var(--px)); }
}
@container (max-width: 660px) and (orientation: landscape) and (max-height: 500px) {
  h1 { font-size: calc(18 * var(--px)); }
}

.status { display: flex; justify-content: space-between; align-items: center; gap: calc(12 * var(--px)); font-size: calc(14 * var(--px)); }
.status span { color: var(--muted); }
.status b { font-variant-numeric: tabular-nums; }
.status button { min-height: calc(32 * var(--px)); font-size: calc(14 * var(--px)); }
.message { min-height: calc(20 * var(--px)); margin: 0; font-size: calc(15 * var(--px)); font-weight: 600; line-height: calc(20 * var(--px)); text-align: center; }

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
  border-radius: calc(8 * var(--px));
  container-type: inline-size;
  user-select: none;
  -webkit-user-select: none;
}
/* The clock is stopped, so there's nothing to solve from: no digits, nor highlights of those that match */
.paused .cell { background: none; outline: none; }
.paused .cell > * { visibility: hidden; }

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

.controls { display: grid; gap: calc(10 * var(--px)); }
.tools { display: grid; grid-template-columns: repeat(5, 1fr); gap: calc(5 * var(--px)); }
.tools button { min-height: calc(40 * var(--px)); padding: 0; font-size: calc(14 * var(--px)); }
.digits { display: grid; grid-template-columns: repeat(9, 1fr); gap: calc(4 * var(--px)); }
.digits button { display: grid; place-content: center; gap: 2px; min-width: 0; height: calc(54 * var(--px)); padding: 0; font-size: calc(22 * var(--px)); line-height: 1; }
.digits small { color: var(--muted); font-size: calc(11 * var(--px)); font-weight: 500; }
.digits .done { opacity: .4; }

/* Wide or short boxes: controls beside the board */
@container (min-width: 800px) or ((orientation: landscape) and (max-height: 500px)) {
  .game {
    --board: max(calc(240 * var(--px)), min(100cqw - calc(270 * var(--px)), 100cqh - calc(20 * var(--px))));
    grid-template: auto auto auto 1fr / var(--board) minmax(calc(220 * var(--px)), calc(280 * var(--px)));
    gap: calc(10 * var(--px)) calc(24 * var(--px));
  }
  .stage { grid-area: 1 / 1 / 5 / 2; }
  .controls { align-content: start; }
  .digits { grid-template-columns: repeat(3, 1fr); gap: calc(6 * var(--px)); }
  .digits button { height: clamp(calc(38 * var(--px)), 11cqh, calc(68 * var(--px))); }
  .tools { grid-template-columns: repeat(6, 1fr); gap: calc(6 * var(--px)); }
  .tools button { grid-column: span 2; }
  .tools button:nth-child(n+4) { grid-column: span 3; }
}
@container (min-width: 800px) and (min-height: 501px) {
  .game { padding-top: calc(20 * var(--px)); --board: min(100cqw - calc(320 * var(--px)), 100cqh - calc(40 * var(--px))); }
}
@container (orientation: landscape) and (max-height: 500px) {
  .game, .controls { gap: calc(6 * var(--px)) calc(16 * var(--px)); }
  .digits button { height: calc(38 * var(--px)); grid-template-columns: auto auto; align-items: baseline; gap: calc(6 * var(--px)); }
  .tools button { min-height: calc(34 * var(--px)); }
}

.sub .scores-panel { width: min(calc(310 * var(--px)), 100%); }
.start { --key: color-mix(in srgb, var(--fg) 14%, var(--bg)); --veil: color-mix(in srgb, var(--bg) 88%, transparent); }
.start h1 svg { width: min(80cqw, 96cqh); }

/* A panel, unlike the pause screen */
dialog.panel {
  --fg: inherit;
  --key: inherit;
  width: min(calc(340 * var(--px)), calc(100% - calc(32 * var(--px))));
  border: 1px solid var(--line);
  border-radius: calc(12 * var(--px));
  background: var(--bg);
  box-shadow: 0 0 0 100vmax rgb(0 0 0 / .45);
  text-align: start;
}
dialog.panel > button { margin-left: 0; }
dialog.panel h2 { margin: 0 0 calc(12 * var(--px)); font-size: calc(20 * var(--px)); }
dialog:where(.panel) p { margin: 0 0 calc(14 * var(--px)); line-height: normal; }
.totals { display: flex; justify-content: space-around; margin: 0 0 calc(16 * var(--px)); text-align: center; }
.totals div { display: flex; flex-direction: column-reverse; }
.totals dt { font-size: calc(12 * var(--px)); }
.totals dd { margin: 0; font-size: calc(26 * var(--px)); font-weight: 700; }
.levels { display: grid; grid-template-columns: 1fr 1fr; gap: calc(8 * var(--px)); margin-bottom: calc(8 * var(--px)); }
.levels button { min-height: calc(44 * var(--px)); }
.wide { display: block; width: 100%; }
.wide + .wide { margin-top: calc(8 * var(--px)); }

/* High scores */
.boards { display: grid; grid-template-columns: repeat(4, 1fr); gap: calc(4 * var(--px)); margin-bottom: calc(12 * var(--px)); }
.boards button { padding: 0; font-size: calc(14 * var(--px)); }
`;

export default baseStyles + dialogStyles + startStyles + scoreStyles + styles;

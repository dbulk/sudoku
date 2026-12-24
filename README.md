# Sudoku

Number puzzles, from easy to expert.

![Sudoku](screenshot.webp)

## Put it on your site

Unzip the [latest release](https://github.com/dbulk/sudoku/releases/latest) into a folder on your site, load its script, and put the game where you want it:

```html
<script type="module" src="/sudoku/sudoku.js"></script>
<sudoku-game style="height: 700px"></sudoku-game>
```

It fills the box it's given, so give it a height, and follows the light or dark setting. The `index.html` in the folder plays it on a page of its own. `icon.svg` and `apple-touch-icon.png` are the game's icons, for your pages to use. The game in progress is kept in `localStorage` as `sudoku:game`, the player's ten best scores at each difficulty as `sudoku:mine:easy` and so on, and the initials last entered as `sudoku:initials`.

## Your name or logo

Set `byline`, `byline-logo` or both, and the start screen shows them under the game's name. With `byline-logo-dark` too, it shows whichever logo suits its background:

```html
<sudoku-game byline="by Us" byline-logo="/logo.svg"></sudoku-game>
```

## Public high scores

The game always shows the player's own best scores. To show everyone's too, set the element's `scores` property, once the element is defined, to an object of your own with:

- `start()`, called at the first move of each game, whether new or resumed
- `top(board)`, which resolves to `{ week, all }`, each a list of up to ten `{ initials, score }`, highest first
- `submit(board, initials, score)`, which resolves to the same with the score in it. Reject with an error named `InitialsError` to ask for other initials.

The boards are `easy`, `medium`, `hard` and `expert`. `scores.json` in the release gives the highest score there can be on each, so you can turn down unbelievable ones.

## Development

`npm install`, then `npm start` to play it, `npm test` and `npm run lint` to check it, and `npm run build` to write it to `dist/`. Pushing a version tag publishes a release.

## License

[MIT](LICENSE)

The logo's lettering is from Rubik One by Hubert and Fischer, under the SIL Open Font License.

# Sudoku

Number puzzles, from easy to expert.

![Sudoku](screenshot.webp)

## Put it on your site

Unzip the [latest release](https://github.com/dbulk/sudoku/releases/latest) into a folder on your site, load its script, and put the game where you want it:

```html
<script type="module" src="/sudoku/sudoku.js"></script>
<sudoku-game style="height: 700px"></sudoku-game>
```

It fills the box it's given, so give it a height, and follows the light or dark setting. The `index.html` in the folder plays it on a page of its own. The game in progress is kept in `localStorage` as `sudoku:game`.

## Development

`npm install`, then `npm start` to play it, `npm test` and `npm run lint` to check it, and `npm run build` to write it to `dist/`. Pushing a version tag publishes a release.

## License

[MIT](LICENSE)

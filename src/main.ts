// Placeholder until the board is built
class SudokuGame extends HTMLElement {
  constructor () {
    super();
    const title = document.createElement('h1');
    title.textContent = 'Sudoku';
    this.attachShadow({ mode: 'open' }).append(title);
  }
}

customElements.define('sudoku-game', SudokuGame);

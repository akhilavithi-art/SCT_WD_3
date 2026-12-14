/* =========================================================
   Tic-Tac-Toe | SkillCraft Technology (Task 03)
   Sections:
   1. Constants & state     5. Computer player (AI)
   2. DOM references        6. UI helpers
   3. Board setup           7. Event listeners
   4. Game logic            8. Start
   ========================================================= */

// ---------- 1. Constants & state ----------
const HUMAN = "X";
const COMPUTER = "O";

// All 8 ways to win: 3 rows, 3 columns, 2 diagonals
const WIN_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

const state = {
  board: Array(9).fill(""),   // "" | "X" | "O"
  current: "X",
  isOver: false,
  isLocked: false,            // true while the computer is "thinking"
  vsComputer: false,
  level: "hard",              // "easy" | "hard"
  scores: { X: 0, O: 0, D: 0 },
};

// ---------- 2. DOM references ----------
const $ = (id) => document.getElementById(id);

const boardEl   = $("board");
const statusEl  = $("status");
const chipX     = $("chip-x");
const chipO     = $("chip-o");
const levelGroup = $("level-group");

// ---------- 3. Board setup ----------
function createBoard() {
  boardEl.innerHTML = "";
  for (let i = 0; i < 9; i++) {
    const cell = document.createElement("button");
    cell.className = "cell";
    cell.addEventListener("click", () => handleCellClick(i));
    boardEl.appendChild(cell);
  }
}

// Redraw every cell from state.board
function render() {
  [...boardEl.children].forEach((cell, i) => {
    const mark = state.board[i];
    const pos = `Row ${Math.floor(i / 3) + 1}, column ${(i % 3) + 1}`;

    cell.className = "cell" + (mark ? " " + mark : "");
    cell.disabled = mark !== "" || state.isOver || state.isLocked;
    cell.setAttribute("aria-label", mark ? `${pos}: ${mark}` : `${pos}: empty`);
  });

  chipX.classList.toggle("active", !state.isOver && state.current === "X");
  chipO.classList.toggle("active", !state.isOver && state.current === "O");
}

// ---------- 4. Game logic ----------
function handleCellClick(index) {
  if (state.board[index] || state.isOver || state.isLocked) return;

  playMove(index);

  // Computer replies after a short delay so it feels natural
  if (state.vsComputer && !state.isOver && state.current === COMPUTER) {
    state.isLocked = true;
    render();
    setTimeout(() => {
      state.isLocked = false;
      playMove(getComputerMove());
    }, 450);
  }
}

function playMove(index) {
  const player = state.current;
  state.board[index] = player;

  const winLine = getWinLine(state.board, player);

  if (winLine) {
    endGame(player, winLine);
  } else if (state.board.every(Boolean)) {
    endGame("D");
  } else {
    state.current = player === "X" ? "O" : "X";
    setStatus(turnMessage());
    render();
  }
}

function endGame(result, winLine = []) {
  state.isOver = true;
  state.scores[result]++;
  render();

  winLine.forEach((i) => boardEl.children[i].classList.add("win"));

  if (result === "D") {
    setStatus("It's a draw!");
  } else if (state.vsComputer) {
    setStatus(result === HUMAN ? "You win!" : "Computer wins!");
  } else {
    setStatus(`Player ${result} wins!`);
  }
  updateScores();
}

// Returns the winning line (array of 3 indexes) or null
function getWinLine(board, player) {
  return WIN_LINES.find((line) => line.every((i) => board[i] === player)) || null;
}

function turnMessage() {
  if (state.vsComputer) {
    return state.current === HUMAN ? "Your turn" : "Computer is thinking...";
  }
  return `Player ${state.current}'s turn`;
}

// ---------- 5. Computer player (AI) ----------
function getComputerMove() {
  const empty = state.board.map((v, i) => (v === "" ? i : null)).filter((i) => i !== null);

  // Easy: sometimes plays randomly, sometimes smart
  if (state.level === "easy" && Math.random() < 0.6) {
    return empty[Math.floor(Math.random() * empty.length)];
  }
  // Hard: Minimax algorithm (never loses)
  return bestMove(state.board.slice());
}

function bestMove(board) {
  let best = -Infinity;
  let move = null;

  board.forEach((cell, i) => {
    if (cell !== "") return;
    board[i] = COMPUTER;
    const score = minimax(board, false);
    board[i] = "";
    if (score > best) { best = score; move = i; }
  });
  return move;
}

// Tries every possible future game and scores it:
// +10 computer wins, -10 human wins, 0 draw (earlier wins score higher)
function minimax(board, isComputerTurn, depth = 0) {
  if (getWinLine(board, COMPUTER)) return 10 - depth;
  if (getWinLine(board, HUMAN))    return depth - 10;
  if (board.every(Boolean))        return 0;

  const player = isComputerTurn ? COMPUTER : HUMAN;
  const scores = [];

  board.forEach((cell, i) => {
    if (cell !== "") return;
    board[i] = player;
    scores.push(minimax(board, !isComputerTurn, depth + 1));
    board[i] = "";
  });

  return isComputerTurn ? Math.max(...scores) : Math.min(...scores);
}

// ---------- 6. UI helpers ----------
function setStatus(message) {
  statusEl.textContent = message;
}

function updateScores() {
  $("score-x").textContent = state.scores.X;
  $("score-o").textContent = state.scores.O;
  $("score-d").textContent = state.scores.D;
}

function updateLabels() {
  $("label-x").textContent = state.vsComputer ? "You (X)" : "Player X";
  $("label-o").textContent = state.vsComputer ? "Computer (O)" : "Player O";
}

function newGame() {
  state.board = Array(9).fill("");
  state.current = "X";
  state.isOver = false;
  state.isLocked = false;
  setStatus(turnMessage());
  render();
}

function resetScores() {
  state.scores = { X: 0, O: 0, D: 0 };
  updateScores();
}

function setPressed(activeBtn, otherBtn) {
  activeBtn.classList.add("active");
  activeBtn.setAttribute("aria-pressed", "true");
  otherBtn.classList.remove("active");
  otherBtn.setAttribute("aria-pressed", "false");
}

function setMode(vsComputer) {
  state.vsComputer = vsComputer;
  setPressed(vsComputer ? $("mode-pvc") : $("mode-pvp"),
             vsComputer ? $("mode-pvp") : $("mode-pvc"));
  levelGroup.hidden = !vsComputer;
  updateLabels();
  resetScores();
  newGame();
}

function setLevel(level) {
  state.level = level;
  setPressed(level === "easy" ? $("level-easy") : $("level-hard"),
             level === "easy" ? $("level-hard") : $("level-easy"));
  resetScores();
  newGame();
}

// ---------- 7. Event listeners ----------
$("mode-pvp").addEventListener("click", () => setMode(false));
$("mode-pvc").addEventListener("click", () => setMode(true));
$("level-easy").addEventListener("click", () => setLevel("easy"));
$("level-hard").addEventListener("click", () => setLevel("hard"));
$("btn-new").addEventListener("click", newGame);
$("btn-reset").addEventListener("click", () => { resetScores(); newGame(); });

// ---------- 8. Start ----------
createBoard();
updateLabels();
newGame();
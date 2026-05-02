// Tic Tac Toe - Human vs AI (Minimax with Difficulty Levels)
// - Modern interactive game
// - Symbol and difficulty selection
// - Minimax AI with varying difficulty
// - Score tracking across sessions

const HUMAN = 'X';
const AI = 'O';
const EMPTY = '';

let board = Array(9).fill(EMPTY);
let humanPlayer = 'X';
let aiPlayer = 'O';
let currentPlayer = null;
let gameActive = false;
let difficulty = 'medium';

// Persistent stats
let stats = {
  wins: localStorage.getItem('ttt_wins') ? parseInt(localStorage.getItem('ttt_wins')) : 0,
  losses: localStorage.getItem('ttt_losses') ? parseInt(localStorage.getItem('ttt_losses')) : 0,
  draws: localStorage.getItem('ttt_draws') ? parseInt(localStorage.getItem('ttt_draws')) : 0
};

const boardEl = document.getElementById('board');
const statusEl = document.getElementById('status');
const startBtn = document.getElementById('startBtn');
const restartBtn = document.getElementById('restartBtn');
const winsEl = document.getElementById('wins');
const lossesEl = document.getElementById('losses');
const drawsEl = document.getElementById('draws');
const difficultySelect = document.getElementById('difficultySelect');

// Initialize stats display
function updateStatsDisplay() {
  winsEl.textContent = stats.wins;
  lossesEl.textContent = stats.losses;
  drawsEl.textContent = stats.draws;
}

// Create 9 cell elements
function createBoardUI() {
  boardEl.innerHTML = '';
  for (let i = 0; i < 9; i++) {
    const cell = document.createElement('div');
    cell.className = 'cell';
    cell.dataset.index = i;
    cell.addEventListener('click', onCellClick);
    boardEl.appendChild(cell);
  }
}

// Render the board array to the UI
function renderBoard() {
  for (let i = 0; i < 9; i++) {
    const cell = boardEl.children[i];
    cell.textContent = board[i];
    if (board[i] !== EMPTY || !gameActive) {
      cell.classList.add('disabled');
    } else {
      cell.classList.remove('disabled');
    }
  }
}

// Check winner: return 'X' or 'O', or null
function checkWinner(bd) {
  const wins = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
  ];
  for (const [a,b,c] of wins) {
    if (bd[a] && bd[a] === bd[b] && bd[a] === bd[c]) return bd[a];
  }
  return null;
}

function isBoardFull(bd) {
  return bd.every(cell => cell !== EMPTY);
}

// Get available moves
function getAvailableMoves(bd) {
  return bd.map((cell, idx) => cell === EMPTY ? idx : null).filter(i => i !== null);
}

// Minimax algorithm with difficulty weighting
function minimax(bd, depth, isMaximizing, maxDepth) {
  const winner = checkWinner(bd);
  if (winner === aiPlayer) return 10 - depth;
  if (winner === humanPlayer) return depth - 10;
  if (isBoardFull(bd)) return 0;

  // Difficulty modifier: Easy stops early, Medium is standard, Hard goes deep
  if (difficulty === 'easy' && depth > 2) {
    return heuristic(bd);
  }

  if (isMaximizing) {
    let best = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (bd[i] === EMPTY) {
        bd[i] = aiPlayer;
        const score = minimax(bd, depth + 1, false, maxDepth);
        bd[i] = EMPTY;
        best = Math.max(best, score);
      }
    }
    return best;
  } else {
    let best = Infinity;
    for (let i = 0; i < 9; i++) {
      if (bd[i] === EMPTY) {
        bd[i] = humanPlayer;
        const score = minimax(bd, depth + 1, true, maxDepth);
        bd[i] = EMPTY;
        best = Math.min(best, score);
      }
    }
    return best;
  }
}

// Simple heuristic for easy mode
function heuristic(bd) {
  let score = 0;
  const wins = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
  ];
  
  for (const [a,b,c] of wins) {
    const line = [bd[a], bd[b], bd[c]];
    const aiCount = line.filter(v => v === aiPlayer).length;
    const humanCount = line.filter(v => v === humanPlayer).length;
    
    if (aiCount === 2 && humanCount === 0) score += 10;
    if (humanCount === 2 && aiCount === 0) score -= 10;
    if (aiCount === 1 && humanCount === 0) score += 1;
    if (humanCount === 1 && aiCount === 0) score -= 1;
  }
  
  return score;
}

// Return best move index for AI
function findBestMove() {
  let bestScore = -Infinity;
  let move = -1;
  let moves = getAvailableMoves(board);
  
  // Easy mode: occasionally pick random move
  if (difficulty === 'easy' && Math.random() < 0.3) {
    return moves[Math.floor(Math.random() * moves.length)];
  }

  for (let i of moves) {
    board[i] = aiPlayer;
    const score = minimax(board, 0, false, 9);
    board[i] = EMPTY;
    if (score > bestScore) {
      bestScore = score;
      move = i;
    }
  }
  return move;
}

function aiTurn() {
  statusEl.textContent = "🤖 Computer is thinking...";
  setTimeout(() => {
    const move = findBestMove();
    if (move !== -1) {
      board[move] = aiPlayer;
    }
    afterMove();
  }, 500);
}

function humanTurn(index) {
  if (!gameActive) return;
  if (board[index] !== EMPTY) return;
  board[index] = humanPlayer;
  afterMove();
}

function afterMove() {
  renderBoard();
  const winner = checkWinner(board);
  if (winner) {
    gameActive = false;
    if (winner === humanPlayer) {
      statusEl.textContent = '🎉 You win!';
      stats.wins++;
    } else {
      statusEl.textContent = '🤖 Computer wins.';
      stats.losses++;
    }
    updateStats();
    restartBtn.disabled = false;
    return;
  }
  if (isBoardFull(board)) {
    gameActive = false;
    statusEl.textContent = "🤝 It's a draw!";
    stats.draws++;
    updateStats();
    restartBtn.disabled = false;
    return;
  }

  if (currentPlayer === humanPlayer) {
    currentPlayer = aiPlayer;
    aiTurn();
  } else {
    currentPlayer = humanPlayer;
    statusEl.textContent = "👤 Your turn.";
  }
}

function onCellClick(e) {
  const idx = Number(e.currentTarget.dataset.index);
  if (!gameActive) return;
  if (board[idx] !== EMPTY) return;
  if (currentPlayer !== humanPlayer) return;
  humanTurn(idx);
}

function startGame() {
  board = Array(9).fill(EMPTY);
  
  // Get selected player symbol
  const selectedPlayer = document.querySelector('input[name="player"]:checked').value;
  humanPlayer = selectedPlayer;
  aiPlayer = humanPlayer === 'X' ? 'O' : 'X';
  difficulty = difficultySelect.value;
  
  currentPlayer = 'X'; // X always starts
  gameActive = true;
  restartBtn.disabled = true;
  renderBoard();

  if (currentPlayer === aiPlayer) {
    currentPlayer = aiPlayer;
    aiTurn();
  } else {
    statusEl.textContent = '👤 Your turn.';
  }
}

function restartGame() {
  startGame();
}

function updateStats() {
  updateStatsDisplay();
  localStorage.setItem('ttt_wins', stats.wins);
  localStorage.setItem('ttt_losses', stats.losses);
  localStorage.setItem('ttt_draws', stats.draws);
}

// Initialize
createBoardUI();
renderBoard();
updateStatsDisplay();
startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', restartGame);

// Keyboard shortcut: R to restart when game is over
window.addEventListener('keydown', (e) => {
  if (e.key.toLowerCase() === 'r' && !gameActive) {
    restartGame();
  }
});

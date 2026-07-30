// Winning index triplets on the 3x3 board
const WIN_CONDITIONS = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
    [0, 4, 8], [2, 4, 6]             // Diagonals
];

// Game state
let currentPlayer = 'X';
let gameBoard = ['', '', '', '', '', '', '', '', ''];
let roundOver = false;
let scores = { X: 0, O: 0, draw: 0 };

// Interface elements
let cells;
let statusEl;
let scoreEls;
let scoreCards;

// Render the status line with the active player's mark coloured
function setStatus(html) {
    statusEl.innerHTML = html;
}

function markup(player) {
    return `<span class="status__mark status__mark--${player.toLowerCase()}">${player}</span>`;
}

// Highlight the score card of whoever is on turn
function updateTurnHighlight() {
    scoreCards.X.classList.toggle('score--active', !roundOver && currentPlayer === 'X');
    scoreCards.O.classList.toggle('score--active', !roundOver && currentPlayer === 'O');
}

function updateScoreboard() {
    scoreEls.X.innerText = scores.X;
    scoreEls.O.innerText = scores.O;
    scoreEls.draw.innerText = scores.draw;
}

// Returns the winning triplet, or null when there is no winner yet
function findWinningLine() {
    for (const [a, b, c] of WIN_CONDITIONS) {
        if (gameBoard[a] !== '' && gameBoard[a] === gameBoard[b] && gameBoard[a] === gameBoard[c]) {
            return [a, b, c];
        }
    }
    return null;
}

// Function to handle a player's move
function playerMove(cellIndex) {
    if (roundOver || gameBoard[cellIndex] !== '') {
        return;
    }

    gameBoard[cellIndex] = currentPlayer;

    const cell = cells[cellIndex];
    cell.innerText = currentPlayer;
    cell.classList.add(`cell--${currentPlayer.toLowerCase()}`, 'cell--placed');
    cell.disabled = true;
    cell.setAttribute('aria-label', `${cell.getAttribute('aria-label').split(',').slice(0, 2).join(',')}, ${currentPlayer}`);

    const winningLine = findWinningLine();

    if (winningLine) {
        roundOver = true;
        scores[currentPlayer] += 1;
        updateScoreboard();
        winningLine.forEach(index => cells[index].classList.add('cell--win'));
        cells.forEach(button => { button.disabled = true; });
        setStatus(`${markup(currentPlayer)} wins the round!`);
    } else if (gameBoard.every(value => value !== '')) {
        roundOver = true;
        scores.draw += 1;
        updateScoreboard();
        setStatus("It's a draw — nobody gets this one");
    } else {
        currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
        setStatus(`${markup(currentPlayer)}, your turn`);
    }

    updateTurnHighlight();
}

// Clear the board for a new round; the loser of nothing always starts as X
function resetGame() {
    currentPlayer = 'X';
    gameBoard = ['', '', '', '', '', '', '', '', ''];
    roundOver = false;

    cells.forEach((cell, index) => {
        cell.innerText = '';
        cell.disabled = false;
        cell.classList.remove('cell--x', 'cell--o', 'cell--win', 'cell--placed');
        const row = Math.floor(index / 3) + 1;
        const column = (index % 3) + 1;
        cell.setAttribute('aria-label', `Row ${row}, column ${column}`);
    });

    setStatus(`Player ${markup('X')} starts`);
    updateTurnHighlight();
}

// Clear the running tally as well as the board
function resetScores() {
    scores = { X: 0, O: 0, draw: 0 };
    updateScoreboard();
    resetGame();
}

document.addEventListener('DOMContentLoaded', function () {
    cells = Array.from(document.querySelectorAll('.cell'));
    statusEl = document.getElementById('status');
    scoreEls = {
        X: document.getElementById('scoreX'),
        O: document.getElementById('scoreO'),
        draw: document.getElementById('scoreDraw')
    };
    scoreCards = {
        X: document.getElementById('scoreCardX'),
        O: document.getElementById('scoreCardO')
    };

    cells.forEach(cell => {
        cell.addEventListener('click', function () {
            playerMove(Number(cell.dataset.index));
        });
    });

    document.getElementById('newRound').addEventListener('click', resetGame);
    document.getElementById('resetScores').addEventListener('click', resetScores);

    updateScoreboard();
    resetGame();
});

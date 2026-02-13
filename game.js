/* DOM Elements */
const boardElement = document.getElementById('board');
const cells = document.querySelectorAll('.cell');
const statusText = document.getElementById('status-text');
const restartBtn = document.getElementById('restart-btn');
const newGameBtn = document.getElementById('new-game-btn');
const undoBtn = document.getElementById('undo-btn');
const themeBtns = document.querySelectorAll('.theme-btn');
const diffBtns = document.querySelectorAll('.diff-btn');
const modeBtns = document.querySelectorAll('.mode-btn'); // New
const diffSelector = document.getElementById('difficulty-selector'); // New
const aiPanelContent = document.querySelector('.ai-panel'); // To hide/show content

const aiMessage = document.getElementById('ai-message');
const aiConfidenceBar = document.getElementById('ai-confidence');
const aiConfidenceText = document.getElementById('ai-confidence-text');
const resultMessage = document.getElementById('result-message');
const winnerText = document.getElementById('winner-text');

/* State */
let gameState = ["", "", "", "", "", "", "", "", ""];
let gameActive = true;
let currentPlayer = "X";
let history = [];
let stats = { wins: 0, losses: 0, draws: 0, streak: 0 };
let difficulty = "easy";
let gameMode = "PvAI"; // PvAI or PvP

/* Winning Conditions */
const winningConditions = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
];

/* Initialization */
function init() {
    loadStats();
    updateUIStats();
    updateAiMessage("Let's play! Good luck.");
    cells.forEach(cell => cell.addEventListener('click', handleCellClick));
    restartBtn.addEventListener('click', restartGame);
    newGameBtn.addEventListener('click', startNewGame);
    undoBtn.addEventListener('click', undoMove);

    // Theme Switcher
    themeBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const theme = btn.getAttribute('data-theme');
            document.body.setAttribute('data-theme', theme);
            themeBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });

    // Difficulty Switcher
    diffBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            difficulty = btn.getAttribute('data-diff');
            diffBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            updateAiMessage(`Difficulty set to ${difficulty.toUpperCase()}`);
            restartGame();
        });
    });

    // Game Mode Switcher
    modeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const mode = btn.getAttribute('data-mode');
            setGameMode(mode);
            modeBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });

    document.getElementById('reset-stats-btn').addEventListener('click', resetStats);
}

function setGameMode(mode) {
    gameMode = mode;
    startNewGame();

    // UI Updates
    const playerOInfo = document.getElementById('player-o-info');
    const aiPanel = document.querySelector('.ai-panel');

    if (gameMode === 'PvP') {
        playerOInfo.querySelector('.player-name').textContent = "Player 2 (O)";
        playerOInfo.querySelector('.avatar').innerHTML = '<i class="fa-solid fa-user"></i>';
        diffSelector.style.display = 'none';

        // Optional: Hide AI panel or change its content
        aiPanel.style.opacity = '0.5';
        aiPanel.style.pointerEvents = 'none';
        updateAiMessage("PvP Mode Active");
    } else {
        playerOInfo.querySelector('.player-name').textContent = "AI (O)";
        playerOInfo.querySelector('.avatar').innerHTML = '<i class="fa-solid fa-robot"></i>';
        diffSelector.style.display = 'block';

        aiPanel.style.opacity = '1';
        aiPanel.style.pointerEvents = 'auto';
        updateAiMessage("Let's play against AI!");
    }
}

/* Game Logic */
function handleCellClick(e) {
    const clickedCell = e.target;
    const clickedCellIndex = parseInt(clickedCell.getAttribute('data-index'));

    if (gameState[clickedCellIndex] !== "" || !gameActive) {
        return;
    }

    // In PvAI, block player from clicking if logic says it's O's turn (though usually instant)
    if (gameMode === 'PvAI' && currentPlayer === "O") return;

    makeMove(clickedCellIndex, currentPlayer);

    if (gameActive && gameMode === 'PvAI' && currentPlayer === 'O') {
        setTimeout(makeAiMove, 600);
    }
}

function makeMove(index, player) {
    gameState[index] = player;
    history.push([...gameState]);

    const cell = document.querySelector(`.cell[data-index='${index}']`);
    cell.classList.add(player.toLowerCase());

    checkResult();

    if (gameActive) {
        // Toggle Player
        currentPlayer = currentPlayer === "X" ? "O" : "X";
        updateActivePlayerUI();
        undoBtn.disabled = history.length === 0;

        // In PvP, we might want to update prediction for both? 
        // Or keep it simple and just update whenever a move is made
        updatePrediction();

        // Removed redundant AI trigger here. 
        // handleCellClick already triggers it via setTimeout for better UX pacing.
    }
}

function makeAiMove() {
    if (!gameActive || gameMode !== 'PvAI') return;

    console.log("AI Thinking...");
    updateAiMessage("Thinking...");

    let moveIndex;
    if (difficulty === "easy") {
        moveIndex = getRandomMove();
    } else if (difficulty === "medium") {
        moveIndex = Math.random() > 0.5 ? getBestMove() : getRandomMove();
    } else {
        moveIndex = getBestMove();
    }

    if (moveIndex !== undefined) {
        makeMove(moveIndex, "O");
        updateAiMessage(getRandomTaunt());
    }
}

function getRandomMove() {
    const avail = gameState.map((v, i) => v === "" ? i : null).filter(v => v !== null);
    return avail[Math.floor(Math.random() * avail.length)];
}

function getBestMove() {
    return minimax([...gameState], "O").index;
}

/* Minimax Algorithm */
function minimax(newBoard, player) {
    const availSpots = newBoard.map((val, idx) => val === "" ? idx : null).filter(val => val !== null);

    if (checkWin(newBoard, "X")) return { score: -10 };
    if (checkWin(newBoard, "O")) return { score: 10 };
    if (availSpots.length === 0) return { score: 0 };

    const moves = [];
    for (let i = 0; i < availSpots.length; i++) {
        const move = {};
        move.index = availSpots[i];
        newBoard[availSpots[i]] = player;

        if (player === "O") {
            move.score = minimax(newBoard, "X").score;
        } else {
            move.score = minimax(newBoard, "O").score;
        }

        newBoard[availSpots[i]] = "";
        moves.push(move);
    }

    let bestMove;
    if (player === "O") {
        let bestScore = -10000;
        for (let i = 0; i < moves.length; i++) {
            if (moves[i].score > bestScore) {
                bestScore = moves[i].score;
                bestMove = i;
            }
        }
    } else {
        let bestScore = 10000;
        for (let i = 0; i < moves.length; i++) {
            if (moves[i].score < bestScore) {
                bestScore = moves[i].score;
                bestMove = i;
            }
        }
    }
    return moves[bestMove];
}

function checkWin(board, player) {
    return winningConditions.some(condition => {
        return condition.every(index => board[index] === player);
    });
}

function checkResult() {
    let roundWon = false;
    let winner = null;
    let winningLine = [];

    for (let i = 0; i < winningConditions.length; i++) {
        const [a, b, c] = winningConditions[i];
        if (gameState[a] && gameState[a] === gameState[b] && gameState[a] === gameState[c]) {
            roundWon = true;
            winner = gameState[a];
            winningLine = [a, b, c];
            break;
        }
    }

    if (roundWon) {
        console.log("Game Over: Winner is " + winner);
        console.log("Winning Line:", winningLine);
        console.log("GameState at win:", JSON.stringify(gameState));
        endGame(winner, winningLine);
        return;
    }

    if (!gameState.includes("")) {
        console.log("Game Over: Draw");
        console.log("GameState at draw:", JSON.stringify(gameState));
        endGame("Draw");
    }
}

function endGame(winner, winningLine = []) {
    gameActive = false;

    // Highlight winning cells
    if (winningLine.length > 0) {
        winningLine.forEach(index => {
            const cell = document.querySelector(`.cell[data-index='${index}']`);
            cell.classList.add('winner-highlight');
        });
    }

    // Logic handles names generically, but messages might need tweaking for PvP
    if (winner === "X") {
        stats.wins++;
        stats.streak++;
        winnerText.textContent = gameMode === 'PvP' ? "Player 1 Wins!" : "You Win! 🎉";
        if (gameMode === 'PvAI') updateAiMessage("No way! You got lucky.");
    } else if (winner === "O") {
        stats.losses++;
        stats.streak = 0;
        winnerText.textContent = gameMode === 'PvP' ? "Player 2 Wins!" : "AI Wins 🤖";
        if (gameMode === 'PvAI') updateAiMessage("I calculated that 1000 moves ago.");
    } else {
        stats.draws++;
        winnerText.textContent = "It's a Draw! 🤝";
        if (gameMode === 'PvAI') updateAiMessage("A worthy opponent.");
    }

    updateUIStats();
    resultMessage.classList.remove('hidden');
    resultMessage.addEventListener('click', () => {
        resultMessage.classList.add('hidden');
    });
    addToHistory(winner);
    updatePrediction(); // Force update meter on game end
}

function restartGame() {
    gameActive = true;
    currentPlayer = "X";
    gameState = ["", "", "", "", "", "", "", "", ""];
    history = [];
    cells.forEach(cell => {
        cell.className = 'cell';
    });
    resultMessage.classList.add('hidden');
    undoBtn.disabled = true;
    updateActivePlayerUI();
    updatePrediction();
}

function startNewGame() {
    restartGame();
    if (gameMode === 'PvAI') updateAiMessage("New game, new strategy!");
}

function undoMove() {
    if (history.length === 0 || !gameActive) return;

    // PvP: Undo 1 move. PvAI: Undo 2 moves (Player + AI)
    const stepsToUndo = (gameMode === 'PvAI') ? 2 : 1;

    // Safety check
    if (history.length < stepsToUndo && gameMode === 'PvAI') return;

    for (let i = 0; i < stepsToUndo; i++) {
        if (history.length > 0) history.pop();
    }

    if (history.length > 0) {
        gameState = [...history[history.length - 1]];
    } else {
        gameState = ["", "", "", "", "", "", "", "", ""];
    }

    // Re-render board
    cells.forEach((cell, i) => {
        cell.className = 'cell';
        if (gameState[i]) cell.classList.add(gameState[i].toLowerCase());
    });

    // Logic to reset player turn correctly
    if (gameMode === 'PvAI') {
        currentPlayer = "X";
    } else {
        // In PvP, if we undo 1 move, we swap players back
        currentPlayer = currentPlayer === "X" ? "O" : "X";
    }

    updateActivePlayerUI();
    updatePrediction();
}

/* UI Updates */
function updateActivePlayerUI() {
    document.getElementById('player-x-info').classList.toggle('active', currentPlayer === "X");
    document.getElementById('player-o-info').classList.toggle('active', currentPlayer === "O");
}

function updateUIStats() {
    document.getElementById('stat-wins').textContent = stats.wins;
    document.getElementById('stat-losses').textContent = stats.losses;
    document.getElementById('stat-draws').textContent = stats.draws;
    document.getElementById('streak-count').textContent = stats.streak;

    const total = stats.wins + stats.losses + stats.draws;
    const rate = total === 0 ? 0 : Math.round((stats.wins / total) * 100);

    document.querySelector('#win-rate-circle').style.background = `conic-gradient(var(--theme-primary) ${rate * 3.6}deg, rgba(255,255,255,0.1) 0deg)`;
    document.getElementById('win-rate-text').textContent = `${rate}%`;
}

function updateAiMessage(msg) {
    aiMessage.innerHTML = `<i class="fa-solid fa-gamepad"></i> ${msg}`;
}

function getRandomTaunt() {
    const taunts = [
        "Is that your best move?",
        "Calculating... Defeat imminent.",
        "I've seen this before.",
        "Nice try, human.",
        "You're making this easy.",
        "Processing... Laughter."
    ];
    return taunts[Math.floor(Math.random() * taunts.length)];
}

function addToHistory(result) {
    const list = document.getElementById('game-history-list');
    const placeholders = list.querySelectorAll('.history-placeholder');
    placeholders.forEach(p => p.remove());

    const li = document.createElement('li');
    let icon, color, text;

    if (result === "X") { icon = "fa-trophy"; color = "#4CAF50"; text = "Win"; }
    else if (result === "O") { icon = "fa-skull"; color = "#F44336"; text = "Loss"; }
    else { icon = "fa-handshake"; color = "#FFC107"; text = "Draw"; }

    li.innerHTML = `<span style="color:${color}"><i class="fa-solid ${icon}"></i> ${text}</span>`;
    li.style.padding = "5px 0";
    li.style.borderBottom = "1px solid rgba(255,255,255,0.1)";
    li.style.fontSize = "0.9rem";

    list.prepend(li);
    if (list.children.length > 5) list.lastElementChild.remove();
}

function resetStats() {
    stats = { wins: 0, losses: 0, draws: 0, streak: 0 };
    updateUIStats();
    document.getElementById('game-history-list').innerHTML = '<li class="history-placeholder">No games yet</li>';
}

function loadStats() {
}

/* Prediction Meter Logic */
function updatePrediction() {
    // Prediction is based on board state relative to Current Player or AI optimal path.
    // We want to show "AI Confidence" (O's winning chance).

    // If game is over, set manually
    if (!gameActive) {
        if (winnerText.textContent.includes("AI Wins") || winnerText.textContent.includes("Player 2")) {
            setMeter(100, "#00d2ff");
        } else if (winnerText.textContent.includes("You Win") || winnerText.textContent.includes("Player 1")) {
            setMeter(0, "#ff0055");
        } else {
            setMeter(50, "#FFC107");
        }
        return;
    }

    // Evaluate for AI (O)
    // If it's X's turn, we evaluate X's best move. If X can win (score -10), AI confidence is 0.
    // If it's O's turn, we evaluate O's best move. If O can win (score 10), AI confidence is 100.

    // We run minimax for the *current* player to see the outcome of optimal play.
    const eval = minimax([...gameState], currentPlayer);
    let score = eval.score;

    // Map Score (-10 to 10) to Confidence (0 to 100)
    // Score 10 (O wins) -> 100%
    // Score -10 (X wins) -> 0%
    // Score 0 (Draw) -> 50%

    let confidence = 50;
    if (score > 0) confidence = 100;
    else if (score < 0) confidence = 0;
    else confidence = 50;

    // Color Logic
    let color = "#FFC107"; // Draw / Neutral
    if (confidence > 60) color = "#00d2ff"; // AI Winning
    else if (confidence < 40) color = "#ff0055"; // AI Losing

    setMeter(confidence, color);
}

function setMeter(confidence, color) {
    aiConfidenceBar.style.width = `${confidence}%`;
    aiConfidenceText.textContent = `${confidence}%`;
    aiConfidenceBar.style.background = color;
}

// Start
init();

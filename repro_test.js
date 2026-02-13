
const winningConditions = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
];

function checkResult(gameState) {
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
        return { result: "Win", winner: winner };
    }

    if (!gameState.includes("")) {
        return { result: "Draw" };
    }

    return { result: "Active" };
}

// Test Case 1: Clear Draw
// X O X
// X O X
// O X O
// 0 1 2
// 3 4 5
// 6 7 8
const drawBoard = ["X", "O", "X", "X", "O", "X", "O", "X", "O"];
console.log("Test 1 (Draw):", checkResult(drawBoard));

// Test Case 2: Win on Full Board (X wins diagonal)
// X O X
// O X O
// X O X
const winFullBoard = ["X", "O", "X", "O", "X", "O", "X", "O", "X"];
// Diagonals: 0,4,8 (X,X,X) and 2,4,6 (X,X,X)
console.log("Test 2 (Win Full):", checkResult(winFullBoard));

// Test Case 3: Empty board
const emptyBoard = ["", "", "", "", "", "", "", "", ""];
console.log("Test 3 (Empty):", checkResult(emptyBoard));

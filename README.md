# Premium Tic-Tac-Toe Application

A modern, high-performance Tic-Tac-Toe web application featuring an invincible AI, Glassmorphism UI, multiplayer support, and dynamic themes.

## 🚀 Features

### 🎮 Game Modes
*   **Player vs AI (PvAI)**
    *   **Easy**: Random moves for casual play.
    *   **Medium**: A mix of random and strategic moves.
    *   **Impossible**: Uses the Minimax algorithm—you cannot win!
*   **Player vs Player (PvP)**
    *   Local multiplayer mode for two friends to play on the same device.

### 🎨 Visual Experience
*   **Glassmorphism Design**: Frosted glass panels and blur effects.
*   **Dynamic Backgrounds**: Smooth gradient animations with a hue-rotation effect.
*   **Themes**: Switch between Cyber, Sunset, Ocean, and Forest color palettes.
*   **Responsive**: Works seamlessly on desktops, tablets, and mobile devices.

### 📊 Analytics
*   **Session Stats**: Tracks Wins, Losses, Draws, and Win Streaks.
*   **Win Rate**: Visual circular progress bar.
*   **Prediction Meter**: Real-time AI confidence based on game state evaluation.
*   **History Log**: Stores recent game results.

## 🛠️ Technology Stack
*   **HTML5**: Semantic structure.
*   **CSS3**: Custom properties (variables), Flexbox/Grid layouts, Keyframe animations.
*   **JavaScript (ES6+)**: Game logic, DOM manipulation, Minimax AI algorithm.
*   **FontAwesome**: Icons for UI elements.
*   **Google Fonts**: 'Outfit' typeface for modern typography.

## 📂 Project Structure
```
/
├── index.html      # Main application structure
├── style.css       # Styling, themes, and animations
├── script.js       # Game logic and AI implementation
└── README.md       # Project documentation
```

## ▶️ How to Run
1.  Download or clone the project folder.
2.  Open `index.html` in any modern web browser (Chrome, Edge, Firefox, Safari).
3.  Enjoy the game! No server setup required.

## 🤖 AI Logic (Minimax)
The "Impossible" difficulty uses a recursive Minimax algorithm that simulates all possible future moves to determine the optimal play. It assigns a score to every terminal game state (+10 for AI win, -10 for Player win, 0 for Draw) and chooses the path that maximizes its score while assuming the opponent (you) will play optimally to minimize it.

---
*Created for Intern Project 3*
"# Prodigy_WD_03" 

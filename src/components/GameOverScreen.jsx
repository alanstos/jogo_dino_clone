import React from 'react';
import './GameOverScreen.css';

export default function GameOverScreen({ score, onRestart }) {
  return (
    <div className="game-over-overlay">
      <div className="game-over-modal">
        <h2>GAME OVER</h2>
        <p>Score: {Math.floor(score)}</p>
        <button onClick={onRestart} className="neon-button">
          RESTART
        </button>
      </div>
    </div>
  );
}

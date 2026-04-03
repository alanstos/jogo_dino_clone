import React from 'react';
import './HUD.css';

export default function HUD({ score, highScore }) {
  const padScore = (num) => String(num).padStart(5, '0');

  return (
    <div className="hud">
      <div className="score-item">
        <span>Best</span>
        <span>{padScore(highScore)}</span>
      </div>
      <div className="score-item current">
        <span>{padScore(Math.floor(score))}</span>
      </div>
    </div>
  );
}

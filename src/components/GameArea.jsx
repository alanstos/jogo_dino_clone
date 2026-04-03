import { useEffect } from 'react';
import { useGameLoop } from '../hooks/useGameLoop';
import HUD from './HUD';
import GameOverScreen from './GameOverScreen';
import Motorcycle from './Motorcycle';
import Obstacle from './Obstacle';
import './GameArea.css';

export default function GameArea() {
  const {
    isPlaying,
    isGameOver,
    isPaused,
    score,
    highScore,
    playerY,
    obstacles,
    jump,
    togglePause,
    startGame
  } = useGameLoop();

  // Handle Keyboard (Spacebar and ESC)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.code === 'Escape') {
         togglePause();
      } else if (e.code === 'Space') {
         if (!isPlaying && isGameOver) {
            startGame();
         } else if (isPlaying && !isPaused) {
            jump();
         } else if (!isPlaying && !isGameOver) {
            startGame();
         }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, isPaused, isGameOver, jump, togglePause, startGame]);

  // Handle Touch/Click
  const handlePointerDown = () => {
    if (!isPlaying && isGameOver) {
       // Optional: Start on touch after game over, but button is better
    } else if (isPlaying && !isPaused) {
       jump();
    } else if (!isPlaying && !isGameOver) {
       startGame();
    }
  };

  return (
    <div className="game-container" onPointerDown={handlePointerDown}>
      <HUD score={score} highScore={highScore} />
      
      {!isPlaying && !isGameOver && (
        <div className="start-screen">
          <h2>Motorcycle Runner</h2>
          <p>Press SPACE or Tapping to Start and Jump</p>
        </div>
      )}

      {isPaused && (
        <div className="start-screen">
          <h2>PAUSED</h2>
          <p>Press ESC to Resume</p>
        </div>
      )}

      {isGameOver && (
        <GameOverScreen score={score} onRestart={startGame} />
      )}

      <div className={`world ${isPlaying && !isPaused ? 'moving' : ''}`}>
         {/* Background elements like starfield or neon grid can go here via CSS */}
         <div className="ground"></div>
         <Motorcycle playerY={playerY} />
         
         {obstacles.map(obs => (
           <Obstacle key={obs.id} x={obs.x} width={obs.width} height={obs.height} />
         ))}
      </div>
    </div>
  );
}

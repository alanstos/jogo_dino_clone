import { useState, useEffect, useRef, useCallback } from 'react';

const GRAVITY = 0.6;
const JUMP_FORCE = 12;
const BASE_SPEED = 6;
const OBSTACLE_SPAWN_RATE = 1500; // ms between spawns initially

export function useGameLoop() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    return parseInt(localStorage.getItem('motorcycle_runner_highscore') || '0', 10);
  });

  const [playerY, setPlayerY] = useState(0);
  const [obstacles, setObstacles] = useState([]);

  // Refs for animation loop state to avoid dependency cycles in requestAnimationFrame
  const stateRef = useRef({
    isPlaying: false,
    isPaused: false,
    isGameOver: false,
    score: 0,
    playerY: 0,
    vy: 0,
    obstacles: [],
    lastTime: null,
    spawnTimer: 0,
    gameSpeed: BASE_SPEED,
  });

  // Removing the sync useEffect as it corrupts the precise inner state of the game loop.

  const jump = useCallback(() => {
    if (stateRef.current.playerY === 0 && stateRef.current.isPlaying) {
      stateRef.current.vy = JUMP_FORCE;
    }
  }, []);

  const togglePause = useCallback(() => {
    if (!stateRef.current.isPlaying || stateRef.current.isGameOver) return;
    setIsPaused(prev => {
      const nextPaused = !prev;
      stateRef.current.isPaused = nextPaused;
      return nextPaused;
    });
  }, []);

  const startGame = useCallback(() => {
    setIsPlaying(true);
    setIsGameOver(false);
    setIsPaused(false);
    setScore(0);
    setPlayerY(0);
    setObstacles([]);
    stateRef.current = {
      isPlaying: true,
      isPaused: false,
      isGameOver: false,
      score: 0,
      playerY: 0,
      vy: 0,
      obstacles: [],
      lastTime: null,
      spawnTimer: 0,
      gameSpeed: BASE_SPEED,
    };
  }, []);

  const gameOver = useCallback(() => {
    setIsPlaying(false);
    setIsGameOver(true);
    stateRef.current.isPlaying = false;
    stateRef.current.isGameOver = true;
    
    if (stateRef.current.score > highScore) {
      setHighScore(Math.floor(stateRef.current.score));
      localStorage.setItem('motorcycle_runner_highscore', Math.floor(stateRef.current.score).toString());
    }
  }, [highScore]);

  // Main Game Loop
  useEffect(() => {
    let animationFrameId;

    const loop = (time) => {
      if (!stateRef.current.isPlaying || stateRef.current.isPaused) return;

      if (!stateRef.current.lastTime) {
        stateRef.current.lastTime = time;
      }

      const deltaTime = time - stateRef.current.lastTime;
      stateRef.current.lastTime = time;

      // Update score (points per second)
      const newScore = stateRef.current.score + (deltaTime * 0.01);
      stateRef.current.score = newScore;
      
      // Update Speed progressively
      stateRef.current.gameSpeed = BASE_SPEED + (newScore / 50);

      // Physics: Apply gravity and velocity
      let newVy = stateRef.current.vy - GRAVITY;
      let newY = stateRef.current.playerY + newVy;
      
      if (newY <= 0) {
        newY = 0;
        newVy = 0;
      }
      
      stateRef.current.vy = newVy;
      stateRef.current.playerY = newY;

      // Spawning Obstacles
      stateRef.current.spawnTimer += deltaTime;
      const currentSpawnRate = Math.max(600, OBSTACLE_SPAWN_RATE - (newScore * 5)); // spawn faster as game progresses

      if (stateRef.current.spawnTimer >= currentSpawnRate) {
        stateRef.current.obstacles.push({
          id: Math.random().toString(36).substr(2, 9),
          x: 1000, // spawn offscreen to the right (assuming container is ~800px wide, 1000 is safe)
          width: 50,
          height: 50
        });
        // reset timer but add some randomness to avoid perfect rhythm
        stateRef.current.spawnTimer = -Math.random() * 500; 
      }

      // Move obstacles & clean up off-screen
      const updatedObstacles = stateRef.current.obstacles
        .map(obs => ({ ...obs, x: obs.x - (stateRef.current.gameSpeed * (deltaTime / 16)) }))
        .filter(obs => obs.x > -100);

      stateRef.current.obstacles = updatedObstacles;

      // Collision Detection (AABB)
      // Player rect: fixed X, variable Y
      const playerRect = { x: 50, y: newY, width: 60, height: 60 }; // Assuming player is 60x60, fixed at x=50

      const hasCollision = updatedObstacles.some(obs => {
        const obsRect = { x: obs.x, y: 0, width: obs.width, height: obs.height };
        
        return (
          playerRect.x < obsRect.x + obsRect.width - 15 && // forgiving hitbox (15px margin)
          playerRect.x + playerRect.width - 15 > obsRect.x &&
          playerRect.y < obsRect.y + obsRect.height - 10 &&
          playerRect.y + playerRect.height > obsRect.y
        );
      });

      if (hasCollision) {
        gameOver();
      } else {
        // Sync React state for rendering
        setScore(Math.floor(newScore));
        setPlayerY(newY);
        setObstacles([...updatedObstacles]); // create new array for react reactivity
        animationFrameId = requestAnimationFrame(loop);
      }
    };

    if (isPlaying && !isPaused) {
      stateRef.current.lastTime = null;
      animationFrameId = requestAnimationFrame(loop);
    }

    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, [isPlaying, isPaused, gameOver]);

  return {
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
  };
}

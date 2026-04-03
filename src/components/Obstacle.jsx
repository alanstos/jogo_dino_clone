import React from 'react';
import obstacleImg from '../assets/obstacle.png';
import './Obstacle.css';

export default function Obstacle({ x, width, height }) {
  return (
    <div 
      className="obstacle" 
      style={{ left: `${x}px`, width: `${width}px`, height: `${height}px`, bottom: '20px' }}
    >
      <img src={obstacleImg} alt="Obstacle" />
    </div>
  );
}

import React from 'react';
import motorcycleImg from '../assets/motorcycle.png';
import './Motorcycle.css';

export default function Motorcycle({ playerY }) {
  // Using bottom/margin-bottom mapping for the Y coordinate
  return (
    <div 
      className="motorcycle" 
      style={{ bottom: `${playerY + 20}px` }} // +20 for ground offset
    >
      <img src={motorcycleImg} alt="Cyberpunk Motorcycle" />
    </div>
  );
}

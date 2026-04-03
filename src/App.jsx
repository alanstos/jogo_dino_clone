import React from 'react';
import GameArea from './components/GameArea';
import './App.css';

function App() {
  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Neon Runner</h1>
      </header>
      <main>
        <GameArea />
      </main>
    </div>
  );
}

export default App;

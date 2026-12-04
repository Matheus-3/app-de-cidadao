import { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { initGame } from './script';
import '../style.css';

function App() {
  useEffect(() => { initGame(); }, []);
  return <>
    <div className="scene" aria-hidden="true">
      <div className="sun"/><div className="cloud c1"/><div className="cloud c2"/>
      <div className="hill h1"/><div className="hill h2"/>
    </div>
    <div className="app">
      <header className="bar">
        <div className="brand"><span className="mark" aria-hidden="true">+</span> Desafio das Contas</div>
        <div className="seg" role="group" aria-label="Nível">
          <button type="button" data-level="easy" aria-pressed="true">Fácil</button>
          <button type="button" data-level="medium" aria-pressed="false">Médio</button>
          <button type="button" data-level="hard" aria-pressed="false">Difícil</button>
        </div>
        <label className="operation-select" htmlFor="operation">
          <span>Operação</span>
          <select id="operation" defaultValue="mixed">
            <option value="mixed">Misturado</option>
            <option value="add">Adição (+)</option>
            <option value="subtract">Subtração (−)</option>
            <option value="multiply">Multiplicação (×)</option>
            <option value="divide">Divisão (÷)</option>
          </select>
        </label>
        <button id="restart" className="iconbtn" type="button" aria-label="Recomeçar">↻</button>
      </header>
      <main className="stage">
        {[1, 2].map((player) => <section className={`col player player-${player}`} aria-label={`Tabuleiro do jogador ${player}`} key={player}>
          <div className="player-heading">
            <h2><input className="player-name" id={`player-name-${player}`} type="text" defaultValue={`Jogador ${player}`} maxLength={20} aria-label={`Nome do jogador ${player}`} /></h2>
            <div className="player-score" aria-label={`Placar do jogador ${player}`}>
              <span>✓ <b id={`hits-${player}`}>0</b></span><span>✕ <b id={`errs-${player}`}>0</b></span>
            </div>
            <div className="rainbow" id={`progress-${player}`} aria-label={`Progresso do jogador ${player}`}/>
          </div>
          <div className="board reveal-board">
            <div className="picture-underlay" id={`pic-${player}`} role="img" aria-label="Imagem escondida"><img id={`pic-image-${player}`} alt=""/></div>
            <div className="reveal-cover" aria-hidden="true">
              {Array.from({ length: 9 }, (_, index) => <div className="reveal-tile" id={`cover-${player}-${index}`} key={index}/>) }
            </div>
            <div className="grid" id={`board-${player}`}/>
          </div>
          <div className="tray" id={`tray-${player}`} aria-label={`Respostas do jogador ${player}`}/>
        </section>)}
      </main>
    </div>
    <div className="modal" id="modal" hidden>
      <div className="modal-card" role="dialog" aria-modal="true" aria-labelledby="mtitle">
        <h2 id="mtitle">Temos um vencedor!</h2><p id="mtext"/>
        <button className="primary" id="next" type="button">Jogar novamente</button>
      </div>
    </div>
  </>;
}

createRoot(document.getElementById('root')!).render(<App />);

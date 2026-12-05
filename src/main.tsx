import { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { initGame } from './script';
import '../style.css';

function App() {
  useEffect(() => { initGame(); }, []);
  return <>
    <div className="scene" aria-hidden="true">
      <div className="sun"/><div className="cloud c2"/>
      <div className="hill h1"/><div className="hill h2"/>
    </div>
    <div className="app">
      <header className="bar">
        <div className="brand"><span className="mark"><img src="/brand-icon.png" alt="" /></span> Desafio das Contas</div>
        <div className="seg" role="group" aria-label="Nível">
          <button type="button" data-level="easy" aria-pressed="true">Fácil</button>
          <button type="button" data-level="medium" aria-pressed="false">Médio</button>
          <button type="button" data-level="hard" aria-pressed="false">Difícil</button>
        </div>
        <div className="player-mode" role="group" aria-label="Número de jogadores">
          <span>Jogadores</span>
          <button type="button" data-player-count="1" aria-pressed="false" aria-label="Um jogador">1</button>
          <button type="button" data-player-count="2" aria-pressed="true" aria-label="Dois jogadores">2</button>
        </div>
        <details className="operation-picker">
          <summary><span className="operation-caption">Operações</span><span className="operation-badges" id="operation-summary"><i className="operation-badge mixed">Mix</i></span><span className="operation-chevron" aria-hidden="true">⌄</span></summary>
          <fieldset className="operation-options" aria-label="Escolha as operações">
            <p className="operation-options-title">Escolha as operações</p>
            <label><input type="checkbox" data-operation value="mixed" defaultChecked /> Misturado</label>
            <label><input type="checkbox" data-operation value="add" /> Adição (+)</label>
            <label><input type="checkbox" data-operation value="subtract" /> Subtração (−)</label>
            <label><input type="checkbox" data-operation value="multiply" /> Multiplicação (×)</label>
            <label><input type="checkbox" data-operation value="divide" /> Divisão (÷)</label>
          </fieldset>
        </details>
        <button id="restart" className="iconbtn" type="button" aria-label="Recomeçar">↻</button>
      </header>
      <main className="stage">
        {[1, 2].map((player) => <section className={`col player player-${player}`} id={`player-panel-${player}`} aria-label={`Tabuleiro do jogador ${player}`} key={player}>
          <div className="player-heading">
            <h2><input className="player-name" id={`player-name-${player}`} type="text" defaultValue={`Jogador ${player}`} maxLength={20} aria-label={`Nome do jogador ${player}`} /></h2>
            <span className="player-timer" id={`timer-${player}`} aria-label={`Tempo do jogador ${player}`}>00:00</span>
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

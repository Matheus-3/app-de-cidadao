type Level = 'easy' | 'medium' | 'hard';
type Operation = 'mixed' | 'add' | 'subtract' | 'multiply' | 'divide';
type Picture = { name: string; src: string };
type Equation = { text: string; answer: number; solved: boolean };
type PlayerState = { cards: Equation[]; tray: number[]; hits: number; errors: number; done: number; startedAt: number | null };

const imageFiles = import.meta.glob('../imagens/*.{png,jpg,jpeg,webp,gif,avif}', {
  eager: true,
  query: '?url',
  import: 'default'
}) as Record<string, string>;
const imageList: Picture[] = Object.entries(imageFiles).map(([path, src]) => {
  const fileName = path.split('/').pop() || 'imagem';
  return { src, name: fileName.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ') };
});

export function initGame() {
  const $ = <T extends Element = HTMLElement>(selector: string): T => document.querySelector(selector) as T;
  const players: PlayerState[] = [createPlayer(), createPlayer()];
  let level: Level = 'easy';
  let selectedOperations: Operation[] = ['mixed'];
  let sound = true;
  let playerCount = 2;
  let finished = false;
  let finishedAt: number | null = null;
  let imageOrder: Picture[] = [];
  let imageRound = 0;
  let currentPicture: Picture = { name: 'uma imagem', src: '' };
  let audio: AudioContext | undefined;

  function createPlayer(): PlayerState {
    return { cards: [], tray: [], hits: 0, errors: 0, done: 0, startedAt: null };
  }
  function formatTime(milliseconds: number): string {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
  function updateTimers(): void {
    const now = finishedAt ?? Date.now();
    players.forEach((player, index) => {
      const timer = $(`#timer-${index + 1}`);
      if (!timer) return;
      timer.textContent = player.startedAt === null ? '00:00' : formatTime(now - player.startedAt);
    });
  }
  function rnd(min: number, max: number): number { return Math.floor(Math.random() * (max - min + 1)) + min; }
  function shuffle<T>(items: T[]): T[] {
    for (let i = items.length - 1; i > 0; i--) {
      const j = rnd(0, i); [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  }
  imageOrder = shuffle(imageList.slice());
  function makeEquation(difficulty: Level, forcedOperation?: Operation): { text: string; answer: number } {
    if (!forcedOperation && selectedOperations.includes('mixed')) return makeMixedEquation(difficulty);
    const operation = forcedOperation || selectedOperations[rnd(0, selectedOperations.length - 1)];
    let a: number, b: number;
    if (operation === 'add') {
      if (difficulty === 'easy') { a = rnd(1, 10); b = rnd(1, 10); }
      else if (difficulty === 'medium') { a = rnd(12, 59); b = rnd(11, 40); }
      else { a = rnd(100, 499); b = rnd(50, 399); }
      return { text: `${a} + ${b}`, answer: a + b };
    }
    if (operation === 'subtract') {
      if (difficulty === 'easy') { a = rnd(4, 18); b = rnd(1, Math.min(9, a - 1)); }
      else if (difficulty === 'medium') { a = rnd(30, 99); b = rnd(10, a - 5); }
      else { a = rnd(200, 900); b = rnd(100, a - 50); }
      return { text: `${a} − ${b}`, answer: a - b };
    }
    if (operation === 'multiply') {
      if (difficulty === 'easy') { a = [2, 5, 10][rnd(0, 2)]; b = rnd(2, 10); }
      else if (difficulty === 'medium') { a = rnd(2, 9); b = rnd(2, 9); }
      else if (Math.random() < 0.6) { a = rnd(6, 12); b = rnd(6, 12); }
      else { a = rnd(12, 25); b = rnd(3, 9); }
      return { text: `${a} × ${b}`, answer: a * b };
    }
    const divisor = difficulty === 'easy' ? rnd(2, 5) : difficulty === 'medium' ? rnd(2, 9) : rnd(3, 12);
    const quotient = difficulty === 'easy' ? rnd(2, 10) : difficulty === 'medium' ? rnd(2, 12) : rnd(3, 12);
    return { text: `${divisor * quotient} ÷ ${divisor}`, answer: quotient };
  }
  function makeMixedEquation(difficulty: Level): { text: string; answer: number } {
    let a: number, b: number, roll: number;
    if (difficulty === 'easy') {
      roll = rnd(0, 3);
      if (roll === 3) {
        const divisor = rnd(2, 5), quotient = rnd(2, 10);
        return { text: `${divisor * quotient} ÷ ${divisor}`, answer: quotient };
      }
      if (roll === 0) { a = rnd(1, 10); b = rnd(1, 10); return { text: `${a} + ${b}`, answer: a + b }; }
      if (roll === 1) { a = rnd(4, 18); b = rnd(1, Math.min(9, a - 1)); return { text: `${a} − ${b}`, answer: a - b }; }
      a = [2, 5, 10][rnd(0, 2)]; b = rnd(2, 10); return { text: `${a} × ${b}`, answer: a * b };
    }
    if (difficulty === 'medium') {
      roll = Math.random();
      if (roll < 0.25) {
        const divisor = rnd(2, 9), quotient = rnd(2, 12);
        return { text: `${divisor * quotient} ÷ ${divisor}`, answer: quotient };
      }
      if (roll < 0.6) { a = rnd(2, 9); b = rnd(2, 9); return { text: `${a} × ${b}`, answer: a * b }; }
      if (roll < 0.8) { a = rnd(12, 59); b = rnd(11, 40); return { text: `${a} + ${b}`, answer: a + b }; }
      a = rnd(30, 99); b = rnd(10, a - 5); return { text: `${a} − ${b}`, answer: a - b };
    }
    roll = Math.random();
    if (roll < 0.4) { a = rnd(6, 12); b = rnd(6, 12); return { text: `${a} × ${b}`, answer: a * b }; }
    if (roll < 0.55) { b = rnd(3, 12); const quotient = rnd(3, 12); return { text: `${b * quotient} ÷ ${b}`, answer: quotient }; }
    if (roll < 0.75) { a = rnd(12, 25); b = rnd(3, 9); return { text: `${a} × ${b}`, answer: a * b }; }
    if (roll < 0.9) { a = rnd(100, 499); b = rnd(50, 399); return { text: `${a} + ${b}`, answer: a + b }; }
    a = rnd(200, 900); b = rnd(100, a - 50); return { text: `${a} − ${b}`, answer: a - b };
  }
  function playTone(frequency: number, duration: number, type: OscillatorType = 'sine', delay = 0): void {
    if (!sound) return;
    try {
      const AudioContextType = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextType) return;
      audio = audio || new AudioContextType();
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = type; oscillator.frequency.value = frequency; gain.gain.value = 0.07;
      oscillator.connect(gain); gain.connect(audio.destination);
      const start = audio.currentTime + delay;
      oscillator.start(start); gain.gain.exponentialRampToValueAtTime(0.0001, start + duration); oscillator.stop(start + duration);
    } catch { /* Audio is optional. */ }
  }
  function picture(): Picture {
    return currentPicture;
  }
  function renderPlayer(id: number): void {
    const player = players[id];
    const board = $(`#board-${id + 1}`); board.innerHTML = '';
    player.cards.forEach((card, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'card' + (card.solved ? ' solved' : '');
      button.disabled = card.solved || finished;
      button.id = `card-${id + 1}-${index}`;
      button.textContent = card.solved ? '' : card.text;
      if (!card.solved) button.setAttribute('aria-label', `Jogador ${id + 1}, conta ${card.text}`);
      button.dataset.index = String(index);
      board.appendChild(button);
    });

    const tray = $(`#tray-${id + 1}`); tray.innerHTML = '';
    player.tray.forEach((value) => {
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'bubble';
      button.style.setProperty('--c', ['#1d7ff0', '#8a4bd8', '#e8812b', '#2fb457', '#e04a5a', '#19a7d6', '#e0a512', '#2748c9'][value % 8]);
      button.textContent = String(value);
      button.addEventListener('pointerdown', (event) => startDrag(event, id, value, button));
      tray.appendChild(button);
    });

    $(`#hits-${id + 1}`).textContent = String(player.hits);
    $(`#errs-${id + 1}`).textContent = String(player.errors);
    const progress = $(`#progress-${id + 1}`); progress.innerHTML = '';
    const colors = ['#8a4bd8', '#b54bd0', '#e04a5a', '#ef7a3a', '#f0b823', '#a6cf3a', '#2fb457', '#19a7d6', '#1d7ff0'];
    for (let i = 0; i < 9; i++) {
      const segment = document.createElement('i');
      if (i < player.done) segment.style.background = colors[i];
      progress.appendChild(segment);
    }
  }
  function startMatch(): void {
    if (imageOrder.length && imageRound >= imageOrder.length) {
      const previous = currentPicture.src;
      imageOrder = shuffle(imageList.slice());
      if (imageOrder.length > 1 && imageOrder[0].src === previous) imageOrder.push(imageOrder.shift() as Picture);
      imageRound = 0;
    }
    currentPicture = imageOrder[imageRound++] || { name: 'uma imagem', src: '' };
    finished = false;
    finishedAt = null;
    $('#modal').hidden = true;
    const current = picture();
    for (let id = 0; id < playerCount; id++) {
      const player = players[id];
      player.hits = 0; player.errors = 0; player.done = 0;
      player.startedAt = null;
      const used = new Set<number>();
      player.cards = [];
      const requiredOperations = selectedOperations.includes('mixed')
        ? shuffle<Operation>(['add', 'subtract', 'multiply', 'divide'])
        : shuffle(selectedOperations.slice());
      while (player.cards.length < 9) {
        const required = player.cards.length < requiredOperations.length ? requiredOperations[player.cards.length] : undefined;
        const question = makeEquation(level, required);
        if (!used.has(question.answer)) {
          used.add(question.answer);
          player.cards.push({ ...question, solved: false });
        }
      }
      const tray = Array.from(used);
      for (let count = 0; count < 2; count++) {
        let distractor: number;
        do { distractor = rnd(1, 100); } while (used.has(distractor));
        used.add(distractor); tray.push(distractor);
      }
      player.tray = shuffle(tray);
      const image = $(`#pic-image-${id + 1}`) as HTMLImageElement;
      image.src = current.src;
      image.alt = `Imagem que o jogador ${id + 1} deve revelar`;
      $(`#pic-${id + 1}`).setAttribute('aria-label', `Imagem escondida para o jogador ${id + 1}: ${current.name}`);
      for (let tile = 0; tile < 9; tile++) $(`#cover-${id + 1}-${tile}`).classList.remove('revealed');
      renderPlayer(id);
    }
    updateTimers();
  }
  function answer(id: number, value: number, bubble: HTMLButtonElement, index: number): void {
    if (finished) return;
    const player = players[id];
    if (player.startedAt === null) {
      player.startedAt = Date.now();
      updateTimers();
    }
    const card = player.cards[index];
    if (!card || card.solved) return;
    if (value !== card.answer) {
      player.errors++;
      renderPlayer(id);
      const cardElement = $(`#card-${id + 1}-${index}`);
      cardElement.classList.add('shake'); bubble.classList.add('shake');
      window.setTimeout(() => { cardElement.classList.remove('shake'); bubble.classList.remove('shake'); }, 420);
      playTone(170, 0.25, 'sawtooth');
      return;
    }
    card.solved = true; player.hits++; player.done++;
    player.tray.splice(player.tray.indexOf(value), 1);
    $(`#cover-${id + 1}-${index}`).classList.add('revealed');
    playTone(660, 0.12, 'triangle'); playTone(880, 0.18, 'triangle', 0.1);
    renderPlayer(id);
    if (player.done === 9) {
      finished = true;
      finishedAt = Date.now();
      updateTimers();
      for (let playerId = 0; playerId < playerCount; playerId++) renderPlayer(playerId);
      const enteredName = ($(`#player-name-${id + 1}`) as HTMLInputElement).value.trim();
      const winnerName = enteredName || `Jogador ${id + 1}`;
      const elapsedTime = formatTime(finishedAt - (player.startedAt ?? finishedAt));
      $('#mtext').textContent = playerCount === 1
        ? `${winnerName} completou a imagem em ${elapsedTime}!`
        : `${winnerName} venceu a disputa e montou a imagem em ${elapsedTime}!`;
      $('#modal').hidden = false;
      [523, 659, 784, 1046].forEach((frequency, index) => playTone(frequency, 0.25, 'triangle', index * 0.14));
      $('#next').focus();
    }
  }
  function startDrag(event: PointerEvent, id: number, value: number, button: HTMLButtonElement): void {
    if (finished || (event.button !== undefined && event.button > 0)) return;
    if (players[id].startedAt === null) {
      players[id].startedAt = Date.now();
      updateTimers();
    }
    event.preventDefault();
    const bounds = button.getBoundingClientRect();
    const ghost = button.cloneNode(true) as HTMLButtonElement;
    ghost.classList.add('ghost'); ghost.style.width = `${bounds.width}px`; ghost.style.height = `${bounds.height}px`;
    document.body.appendChild(ghost); button.classList.add('dragging');
    const offsetX = bounds.width / 2, offsetY = bounds.height / 2;
    const startX = event.clientX, startY = event.clientY;
    const pointerId = event.pointerId;
    let moved = false; let over: HTMLButtonElement | null = null;
    const place = (x: number, y: number) => { ghost.style.left = `${x - offsetX}px`; ghost.style.top = `${y - offsetY}px`; };
    const cardAt = (x: number, y: number): HTMLButtonElement | null => {
      const element = document.elementFromPoint(x, y)?.closest<HTMLButtonElement>('.card');
      return element?.closest(`#board-${id + 1}`) ? element : null;
    };
    const clearOver = () => { if (over) over.classList.remove('over'); over = null; };
    const cleanup = () => {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', cancel);
      ghost.remove(); button.classList.remove('dragging'); clearOver();
    };
    const move = (moveEvent: PointerEvent) => {
      if (moveEvent.pointerId !== pointerId) return;
      if (Math.abs(moveEvent.clientX - startX) + Math.abs(moveEvent.clientY - startY) > 6) moved = true;
      place(moveEvent.clientX, moveEvent.clientY);
      const current = cardAt(moveEvent.clientX, moveEvent.clientY);
      if (current?.disabled) { clearOver(); return; }
      if (current !== over) { clearOver(); over = current; over?.classList.add('over'); }
    };
    const end = (upEvent: PointerEvent) => {
      if (upEvent.pointerId !== pointerId) return;
      const target = cardAt(upEvent.clientX, upEvent.clientY); cleanup();
      if (moved && target && !target.disabled) answer(id, value, button, Number(target.dataset.index));
    };
    const cancel = (cancelEvent: PointerEvent) => { if (cancelEvent.pointerId === pointerId) cleanup(); };
    place(event.clientX, event.clientY);
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', cancel);
  }

  document.querySelectorAll<HTMLButtonElement>('.seg button').forEach((button) => {
    button.addEventListener('click', () => {
      level = button.dataset.level as Level;
      document.querySelectorAll('.seg button').forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
      startMatch();
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-player-count]').forEach((button) => {
    button.addEventListener('click', () => {
      playerCount = Number(button.dataset.playerCount) === 1 ? 1 : 2;
      $('#player-panel-2').toggleAttribute('hidden', playerCount === 1);
      $('.stage').classList.toggle('single-player', playerCount === 1);
      document.querySelectorAll('[data-player-count]').forEach((item) =>
        item.setAttribute('aria-pressed', String(item === button))
      );
      startMatch();
    });
  });
  const operationNames: Record<Operation, string> = {
    mixed: 'Misturado', add: 'Adição', subtract: 'Subtração', multiply: 'Multiplicação', divide: 'Divisão'
  };
  const operationInitials: Record<Operation, string> = { mixed: 'Mix', add: 'A', subtract: 'S', multiply: 'M', divide: 'D' };
  const operationChecks = Array.from(document.querySelectorAll<HTMLInputElement>('[data-operation]'));
  const operationSummary = $('#operation-summary');
  const operationPicker = $('.operation-picker') as HTMLDetailsElement;
  const operationMenu = operationPicker.querySelector('.operation-options') as HTMLElement;
  const operationTrigger = operationPicker.querySelector('summary') as HTMLElement;
  const positionOperationMenu = () => {
    if (!operationPicker.open || !window.matchMedia('(max-width: 600px)').matches) return;
    const trigger = operationTrigger.getBoundingClientRect();
    const menu = operationMenu.getBoundingClientRect();
    const edge = 12, gap = 8;
    const viewportHeight = window.visualViewport?.height || window.innerHeight;
    let top = trigger.bottom + gap;
    if (top + menu.height > viewportHeight - edge) top = trigger.top - menu.height - gap;
    top = Math.max(edge, Math.min(top, viewportHeight - menu.height - edge));
    const left = Math.max(edge, Math.min(trigger.left, window.innerWidth - menu.width - edge));
    operationMenu.style.top = `${top}px`;
    operationMenu.style.left = `${left}px`;
  };
  operationPicker.addEventListener('toggle', () => {
    if (operationPicker.open) requestAnimationFrame(positionOperationMenu);
    else { operationMenu.style.top = ''; operationMenu.style.left = ''; }
  });
  window.addEventListener('resize', positionOperationMenu);
  window.addEventListener('scroll', positionOperationMenu, true);
  window.visualViewport?.addEventListener('resize', positionOperationMenu);
  operationChecks.forEach((check) => check.addEventListener('change', () => {
    if (check.value === 'mixed' && check.checked) {
      operationChecks.forEach((item) => { if (item !== check) item.checked = false; });
      selectedOperations = ['mixed'];
    } else {
      const mixed = operationChecks.find((item) => item.value === 'mixed');
      if (mixed) mixed.checked = false;
      selectedOperations = operationChecks.filter((item) => item.checked).map((item) => item.value as Operation);
      if (!selectedOperations.length) {
        if (mixed) mixed.checked = true;
        selectedOperations = ['mixed'];
      }
    }
    operationSummary.replaceChildren(...selectedOperations.map((item) => {
      const badge = document.createElement('i');
      badge.className = `operation-badge ${item}`;
      badge.textContent = operationInitials[item];
      badge.title = operationNames[item];
      return badge;
    }));
    startMatch();
  }));
  $('#restart').addEventListener('click', () => startMatch());
  $('#next').addEventListener('click', () => startMatch());
  window.setInterval(updateTimers, 1000);
  startMatch();
}

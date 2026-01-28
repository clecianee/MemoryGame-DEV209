// difficulty settings
const DIFFICULTIES = {
  "4x4": { rows: 4, cols: 4 },
  "4x5": { rows: 4, cols: 5 },
  "6x6": { rows: 6, cols: 6 }
};

const SYMBOLS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

// DOM references
const gridEl = document.getElementById("grid");
const movesEl = document.getElementById("moves");
const timeEl = document.getElementById("time");
const messageEl = document.getElementById("message");

const difficultyEl = document.getElementById("difficulty");
const newGameBtn = document.getElementById("newGame");

// game state
let state = {
  rows: 4,
  cols: 4,
  deck: [],
  first: null,
  second: null,
  lock: false,
  moves: 0,
  matchedPairs: 0,
  totalPairs: 8,
  timerId: null,
  startedAt: null,
  elapsedMs: 0
};

// helpers
const pad2 = (n) => String(n).padStart(2, "0");

const formatTime = (ms) => {
  const totalSeconds = Math.floor(ms / 1000);
  const mm = Math.floor(totalSeconds / 60);
  const ss = totalSeconds % 60;
  return `${pad2(mm)}:${pad2(ss)}`;
};

// shufles and returns new array
const shuffle = (arr) => {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

// DOM building
const buildCardEl = (card) => {
  const btn = document.createElement("button");
  btn.className = "card down";
  btn.type = "button";
  btn.setAttribute("role", "gridcell");

  btn.dataset.symbol = card.symbol;
  btn.dataset.flipped = "false";
  btn.dataset.matched = "false";

  btn.textContent = card.symbol; // hidden when facing down, as on css styles sheet
  return btn;
};

const renderGrid = (rows, cols, deck) => {
  gridEl.innerHTML = "";

  gridEl.style.gridTemplateColumns = `repeat(${cols}, 48px)`;
  gridEl.style.gridTemplateRows = `repeat(${rows}, 48px)`;

  const fragment = document.createDocumentFragment();
  deck.forEach((card) => fragment.appendChild(buildCardEl(card)));
  gridEl.appendChild(fragment);
};

// timer
const startTimer = () => {
  if (state.timerId) return;

  state.startedAt = Date.now() - state.elapsedMs;
  state.timerId = setInterval(() => {
    state.elapsedMs = Date.now() - state.startedAt;
    timeEl.textContent = formatTime(state.elapsedMs);
  }, 200);
};

const stopTimer = () => {
  if (!state.timerId) return;
  clearInterval(state.timerId);
  state.timerId = null;
};

// flip up, flip down, matches
const flipUp = (el) => {
  el.classList.remove("down");
  el.classList.add("up");
  el.dataset.flipped = "true";
};

const flipDown = (el) => {
  el.classList.remove("up");
  el.classList.add("down");
  el.dataset.flipped = "false";
};

const markMatched = (el) => {
  el.classList.add("matched");
  el.dataset.matched = "true";
};

// game logic
const resetHud = () => {
  movesEl.textContent = "0";
  timeEl.textContent = "00:00";
  messageEl.textContent = "Find a match by clicking two cards!";
};

const newGame = () => {
  stopTimer();

  const { rows, cols } = DIFFICULTIES[difficultyEl.value];
  const totalCards = rows * cols;
  const totalPairs = totalCards / 2;

  // building a deck with slice and flatmap instead of manual nested loops
  const chosen = SYMBOLS.slice(0, totalPairs);
  const deck = shuffle(
    chosen.flatMap((sym) => [{ symbol: sym }, { symbol: sym }])
  );

  state = {
    ...state,
    rows,
    cols,
    deck,
    first: null,
    second: null,
    lock: false,
    moves: 0,
    matchedPairs: 0,
    totalPairs,
    elapsedMs: 0,
    startedAt: null
  };

  resetHud();
  renderGrid(rows, cols, deck);
};

// actions
const onGridClick = (e) => {
  const cardEl = e.target.closest(".card");
  if (!cardEl) return;

  if (state.lock) return;
  if (cardEl.dataset.matched === "true") return;
  if (cardEl.dataset.flipped === "true") return;

  startTimer();
  flipUp(cardEl);

  if (!state.first) {
    state.first = cardEl;
    return;
  }

  state.second = cardEl;
  state.moves += 1;
  movesEl.textContent = String(state.moves);

  const a = state.first.dataset.symbol;
  const b = state.second.dataset.symbol;

  if (a === b) {
    markMatched(state.first);
    markMatched(state.second);

    state.matchedPairs += 1;
    messageEl.textContent = "Yay! You found a match! ✨";

    state.first = null;
    state.second = null;

    if (state.matchedPairs === state.totalPairs) {
      stopTimer();
      messageEl.textContent = `Game Over! Moves: ${state.moves}, Time: ${formatTime(state.elapsedMs)}.`;
    }
  } else {
    state.lock = true;
    messageEl.textContent = "oops! 😵";

    setTimeout(() => {
      flipDown(state.first);
      flipDown(state.second);

      state.first = null;
      state.second = null;
      state.lock = false;
      messageEl.textContent = "Click two cards to find a match.";
    }, 650);
  }
};

// events
difficultyEl.addEventListener("change", newGame);
newGameBtn.addEventListener("click", newGame);
gridEl.addEventListener("click", onGridClick);

// init
newGame();

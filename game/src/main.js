// WORDCHAIN RUSH — the screen: three views (how-to, playing, game over),
// keyboard + mouse input, the clock, and demo states for screenshots (?demo=play / ?demo=over).
import { WORD_SET } from './words.js';
import { createGame, multiplierFor } from './game.js';
import { START_LIVES } from './config.js';
import { sfxGood, sfxBad, sfxTick, sfxOver, sfxStart } from './audio.js';

const $ = (id) => document.getElementById(id);
const game = createGame(WORD_SET);
let lastTick = 0;
let lowTimeWarned = false;

const BEST_KEY = 'wordchain-rush-best';
function bestScore() {
  return Number(window.localStorage.getItem(BEST_KEY) ?? 0) || 0;
}
function saveBest(score) {
  if (score > bestScore()) window.localStorage.setItem(BEST_KEY, String(score));
}

function hearts(lives) {
  return '♥'.repeat(lives) + '♡'.repeat(Math.max(0, START_LIVES - lives));
}

function show(screen) {
  for (const id of ['screen-howto', 'screen-play', 'screen-over']) {
    $(id).classList.toggle('hidden', id !== screen);
  }
}

function render() {
  const s = game.state;
  $('hud-score').textContent = s.score;
  $('hud-chain').textContent = s.chain;
  $('hud-mult').textContent = 'x' + multiplierFor(s.chain);
  $('hud-lives').textContent = hearts(s.lives);
  $('hud-time').textContent = Math.ceil(s.timeLeft) + 's';
  $('time-fill').style.width = Math.max(0, (s.timeLeft / 90) * 100) + '%';
  $('time-fill').classList.toggle('low', s.timeLeft <= 10);
  $('bonus-letter').textContent = s.bonusLetter;
  $('last-word').textContent = s.lastWord ? s.lastWord.toUpperCase() : '—';
  $('need-letter').textContent = s.lastWord
    ? s.lastWord[s.lastWord.length - 1].toUpperCase()
    : 'ANY';
  const msg = $('feedback');
  msg.textContent = s.message;
  msg.className = 'feedback ' + (s.messageKind || '');
  const trail = s.wordsPlayed.slice(-8);
  $('trail').innerHTML = trail.map((w) => `<span class="trail-word">${w.word.toUpperCase()} <b>+${w.points}</b></span>`).join('') || '<span class="trail-empty">Your chain appears here…</span>';
  $('count-words').textContent = s.wordsPlayed.length;
}

function renderOver() {
  const s = game.state;
  saveBest(s.score);
  $('final-score').textContent = s.score;
  $('final-chain').textContent = s.bestChain;
  $('final-words').textContent = s.wordsPlayed.length;
  $('final-best').textContent = bestScore();
  $('over-words').innerHTML = s.wordsPlayed.map((w) => `<span class="trail-word">${w.word.toUpperCase()} <b>+${w.points}</b></span>`).join('') || '<span class="trail-empty">No words played.</span>';
  show('screen-over');
}

function submitCurrent() {
  const input = $('word-input');
  const word = input.value;
  if (!word.trim()) return;
  const res = game.submitWord(word);
  input.value = '';
  input.focus();
  if (res.ok) sfxGood();
  else {
    sfxBad();
    if (game.state.phase === 'over') { render(); sfxOver(); renderOver(); return; }
  }
  render();
}

function startGame() {
  game.start();
  lastTick = performance.now();
  lowTimeWarned = false;
  $('word-input').value = '';
  show('screen-play');
  render();
  $('word-input').focus();
  sfxStart();
}

// Fixed demo states, so the maker's screenshots are reproducible.
function applyDemo(kind) {
  if (kind === 'play') {
    game.start();
    // A real 12-word chain, points computed with the game's own multipliers.
    const chain = [
      ['apple', 9], ['eagle', 6], ['ear', 3], ['rabbit', 10], ['tiger', 6],
      ['rose', 8], ['earth', 16], ['hero', 14], ['ocean', 14], ['night', 18],
      ['table', 21], ['elephant', 39],
    ];
    game.state.wordsPlayed = chain.map(([word, points]) => ({ word, points }));
    game.state.lastWord = 'elephant';
    game.state.score = 164;
    game.state.chain = 12;
    game.state.bestChain = 12;
    game.state.timeLeft = 47;
    game.state.bonusLetter = 'T';
    game.state.message = '+39 — "ELEPHANT" — next word starts with T';
    game.state.messageKind = 'good';
    $('word-input').value = 'toast';
    show('screen-play');
    render();
  } else if (kind === 'over') {
    game.start();
    const chain = [
      ['apple', 9], ['eagle', 6], ['ear', 3], ['rabbit', 10], ['tiger', 6],
      ['rose', 8], ['earth', 16], ['hero', 14], ['ocean', 14], ['night', 18],
      ['table', 21], ['elephant', 39], ['toast', 15], ['tree', 12], ['egg', 15],
      ['game', 28], ['eat', 12], ['tea', 12], ['ant', 12], ['top', 20],
      ['pen', 25], ['net', 15], ['toy', 30], ['yes', 30], ['sun', 15], ['nose', 20],
    ];
    game.state.wordsPlayed = chain.map(([word, points]) => ({ word, points }));
    game.state.lastWord = 'nose';
    game.state.score = 425;
    game.state.chain = 26;
    game.state.bestChain = 26;
    game.state.lives = 0;
    game.state.phase = 'over';
    game.state.message = 'Out of lives!';
    renderOver();
  }
}

function loop(now) {
  if (game.state.phase === 'playing') {
    const dt = Math.min(1, (now - lastTick) / 1000);
    lastTick = now;
    if (game.tick(dt)) {
      sfxOver();
      render();
      renderOver();
    } else {
      if (game.state.timeLeft <= 10 && !lowTimeWarned) { lowTimeWarned = true; }
      if (game.state.timeLeft <= 10 && Math.ceil(game.state.timeLeft) !== Math.ceil(game.state.timeLeft + dt)) sfxTick();
      render();
    }
  } else {
    lastTick = now;
  }
  requestAnimationFrame(loop);
}

$('start-btn').addEventListener('click', startGame);
$('again-btn').addEventListener('click', startGame);
$('submit-btn').addEventListener('click', submitCurrent);
$('word-input').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') submitCurrent();
});
$('howto-best').textContent = bestScore();

const demo = new URLSearchParams(window.location.search).get('demo');
if (demo === 'play' || demo === 'over') applyDemo(demo);
else show('screen-howto');
requestAnimationFrame(loop);

// WORDCHAIN RUSH — the rules, kept free of the DOM so they can be tested on their own.
// The twist: every word must start with the LAST letter of the word before it.
// A valid word scores its letters (Scrabble values) times the chain multiplier,
// +50% when it holds the bonus letter, and buys +4 seconds on the clock.
// A wrong word costs one of three lives. Clock hits zero, or lives hit zero: game over.
import {
  LETTER_VALUES, START_SECONDS, SECONDS_PER_WORD, MAX_SECONDS, START_LIVES,
  MIN_WORD_LENGTH, BONUS_LETTER_MULTIPLIER, CHAIN_STEP, MAX_MULTIPLIER,
} from './config.js';

export function letterPoints(word) {
  let total = 0;
  for (const ch of word.toUpperCase()) total += LETTER_VALUES[ch] ?? 1;
  return total;
}

export function multiplierFor(chain) {
  return Math.min(MAX_MULTIPLIER, 1 + Math.floor(chain / CHAIN_STEP));
}

export function pickBonusLetter(random) {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  return letters[Math.floor(random() * letters.length)];
}

export function createGame(wordSet, random = Math.random) {
  const state = {
    phase: 'howto', // 'howto' | 'playing' | 'over'
    score: 0,
    chain: 0,
    bestChain: 0,
    lives: START_LIVES,
    timeLeft: START_SECONDS,
    lastWord: '',
    used: new Set(),
    bonusLetter: pickBonusLetter(random),
    wordsPlayed: [], // { word, points } in play order
    message: '',
    messageKind: '', // '' | 'good' | 'bad'
  };

  function start() {
    state.phase = 'playing';
    state.score = 0;
    state.chain = 0;
    state.bestChain = 0;
    state.lives = START_LIVES;
    state.timeLeft = START_SECONDS;
    state.lastWord = '';
    state.used = new Set();
    state.bonusLetter = pickBonusLetter(random);
    state.wordsPlayed = [];
    state.message = 'Type any word to start the chain!';
    state.messageKind = '';
  }

  // Returns { ok, points, reason } — reason is one of
  // 'short' | 'unknown' | 'used' | 'wrong-letter' | 'ok' | 'not-playing'.
  function submitWord(raw) {
    if (state.phase !== 'playing') return { ok: false, points: 0, reason: 'not-playing' };
    const word = raw.trim().toLowerCase();
    if (word.length < MIN_WORD_LENGTH) return reject('short');
    if (!wordSet.has(word)) return reject('unknown');
    if (state.used.has(word)) return reject('used');
    if (state.lastWord !== '') {
      const need = state.lastWord[state.lastWord.length - 1];
      if (word[0] !== need) return reject('wrong-letter');
    }
    const base = letterPoints(word);
    const mult = multiplierFor(state.chain);
    let points = base * mult;
    const hitBonus = word.includes(state.bonusLetter.toLowerCase());
    if (hitBonus) points = Math.round(points * BONUS_LETTER_MULTIPLIER);
    state.score += points;
    state.chain += 1;
    state.bestChain = Math.max(state.bestChain, state.chain);
    state.lastWord = word;
    state.used.add(word);
    state.wordsPlayed.push({ word, points });
    state.timeLeft = Math.min(MAX_SECONDS, state.timeLeft + SECONDS_PER_WORD);
    state.bonusLetter = pickBonusLetter(random);
    state.message = `+${points} — "${word.toUpperCase()}"${hitBonus ? ' (BONUS LETTER!)' : ''} — next word starts with ${word[word.length - 1].toUpperCase()}`;
    state.messageKind = 'good';
    return { ok: true, points, reason: 'ok' };
  }

  function reject(reason) {
    state.lives -= 1;
    state.chain = 0;
    state.messageKind = 'bad';
    if (reason === 'short') state.message = 'Too short — words need 3 letters or more.';
    else if (reason === 'unknown') state.message = 'Not in the word list — try another word.';
    else if (reason === 'used') state.message = 'Already used — no repeats in one game.';
    else if (reason === 'wrong-letter') state.message = `Wrong start — your word must begin with ${state.lastWord[state.lastWord.length - 1].toUpperCase()}.`;
    if (state.lives <= 0) {
      state.phase = 'over';
      state.message = 'Out of lives!';
    }
    return { ok: false, points: 0, reason };
  }

  // Advance the clock by dt seconds. Returns true when the clock runs out.
  function tick(dt) {
    if (state.phase !== 'playing') return false;
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.phase = 'over';
      state.message = 'Time up!';
      return true;
    }
    return false;
  }

  return { state, start, submitWord, tick };
}

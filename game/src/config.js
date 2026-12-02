// WORDCHAIN RUSH — tuning: letter values, clock, lives, scoring.
export const LETTER_VALUES = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1,
  M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8,
  Y: 4, Z: 10,
};

export const START_SECONDS = 90;   // clock at the start of a game
export const SECONDS_PER_WORD = 4; // bonus time for every valid word
export const MAX_SECONDS = 90;     // clock never goes above this
export const START_LIVES = 3;      // wrong words cost one life
export const MIN_WORD_LENGTH = 3;  // words shorter than this do not count
export const BONUS_LETTER_MULTIPLIER = 1.5; // word holds the bonus letter: +50%
export const CHAIN_STEP = 5;       // every 5 words in a row, multiplier +1
export const MAX_MULTIPLIER = 5;   // multiplier caps here

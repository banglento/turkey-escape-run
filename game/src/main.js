// Gobble Dash — boot and frame loop. Fixed-step updates, input draining,
// and the ?shot= staging hook for the maker's screenshots.
import { Game } from './game.js';
import { Input } from './input.js';
import { SoundBank } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const sounds = new SoundBank();
const game = new Game(canvas, sounds);
const input = new Input(canvas);

const params = new URLSearchParams(window.location.search);
const shot = applyShot(game, params);

let last = performance.now();
let accumulator = 0;
const STEP = 1 / 60;

function frame(now) {
  const elapsed = Math.min(0.1, (now - last) / 1000);
  last = now;

  for (const action of input.drain()) {
    game.handleAction(action);
  }

  if (!game.holdShot) {
    accumulator += elapsed;
    let steps = 0;
    while (accumulator >= STEP && steps < 5) {
      game.update(STEP);
      accumulator -= STEP;
      steps++;
    }
    if (steps === 5) accumulator = 0;
  } else {
    // A staged screenshot: draw once per frame, never advance the world.
    game.time += elapsed;
  }

  game.draw();
  requestAnimationFrame(frame);
}

// First user gesture unlocks audio everywhere the game needs it.
window.addEventListener('pointerdown', () => sounds.unlock(), { once: true });
window.addEventListener('keydown', () => sounds.unlock(), { once: true });

requestAnimationFrame(frame);

// Expose a handle for headless screenshot runs.
window.__gobbleDash = { game, shot };

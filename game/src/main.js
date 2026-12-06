// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s
// steps (several in a slow frame, none in a fast one), and the renderer paints what is
// there. The game moves between four screens: title, play, paused and win.
//
// ?seed=N fixes the decorative pattern. ?shot=start|play|pantry|end (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import {
  EVENT_BAKE,
  EVENT_ERROR,
  EVENT_PET,
  EVENT_PICKUP,
  EVENT_UNLOCK,
  EVENT_WIN,
  SCREEN_PAUSED,
  SCREEN_PLAY,
  SCREEN_TITLE,
  SCREEN_WIN,
  createWorld,
} from './world.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  // Screen readers (and anyone watching the page's text) hear the screen changes.
  function announce(message) {
    status.textContent = message;
  }

  function playEvents(events) {
    if (events & EVENT_PICKUP) audio.pickup();
    if (events & EVENT_UNLOCK) audio.unlockDoor();
    if (events & EVENT_BAKE) audio.bake();
    if (events & EVENT_WIN) audio.win();
    if (events & EVENT_PET) audio.pet();
    if (events & EVENT_ERROR) audio.error();
  }

  function startGame() {
    world.startGame();
    screen = SCREEN_PLAY;
    audio.click();
    announce('Playing. Find the brass key, open the pantry, bake the Starlight Loaf.');
  }

  function finishGame() {
    screen = SCREEN_WIN;
    if (world.state.score > best) {
      best = world.state.score;
      saveBest(best);
    }
    announce(`The Starlight Loaf is baked! Score ${world.state.score} in ${world.formatTime()}.`);
  }

  const input = createInput(canvas, world, audio, {
    onStart() {
      startGame();
    },
    onRestart() {
      screen = SCREEN_TITLE;
      world.reset();
      announce('The Starlight Bakery. Click to begin.');
    },
    onHotspot(id) {
      if (screen !== SCREEN_PLAY) return;
      const events = world.clickHotspot(id);
      playEvents(events);
      if (events & EVENT_WIN) finishGame();
      else if (events === 0) audio.click();
      const spot = world.findHotspot(id);
      if (spot) announce(`${spot.label}. ${world.state.dialogue?.text ?? ''}`);
    },
    onInventory(index) {
      if (screen !== SCREEN_PLAY) return;
      world.clickInventory(index);
      audio.click();
      const id = world.state.inventory[index];
      if (id) announce(world.state.selected ? `Holding ${world.itemName(id)}.` : `${world.itemName(id)} put back.`);
    },
    onPause() {
      if (screen === SCREEN_PLAY) {
        screen = SCREEN_PAUSED;
        announce('Paused.');
      } else if (screen === SCREEN_PAUSED) {
        screen = SCREEN_PLAY;
        announce('Playing.');
      }
    },
    onMute() {
      const muted = audio.toggleMute();
      announce(muted ? 'Sound off.' : 'Sound on.');
    },
  });

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    while (accumulator >= STEP && (screen === SCREEN_TITLE || screen === SCREEN_PLAY)) {
      world.tick(STEP);
      accumulator -= STEP;
    }
    if (screen !== SCREEN_TITLE && screen !== SCREEN_PLAY) accumulator = 0;
    renderer.draw(world.state, screen, best);
  }

  // Leaving the tab pauses a running game rather than letting the clock run unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('The Starlight Bakery. Press Space or click to start.');
  requestAnimationFrame(frame);
}

// A small hook for automated play-testing (no network, no effect on play).
window.__bakery = {
  world,
  start: () => world.startGame(),
  click: (id) => world.clickHotspot(id),
  select: (id) => world.selectItemForShot(id),
  inventory: (index) => world.clickInventory(index),
};

if (shot) runShot(shot);
else runGame();

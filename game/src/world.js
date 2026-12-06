// The game's rules and state, with no drawing and no browser in it: two scenes, the
// inventory, the puzzle chain, dialogue, score and time. Hotspot clicks go through
// clickHotspot(id); the renderer reads state only. Nothing here allocates per frame
// except short dialogue strings.

import { FIELD, HOTSPOTS, ITEMS, POINTS, TIME_BONUS_MAX, TIME_BONUS_PER_SECOND } from './config.js';
import { INTRO_LINE, LINES, WIN_LINE, misoLine } from './dialogue.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_WIN = 'win';

export const EVENT_PICKUP = 1;
export const EVENT_UNLOCK = 2;
export const EVENT_BAKE = 4;
export const EVENT_WIN = 8;
export const EVENT_ERROR = 16;
export const EVENT_PET = 32;

/** Seeded decoration: stars outside the window, dust motes, shelf-jar colours. */
function makeDecor(random) {
  const stars = [];
  for (let i = 0; i < 26; i += 1) {
    stars.push({ x: random.range(86, 284), y: random.range(96, 274), r: random.range(1, 2.6), tw: random.range(0, 6.28) });
  }
  const motes = [];
  for (let i = 0; i < 18; i += 1) {
    motes.push({ x: random.range(40, 1240), y: random.range(60, 520), r: random.range(1.5, 3.5), s: random.range(4, 12) });
  }
  const jarTints = ['#d98a6a', '#8ab87a', '#c9a86a', '#7a9ac9', '#b87a9a', '#d9c06a'];
  const jars = [];
  for (let i = 0; i < 6; i += 1) jars.push(random.pick(jarTints));
  return { stars, motes, jars };
}

export function createWorld(random) {
  const state = {
    screen: SCREEN_TITLE,
    scene: 'kitchen',
    inventory: [],
    selected: null,
    hover: null,
    focus: null,
    flags: {},
    dialogue: null,
    time: 0,
    moves: 0,
    score: 0,
    best: 0,
    anim: 0,
    decor: makeDecor(random),
  };

  function resetFlags() {
    return {
      key: false,
      matchbox: false,
      pantryUnlocked: false,
      moonmint: false,
      flour: false,
      ovenLit: false,
      loaf: false,
      petted: false,
      pettedTwice: false,
    };
  }

  function reset() {
    state.screen = SCREEN_TITLE;
    state.scene = 'kitchen';
    state.inventory = [];
    state.selected = null;
    state.hover = null;
    state.focus = null;
    state.flags = resetFlags();
    state.dialogue = null;
    state.time = 0;
    state.moves = 0;
    state.score = 0;
    state.anim = 0;
    state.decor = makeDecor(random);
  }

  function say(text, seconds = 6) {
    state.dialogue = { speaker: 'Pippa', text, until: state.anim + seconds };
  }

  function sayForever(text) {
    state.dialogue = { speaker: 'Pippa', text, until: Infinity };
  }

  function hasItem(id) {
    return state.inventory.includes(id);
  }

  function addItem(id) {
    if (!hasItem(id)) state.inventory.push(id);
  }

  function hotspots() {
    return HOTSPOTS[state.scene];
  }

  function findHotspot(id) {
    return hotspots().find((spot) => spot.id === id) ?? null;
  }

  function startGame() {
    reset();
    state.screen = SCREEN_PLAY;
    say(INTRO_LINE, 8);
  }

  function winGame() {
    state.flags.loaf = true;
    addItem('loaf');
    state.score += POINTS.bake;
    const bonus = Math.max(0, TIME_BONUS_MAX - Math.floor(state.time) * TIME_BONUS_PER_SECOND);
    state.score += bonus;
    state.screen = SCREEN_WIN;
    sayForever(WIN_LINE);
  }

  /** Advance clocks; dialogue fades when its time is up. */
  function tick(dt) {
    state.anim += dt;
    if (state.screen === SCREEN_PLAY) state.time += dt;
    if (state.dialogue && state.anim > state.dialogue.until) state.dialogue = null;
  }

  /**
   * The one entry point for clicking a hotspot. `selected` is the inventory item the
   * player chose first, if any. Returns an event bitmask for sounds and announcements.
   */
  function clickHotspot(id) {
    if (state.screen !== SCREEN_PLAY) return 0;
    const spot = findHotspot(id);
    if (!spot) return 0;
    state.moves += 1;
    const used = state.selected;
    state.selected = null;

    switch (id) {
      case 'board': {
        if (!state.flags.key) {
          state.flags.key = true;
          addItem('key');
          state.score += POINTS.key;
          say(LINES.boardFirst);
          return EVENT_PICKUP;
        }
        say(LINES.boardAgain);
        return 0;
      }
      case 'drawer': {
        if (!state.flags.matchbox) {
          state.flags.matchbox = true;
          addItem('matchbox');
          state.score += POINTS.matchbox;
          say(LINES.drawerFirst);
          return EVENT_PICKUP;
        }
        say(LINES.drawerAgain);
        return 0;
      }
      case 'door': {
        if (!state.flags.pantryUnlocked) {
          if (used === 'key') {
            state.flags.pantryUnlocked = true;
            state.score += POINTS.unlock;
            say(LINES.doorUnlocked, 5);
            state.scene = 'pantry';
            state.hover = null;
            state.focus = null;
            return EVENT_UNLOCK;
          }
          say(LINES.doorLocked);
          return EVENT_ERROR;
        }
        state.scene = 'pantry';
        state.hover = null;
        state.focus = null;
        say(LINES.doorOpen, 4);
        return 0;
      }
      case 'backdoor': {
        state.scene = 'kitchen';
        state.hover = null;
        state.focus = null;
        say('Back in the kitchen — the oven is waiting.', 4);
        return 0;
      }
      case 'oven': {
        if (used === 'matchbox' && !state.flags.ovenLit) {
          state.flags.ovenLit = true;
          state.score += POINTS.lightOven;
          say(LINES.ovenLit);
          return EVENT_UNLOCK;
        }
        if (!state.flags.ovenLit) {
          say(used ? LINES.wrongItem : LINES.ovenCold);
          return used ? EVENT_ERROR : 0;
        }
        if (state.flags.moonmint && state.flags.flour) {
          say(LINES.ovenReady, 3);
          winGame();
          return EVENT_BAKE | EVENT_WIN;
        }
        say(LINES.ovenWaiting);
        return 0;
      }
      case 'moonmint': {
        if (!state.flags.moonmint) {
          state.flags.moonmint = true;
          addItem('moonmint');
          state.score += POINTS.moonmint;
          say(LINES.moonmintFirst);
          return EVENT_PICKUP;
        }
        say(LINES.moonmintAgain);
        return 0;
      }
      case 'flour': {
        if (!state.flags.flour) {
          state.flags.flour = true;
          addItem('flour');
          state.score += POINTS.flour;
          say(LINES.flourFirst);
          return EVENT_PICKUP;
        }
        say(LINES.flourAgain);
        return 0;
      }
      case 'miso': {
        const line = misoLine(state);
        if (!state.flags.petted) {
          state.flags.petted = true;
          state.score += POINTS.pet;
        } else if (state.flags.pantryUnlocked) {
          state.flags.pettedTwice = true;
        }
        say(line, 5);
        return EVENT_PET;
      }
      case 'window': {
        say(LINES.window, 5);
        return 0;
      }
      case 'jar': {
        say(LINES.jar, 5);
        return 0;
      }
      default: {
        if (used) {
          say(LINES.wrongItem);
          return EVENT_ERROR;
        }
        say(LINES.nothingHere, 3);
        return 0;
      }
    }
  }

  /** Click an inventory slot: select that item, or put it back down. */
  function clickInventory(index) {
    if (state.screen !== SCREEN_PLAY) return;
    const id = state.inventory[index];
    if (!id) return;
    state.selected = state.selected === id ? null : id;
  }

  /** Pick an inventory item up by id (used by the screenshot stager, not by players). */
  function selectItemForShot(id) {
    if (state.screen !== SCREEN_PLAY) return;
    state.selected = hasItem(id) ? id : null;
  }

  function formatTime() {
    const total = Math.floor(state.time);
    const minutes = Math.floor(total / 60);
    const seconds = total % 60;
    return `${minutes}:${String(seconds).padStart(2, '0')}`;
  }

  function itemName(id) {
    return ITEMS[id]?.name ?? id;
  }

  return {
    state,
    reset,
    startGame,
    winGame,
    tick,
    clickHotspot,
    clickInventory,
    selectItemForShot,
    hotspots,
    findHotspot,
    hasItem,
    addItem,
    say,
    sayForever,
    formatTime,
    itemName,
  };
}

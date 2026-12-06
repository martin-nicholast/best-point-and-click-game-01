// Mouse and keyboard input. Mouse: hover a hotspot to see its label, click to use it;
// click an inventory slot to pick an item up, then click a hotspot to use it there.
// Keyboard: Tab cycles hotspots, Enter activates the focused one, I cycles the
// inventory selection, Esc pauses, M mutes, Space/Enter starts the game.

import { FIELD } from './config.js';
import { SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './world.js';

const INVENTORY = { x: 412, y: 648, slot: 76, size: 64, count: 6 };

function toLogical(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * FIELD.width,
    y: ((clientY - rect.top) / rect.height) * FIELD.height,
  };
}

function inside(point, rect) {
  return point.x >= rect.x && point.x <= rect.x + rect.w && point.y >= rect.y && point.y <= rect.y + rect.h;
}

export function createInput(canvas, world, audio, hooks) {
  const state = world.state;

  function hotspotAt(point) {
    if (state.screen !== SCREEN_PLAY) return null;
    return world.hotspots().find((spot) => inside(point, spot)) ?? null;
  }

  function inventoryIndexAt(point) {
    if (state.screen !== SCREEN_PLAY) return -1;
    if (point.y < INVENTORY.y || point.y > INVENTORY.y + INVENTORY.slot) return -1;
    const index = Math.floor((point.x - INVENTORY.x) / INVENTORY.slot);
    return index >= 0 && index < INVENTORY.count ? index : -1;
  }

  function focusNext(direction) {
    const spots = world.hotspots();
    if (spots.length === 0) return;
    const current = spots.findIndex((spot) => spot.id === state.focus);
    const next = (current + direction + spots.length) % spots.length;
    state.focus = spots[next].id;
    state.hover = spots[next].id;
  }

  function activateFocused() {
    if (!state.focus) focusNext(1);
    if (state.focus) hooks.onHotspot(state.focus);
  }

  function cycleInventory() {
    if (state.inventory.length === 0) return;
    const current = state.inventory.indexOf(state.selected);
    const next = (current + 1) % state.inventory.length;
    state.selected = state.inventory[next];
  }

  canvas.addEventListener('mousemove', (event) => {
    const point = toLogical(canvas, event.clientX, event.clientY);
    const spot = hotspotAt(point);
    state.hover = spot ? spot.id : null;
    canvas.style.cursor = spot || inventoryIndexAt(point) >= 0 ? 'pointer' : 'default';
  });

  canvas.addEventListener('click', (event) => {
    audio.unlock();
    const point = toLogical(canvas, event.clientX, event.clientY);
    if (state.screen === SCREEN_TITLE) {
      hooks.onStart();
      return;
    }
    if (state.screen === SCREEN_WIN) {
      hooks.onRestart();
      return;
    }
    if (state.screen !== SCREEN_PLAY) return;
    const slot = inventoryIndexAt(point);
    if (slot >= 0) {
      hooks.onInventory(slot);
      return;
    }
    const spot = hotspotAt(point);
    if (spot) hooks.onHotspot(spot.id);
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    audio.unlock();
    if (event.code === 'KeyM') {
      hooks.onMute();
      return;
    }
    if (event.code === 'Escape') {
      hooks.onPause();
      return;
    }
    if (state.screen === SCREEN_TITLE || state.screen === SCREEN_WIN) {
      if (event.code === 'Space' || event.code === 'Enter') {
        event.preventDefault();
        if (state.screen === SCREEN_TITLE) hooks.onStart();
        else hooks.onRestart();
      }
      return;
    }
    if (state.screen !== SCREEN_PLAY) return;
    if (event.code === 'Tab') {
      event.preventDefault();
      focusNext(event.shiftKey ? -1 : 1);
    } else if (event.code === 'Enter' || event.code === 'Space') {
      event.preventDefault();
      activateFocused();
    } else if (event.code === 'KeyI') {
      cycleInventory();
    }
  });

  return { inventoryLayout: INVENTORY };
}

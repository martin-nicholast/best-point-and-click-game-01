// The screenshot scenes behind ?shot=start|play|pantry|end. Each one plays the real
// rules forward from a fresh world — the same clicks a player would make — so the frame
// is what a short game really looks like, and the same seed always gives the same frame.

import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './world.js';

/**
 * Set `world` to the named scene and return the screen to draw over it and the best
 * score to show. Dialogue is pinned open (until: Infinity) so the line is in the shot.
 */
export function stageShot(name, world) {
  const state = world.state;
  world.reset();

  if (name === 'play') {
    // Mid-puzzle: key and matchbox collected, Pippa mid-sentence, oven in sight.
    world.startGame();
    world.clickHotspot('board');
    world.clickHotspot('drawer');
    state.hover = 'oven';
    state.focus = 'oven';
    world.say('The key! And matches… now, how do I get into the pantry?', 9999);
    return { screen: SCREEN_PLAY, best: 0 };
  }

  if (name === 'pantry') {
    // Inside the pantry: key used, moonmint gathered, flour sack glowing ahead.
    world.startGame();
    world.clickHotspot('board');
    world.clickHotspot('drawer');
    world.selectItemForShot('key');
    world.clickHotspot('door');
    world.clickHotspot('moonmint');
    state.hover = 'flour';
    state.focus = 'flour';
    world.say('Moonmint, glowing like it remembers the moon. Now the starlight flour!', 9999);
    return { screen: SCREEN_PLAY, best: 0 };
  }

  if (name === 'end') {
    // The whole chain, played through: key, matches, pantry, mint, flour, lit oven, bake.
    world.startGame();
    world.clickHotspot('board');
    world.clickHotspot('drawer');
    world.selectItemForShot('key');
    world.clickHotspot('door');
    world.clickHotspot('moonmint');
    world.clickHotspot('flour');
    world.clickHotspot('backdoor');
    world.selectItemForShot('matchbox');
    world.clickHotspot('oven');
    // A tidy, human-feeling finish time, set before the bake so the bonus matches it.
    state.time = 94;
    world.clickHotspot('oven');
    state.screen = SCREEN_WIN;
    return { screen: SCREEN_WIN, best: state.score };
  }

  // start: the title over the kitchen, a few seconds of lamplight and dust in.
  for (let i = 0; i < 180; i += 1) world.tick(1 / 60);
  return { screen: SCREEN_TITLE, best: 0 };
}

// Every spoken line in the game. Pippa is the baker; Miso the cat only meows, but what
// Pippa says about him changes with what the player has already done — the cat remembers.

// Lines Pippa says when a hotspot is clicked with no useful item selected.
export const LINES = {
  boardFirst:
    'Behind the recipe board — the brass key! Grandma hid it here so I would never lose it.',
  boardAgain:
    'The Starlight Loaf recipe, in Grandma’s handwriting. Moonmint, starlight flour, and a warm oven.',
  drawerFirst:
    'The matchbox! One strike and the oven will sing. Careful, Pippa — matches bite.',
  drawerAgain: 'Just spare aprons and a very old rolling pin. Nothing else in here.',
  doorLocked:
    'Locked. The pantry key hangs behind the recipe board — Grandma always hid it there.',
  doorUnlocked: 'The pantry! It smells of mint and old wood in here.',
  doorOpen: 'Into the pantry — the moonmint should be on the left shelf.',
  ovenCold:
    'The oven is cold as a winter morning. I need a flame — the matchbox, in the drawer.',
  ovenLit:
    'There! The oven hums warm and golden. Now the moonmint and the starlight flour.',
  ovenReady:
    'Everything is ready! Moonmint, starlight flour, a warm oven — time to bake the Starlight Loaf!',
  ovenWaiting:
    'The oven is warm and waiting. I still need moonmint and starlight flour from the pantry.',
  moonmintFirst:
    'Moonmint! It glows faintly, like it remembers the moon. Into the basket it goes.',
  moonmintAgain: 'The moonmint pot is empty now — I took the last glowing sprig.',
  flourFirst:
    'Starlight flour — it sparkles even in the dark. This is the heart of the loaf.',
  flourAgain: 'The sack is nearly empty, but I have what I need.',
  jar: 'Star sugar, cloud salt, jars of summer jam… Grandma kept everything, just in case.',
  window:
    'Dusk over the rooftops. Somewhere out there, the whole town is waiting for the Starlight Loaf.',
  wrongItem: 'That doesn’t work here. Hmm… what did Grandma always say? “One thing at a time.”',
  nothingHere: 'Nothing more to find here.',
};

// What Pippa says when Miso is petted. The cat remembers: the first pet, the pet after
// the key is found, and the pet once the loaf is on its way each get their own line.
export function misoLine(state) {
  if (state.flags.loaf) return 'Miso: Meow! (He can smell the loaf already. Cats always know.)';
  if (state.flags.pantryUnlocked && !state.flags.pettedTwice) {
    return 'Miso: Mrrp! (He trots to the pantry door, tail high — he remembers the way.)';
  }
  if (!state.flags.petted) {
    return 'Miso: Meow! (He purrs and bumps his head against your hand. Best assistant in the bakery.)';
  }
  return 'Miso: Purrr… (He curls up on the warm counter, supervising, as always.)';
}

export const INTRO_LINE =
  'The Starlight Loaf must be ready before the festival — but the recipe is hidden, the pantry is locked, and the oven is cold!';

export const WIN_LINE =
  'The Starlight Loaf! Golden, glowing, smelling of mint and starlight. The festival is saved!';

export const TITLE_LINE = 'A cozy point-and-click tale';

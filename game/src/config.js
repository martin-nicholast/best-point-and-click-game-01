// Every tuning number, colour and hotspot layout in one place. The playfield is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule below depends
// on the screen size. All art is painted procedurally on canvas — no image files.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const FONT_TITLE = 'Georgia, "Times New Roman", serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'starlight-bakery.best';

/** Points for each step of the puzzle chain; the win adds a time bonus on top. */
export const POINTS = {
  key: 100,
  matchbox: 100,
  unlock: 150,
  moonmint: 100,
  flour: 100,
  lightOven: 150,
  bake: 400,
  pet: 10,
};

export const TIME_BONUS_MAX = 300;
export const TIME_BONUS_PER_SECOND = 2;

export const PALETTE = {
  wall: '#7a5a78',
  wallWarm: '#8f6a72',
  floor: '#6b4a3a',
  floorLight: '#7d5a45',
  counter: '#8a5a34',
  counterTop: '#a9743f',
  woodDark: '#5d3a22',
  cream: '#f7ead2',
  parchment: '#f3e5c3',
  ink: '#3a2a1e',
  gold: '#e8b64c',
  goldGlow: '#ffd97a',
  mint: '#7fd8a4',
  starlight: '#bfe3ff',
  ovenIron: '#4a4a55',
  ovenGlow: '#ff9a3c',
  dialogueBg: 'rgba(247, 234, 210, 0.97)',
  inventoryBg: 'rgba(58, 38, 26, 0.92)',
  night: '#2c2a55',
};

/** Inventory items: id, display name, and the colour their painted icon leans on. */
export const ITEMS = {
  key: { name: 'Brass Key', tint: '#e8b64c' },
  matchbox: { name: 'Matchbox', tint: '#c96a4a' },
  moonmint: { name: 'Moonmint', tint: '#7fd8a4' },
  flour: { name: 'Starlight Flour', tint: '#e8ecff' },
  loaf: { name: 'Starlight Loaf', tint: '#d99a3c' },
};

/**
 * Hotspots per scene. x/y/w/h are logical pixels; label is the hover text; the
 * renderer draws the glowing outline from the same rect, so what you see is clickable.
 */
export const HOTSPOTS = {
  kitchen: [
    { id: 'window', label: 'Window — the dusk sky', x: 70, y: 80, w: 230, h: 210 },
    { id: 'board', label: 'Recipe Board', x: 560, y: 105, w: 170, h: 150 },
    { id: 'miso', label: 'Miso the Cat', x: 610, y: 400, w: 120, h: 80 },
    { id: 'oven', label: 'Oven', x: 770, y: 300, w: 220, h: 220 },
    { id: 'drawer', label: 'Drawer', x: 340, y: 480, w: 150, h: 75 },
    { id: 'door', label: 'Pantry Door', x: 1020, y: 140, w: 165, h: 380 },
  ],
  pantry: [
    { id: 'moonmint', label: 'Moonmint Plant', x: 150, y: 280, w: 180, h: 150 },
    { id: 'jar', label: 'Jar of Star Sugar', x: 380, y: 210, w: 130, h: 130 },
    { id: 'flour', label: 'Flour Sack', x: 880, y: 420, w: 190, h: 140 },
    { id: 'backdoor', label: 'Back to the Kitchen', x: 560, y: 150, w: 170, h: 370 },
  ],
};

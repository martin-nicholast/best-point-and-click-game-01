// Drawing only: the world's state and the current screen in, pixels out. Every background,
// character and icon is painted procedurally on canvas — no image files, no fonts fetched.
// The 1280x720 playfield is the canvas itself; CSS scales it to the window.

import { FIELD, FONT_TITLE, FONT_UI, HOTSPOTS, ITEMS, PALETTE } from './config.js';
import { SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './world.js';
import { TITLE_LINE } from './dialogue.js';

const INVENTORY = { x: 412, y: 648, slot: 76, size: 64, count: 6 };
const DIALOGUE = { x: 80, y: 536, w: 1120, h: 100 };

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function softBlob(ctx, x, y, rx, ry, color, alpha = 0.5) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function createRenderer(canvas) {
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;
  const ctx = canvas.getContext('2d');

  function paintWall() {
    const g = ctx.createLinearGradient(0, 0, 0, 540);
    g.addColorStop(0, '#6a4a68');
    g.addColorStop(0.6, PALETTE.wall);
    g.addColorStop(1, PALETTE.wallWarm);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, 540);
    // Warm watercolour washes.
    softBlob(ctx, 300, 140, 260, 120, '#a87a6a', 0.25);
    softBlob(ctx, 980, 110, 280, 130, '#c99a5a', 0.22);
    softBlob(ctx, 640, 420, 320, 90, '#5a3a58', 0.3);
    // Wainscot line and floor.
    ctx.fillStyle = '#5d3a4a';
    ctx.fillRect(0, 516, 1280, 6);
    const fg = ctx.createLinearGradient(0, 522, 0, 720);
    fg.addColorStop(0, PALETTE.floorLight);
    fg.addColorStop(1, PALETTE.floor);
    ctx.fillStyle = fg;
    ctx.fillRect(0, 522, 1280, 198);
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 2;
    for (let x = 0; x <= 1280; x += 160) {
      ctx.beginPath();
      ctx.moveTo(x, 522);
      ctx.lineTo(x - 60, 720);
      ctx.stroke();
    }
    // Rug under Pippa.
    ctx.fillStyle = '#a34a52';
    rr(ctx, 380, 600, 520, 44, 20);
    ctx.fill();
    ctx.strokeStyle = '#e8b64c';
    ctx.lineWidth = 3;
    rr(ctx, 396, 608, 488, 28, 14);
    ctx.stroke();
  }

  function paintWindow(state) {
    ctx.save();
    ctx.fillStyle = '#3a2a22';
    rr(ctx, 70, 80, 230, 210, 10);
    ctx.fill();
    const g = ctx.createLinearGradient(0, 92, 0, 278);
    g.addColorStop(0, '#1d1b45');
    g.addColorStop(1, '#5a3a78');
    ctx.fillStyle = g;
    ctx.fillRect(82, 92, 206, 186);
    // Stars and moon.
    for (const star of state.decor.stars) {
      const tw = 0.55 + 0.45 * Math.sin(state.anim * 1.5 + star.tw);
      ctx.globalAlpha = tw;
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#f7ead2';
    ctx.beginPath();
    ctx.arc(240, 140, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8d5a8';
    ctx.beginPath();
    ctx.arc(232, 134, 6, 0, Math.PI * 2);
    ctx.arc(248, 150, 4, 0, Math.PI * 2);
    ctx.fill();
    // Rooftops.
    ctx.fillStyle = '#241a33';
    ctx.beginPath();
    ctx.moveTo(82, 278);
    ctx.lineTo(140, 232);
    ctx.lineTo(200, 278);
    ctx.lineTo(240, 244);
    ctx.lineTo(288, 278);
    ctx.closePath();
    ctx.fill();
    // Window crossbars and sill.
    ctx.fillStyle = '#3a2a22';
    ctx.fillRect(180, 92, 10, 186);
    ctx.fillRect(82, 180, 206, 10);
    ctx.fillStyle = '#8a5a34';
    ctx.fillRect(60, 278, 250, 14);
    ctx.restore();
  }

  function paintBoard(state) {
    ctx.save();
    ctx.fillStyle = '#5d3a22';
    rr(ctx, 560, 105, 170, 150, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.parchment;
    rr(ctx, 568, 113, 154, 134, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `bold 17px ${FONT_TITLE}`;
    ctx.textAlign = 'center';
    ctx.fillText('STARLIGHT', 645, 140);
    ctx.fillText('LOAF', 645, 162);
    ctx.font = `italic 14px ${FONT_TITLE}`;
    ctx.fillStyle = '#7a5a3a';
    ctx.fillText('moonmint · flour', 645, 188);
    ctx.fillText('a warm oven', 645, 208);
    ctx.fillText('— Grandma —', 645, 230);
    // The key hangs behind the board once found.
    if (!state.flags.key) {
      ctx.fillStyle = PALETTE.gold;
      ctx.beginPath();
      ctx.arc(712, 128, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function paintDoor(state) {
    ctx.save();
    ctx.fillStyle = '#4a2c1a';
    rr(ctx, 1020, 140, 165, 380, 12);
    ctx.fill();
    ctx.fillStyle = '#6b4226';
    rr(ctx, 1032, 152, 141, 356, 8);
    ctx.fill();
    ctx.strokeStyle = '#4a2c1a';
    ctx.lineWidth = 4;
    rr(ctx, 1048, 170, 109, 150, 6);
    ctx.stroke();
    rr(ctx, 1048, 340, 109, 150, 6);
    ctx.stroke();
    // Brass knob and lock.
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(1150, 340, 9, 0, Math.PI * 2);
    ctx.fill();
    if (!state.flags.pantryUnlocked) {
      ctx.fillStyle = '#3a2a1e';
      rr(ctx, 1090, 300, 26, 34, 5);
      ctx.fill();
      ctx.fillStyle = PALETTE.gold;
      ctx.beginPath();
      ctx.arc(1103, 312, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(1100, 314, 6, 12);
    } else {
      ctx.fillStyle = '#2c2a55';
      ctx.beginPath();
      ctx.arc(1103, 312, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    // Little sign.
    ctx.fillStyle = PALETTE.parchment;
    rr(ctx, 1052, 200, 100, 30, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `bold 15px ${FONT_TITLE}`;
    ctx.textAlign = 'center';
    ctx.fillText('PANTRY', 1102, 220);
    ctx.restore();
  }

  function paintOven(state) {
    ctx.save();
    ctx.fillStyle = '#3a3a44';
    rr(ctx, 770, 300, 220, 220, 12);
    ctx.fill();
    const g = ctx.createLinearGradient(0, 300, 0, 520);
    g.addColorStop(0, '#55555f');
    g.addColorStop(1, PALETTE.ovenIron);
    ctx.fillStyle = g;
    rr(ctx, 782, 312, 196, 196, 8);
    ctx.fill();
    // Knobs and handle.
    ctx.fillStyle = '#22222a';
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(820 + i * 50, 332, 10, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#c9c9d4';
    rr(ctx, 800, 352, 160, 10, 5);
    ctx.fill();
    // Oven window: cold dark, or warm glowing when lit.
    if (state.flags.ovenLit) {
      const pulse = 0.75 + 0.25 * Math.sin(state.anim * 3);
      const og = ctx.createRadialGradient(880, 430, 8, 880, 430, 90);
      og.addColorStop(0, `rgba(255, 170, 60, ${0.85 * pulse})`);
      og.addColorStop(1, 'rgba(255, 120, 30, 0)');
      ctx.fillStyle = og;
      ctx.fillRect(790, 360, 180, 130);
      ctx.fillStyle = '#ff9a3c';
      rr(ctx, 800, 372, 160, 108, 8);
      ctx.fill();
      ctx.fillStyle = '#ffd97a';
      ctx.beginPath();
      ctx.ellipse(880, 430, 52, 30, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#1c1c22';
      rr(ctx, 800, 372, 160, 108, 8);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.beginPath();
      ctx.moveTo(812, 372);
      ctx.lineTo(850, 372);
      ctx.lineTo(820, 480);
      ctx.lineTo(800, 480);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function paintCounter(state) {
    ctx.save();
    // Counter body and top.
    ctx.fillStyle = '#6b4226';
    ctx.fillRect(0, 470, 740, 90);
    ctx.fillStyle = PALETTE.counterTop;
    rr(ctx, -10, 458, 770, 26, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 2;
    for (let x = 120; x < 740; x += 120) {
      ctx.beginPath();
      ctx.moveTo(x, 486);
      ctx.lineTo(x, 556);
      ctx.stroke();
    }
    // Drawer (front panel + handle).
    ctx.fillStyle = '#7d4f2c';
    rr(ctx, 340, 480, 150, 75, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.gold;
    rr(ctx, 395, 512, 40, 8, 4);
    ctx.fill();
    // Shelf with jars above the counter.
    ctx.fillStyle = '#5d3a22';
    ctx.fillRect(60, 420, 260, 12);
    const jarColors = state.decor.jars;
    for (let i = 0; i < 5; i += 1) {
      const x = 78 + i * 50;
      ctx.fillStyle = jarColors[i % jarColors.length];
      rr(ctx, x, 378, 34, 42, 6);
      ctx.fill();
      ctx.fillStyle = '#e8d5a8';
      ctx.fillRect(x + 8, 392, 18, 14);
      ctx.fillStyle = '#3a2a1e';
      ctx.fillRect(x + 2, 372, 30, 8);
    }
    // Hanging lamp.
    ctx.strokeStyle = '#2c2a22';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(640, 0);
    ctx.lineTo(640, 66);
    ctx.stroke();
    ctx.fillStyle = '#3a2a22';
    ctx.beginPath();
    ctx.moveTo(612, 66);
    ctx.lineTo(668, 66);
    ctx.lineTo(656, 96);
    ctx.lineTo(624, 96);
    ctx.closePath();
    ctx.fill();
    const glow = ctx.createRadialGradient(640, 100, 4, 640, 100, 90);
    glow.addColorStop(0, 'rgba(255, 214, 130, 0.55)');
    glow.addColorStop(1, 'rgba(255, 214, 130, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(540, 20, 200, 170);
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(640, 98, 9, 0, Math.PI * 2);
    ctx.fill();
    // Dust motes drifting in the lamplight.
    ctx.fillStyle = 'rgba(255, 233, 168, 0.7)';
    for (const mote of state.decor.motes) {
      const y = mote.y + Math.sin(state.anim * 0.4 + mote.x) * 6;
      ctx.beginPath();
      ctx.arc(mote.x, y, mote.r * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function paintPippa(state) {
    // Pippa: young baker, brown hair in a bun, cream dress, flour-dusted apron.
    const bob = Math.sin(state.anim * 1.6) * 2;
    const x = 505;
    const feetY = 560;
    ctx.save();
    ctx.translate(x, feetY + bob);
    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 52, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    // Dress.
    ctx.fillStyle = '#c96a6a';
    ctx.beginPath();
    ctx.moveTo(-34, -118);
    ctx.quadraticCurveTo(-52, -40, -46, 0);
    ctx.lineTo(46, 0);
    ctx.quadraticCurveTo(52, -40, 34, -118);
    ctx.closePath();
    ctx.fill();
    // Apron.
    ctx.fillStyle = '#f7ead2';
    ctx.beginPath();
    ctx.moveTo(-24, -112);
    ctx.lineTo(24, -112);
    ctx.lineTo(34, -18);
    ctx.lineTo(-34, -18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8b64c';
    ctx.fillRect(-24, -112, 48, 6);
    // Arms.
    ctx.strokeStyle = '#f2c9a0';
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-26, -106);
    ctx.quadraticCurveTo(-44, -80, -36, -58);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(26, -106);
    ctx.quadraticCurveTo(44, -80, 36, -58);
    ctx.stroke();
    // Head and hair.
    ctx.fillStyle = '#f2c9a0';
    ctx.beginPath();
    ctx.arc(0, -152, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5a3a28';
    ctx.beginPath();
    ctx.arc(0, -158, 31, Math.PI, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -184, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8b64c';
    ctx.fillRect(-13, -178, 26, 5);
    // Face.
    ctx.fillStyle = '#2c2a22';
    ctx.beginPath();
    ctx.arc(-11, -150, 3.4, 0, Math.PI * 2);
    ctx.arc(11, -150, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(220, 110, 110, 0.55)';
    ctx.beginPath();
    ctx.arc(-19, -140, 5, 0, Math.PI * 2);
    ctx.arc(19, -140, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a4a3a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -140, 7, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    // Shoes.
    ctx.fillStyle = '#5a3a28';
    ctx.beginPath();
    ctx.ellipse(-20, -2, 14, 6, 0, 0, Math.PI * 2);
    ctx.ellipse(20, -2, 14, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function paintMiso(state) {
    // Miso: orange tabby cat sitting on the counter, tail curled, watching the player.
    const blink = (state.anim % 4.2) < 0.15 ? 0.2 : 1;
    const x = 668;
    const y = 462;
    ctx.save();
    ctx.translate(x, y);
    // Tail.
    ctx.strokeStyle = '#e08a3c';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-30, -6);
    ctx.quadraticCurveTo(-58, -2, -52, -30);
    ctx.stroke();
    // Body.
    ctx.fillStyle = '#e8a04c';
    ctx.beginPath();
    ctx.ellipse(0, -22, 34, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    // Stripes.
    ctx.strokeStyle = '#c97a2c';
    ctx.lineWidth = 4;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * 14 - 6, -44);
      ctx.lineTo(i * 14 + 2, -30);
      ctx.stroke();
    }
    // Head.
    ctx.beginPath();
    ctx.arc(6, -52, 22, 0, Math.PI * 2);
    ctx.fill();
    // Ears.
    ctx.fillStyle = '#e8a04c';
    ctx.beginPath();
    ctx.moveTo(-10, -66);
    ctx.lineTo(-16, -84);
    ctx.lineTo(0, -72);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(16, -68);
    ctx.lineTo(26, -84);
    ctx.lineTo(28, -66);
    ctx.closePath();
    ctx.fill();
    // Eyes (blink) and nose.
    ctx.fillStyle = '#2c2a22';
    ctx.save();
    ctx.scale(1, blink);
    ctx.beginPath();
    ctx.arc(-2, -52, 3.4, 0, Math.PI * 2);
    ctx.arc(14, -52, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#c96a6a';
    ctx.beginPath();
    ctx.moveTo(3, -44);
    ctx.lineTo(9, -44);
    ctx.lineTo(6, -40);
    ctx.closePath();
    ctx.fill();
    // Paws.
    ctx.fillStyle = '#f2c9a0';
    ctx.beginPath();
    ctx.ellipse(-14, -2, 10, 5, 0, 0, Math.PI * 2);
    ctx.ellipse(12, -2, 10, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function paintKitchen(state) {
    paintWall();
    paintWindow(state);
    paintBoard(state);
    paintDoor(state);
    paintOven(state);
    paintCounter(state);
    paintPippa(state);
    paintMiso(state);
  }

  function paintPantry(state) {
    // Darker, cooler pantry: tall shelves, jars, herbs, one glowing plant.
    const g = ctx.createLinearGradient(0, 0, 0, 540);
    g.addColorStop(0, '#3a2c4a');
    g.addColorStop(1, '#4a3444');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, 540);
    softBlob(ctx, 300, 120, 260, 110, '#6a4a72', 0.3);
    softBlob(ctx, 1000, 200, 240, 120, '#2c2a55', 0.35);
    const fg = ctx.createLinearGradient(0, 522, 0, 720);
    fg.addColorStop(0, '#5a4030');
    fg.addColorStop(1, '#4a3226');
    ctx.fillStyle = fg;
    ctx.fillRect(0, 522, 1280, 198);
    // Shelves with jars.
    ctx.fillStyle = '#3a2418';
    for (const shelfY of [180, 330]) {
      ctx.fillRect(60, shelfY, 1160, 14);
    }
    const jarColors = state.decor.jars;
    for (let i = 0; i < 8; i += 1) {
      const x = 90 + i * 140;
      ctx.fillStyle = jarColors[i % jarColors.length];
      rr(ctx, x, 116, 64, 64, 8);
      ctx.fill();
      ctx.fillStyle = '#e8d5a8';
      ctx.fillRect(x + 16, 138, 32, 20);
      ctx.fillStyle = '#2c1c12';
      ctx.fillRect(x + 8, 108, 48, 10);
    }
    for (let i = 0; i < 6; i += 1) {
      const x = 120 + i * 150;
      ctx.fillStyle = jarColors[(i + 2) % jarColors.length];
      rr(ctx, x, 268, 56, 62, 8);
      ctx.fill();
      ctx.fillStyle = '#e8d5a8';
      ctx.fillRect(x + 12, 292, 32, 18);
    }
    // Hanging herbs.
    ctx.strokeStyle = '#7a9a5a';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i += 1) {
      const x = 420 + i * 130;
      ctx.beginPath();
      ctx.moveTo(x, 40);
      ctx.lineTo(x, 120);
      ctx.stroke();
      ctx.fillStyle = '#5a7a3a';
      ctx.beginPath();
      ctx.ellipse(x, 130, 14, 26, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Moonmint plant, glowing, on the left.
    const glowPulse = 0.6 + 0.4 * Math.sin(state.anim * 2);
    if (!state.flags.moonmint) {
      const mg = ctx.createRadialGradient(240, 350, 10, 240, 350, 130);
      mg.addColorStop(0, `rgba(127, 216, 164, ${0.5 * glowPulse})`);
      mg.addColorStop(1, 'rgba(127, 216, 164, 0)');
      ctx.fillStyle = mg;
      ctx.fillRect(110, 220, 260, 260);
    }
    ctx.fillStyle = '#8a5a34';
    rr(ctx, 205, 400, 70, 46, 8);
    ctx.fill();
    ctx.strokeStyle = state.flags.moonmint ? '#4a7a5a' : '#7fd8a4';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.moveTo(240, 400);
      ctx.quadraticCurveTo(240 + i * 22, 350, 240 + i * 30, 306 + Math.abs(i) * 8);
      ctx.stroke();
    }
    ctx.fillStyle = state.flags.moonmint ? '#5a8a6a' : '#a8e8c4';
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.ellipse(240 + i * 30, 300 + Math.abs(i) * 8, 12, 7, i * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    // Flour sack on the floor, right.
    ctx.fillStyle = '#e8ecff';
    ctx.beginPath();
    ctx.moveTo(900, 560);
    ctx.quadraticCurveTo(880, 460, 940, 440);
    ctx.quadraticCurveTo(960, 420, 980, 440);
    ctx.quadraticCurveTo(1040, 460, 1050, 560);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c9c9e8';
    ctx.fillRect(955, 428, 40, 16);
    ctx.fillStyle = '#7a7ab8';
    ctx.font = `bold 18px ${FONT_TITLE}`;
    ctx.textAlign = 'center';
    ctx.fillText('★ FLOUR ★', 968, 510);
    if (!state.flags.flour) {
      const sg = ctx.createRadialGradient(968, 490, 6, 968, 490, 80);
      sg.addColorStop(0, 'rgba(191, 227, 255, 0.6)');
      sg.addColorStop(1, 'rgba(191, 227, 255, 0)');
      ctx.fillStyle = sg;
      ctx.fillRect(888, 410, 160, 160);
    }
    // Back door to the kitchen, centre, warm light spilling through.
    ctx.fillStyle = '#4a2c1a';
    rr(ctx, 560, 150, 170, 370, 12);
    ctx.fill();
    const dg = ctx.createLinearGradient(0, 150, 0, 520);
    dg.addColorStop(0, '#f7d9a0');
    dg.addColorStop(1, '#c98a4a');
    ctx.fillStyle = dg;
    rr(ctx, 574, 164, 142, 342, 8);
    ctx.fill();
    ctx.strokeStyle = '#4a2c1a';
    ctx.lineWidth = 4;
    rr(ctx, 590, 180, 110, 150, 6);
    ctx.stroke();
    rr(ctx, 590, 348, 110, 142, 6);
    ctx.stroke();
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(700, 340, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.parchment;
    rr(ctx, 592, 210, 106, 30, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `bold 14px ${FONT_TITLE}`;
    ctx.textAlign = 'center';
    ctx.fillText('KITCHEN →', 645, 230);
    // Pippa visits the pantry too.
    paintPippa(state);
  }

  function paintHotspots(state) {
    const t = state.anim;
    for (const spot of HOTSPOTS[state.scene]) {
      const isHover = state.hover === spot.id;
      const isFocus = state.focus === spot.id;
      const pulse = 0.55 + 0.45 * Math.sin(t * 3 + spot.x * 0.01);
      ctx.save();
      ctx.strokeStyle = isHover || isFocus ? '#ffe9a8' : `rgba(255, 217, 122, ${0.35 + 0.45 * pulse})`;
      ctx.lineWidth = isHover || isFocus ? 4 : 3;
      ctx.setLineDash([10, 8]);
      ctx.lineDashOffset = -t * 24;
      rr(ctx, spot.x - 6, spot.y - 6, spot.w + 12, spot.h + 12, 14);
      ctx.stroke();
      ctx.setLineDash([]);
      // Sparkle dot at the hotspot's corner.
      ctx.fillStyle = `rgba(255, 233, 168, ${0.5 + 0.5 * pulse})`;
      ctx.beginPath();
      ctx.arc(spot.x + spot.w - 4, spot.y + 2, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      if (isHover || isFocus) paintLabel(spot);
    }
  }

  function paintLabel(spot) {
    ctx.save();
    ctx.font = `bold 17px ${FONT_UI}`;
    const w = ctx.measureText(spot.label).width + 28;
    let x = spot.x + spot.w / 2 - w / 2;
    x = Math.max(8, Math.min(1280 - w - 8, x));
    const y = Math.max(8, spot.y - 40);
    ctx.fillStyle = 'rgba(58, 42, 30, 0.95)';
    rr(ctx, x, y, w, 30, 15);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(spot.label, x + w / 2, y + 16);
    ctx.restore();
  }

  function paintDialogue(state) {
    const d = state.dialogue;
    if (!d) return;
    ctx.save();
    ctx.fillStyle = PALETTE.dialogueBg;
    rr(ctx, DIALOGUE.x, DIALOGUE.y, DIALOGUE.w, DIALOGUE.h, 16);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 3;
    rr(ctx, DIALOGUE.x, DIALOGUE.y, DIALOGUE.w, DIALOGUE.h, 16);
    ctx.stroke();
    // Speaker portrait dot.
    ctx.fillStyle = '#c96a6a';
    ctx.beginPath();
    ctx.arc(DIALOGUE.x + 34, DIALOGUE.y + 30, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5a3a28';
    ctx.beginPath();
    ctx.arc(DIALOGUE.x + 34, DIALOGUE.y + 24, 16, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#f2c9a0';
    ctx.beginPath();
    ctx.arc(DIALOGUE.x + 34, DIALOGUE.y + 30, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a5a3a';
    ctx.font = `bold 15px ${FONT_UI}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(d.speaker, DIALOGUE.x + 62, DIALOGUE.y + 28);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `19px ${FONT_TITLE}`;
    const lines = wrapText(ctx, d.text, DIALOGUE.w - 90);
    lines.slice(0, 3).forEach((line, i) => {
      ctx.fillText(line, DIALOGUE.x + 62, DIALOGUE.y + 56 + i * 24);
    });
    ctx.restore();
  }

  function paintItemIcon(id, cx, cy, size) {
    const s = size / 64;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    if (id === 'key') {
      ctx.strokeStyle = PALETTE.gold;
      ctx.fillStyle = PALETTE.gold;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(-12, -8, 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-3, -3);
      ctx.lineTo(16, 14);
      ctx.stroke();
      ctx.fillRect(10, 8, 4, 10);
      ctx.fillRect(16, 14, 4, 8);
    } else if (id === 'matchbox') {
      ctx.fillStyle = '#c96a4a';
      rr(ctx, -20, -12, 40, 24, 4);
      ctx.fill();
      ctx.fillStyle = '#f7ead2';
      ctx.fillRect(-14, -6, 28, 12);
      ctx.fillStyle = '#c96a4a';
      ctx.font = 'bold 9px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('MATCH', 0, 3);
      ctx.strokeStyle = '#e8d5a8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(14, -16);
      ctx.lineTo(22, -24);
      ctx.stroke();
      ctx.fillStyle = '#ff9a3c';
      ctx.beginPath();
      ctx.arc(23, -25, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (id === 'moonmint') {
      ctx.strokeStyle = '#4a9a6a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 18);
      ctx.lineTo(0, -6);
      ctx.stroke();
      ctx.fillStyle = '#7fd8a4';
      for (let i = -1; i <= 1; i += 1) {
        ctx.beginPath();
        ctx.ellipse(i * 12, -8 - Math.abs(i) * 4, 10, 6, i * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#d8ffe8';
      ctx.beginPath();
      ctx.arc(14, -18, 3, 0, Math.PI * 2);
      ctx.arc(-12, -20, 2.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (id === 'flour') {
      ctx.fillStyle = '#e8ecff';
      ctx.beginPath();
      ctx.moveTo(-16, 18);
      ctx.quadraticCurveTo(-20, -8, -8, -14);
      ctx.quadraticCurveTo(0, -20, 8, -14);
      ctx.quadraticCurveTo(20, -8, 16, 18);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#bfe3ff';
      ctx.beginPath();
      ctx.arc(-6, 0, 2.4, 0, Math.PI * 2);
      ctx.arc(6, 6, 2, 0, Math.PI * 2);
      ctx.arc(2, -8, 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (id === 'loaf') {
      ctx.fillStyle = '#d99a3c';
      ctx.beginPath();
      ctx.ellipse(0, 2, 22, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#b97a2c';
      ctx.beginPath();
      ctx.ellipse(0, -4, 18, 8, 0, Math.PI, 0);
      ctx.fill();
      ctx.strokeStyle = '#8a5a22';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-10, -2);
      ctx.lineTo(-4, -8);
      ctx.moveTo(0, -2);
      ctx.lineTo(6, -8);
      ctx.stroke();
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath();
      ctx.arc(14, -10, 2.4, 0, Math.PI * 2);
      ctx.arc(-16, -8, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function paintInventory(state) {
    ctx.save();
    ctx.fillStyle = PALETTE.inventoryBg;
    ctx.fillRect(0, 640, 1280, 80);
    ctx.fillStyle = '#2c1c12';
    ctx.fillRect(0, 640, 1280, 3);
    ctx.fillStyle = '#e8b64c';
    ctx.font = `bold 15px ${FONT_UI}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('INVENTORY', 24, 680);
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillStyle = '#c9b8a0';
    ctx.fillText('click an item, then a hotspot', 24, 700);
    for (let i = 0; i < INVENTORY.count; i += 1) {
      const x = INVENTORY.x + i * INVENTORY.slot;
      const y = INVENTORY.y;
      const id = state.inventory[i];
      ctx.fillStyle = 'rgba(247, 234, 210, 0.12)';
      rr(ctx, x, y, INVENTORY.size, INVENTORY.size, 10);
      ctx.fill();
      if (id) {
        paintItemIcon(id, x + INVENTORY.size / 2, y + INVENTORY.size / 2, 52);
        if (state.selected === id) {
          ctx.strokeStyle = PALETTE.goldGlow;
          ctx.lineWidth = 4;
          rr(ctx, x - 2, y - 2, INVENTORY.size + 4, INVENTORY.size + 4, 12);
          ctx.stroke();
        }
      } else {
        ctx.strokeStyle = 'rgba(247, 234, 210, 0.25)';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        rr(ctx, x, y, INVENTORY.size, INVENTORY.size, 10);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    const selected = state.selected;
    if (selected) {
      ctx.fillStyle = '#ffe9a8';
      ctx.font = `bold 16px ${FONT_UI}`;
      ctx.textAlign = 'right';
      ctx.fillText(`Holding: ${ITEMS[selected].name} — click a hotspot to use it`, 1256, 680);
    } else {
      ctx.fillStyle = '#c9b8a0';
      ctx.font = '14px system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('Tab: hotspots · Enter: use · I: inventory · Esc: menu · M: mute', 1256, 680);
    }
    ctx.restore();
  }

  function paintHud(state, best) {
    ctx.save();
    ctx.fillStyle = 'rgba(58, 42, 30, 0.8)';
    rr(ctx, 16, 14, 190, 36, 18);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.font = `bold 18px ${FONT_UI}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`★  ${state.score}`, 32, 33);
    ctx.fillStyle = 'rgba(58, 42, 30, 0.8)';
    rr(ctx, 1074, 14, 190, 36, 18);
    ctx.fill();
    ctx.fillStyle = '#f7ead2';
    ctx.textAlign = 'right';
    const time = state.time < 60 ? `${Math.floor(state.time)}s` : `${Math.floor(state.time / 60)}:${String(Math.floor(state.time) % 60).padStart(2, '0')}`;
    ctx.fillText(`⏱  ${time}`, 1248, 33);
    if (best > 0) {
      ctx.fillStyle = 'rgba(58, 42, 30, 0.7)';
      rr(ctx, 545, 14, 190, 36, 18);
      ctx.fill();
      ctx.fillStyle = '#c9b8a0';
      ctx.textAlign = 'center';
      ctx.fillText(`Best ${best}`, 640, 33);
    }
    ctx.restore();
  }

  function paintScene(state) {
    if (state.scene === 'pantry') paintPantry(state);
    else paintKitchen(state);
  }

  function paintTitle(state, best) {
    paintScene(state);
    ctx.fillStyle = 'rgba(30, 20, 40, 0.55)';
    ctx.fillRect(0, 0, 1280, 720);
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe9a8';
    ctx.font = `italic 30px ${FONT_TITLE}`;
    ctx.fillText('A cozy point-and-click tale', 640, 190);
    ctx.fillStyle = '#f7ead2';
    ctx.font = `bold 72px ${FONT_TITLE}`;
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 18;
    ctx.fillText('The Starlight Bakery', 640, 275);
    ctx.shadowBlur = 0;
    ctx.fillStyle = PALETTE.goldGlow;
    ctx.font = `italic 34px ${FONT_TITLE}`;
    ctx.fillText('Pippa’s Missing Recipe', 640, 330);
    ctx.fillStyle = '#f7ead2';
    ctx.font = '20px system-ui, sans-serif';
    const pulse = 0.65 + 0.35 * Math.sin(state.anim * 2.5);
    ctx.globalAlpha = pulse;
    ctx.fillText('▶  Click to begin  ·  find the key, bake the loaf, save the festival', 640, 420);
    ctx.globalAlpha = 1;
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillStyle = '#d8c8b8';
    ctx.fillText('Mouse to explore · Tab cycles hotspots · I for inventory · Esc for menu', 640, 460);
    if (best > 0) {
      ctx.fillStyle = '#ffe9a8';
      ctx.font = 'bold 18px system-ui, sans-serif';
      ctx.fillText(`Best score: ${best}`, 640, 500);
    }
    ctx.restore();
  }

  function paintWin(state, best) {
    const g = ctx.createLinearGradient(0, 0, 0, 720);
    g.addColorStop(0, '#3a2a1e');
    g.addColorStop(0.5, '#7a5a28');
    g.addColorStop(1, '#2c1c12');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, 720);
    // Rising sparkles.
    for (let i = 0; i < 40; i += 1) {
      const x = (i * 97 + 40) % 1280;
      const y = 700 - ((state.anim * 24 + i * 53) % 720);
      ctx.fillStyle = `rgba(255, 233, 168, ${0.35 + 0.4 * Math.sin(state.anim * 2 + i)})`;
      ctx.beginPath();
      ctx.arc(x, y, 2 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe9a8';
    ctx.font = `bold 56px ${FONT_TITLE}`;
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 16;
    ctx.fillText('The Starlight Loaf is baked!', 640, 130);
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#f7ead2';
    ctx.font = 'italic 24px Georgia, serif';
    ctx.fillText('Golden, glowing, smelling of mint and starlight.', 640, 175);
    ctx.fillText('The festival is saved — and Miso gets the first slice.', 640, 208);
    // The loaf, big, on a plate.
    ctx.translate(640, 400);
    const bob = Math.sin(state.anim * 1.5) * 6;
    ctx.translate(0, bob);
    ctx.fillStyle = 'rgba(255, 217, 122, 0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 20, 210, 60, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8ecff';
    ctx.beginPath();
    ctx.ellipse(0, 30, 230, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d99a3c';
    ctx.beginPath();
    ctx.ellipse(0, 0, 170, 95, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b97a2c';
    ctx.beginPath();
    ctx.ellipse(0, -30, 140, 55, 0, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = '#8a5a22';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-80, -10);
    ctx.lineTo(-40, -40);
    ctx.moveTo(-10, -14);
    ctx.lineTo(30, -44);
    ctx.moveTo(60, -10);
    ctx.lineTo(90, -36);
    ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    for (const [sx, sy] of [[-120, -70], [120, -80], [0, -110], [-60, -100], [70, -100]]) {
      ctx.beginPath();
      ctx.arc(sx, sy, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    // Score card.
    ctx.save();
    ctx.fillStyle = 'rgba(247, 234, 210, 0.95)';
    rr(ctx, 440, 540, 400, 96, 16);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 3;
    rr(ctx, 440, 540, 400, 96, 16);
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Score  ${state.score}      Time  ${formatClock(state.time)}`, 640, 578);
    ctx.font = '17px system-ui, sans-serif';
    ctx.fillStyle = '#7a5a3a';
    ctx.fillText(`Best ${Math.max(best, state.score)}  ·  Moves ${state.moves}  ·  Click to play again`, 640, 612);
    ctx.restore();
  }

  function formatClock(seconds) {
    const total = Math.floor(seconds);
    return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
  }

  function paintPaused() {
    ctx.fillStyle = 'rgba(20, 14, 24, 0.65)';
    ctx.fillRect(0, 0, 1280, 720);
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f7ead2';
    ctx.font = `bold 54px ${FONT_TITLE}`;
    ctx.fillText('Paused', 640, 330);
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillStyle = '#d8c8b8';
    ctx.fillText('Esc to resume  ·  M to mute  ·  the loaf can wait', 640, 380);
    ctx.restore();
  }

  function draw(state, screen, best) {
    ctx.clearRect(0, 0, FIELD.width, FIELD.height);
    if (screen === SCREEN_TITLE) {
      paintTitle(state, best);
      return;
    }
    if (screen === SCREEN_WIN) {
      paintWin(state, best);
      return;
    }
    paintScene(state);
    if (screen === SCREEN_PLAY) {
      paintHotspots(state);
      paintHud(state, best);
      paintDialogue(state);
      paintInventory(state);
    } else if (screen === SCREEN_PAUSED) {
      paintHud(state, best);
      paintInventory(state);
      paintPaused();
    }
  }

  return { draw, paintItemIcon };
}

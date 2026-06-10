/**
 * Generates 26 ASL alphabet handshape SVGs into public/asl-alphabet/
 * Each SVG is a clean schematic showing finger positions.
 */

import { writeFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, '../public/asl-alphabet');
mkdirSync(OUT, { recursive: true });

const W = 200, H = 200;
const PAL_CX = 100, PAL_CY = 130, PAL_RX = 52, PAL_RY = 42;

// Colors
const BG = '#1a1a2e';
const SKIN = '#e8c9a0';
const SKIN_DARK = '#c9a87c';
const ACCENT = '#7c6af7';

function rect(x, y, w, h, rx = 8, fill = SKIN, stroke = SKIN_DARK, extra = '') {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="1.5" ${extra}/>`;
}

function circle(cx, cy, r, fill = SKIN, stroke = SKIN_DARK) {
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`;
}

function ellipse(cx, cy, rx, ry, fill = SKIN, stroke = SKIN_DARK) {
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`;
}

function finger(baseX, baseY, w, h, bent = false, sideways = false, tiltDeg = 0) {
  if (bent) {
    // bent finger: show shorter + rounded
    return rect(baseX - w / 2, baseY - h * 0.45, w, h * 0.45, 6);
  }
  if (sideways) {
    const ry = h / 2, rx = w / 2;
    return `<rect x="${baseX}" y="${baseY - w / 2}" width="${h}" height="${w}" rx="${rx}" fill="${SKIN}" stroke="${SKIN_DARK}" stroke-width="1.5"/>`;
  }
  if (tiltDeg) {
    return `<rect x="${baseX - w / 2}" y="${baseY - h}" width="${w}" height="${h}" rx="${w / 2}" fill="${SKIN}" stroke="${SKIN_DARK}" stroke-width="1.5" transform="rotate(${tiltDeg},${baseX},${baseY})"/>`;
  }
  return rect(baseX - w / 2, baseY - h, w, h, w / 2);
}

// Finger positions (index=right for viewer, pinky=left in mirror image)
// x positions for 4 fingers: index, middle, ring, pinky (left to right on palm)
const FX = [77, 93, 109, 123]; // index, middle, ring, pinky
const THUMB_BASE = { x: 55, y: 120 };

function palm(extra = '') {
  return `<ellipse cx="${PAL_CX}" cy="${PAL_CY}" rx="${PAL_RX}" ry="${PAL_RY}" fill="${SKIN}" stroke="${SKIN_DARK}" stroke-width="1.5" ${extra}/>`;
}

function thumb(extended = true, rotation = -30) {
  if (extended) {
    return `<rect x="38" y="95" width="18" height="40" rx="9" fill="${SKIN}" stroke="${SKIN_DARK}" stroke-width="1.5" transform="rotate(${rotation},55,130)"/>`;
  }
  // tucked - small bump
  return `<ellipse cx="54" cy="128" rx="10" ry="8" fill="${SKIN}" stroke="${SKIN_DARK}" stroke-width="1.5"/>`;
}

// Build SVG string
function svg(body, label) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <rect width="${W}" height="${H}" rx="20" fill="${BG}"/>
  ${body}
  <text x="${W/2}" y="${H - 10}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" font-weight="700" fill="${ACCENT}" letter-spacing="1">${label}</text>
</svg>`;
}

// --- Letter definitions ---
const letters = {

  a: () => {
    // Fist, thumb to side
    return svg(`
      ${palm()}
      ${rect(FX[0]-7,60,14,65,7)}
      ${rect(FX[1]-7,56,14,70,7)}
      ${rect(FX[2]-7,58,14,68,7)}
      ${rect(FX[3]-7,62,14,62,7)}
      ${thumb(true, -20)}
    `, 'A');
  },

  b: () => {
    // All 4 fingers up, thumb folded
    return svg(`
      ${palm()}
      ${rect(FX[0]-7,42,14,85,7)}
      ${rect(FX[1]-7,38,14,89,7)}
      ${rect(FX[2]-7,40,14,87,7)}
      ${rect(FX[3]-7,46,14,81,7)}
      ${rect(48,118,14,18,5,SKIN,SKIN_DARK)}
    `, 'B');
  },

  c: () => {
    // Curved C shape
    return svg(`
      <path d="M 145 80 Q 165 110 145 150 Q 100 175 60 150 Q 30 120 50 85 Q 70 60 100 58"
            fill="none" stroke="${SKIN}" stroke-width="22" stroke-linecap="round"/>
      <path d="M 145 80 Q 165 110 145 150 Q 100 175 60 150 Q 30 120 50 85 Q 70 60 100 58"
            fill="none" stroke="${SKIN_DARK}" stroke-width="2" stroke-linecap="round"/>
    `, 'C');
  },

  d: () => {
    // Index up, others curved touching thumb
    return svg(`
      ${palm()}
      ${rect(FX[0]-7,35,14,90,7)}
      ${rect(FX[1]-7,70,14,50,7,SKIN_DARK,SKIN_DARK)}
      ${rect(FX[2]-7,72,14,48,7,SKIN_DARK,SKIN_DARK)}
      ${rect(FX[3]-7,74,14,46,7,SKIN_DARK,SKIN_DARK)}
      ${thumb(true, -50)}
    `, 'D');
  },

  e: () => {
    // All fingers bent, thumb tucked under
    return svg(`
      ${palm()}
      ${rect(FX[0]-7,82,14,43,7)}
      ${rect(FX[1]-7,79,14,46,7)}
      ${rect(FX[2]-7,81,14,44,7)}
      ${rect(FX[3]-7,85,14,40,7)}
      ${rect(48,105,20,22,5,SKIN_DARK,SKIN_DARK)}
    `, 'E');
  },

  f: () => {
    // Index + thumb touch forming O; middle, ring, pinky up
    return svg(`
      ${palm()}
      ${circle(73,95,14)}
      ${rect(FX[1]-7,42,14,82,7)}
      ${rect(FX[2]-7,44,14,80,7)}
      ${rect(FX[3]-7,48,14,76,7)}
      ${thumb(true,-55)}
    `, 'F');
  },

  g: () => {
    // Index points sideways (right), thumb horizontal
    return svg(`
      ${palm()}
      ${rect(FX[0]-7,80,14,44,7)}
      ${rect(FX[1]-7,84,14,40,7)}
      ${rect(FX[2]-7,84,14,40,7)}
      ${rect(FX[3]-7,84,14,40,7)}
      <rect x="78" y="70" width="55" height="14" rx="7" fill="${SKIN}" stroke="${SKIN_DARK}" stroke-width="1.5"/>
      <rect x="60" y="90" width="50" height="14" rx="7" fill="${SKIN}" stroke="${SKIN_DARK}" stroke-width="1.5"/>
    `, 'G');
  },

  h: () => {
    // Index and middle point sideways together
    return svg(`
      ${palm()}
      ${rect(FX[0]-7,82,14,42,7)}
      ${rect(FX[1]-7,84,14,40,7)}
      ${rect(FX[2]-7,84,14,40,7)}
      ${rect(FX[3]-7,84,14,40,7)}
      <rect x="78" y="62" width="58" height="14" rx="7" fill="${SKIN}" stroke="${SKIN_DARK}" stroke-width="1.5"/>
      <rect x="78" y="78" width="58" height="14" rx="7" fill="${SKIN}" stroke="${SKIN_DARK}" stroke-width="1.5"/>
      ${rect(42,100,20,20,5)}
    `, 'H');
  },

  i: () => {
    // Pinky up, fist
    return svg(`
      ${palm()}
      ${rect(FX[0]-7,76,14,48,7)}
      ${rect(FX[1]-7,74,14,50,7)}
      ${rect(FX[2]-7,76,14,48,7)}
      ${rect(FX[3]-7,38,14,86,7)}
      ${thumb(true,-20)}
    `, 'I');
  },

  j: () => {
    // Like I with motion indicator (J trace)
    return svg(`
      ${palm()}
      ${rect(FX[0]-7,76,14,48,7)}
      ${rect(FX[1]-7,74,14,50,7)}
      ${rect(FX[2]-7,76,14,48,7)}
      ${rect(FX[3]-7,38,14,86,7)}
      ${thumb(true,-20)}
      <path d="M 130 44 Q 145 50 145 65 Q 145 80 130 80" fill="none" stroke="${ACCENT}" stroke-width="2.5" stroke-dasharray="4,3" stroke-linecap="round"/>
      <polygon points="118,80 131,74 131,87" fill="${ACCENT}"/>
    `, 'J');
  },

  k: () => {
    // Index up, middle angled up, thumb between
    return svg(`
      ${palm()}
      ${rect(FX[0]-7,40,14,86,7)}
      <rect x="${FX[1]-7}" y="58" width="14" height="66" rx="7" fill="${SKIN}" stroke="${SKIN_DARK}" stroke-width="1.5" transform="rotate(-20,${FX[1]},124)"/>
      ${rect(FX[2]-7,80,14,44,7)}
      ${rect(FX[3]-7,80,14,44,7)}
      ${thumb(true,-40)}
    `, 'K');
  },

  l: () => {
    // L shape: index up, thumb out
    return svg(`
      ${palm()}
      ${rect(FX[0]-7,38,14,86,7)}
      ${rect(FX[1]-7,76,14,48,7)}
      ${rect(FX[2]-7,78,14,46,7)}
      ${rect(FX[3]-7,80,14,44,7)}
      <rect x="40" y="90" width="46" height="16" rx="8" fill="${SKIN}" stroke="${SKIN_DARK}" stroke-width="1.5"/>
    `, 'L');
  },

  m: () => {
    // 3 fingers over thumb
    return svg(`
      ${palm()}
      ${rect(FX[0]-7,70,14,54,7)}
      ${rect(FX[1]-7,68,14,56,7)}
      ${rect(FX[2]-7,70,14,54,7)}
      ${rect(FX[3]-7,78,14,46,7)}
      <rect x="50" y="100" width="60" height="14" rx="7" fill="${SKIN_DARK}" stroke="${SKIN_DARK}" stroke-width="1"/>
    `, 'M');
  },

  n: () => {
    // 2 fingers over thumb
    return svg(`
      ${palm()}
      ${rect(FX[0]-7,68,14,56,7)}
      ${rect(FX[1]-7,66,14,58,7)}
      ${rect(FX[2]-7,78,14,46,7)}
      ${rect(FX[3]-7,80,14,44,7)}
      <rect x="55" y="100" width="44" height="14" rx="7" fill="${SKIN_DARK}" stroke="${SKIN_DARK}" stroke-width="1"/>
    `, 'N');
  },

  o: () => {
    // O shape - fingers and thumb form O
    return svg(`
      <ellipse cx="100" cy="100" rx="45" ry="50" fill="none" stroke="${SKIN}" stroke-width="22" stroke-linecap="round"/>
      <ellipse cx="100" cy="100" rx="45" ry="50" fill="none" stroke="${SKIN_DARK}" stroke-width="2"/>
    `, 'O');
  },

  p: () => {
    // Like K but rotated/pointing down
    return svg(`
      ${palm()}
      <rect x="${FX[0]-7}" y="76" width="14" height="62" rx="7" fill="${SKIN}" stroke="${SKIN_DARK}" stroke-width="1.5" transform="rotate(15,${FX[0]},138)"/>
      <rect x="${FX[1]-7}" y="76" width="14" height="62" rx="7" fill="${SKIN}" stroke="${SKIN_DARK}" stroke-width="1.5" transform="rotate(-5,${FX[1]},138)"/>
      ${rect(FX[2]-7,78,14,46,7)}
      ${rect(FX[3]-7,80,14,44,7)}
      <rect x="40" y="93" width="42" height="14" rx="7" fill="${SKIN}" stroke="${SKIN_DARK}" stroke-width="1.5" transform="rotate(15,60,100)"/>
    `, 'P');
  },

  q: () => {
    // Like G but pointing down
    return svg(`
      ${palm()}
      ${rect(FX[0]-7,78,14,46,7)}
      ${rect(FX[1]-7,80,14,44,7)}
      ${rect(FX[2]-7,80,14,44,7)}
      ${rect(FX[3]-7,80,14,44,7)}
      <rect x="62" y="106" width="14" height="50" rx="7" fill="${SKIN}" stroke="${SKIN_DARK}" stroke-width="1.5"/>
      <rect x="40" y="95" width="46" height="14" rx="7" fill="${SKIN}" stroke="${SKIN_DARK}" stroke-width="1.5"/>
    `, 'Q');
  },

  r: () => {
    // Crossed index and middle fingers
    return svg(`
      ${palm()}
      <rect x="${FX[0]-7}" y="38" width="14" height="88" rx="7" fill="${SKIN}" stroke="${SKIN_DARK}" stroke-width="1.5" transform="rotate(8,${FX[0]},126)"/>
      <rect x="${FX[1]-7}" y="40" width="14" height="86" rx="7" fill="${SKIN}" stroke="${SKIN_DARK}" stroke-width="1.5" transform="rotate(-8,${FX[1]},126)"/>
      ${rect(FX[2]-7,78,14,46,7)}
      ${rect(FX[3]-7,80,14,44,7)}
      ${thumb(true,-20)}
    `, 'R');
  },

  s: () => {
    // Fist, thumb across front
    return svg(`
      ${palm()}
      ${rect(FX[0]-7,74,14,50,7)}
      ${rect(FX[1]-7,71,14,53,7)}
      ${rect(FX[2]-7,73,14,51,7)}
      ${rect(FX[3]-7,77,14,47,7)}
      <rect x="50" y="90" width="65" height="15" rx="7" fill="${SKIN_DARK}" stroke="${SKIN_DARK}" stroke-width="1"/>
    `, 'S');
  },

  t: () => {
    // Fist, thumb between index and middle
    return svg(`
      ${palm()}
      ${rect(FX[0]-7,72,14,52,7)}
      ${rect(FX[1]-7,70,14,54,7)}
      ${rect(FX[2]-7,72,14,52,7)}
      ${rect(FX[3]-7,76,14,48,7)}
      <rect x="58" y="88" width="20" height="30" rx="7" fill="${SKIN}" stroke="${SKIN_DARK}" stroke-width="1.5"/>
    `, 'T');
  },

  u: () => {
    // Index and middle up together
    return svg(`
      ${palm()}
      ${rect(FX[0]-7,38,14,86,7)}
      ${rect(FX[1]-7,38,14,86,7)}
      ${rect(FX[2]-7,78,14,46,7)}
      ${rect(FX[3]-7,80,14,44,7)}
      ${thumb(true,-20)}
    `, 'U');
  },

  v: () => {
    // V / peace sign - index and middle spread
    return svg(`
      ${palm()}
      <rect x="${FX[0]-7}" y="38" width="14" height="88" rx="7" fill="${SKIN}" stroke="${SKIN_DARK}" stroke-width="1.5" transform="rotate(-12,${FX[0]},126)"/>
      <rect x="${FX[1]-7}" y="38" width="14" height="88" rx="7" fill="${SKIN}" stroke="${SKIN_DARK}" stroke-width="1.5" transform="rotate(12,${FX[1]},126)"/>
      ${rect(FX[2]-7,78,14,46,7)}
      ${rect(FX[3]-7,80,14,44,7)}
      ${thumb(true,-20)}
    `, 'V');
  },

  w: () => {
    // Three fingers up spread
    return svg(`
      ${palm()}
      <rect x="${FX[0]-7}" y="40" width="14" height="86" rx="7" fill="${SKIN}" stroke="${SKIN_DARK}" stroke-width="1.5" transform="rotate(-10,${FX[0]},126)"/>
      ${rect(FX[1]-7,36,14,90,7)}
      <rect x="${FX[2]-7}" y="40" width="14" height="86" rx="7" fill="${SKIN}" stroke="${SKIN_DARK}" stroke-width="1.5" transform="rotate(10,${FX[2]},126)"/>
      ${rect(FX[3]-7,80,14,44,7)}
      ${thumb(true,-20)}
    `, 'W');
  },

  x: () => {
    // Hook index finger
    return svg(`
      ${palm()}
      <rect x="${FX[0]-7}" y="55" width="14" height="60" rx="7" fill="${SKIN}" stroke="${SKIN_DARK}" stroke-width="1.5" transform="rotate(-20,${FX[0]},115)"/>
      <rect x="${FX[0]+2}" y="50" width="20" height="14" rx="7" fill="${SKIN}" stroke="${SKIN_DARK}" stroke-width="1.5"/>
      ${rect(FX[1]-7,78,14,46,7)}
      ${rect(FX[2]-7,80,14,44,7)}
      ${rect(FX[3]-7,82,14,42,7)}
      ${thumb(true,-20)}
    `, 'X');
  },

  y: () => {
    // Thumb and pinky out (shaka)
    return svg(`
      ${palm()}
      ${rect(FX[0]-7,76,14,48,7)}
      ${rect(FX[1]-7,74,14,50,7)}
      ${rect(FX[2]-7,76,14,48,7)}
      ${rect(FX[3]-7,36,14,88,7)}
      <rect x="36" y="84" width="22" height="46" rx="11" fill="${SKIN}" stroke="${SKIN_DARK}" stroke-width="1.5" transform="rotate(-30,47,107)"/>
    `, 'Y');
  },

  z: () => {
    // Index traces Z, show pointing with motion arrows
    return svg(`
      ${palm()}
      ${rect(FX[0]-7,38,14,86,7)}
      ${rect(FX[1]-7,78,14,46,7)}
      ${rect(FX[2]-7,80,14,44,7)}
      ${rect(FX[3]-7,82,14,42,7)}
      ${thumb(true,-20)}
      <path d="M 90 50 L 130 50 L 90 85 L 130 85" fill="none" stroke="${ACCENT}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="5,3"/>
      <polygon points="125,80 134,90 124,91" fill="${ACCENT}"/>
    `, 'Z');
  },
};

let generated = 0;
for (const [letter, fn] of Object.entries(letters)) {
  const content = fn();
  writeFileSync(join(OUT, `${letter}.svg`), content, 'utf8');
  generated++;
}
console.log(`Generated ${generated} ASL handshape SVGs in ${OUT}`);

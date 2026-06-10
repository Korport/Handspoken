/**
 * Generates icon-192.png and icon-512.png for PWA from an SVG.
 * Requires: npm install -D sharp
 * Or use any other method to convert SVG→PNG.
 */
import { writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, '../public/icons');

// SVG source for the icon
const svgIcon = (size) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" rx="${size*0.2}" fill="#1a1a2e"/>
  <text x="${size/2}" y="${size*0.72}" text-anchor="middle" font-size="${size*0.6}" font-family="system-ui">👐</text>
  <text x="${size/2}" y="${size*0.95}" text-anchor="middle" font-size="${size*0.12}" font-weight="700" font-family="system-ui,sans-serif" fill="#7c6af7" letter-spacing="1">HANDSPOKEN</text>
</svg>`;

// Write SVG versions (browsers can use these as PNG fallbacks in most cases)
writeFileSync(join(OUT, 'icon-192.svg'), svgIcon(192), 'utf8');
writeFileSync(join(OUT, 'icon-512.svg'), svgIcon(512), 'utf8');

console.log('SVG icons written. For true PNG PWA icons, convert with sharp or squoosh.');
console.log('Quick PNG generation: npx @squoosh/cli --wp2 icon-192.svg (or use any SVG→PNG converter)');

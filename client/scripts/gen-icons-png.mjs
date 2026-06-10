import sharp from 'sharp';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, '../public/icons');

const svgIcon = (size) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" rx="${Math.round(size*0.2)}" fill="#1a1a2e"/>
  <rect x="${size*0.15}" y="${size*0.18}" width="${size*0.7}" height="${size*0.62}" rx="${size*0.06}" fill="#16213e"/>
  <text x="${size/2}" y="${size*0.65}" text-anchor="middle" font-size="${size*0.38}" font-family="Arial,sans-serif" fill="#e0e0ff">HS</text>
  <text x="${size/2}" y="${size*0.92}" text-anchor="middle" font-size="${size*0.1}" font-weight="700" font-family="Arial,sans-serif" fill="#7c6af7">HANDSPOKEN</text>
</svg>`);

for (const size of [192, 512]) {
  await sharp(svgIcon(size), { density: 144 })
    .resize(size, size)
    .png()
    .toFile(join(OUT, `icon-${size}.png`));
  console.log(`Generated icon-${size}.png`);
}

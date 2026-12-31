import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const sourcePath =
  process.argv[2]
  || join(root, 'assets', 'aakash-kandil-source.jpg');
const outputPath = join(root, 'assets', 'aakash-kandil.png');

function shouldKeyOut(r, g, b, a) {
  if (a < 8) {
    return true;
  }
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const chroma = max - min;
  const avg = (r + g + b) / 3;
  const neutral = chroma < 28;

  // Baked checkerboard / studio neutrals
  if (neutral && avg > 105) {
    return true;
  }
  // Soft gray square tones
  if (neutral && avg > 72 && avg < 150 && chroma < 18) {
    return true;
  }
  return false;
}

const input = readFileSync(sourcePath);
const { data, info } = await sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true });

for (let i = 0; i < data.length; i += 4) {
  const r = data[i];
  const g = data[i + 1];
  const b = data[i + 2];
  const a = data[i + 3];
  if (shouldKeyOut(r, g, b, a)) {
    data[i + 3] = 0;
  }
}

await sharp(data, {
  raw: { width: info.width, height: info.height, channels: 4 },
})
  .png({ compressionLevel: 9, adaptiveFiltering: true })
  .toFile(outputPath);

const meta = await sharp(outputPath).metadata();
writeFileSync(
  join(root, 'assets', 'aakash-kandil.alpha.json'),
  JSON.stringify(
    { width: meta.width, height: meta.height, hasAlpha: meta.hasAlpha },
    null,
    2,
  ),
);

console.log(`Wrote transparent PNG: ${outputPath} (${meta.width}x${meta.height}, alpha=${meta.hasAlpha})`);
// Bake the glass into the two registered textures. The live monitor can then
// boot without a WebGL context, a video decoder, or a second animation clock.
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const folder = new URL("../../../../public/desk-scene/light-table/", import.meta.url);
const file = name => fileURLToPath(new URL(name, folder));
const width = 1008, height = 756;
const input = await sharp(file("signal.webp")).resize(width, height).removeAlpha().raw().toBuffer();
const mask = await sharp(file("registration.webp")).resize(width, height).extractChannel("alpha").raw().toBuffer();
const signal = Buffer.alloc(width * height * 3);
const registration = Buffer.alloc(width * height * 4, 255);

function sample(data, x, y, channel = 0, channels = 3) {
  const left = Math.floor(x), top = Math.floor(y);
  const a = (top * width + left) * channels + channel;
  const b = a + width * channels;
  const dx = x - left, dy = y - top;
  return (data[a] * (1 - dx) + data[a + channels] * dx) * (1 - dy)
    + (data[b] * (1 - dx) + data[b + channels] * dx) * dy;
}

const edge = [3, 9, 22];
for (let row = 0; row < height; row++) {
  for (let col = 0; col < width; col++) {
    const i = row * width + col;
    const u = (col + 0.5) / width - 0.5, v = (row + 0.5) / height - 0.5;
    // Project onto the curved tube. Keep the ink passes on the very same grid.
    const x = (0.5 + u * (1 + 0.26 * v * v)) * width - 0.5;
    const y = (0.5 + v * (1 + 0.368 * u * u)) * height - 0.5;
    const rim = Math.min(x / width, y / height, 1 - x / width, 1 - y / height);
    if (rim <= 0.004) {
      signal.set(edge, i * 3);
      registration[i * 4 + 3] = 0;
      continue;
    }
    registration[i * 4 + 3] = Math.round(sample(mask, x, y, 0, 1));
    const fade = Math.min(1, (rim - 0.004) / 0.016);
    const distance = u * u + v * v;
    const gain = (1.2 - 0.59 * distance) * (1 + 0.085 * Math.cos(y * 400 * Math.PI / height));
    for (let c = 0; c < 3; c++) {
      const shift = (1 - c) * (0.001 + 0.0075 * distance);
      const ink = sample(input, x + u * width * shift, y + v * height * shift, c);
      signal[3 * i + c] = Math.min(255, Math.round(ink * gain * fade + edge[c] * (1 - fade)));
    }
  }
}

await sharp(signal, { raw: { width, height, channels: 3 } }).webp({ quality: 94 }).toFile(file("crt-signal.webp"));
await sharp(registration, { raw: { width, height, channels: 4 } }).webp({ lossless: true }).toFile(file("crt-registration.webp"));

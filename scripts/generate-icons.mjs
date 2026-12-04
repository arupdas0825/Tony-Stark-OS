import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePng(width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4 + 1;
  const raw = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    const rowStart = y * stride;
    raw[rowStart] = 0; // filter none
    rgba.copy(raw, rowStart + 1, y * width * 4, (y + 1) * width * 4);
  }
  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    makeChunk("IHDR", ihdr),
    makeChunk("IDAT", compressed),
    makeChunk("IEND", Buffer.alloc(0)),
  ]);
}

function blendPixel(buf, idx, r, g, b, a) {
  const alpha = Math.max(0, Math.min(1, a));
  const inv = 1 - alpha;
  buf[idx] = Math.round(buf[idx] * inv + r * alpha);
  buf[idx + 1] = Math.round(buf[idx + 1] * inv + g * alpha);
  buf[idx + 2] = Math.round(buf[idx + 2] * inv + b * alpha);
  buf[idx + 3] = Math.min(255, Math.round(buf[idx + 3] + 255 * alpha * (1 - buf[idx + 3] / 255)));
}

function roundedMask(x, y, size, radius) {
  const cx = Math.min(Math.max(x, radius), size - 1 - radius);
  const cy = Math.min(Math.max(y, radius), size - 1 - radius);
  const dx = x - cx;
  const dy = y - cy;
  const dist = Math.hypot(dx, dy);
  return dist <= radius ? 1 : Math.max(0, 1 - (dist - radius));
}

function renderIconRgba(size, { maskable = false } = {}) {
  const buf = Buffer.alloc(size * size * 4);
  const half = size / 2;
  const scale = maskable ? 0.78 : 1;
  const cornerRadius = maskable ? 0 : size * 0.22;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const mask = cornerRadius > 0 ? roundedMask(x, y, size, cornerRadius) : 1;
      if (mask <= 0) continue;

      const t = (x + y) / (2 * size);
      const bgR = Math.round(8 + t * 8);
      const bgG = Math.round(11 + t * 12);
      const bgB = Math.round(18 + t * 20);
      buf[idx] = bgR;
      buf[idx + 1] = bgG;
      buf[idx + 2] = bgB;
      buf[idx + 3] = Math.round(255 * mask);

      const dx = (x - half) / scale;
      const dy = (y - half) / scale;
      const r = Math.hypot(dx, dy);
      const angle = Math.atan2(dy, dx);

      // Ambient cyan halo
      const halo = Math.max(0, 1 - r / (size * 0.42));
      if (halo > 0) {
        blendPixel(buf, idx, 56, 189, 248, halo * halo * 0.28 * mask);
      }

      // Outer segmented cyan ring
      const outerDist = Math.abs(r - size * 0.31);
      const outerThick = Math.max(1.5, size * 0.022);
      if (outerDist < outerThick) {
        const dash = Math.sin(angle * 6) > -0.35 ? 1 : 0.15;
        const aa = (1 - outerDist / outerThick) * dash * 0.9;
        blendPixel(buf, idx, 56, 189, 248, aa * mask);
      }

      // Mid gold ring
      const midDist = Math.abs(r - size * 0.23);
      const midThick = Math.max(1.2, size * 0.014);
      if (midDist < midThick) {
        const dash = Math.cos(angle * 5) > -0.2 ? 1 : 0.2;
        const aa = (1 - midDist / midThick) * dash * 0.88;
        blendPixel(buf, idx, 212, 175, 55, aa * mask);
      }

      // Inner precision ring
      const innerDist = Math.abs(r - size * 0.14);
      const innerThick = Math.max(1.2, size * 0.015);
      if (innerDist < innerThick) {
        blendPixel(buf, idx, 224, 242, 254, (1 - innerDist / innerThick) * 0.85 * mask);
      }

      // Glowing core nucleus
      if (r < size * 0.075) {
        const coreStrength = 1 - r / (size * 0.075);
        blendPixel(buf, idx, 240, 249, 255, Math.min(1, coreStrength * 1.35) * mask);
      }
    }
  }
  return buf;
}

function createIco(pngBuffersWithSizes) {
  const count = pngBuffersWithSizes.length;
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // ICO type
  header.writeUInt16LE(count, 4);

  const entries = [];
  let offset = 6 + count * 16;

  for (const { size, buffer } of pngBuffersWithSizes) {
    const entry = Buffer.alloc(16);
    entry[0] = size >= 256 ? 0 : size;
    entry[1] = size >= 256 ? 0 : size;
    entry[2] = 0;
    entry[3] = 0;
    entry.writeUInt16LE(1, 4); // planes
    entry.writeUInt16LE(32, 6); // bpp
    entry.writeUInt32LE(buffer.length, 8);
    entry.writeUInt32LE(offset, 12);
    entries.push(entry);
    offset += buffer.length;
  }

  return Buffer.concat([header, ...entries, ...pngBuffersWithSizes.map((p) => p.buffer)]);
}

const root = process.cwd();
const publicIconsDir = path.join(root, "public", "icons");
const buildResDir = path.join(root, "build-resources");
fs.mkdirSync(publicIconsDir, { recursive: true });
fs.mkdirSync(buildResDir, { recursive: true });

const png192 = encodePng(192, 192, renderIconRgba(192));
const png512 = encodePng(512, 512, renderIconRgba(512));
const pngMaskable512 = encodePng(512, 512, renderIconRgba(512, { maskable: true }));
const pngApple180 = encodePng(180, 180, renderIconRgba(180));

fs.writeFileSync(path.join(publicIconsDir, "icon-192.png"), png192);
fs.writeFileSync(path.join(publicIconsDir, "icon-512.png"), png512);
fs.writeFileSync(path.join(publicIconsDir, "icon-maskable-512.png"), pngMaskable512);
fs.writeFileSync(path.join(publicIconsDir, "apple-touch-icon.png"), pngApple180);

// Desktop / Electron icons (512 PNG for Linux/macOS fallback + multi-size ICO for Windows)
fs.writeFileSync(path.join(buildResDir, "icon.png"), png512);
const icoFrames = [16, 32, 48, 256].map((size) => ({
  size,
  buffer: encodePng(size, size, renderIconRgba(size)),
}));
fs.writeFileSync(path.join(buildResDir, "icon.ico"), createIco(icoFrames));

console.log("Generated PWA and Desktop icons in public/icons/ and build-resources/");

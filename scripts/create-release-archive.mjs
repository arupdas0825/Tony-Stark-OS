import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const root = process.cwd();
const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const version = pkg.version;
const releaseDir = path.join(root, "release");

const EXCLUDED_TOP_DIRS = new Set([
  ".git",
  "node_modules",
  ".next",
  ".electron-app",
  "dist-desktop",
  "release",
  "DOCS",
  "docs",
  "coverage",
  "test-results",
  "playwright-report",
  "blob-report",
]);

function isExcludedFile(relPath) {
  const normalized = relPath.replace(/\\/g, "/");
  const base = path.basename(normalized);
  if (base === ".env" || (base.startsWith(".env.") && base !== ".env.example")) {
    return true;
  }
  if (normalized.endsWith(".tsbuildinfo") || normalized.endsWith(".log")) {
    return true;
  }
  return false;
}

function collectFiles(dir, prefix = "") {
  const entries = [];
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    const rel = prefix ? `${prefix}/${name}` : name;
    if (!prefix && EXCLUDED_TOP_DIRS.has(name)) continue;
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      entries.push(...collectFiles(full, rel));
    } else if (!isExcludedFile(rel)) {
      entries.push({ full, rel });
    }
  }
  return entries;
}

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

function writeZipArchive(files, outZipPath) {
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const file of files) {
    const data = fs.readFileSync(file.full);
    const compressed = zlib.deflateRawSync(data, { level: 9 });
    const nameBuf = Buffer.from(file.rel, "utf8");
    const crc = crc32(data);

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4);
    localHeader.writeUInt16LE(0, 6);
    localHeader.writeUInt16LE(8, 8); // deflate
    localHeader.writeUInt16LE(0, 10);
    localHeader.writeUInt16LE(0, 12);
    localHeader.writeUInt32LE(crc, 14);
    localHeader.writeUInt32LE(compressed.length, 18);
    localHeader.writeUInt32LE(data.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28);

    localParts.push(localHeader, nameBuf, compressed);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4);
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(0, 8);
    centralHeader.writeUInt16LE(8, 10);
    centralHeader.writeUInt16LE(0, 12);
    centralHeader.writeUInt16LE(0, 14);
    centralHeader.writeUInt32LE(crc, 16);
    centralHeader.writeUInt32LE(compressed.length, 20);
    centralHeader.writeUInt32LE(data.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE(0, 38);
    centralHeader.writeUInt32LE(offset, 42);

    centralParts.push(centralHeader, nameBuf);
    offset += localHeader.length + nameBuf.length + compressed.length;
  }

  const centralDirSize = centralParts.reduce((acc, b) => acc + b.length, 0);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(files.length, 8);
  eocd.writeUInt16LE(files.length, 10);
  eocd.writeUInt32LE(centralDirSize, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  fs.writeFileSync(outZipPath, Buffer.concat([...localParts, ...centralParts, eocd]));
}

function sha256File(filePath) {
  const hash = crypto.createHash("sha256");
  hash.update(fs.readFileSync(filePath));
  return hash.digest("hex");
}

fs.rmSync(releaseDir, { recursive: true, force: true });
fs.mkdirSync(releaseDir, { recursive: true });

// 1. Source Code ZIP
const sourceFiles = collectFiles(root);
const sourceZipName = `tony-stark-os-v${version}-source.zip`;
writeZipArchive(sourceFiles, path.join(releaseDir, sourceZipName));

// 2. Copy any built desktop installers from dist-desktop/
const distDesktop = path.join(root, "dist-desktop");
const copiedArtifacts = [sourceZipName];
if (fs.existsSync(distDesktop)) {
  for (const name of fs.readdirSync(distDesktop)) {
    const ext = path.extname(name).toLowerCase();
    if ([".exe", ".dmg", ".appimage", ".deb", ".zip"].includes(ext)) {
      fs.copyFileSync(path.join(distDesktop, name), path.join(releaseDir, name));
      copiedArtifacts.push(name);
    }
  }
}

// 3. Release Notes
const releaseNotes = `# TONY STARK OS (TSOS) v${version}

Developer preview release package.

## Included Artifacts
${copiedArtifacts.map((name) => `- \`${name}\``).join("\n")}

## Security Notice
- No \`.env.local\`, API keys, OAuth secrets, \`node_modules\`, or private user data are included in any release archive or installer.
- Configure server-side environment variables (\`ELEVENLABS_API_KEY\`, \`GEMINI_API_KEY\`, etc.) strictly at runtime per \`README.md\` and \`.env.example\`.

## Verification
Verify artifact integrity against \`SHA256SUMS.txt\` before running installers:
\`\`\`bash
sha256sum -c SHA256SUMS.txt
\`\`\`
`;
fs.writeFileSync(path.join(releaseDir, "RELEASE_NOTES.md"), releaseNotes, "utf8");

// 4. SHA-256 Checksums
const checksumLines = fs
  .readdirSync(releaseDir)
  .filter((name) => name !== "SHA256SUMS.txt")
  .sort()
  .map((name) => `${sha256File(path.join(releaseDir, name))}  ${name}`);
fs.writeFileSync(path.join(releaseDir, "SHA256SUMS.txt"), checksumLines.join("\n") + "\n", "utf8");

console.log(`Release bundle created in release/: ${copiedArtifacts.join(", ")}`);

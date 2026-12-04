import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const standaloneSrc = path.join(root, ".next", "standalone");
const staticSrc = path.join(root, ".next", "static");
const publicSrc = path.join(root, "public");
const destRoot = path.join(root, ".electron-app");
const destStandalone = path.join(destRoot, "standalone");

if (!fs.existsSync(standaloneSrc)) {
  throw new Error('Missing .next/standalone. Run "npm run build" before desktop:prepare.');
}

fs.rmSync(destRoot, { recursive: true, force: true });
fs.mkdirSync(destStandalone, { recursive: true });

const SKIP_NAMES = new Set([".env", ".env.local", ".env.development.local", ".env.production.local"]);

function copyFiltered(src, dest) {
  const stat = fs.statSync(src);
  const base = path.basename(src);
  if (SKIP_NAMES.has(base) || base.startsWith(".env.")) {
    if (base !== ".env.example") return;
  }

  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      copyFiltered(path.join(src, entry), path.join(dest, entry));
    }
  } else {
    fs.copyFileSync(src, dest);
  }
}

copyFiltered(standaloneSrc, destStandalone);
if (fs.existsSync(staticSrc)) {
  copyFiltered(staticSrc, path.join(destStandalone, ".next", "static"));
}
if (fs.existsSync(publicSrc)) {
  copyFiltered(publicSrc, path.join(destStandalone, "public"));
}

console.log("Prepared sanitized Electron standalone bundle at .electron-app/standalone");

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const distDir = path.join(rootDir, "dist");

const PUBLIC_FILES = [
  "index.html",
  "404.html",
  "dashboard.html",
  "7f4c9a2e8b1d5f3a6e0c4b8d2a9f1e5c.txt",
  "favicon.svg",
  "favicon.ico",
  "_headers",
  "robots.txt",
  "sitemap.xml",
  "manifest.webmanifest",
  "sw.js"
];

const PUBLIC_DIRS = ["css", "js", "assets", "data"];

fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(distDir, { recursive: true });

for (const rel of PUBLIC_FILES) {
  const src = path.join(rootDir, rel);
  if (!fs.existsSync(src)) {
    throw new Error(`Missing required public file: ${rel}`);
  }
  fs.copyFileSync(src, path.join(distDir, rel));
}

import { generateCityPages } from "./generate-city-pages.mjs";

for (const dir of PUBLIC_DIRS) {
  const srcDir = path.join(rootDir, dir);
  if (!fs.existsSync(srcDir)) {
    throw new Error(`Missing required public dir: ${dir}`);
  }
  fs.cpSync(srcDir, path.join(distDir, dir), { recursive: true });
}

generateCityPages();

console.log(`Built clean static bundle into ${distDir}`);

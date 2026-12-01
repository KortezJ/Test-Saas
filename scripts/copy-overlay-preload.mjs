import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.join(__dirname, '..');
const destDir = path.join(projectRoot, 'study-overlay', 'preload');
const src = path.join(projectRoot, 'overlay-src', 'preload.cjs');
const dest = path.join(destDir, 'index.cjs');

fs.mkdirSync(destDir, { recursive: true });
fs.copyFileSync(src, dest);
console.log('[build:overlay] preload → study-overlay/preload/index.cjs');

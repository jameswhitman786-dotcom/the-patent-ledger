import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import esbuild from 'esbuild';

const root = path.resolve(import.meta.dirname, '..', '..');
const dist = path.join(root, 'dist');
const pub = path.join(root, 'public');

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });
fs.cpSync(pub, dist, { recursive: true });

await esbuild.build({
  entryPoints: [path.join(root, 'src/engine/main.ts')],
  bundle: true,
  format: 'esm',
  platform: 'browser',
  target: 'es2022',
  outfile: path.join(dist, 'app.js'),
  sourcemap: false,
  minify: false,
});

console.log('[BUILD OK] dist/app.js and static assets ready.');

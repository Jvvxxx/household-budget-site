// HomeLedger entry program (Node 22, standard library only). The site is the
// static files in app/ beside this file; screenshots/ holds the renders of
// it. This program hands both in: it copies app/ and screenshots/ into the
// output directory and writes /output/dossier.json, the summary the judge
// reads, using the vendored make.fun library. The vendored library file is
// left exactly as the kit shipped it: the scorer rebuilds the dossier with
// its own copy and the two must match byte for byte.
//
// Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { APP_PATH_MAX_BYTES, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, INDEX_HTML_MAX_BYTES, buildDossier, type DossierCaps } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps the scorer enforces: at most 4 screenshots of 256 KiB each, app/
// at most 993 entries and 16 MiB, and the dossier text at most 160 KiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'app'), join(outputDir, 'app'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(listRefusals(outputDir, caps, err));
  process.exitCode = 1;
}

// ---- refusal report: every cap or rule buildDossier would refuse on, so a
// local run names all of them at once instead of stopping at the first ----

function isDir(path: string): boolean {
  try {
    return statSync(path).isDirectory();
  } catch {
    return false;
  }
}

function readDir(path: string, label: string, found: string[]): { name: string; isDirectory(): boolean; isFile(): boolean }[] {
  try {
    return readdirSync(path, { withFileTypes: true });
  } catch {
    found.push(`dossier: ${label} cannot be read`);
    return [];
  }
}

function listRefusals(dir: string, caps: DossierCaps, err: Error): string {
  const found: string[] = [];
  const fmt = (v: number): string => v.toLocaleString('en-US');

  const appDir = join(dir, 'app');
  const maxEntries = caps.app_max_files ?? Infinity;
  const maxAppBytes = caps.app_max_bytes ?? Infinity;
  const maxPathBytes = caps.app_path_max_bytes ?? APP_PATH_MAX_BYTES;
  if (!isDir(appDir)) {
    found.push('dossier: app/ is missing or not a directory');
  } else {
    const files: { path: string; bytes: number }[] = [];
    let entries = 0;
    const queue = [''];
    while (queue.length > 0) {
      const rel = queue.pop()!;
      const here = rel === '' ? appDir : join(appDir, rel);
      for (const entry of readDir(here, rel === '' ? 'app/' : `app/${rel}/`, found)) {
        const path = rel === '' ? entry.name : `${rel}/${entry.name}`;
        if (Buffer.byteLength(path) > maxPathBytes) {
          found.push(`dossier cap: app/${path} is a path of ${fmt(Buffer.byteLength(path))} bytes (max ${fmt(maxPathBytes)})`);
        }
        entries++;
        const full = join(appDir, path);
        if (entry.isDirectory()) queue.push(path);
        else if (entry.isFile()) files.push({ path, bytes: statSync(full).size });
        else found.push(`dossier: app/${path} is a symbolic link or special file`);
      }
    }
    if (entries > maxEntries) found.push(`dossier cap: app/ has ${fmt(entries)} files and directories (max ${fmt(maxEntries)})`);
    const total = files.reduce((sum, f) => sum + f.bytes, 0);
    if (total > maxAppBytes) {
      const largest = [...files].sort((a, b) => b.bytes - a.bytes).slice(0, 3).map((f) => `app/${f.path} (${fmt(f.bytes)} bytes)`);
      found.push(`dossier cap: app/'s files come to ${fmt(total)} bytes (max ${fmt(maxAppBytes)}); the largest: ${largest.join(', ')}`);
    }
    const index = files.find((f) => f.path === 'index.html');
    if (index === undefined) found.push('dossier: app/index.html is missing');
    else if (index.bytes > INDEX_HTML_MAX_BYTES) found.push(`dossier cap: app/index.html is ${fmt(index.bytes)} bytes (max ${fmt(INDEX_HTML_MAX_BYTES)})`);
  }

  const shotsDir = join(dir, 'screenshots');
  const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
  if (!isDir(shotsDir)) {
    found.push('dossier: screenshots/ is missing or not a directory');
  } else {
    const shots = readDir(shotsDir, 'screenshots/', found)
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    if (shots.length === 0) found.push('dossier: screenshots/ holds no image');
    if (shots.length > maxShots) found.push(`dossier cap: screenshots/ has ${fmt(shots.length)} files (max ${fmt(maxShots)}): ${shots.join(', ')}`);
    for (const name of shots) {
      const path = join(shotsDir, name);
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
        found.push(`dossier: screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters, not starting with . or -`);
      }
      if (statSync(path).size > maxShotBytes) found.push(`dossier cap: screenshots/${name} is ${fmt(statSync(path).size)} bytes (max ${fmt(maxShotBytes)})`);
      const head = readFileSync(path).subarray(0, 8);
      const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
      if (!head.equals(pngMagic) && !(head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff)) {
        found.push(`dossier: screenshots/${name} is neither a PNG nor a JPEG`);
      }
    }
  }

  if (found.length === 0) return `main.ts: no dossier.json written: ${err.message}`;
  return [
    `main.ts: no dossier.json written: buildDossier refuses this entry (${found.length} ${found.length === 1 ? 'reason' : 'reasons'}):`,
    ...found.map((line) => `  ${line}`),
    `(buildDossier stopped at the first it met: ${err.message})`,
  ].join('\n');
}

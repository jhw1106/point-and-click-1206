// main.ts — hands Emberwick Light in to make.fun (Node 22, stdlib only).
// The game is plain static files under game/ plus 3–4 screenshots under
// screenshots/. This program copies both into the grader's output
// directory and writes dossier.json there, the summary the AI judge
// reads, using the kit's vendored library (vendor/makefun-game.ts).
//
// Run it locally to check the hand-in before submitting:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// The grader runs it twice and requires both runs to write identical bytes.

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DossierError,
  type DossierCaps,
} from './vendor/makefun-game.ts';

// The repository root (this file's directory) and the grader's output dir.
const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps, so a local run refuses exactly what the
// server's gate would refuse (too many or too large screenshots,
// game/ too big, a path too long). text_max_bytes is the only one
// that shapes bytes; the rest refuse an entry the scorer refuses.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at its first refusal; list every one instead,
  // each with the path and the cap it breaks, then exit non-zero.
  for (const line of listRefusals(out, 'game', caps)) console.error(line);
  process.exitCode = 1;
}

// ---- refusal report: every dossier refusal of a directory, one line each ----

// Walk `dir` and report, for `root` ('game'), each file that breaks a
// cap in `caps`: too many files, too many bytes, a path too long, a
// screenshot past its size cap, or a dossier that would be too large.
// Reads only directory listings and each screenshot's first 8 bytes.
function listRefusals(dir: string, root: 'game', caps: DossierCaps): string[] {
  const found: string[] = [];
  const fmt = (v: number): string => v.toLocaleString('en-US');
  const isDir = (p: string): boolean => {
    try {
      return lstatSync(p).isDirectory();
    } catch {
      return false;
    }
  };
  const list = (p: string, shown: string) => {
    try {
      return readdirSync(p, { withFileTypes: true });
    } catch {
      found.push(`dossier: ${shown} cannot be read`);
      return [];
    }
  };
  const gameDir = join(dir, root);
  if (!isDir(gameDir)) {
    found.push(`dossier: ${root}/ is missing`);
    return found;
  }
  let files = 0;
  let bytes = 0;
  const walk = (p: string, rel: string) => {
    for (const e of list(p, rel || root)) {
      const child = join(p, e.name);
      const childRel = rel ? `${rel}/${e.name}` : e.name;
      if (Buffer.byteLength(childRel, 'utf8') > caps.game_path_max_bytes) {
        found.push(`dossier cap: ${root}/${childRel} path ${fmt(Buffer.byteLength(childRel, 'utf8'))} bytes over ${fmt(caps.game_path_max_bytes)}`);
      }
      if (e.isDirectory()) {
        walk(child, childRel);
      } else if (e.isFile()) {
        files += 1;
        try {
          bytes += lstatSync(child).size;
        } catch {
          found.push(`dossier: ${root}/${childRel} cannot be read`);
        }
      }
    }
  };
  walk(gameDir, '');
  if (files > caps.game_max_files) found.push(`dossier cap: ${root}/ has ${fmt(files)} files over ${fmt(caps.game_max_files)}`);
  if (bytes > caps.game_max_bytes) found.push(`dossier cap: ${root}/ is ${fmt(bytes)} bytes over ${fmt(caps.game_max_bytes)}`);
  const shotsDir = join(dir, 'screenshots');
  if (isDir(shotsDir)) {
    const shots = list(shotsDir, 'screenshots').filter((e) => e.isFile() && !e.name.startsWith('.'));
    if (shots.length > caps.screenshots.max) found.push(`dossier cap: screenshots/ has ${shots.length} images over ${caps.screenshots.max}`);
    for (const s of shots) {
      const size = lstatSync(join(shotsDir, s.name)).size;
      if (size > caps.screenshots.max_bytes) {
        found.push(`dossier cap: screenshots/${s.name} is ${fmt(size)} bytes over ${fmt(caps.screenshots.max_bytes)}`);
      }
    }
  }
  return found;
}

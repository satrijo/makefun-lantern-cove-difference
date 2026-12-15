// Hand-in packager for Lantern Cove: copies game/ and screenshots/ into the output directory
// and writes the canonical makefun/dossier/v1 dossier.json via vendor/makefun-game.ts.

import { copyFileSync, lstatSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
} as const;

const IMAGE_EXT = /\.(?:png|jpe?g)$/i;

/** Recursively copy plain files and directories from srcDir to destDir. */
function copyTreePlain(srcDir: string, destDir: string): number {
  mkdirSync(destDir, { recursive: true });
  let copiedFiles = 0;
  for (const entry of readdirSync(srcDir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const srcPath = join(srcDir, entry.name);
    const destPath = join(destDir, entry.name);
    const stat = lstatSync(srcPath);
    if (stat.isDirectory()) {
      copiedFiles += copyTreePlain(srcPath, destPath);
    } else if (stat.isFile()) {
      copyFileSync(srcPath, destPath);
      copiedFiles += 1;
    }
  }
  return copiedFiles;
}

/** Copy non-hidden PNG/JPEG screenshot files from srcDir to destDir. */
function copyScreenshots(srcDir: string, destDir: string): number {
  mkdirSync(destDir, { recursive: true });
  let copiedImages = 0;
  for (const entry of readdirSync(srcDir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || !IMAGE_EXT.test(entry.name)) continue;
    const srcPath = join(srcDir, entry.name);
    if (!lstatSync(srcPath).isFile()) continue;
    copyFileSync(srcPath, join(destDir, entry.name));
    copiedImages += 1;
  }
  return copiedImages;
}

function main(): void {
  const repoDir = dirname(fileURLToPath(import.meta.url));
  const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');

  const srcGame = join(repoDir, 'game');
  const srcShots = join(repoDir, 'screenshots');
  const destGame = join(outDir, 'game');
  const destShots = join(outDir, 'screenshots');
  const destDossier = join(outDir, 'dossier.json');

  mkdirSync(outDir, { recursive: true });
  rmSync(destGame, { recursive: true, force: true });
  rmSync(destShots, { recursive: true, force: true });

  const gameFiles = copyTreePlain(srcGame, destGame);
  const shotFiles = copyScreenshots(srcShots, destShots);

  const dossierBytes = buildDossier(outDir, DOSSIER_CAPS);
  writeFileSync(destDossier, dossierBytes);

  console.log(
    `Hand-in assembled at ${outDir}: ${gameFiles} game files, ${shotFiles} screenshots, dossier.json (${dossierBytes.length} bytes).`,
  );
}

main();

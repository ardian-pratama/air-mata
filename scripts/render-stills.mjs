import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { spawnSync } from 'node:child_process';

const BOUNDARIES = [
  { id: 'S01_start', frame: 0 },
  { id: 'S02_boundary', frame: 125 },
  { id: 'S03_boundary', frame: 191 },
  { id: 'S04_boundary', frame: 258 },
  { id: 'S05_boundary', frame: 325 },
  { id: 'S06_boundary', frame: 391 },
  { id: 'S07_boundary', frame: 458 },
  { id: 'S08_boundary', frame: 524 },
  { id: 'S09_boundary', frame: 592 },
  { id: 'S10_boundary', frame: 658 },
  { id: 'S11_boundary', frame: 724 },
  { id: 'S12_boundary', frame: 791 },
  { id: 'S13_boundary', frame: 858 },
  { id: 'S14_boundary', frame: 925 },
  { id: 'S15_boundary', frame: 991 },
  { id: 'S16_boundary', frame: 1058 },
  { id: 'S16_end', frame: 1225 },
];

const outDir = path.resolve(process.cwd(), 'out/stills');
fs.mkdirSync(outDir, { recursive: true });

const npxCmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';

for (const item of BOUNDARIES) {
  const outFile = path.join(outDir, `${item.id}_f${String(item.frame).padStart(4, '0')}.png`);
  console.log(`[render-stills] Merender ${item.id} (frame ${item.frame}) -> ${outFile}`);
  const res = spawnSync(
    npxCmd,
    ['remotion', 'still', 'src/index.ts', 'Main', outFile, `--frame=${item.frame}`, '--image-format=png'],
    { stdio: 'inherit' }
  );
  if (res.status !== 0) {
    console.error(`[render-stills] GAGAL pada frame ${item.frame} (exit=${res.status}).`);
    process.exit(res.status ?? 1);
  }
}

console.log(`[render-stills] SELESAI: ${BOUNDARIES.length} still tersimpan di ${outDir}`);

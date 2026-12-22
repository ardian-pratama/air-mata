import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const MAX_DURATION = 20.43;
const lyricsPath = path.resolve(process.cwd(), 'src/data/lyrics.json');

function fail(msg) {
  console.error(`[check-lyrics] GAGAL: ${msg}`);
  process.exit(1);
}

if (!fs.existsSync(lyricsPath)) {
  fail(`File tidak ditemukan: ${lyricsPath}`);
}

let data;
try {
  data = JSON.parse(fs.readFileSync(lyricsPath, 'utf8'));
} catch (err) {
  fail(`JSON tidak valid: ${err instanceof Error ? err.message : String(err)}`);
}

if (!data || !Array.isArray(data.lines) || data.lines.length === 0) {
  fail('Properti "lines" harus berupa array non-kosong.');
}

let prevEnd = 0;
for (let i = 0; i < data.lines.length; i++) {
  const line = data.lines[i];
  const idxLabel = `Baris #${i + 1}`;
  if (typeof line?.text !== 'string' || line.text.trim().length === 0) {
    fail(`${idxLabel} memiliki teks kosong.`);
  }
  if (typeof line?.start !== 'number' || typeof line?.end !== 'number') {
    fail(`${idxLabel} harus memiliki "start" dan "end" bertipe angka.`);
  }
  if (!Number.isFinite(line.start) || !Number.isFinite(line.end)) {
    fail(`${idxLabel} memiliki timestamp non-finite.`);
  }
  if (line.start < 0 || line.end <= line.start || line.end > MAX_DURATION + 0.01) {
    fail(`${idxLabel} rentang waktu tidak valid (${line.start}..${line.end}).`);
  }
  if (line.start < prevEnd - 0.001) {
    console.warn(`[check-lyrics] PERINGATAN: ${idxLabel} tumpang tindih dengan baris sebelumnya (${line.start} < ${prevEnd}).`);
  }
  prevEnd = line.end;
}

console.log(`[check-lyrics] LOLOS: ${data.lines.length} baris lirik valid (0.00–${prevEnd.toFixed(2)} dtk).`);

#!/usr/bin/env node
// Validates detection JSON files against DECISIONS.md §9.
// Usage: node tools/validate_detections.js <folder> [--quiet] [--media <folder>]
// Media sizes are checked against the real files (ffprobe): relative to the project root, or by file name inside --media
// (client material lives outside the public repo).
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const dir = process.argv[2];
if (!dir) { console.error('Uso: node tools/validate_detections.js <carpeta> [--quiet]'); process.exit(2); }
const quiet = process.argv.includes('--quiet');
const mi = process.argv.indexOf('--media');
const mediaDir = mi > 0 ? process.argv[mi + 1] : null;
const root = path.resolve(__dirname, '..');
const KINDS = ['person', 'face', 'text', 'logo', 'object', 'ui', 'graphic', 'background'];
const EPS = 1e-6;

const probe = (file) => {
  try {
    const out = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0',
      '-show_entries', 'stream=width,height,r_frame_rate:format=duration', '-of', 'json', file], { encoding: 'utf8' });
    const j = JSON.parse(out);
    const s = j.streams[0];
    const [a, b] = String(s.r_frame_rate).split('/').map(Number);
    return { width: s.width, height: s.height, duration: Number(j.format.duration), fps: b ? a / b : a };
  } catch (e) { return null; }
};

let totalErrors = 0, totalWarnings = 0;
const rows = [];
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json') && !f.startsWith('_')).sort();
if (!files.length) { console.error('No hay .json en ' + dir); process.exit(2); }

for (const f of files) {
  const errors = [], warnings = [];
  const err = (m) => errors.length < 15 && errors.push(m);
  const warn = (m) => warnings.length < 15 && warnings.push(m);
  let d;
  try { d = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); }
  catch (e) { rows.push({ f, errors: ['JSON roto: ' + e.message], warnings: [] }); totalErrors++; continue; }

  const checkBox = (b, where) => {
    if (!b || ['x', 'y', 'w', 'h'].some((k) => typeof b[k] !== 'number' || !isFinite(b[k]))) return err(where + ': box incompleta');
    if (b.x < 0 || b.y < 0) err(where + ': x/y negativos');
    if (b.w <= 0 || b.h <= 0) err(where + ': w/h no positivos');
    if (b.x + b.w > 1 + EPS || b.y + b.h > 1 + EPS) err(where + ': la caja se sale de 0–1');
  };
  const checkElements = (els, where) => {
    if (!Array.isArray(els)) return err(where + ': elements no es lista');
    const seen = new Set();
    els.forEach((e, i) => {
      const w = where + ' #' + i;
      if (!e.id) err(w + ': sin id'); else if (seen.has(e.id)) err(w + ': id repetido "' + e.id + '"'); else seen.add(e.id);
      if (!e.label) err(w + ': sin label');
      if (!KINDS.includes(e.kind)) err(w + ': kind raro "' + e.kind + '"');
      if (e.score !== undefined && !(e.score >= 0 && e.score <= 1)) err(w + ': score fuera de 0–1');
      checkBox(e.box, w);
    });
  };

  if (d.schema !== 1) err('schema debe ser 1');
  const m = d.media || {};
  if (!d.source || !d.source.name) err('falta source.name');
  if (!d.createdAt || isNaN(Date.parse(d.createdAt))) err('createdAt inválido');
  const real = m.src ? probe(mediaDir ? path.join(mediaDir, path.basename(m.src)) : path.join(root, m.src)) : null;
  if (!m.src) err('falta media.src');
  else if (!real) warn('no pude leer ' + m.src + ' con ffprobe');
  if (!(m.width > 0 && m.height > 0)) err('media.width/height inválidos');
  if (real && (real.width !== m.width || real.height !== m.height))
    err(`tamaño media ${m.width}x${m.height} ≠ archivo ${real.width}x${real.height}`);

  let summary = '';
  if (m.kind === 'video') {
    const s = d.samples;
    if (!Array.isArray(s) || !s.length) err('faltan samples');
    else {
      if (!(m.duration > 0)) err('media.duration inválido');
      if (real && Math.abs(real.duration - m.duration) > 0.05) err(`duration ${m.duration} ≠ archivo ${real.duration.toFixed(3)}`);
      if (real && Math.abs(real.fps - m.fps) > 0.05) warn(`fps ${m.fps} ≠ archivo ${real.fps.toFixed(3)}`);
      let prev = -1, cuts = 0, ids = new Set(), els = 0, maxGap = 0;
      const frame = 1 / (m.fps || 30);
      if (s[0] && s[0].t !== 0) err('la primera muestra debe ser t=0');
      s.forEach((smp, i) => {
        if (typeof smp.t !== 'number') return err('sample #' + i + ': t inválido');
        if (smp.t <= prev) err('sample #' + i + ': t no ordenado (' + smp.t + ')');
        if (smp.t > m.duration + 0.001) err('sample #' + i + ': t > duración');
        if (Math.abs(smp.t * 1000 - Math.round(smp.t * 1000)) > 1e-6) warn('sample #' + i + ': t con más de 3 decimales');
        if (prev >= 0) maxGap = Math.max(maxGap, smp.t - prev);
        prev = smp.t;
        if (smp.scene) cuts++;
        checkElements(smp.elements, 't=' + smp.t);
        (smp.elements || []).forEach((e) => ids.add(e.id));
        els += (smp.elements || []).length;
      });
      // §9: at most 1 s between samples (whole seconds, cuts and visual changes all count).
      if (maxGap > 1 + frame + 0.001) err('hay ' + maxGap.toFixed(3) + ' s entre dos muestras (máximo 1 s)');
      if (m.duration - prev > 1 + frame + 0.001) err('la última muestra queda a más de 1 s del final');
      if (cuts === 0) warn('ningún corte de escena marcado (¿se escaparon?)');
      summary = `${s.length} muestras · ${cuts} cortes · ${(els / s.length).toFixed(1)} elem/muestra · ${ids.size} ids`;
    }
  } else if (m.kind === 'image') {
    checkElements(d.elements, 'imagen');
    summary = `${(d.elements || []).length} elementos`;
  } else err('media.kind debe ser image o video');

  const kb = (fs.statSync(path.join(dir, f)).size / 1024);
  if (kb > 200) warn('pesa ' + kb.toFixed(0) + ' KB (> ~200)');
  totalErrors += errors.length; totalWarnings += warnings.length;
  rows.push({ f, summary, kb, errors, warnings });
}

for (const r of rows) {
  const tag = r.errors.length ? 'ERROR' : r.warnings.length ? 'aviso' : 'ok';
  console.log(`[${tag}] ${r.f} · ${r.summary || ''}${r.kb ? ' · ' + r.kb.toFixed(0) + ' KB' : ''}`);
  if (!quiet) { r.errors.forEach((e) => console.log('   ✗ ' + e)); r.warnings.forEach((w) => console.log('   ! ' + w)); }
}
console.log(`\nResumen: ${files.length} archivos · ${totalErrors} errores · ${totalWarnings} avisos`);
process.exit(totalErrors ? 1 : 0);

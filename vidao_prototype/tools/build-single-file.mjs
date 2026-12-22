/* OPTIONAL developer tool (needs Node.js): bundles the whole prototype into one
   self-contained HTML file with the media embedded.
   Usage:  node tools/build-single-file.mjs [mediaFolder] [output.html]
   mediaFolder defaults to this project's "assets" folder. */
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const media = path.resolve(process.argv[2] || path.join(root, 'assets'));
const out = path.resolve(process.argv[3] || path.join(root, 'reels-review-single.html'));
const mime = { mp4: 'video/mp4', mp3: 'audio/mpeg', jpg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', json: 'application/json', txt: 'text/plain;charset=utf-8' };
const embed = {};
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).forEach((d) => {
  const p = path.join(dir, d.name);
  if (d.isDirectory()) return walk(p);
  const ext = d.name.split('.').pop().toLowerCase();
  if (!mime[ext] || /^(PB|STN)-/.test(d.name)) return;   // the #demo reels are not part of the single file
  embed['assets/' + path.relative(media, p).split(path.sep).join('/')] = `data:${mime[ext]};base64,${fs.readFileSync(p).toString('base64')}`;
});
walk(media);
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
html = html.replace(/<link rel="stylesheet" href="(css\/[^"]+)">/g, (_, f) => `<style>\n${fs.readFileSync(path.join(root, f), 'utf8')}\n</style>`);
html = html.replace(/<script src="(js\/[^"]+)"><\/script>/g, (_, f) => {
  const code = fs.readFileSync(path.join(root, f), 'utf8').replace(/<\/script/gi, '<\\/script');
  const pre = f === 'js/data.js' ? `<script>window.RR_EMBED = ${JSON.stringify(embed)};</script>\n  ` : '';
  return `${pre}<script>\n${code}\n</script>`;
});
fs.writeFileSync(out, html);
console.log(`Wrote ${out} (${(fs.statSync(out).size / 1048576).toFixed(1)} MB, ${Object.keys(embed).length} media files)`);

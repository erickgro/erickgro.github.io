/* Developer tool (needs Node.js and ffmpeg): the scrubber thumbnails of each reel.
   For every assets/video/<name>.mp4 it writes assets/miniaturas/<name>.webp (one grid with 2 frames per second) and <name>.json
   ({ interval, cols, rows, count, w, h }: seconds between frames, the grid, and the size of one frame), which the player reads.
   Usage: node tools/miniaturas.mjs [name ...]   (no names = every video)
   Frames are picked by their number, not with ffmpeg's `fps` filter (which rounds to a neighbour), and every picked frame's own
   time is checked against i × interval. */
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; import { spawnSync } from 'child_process';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const videos = path.join(root, 'assets/video'), out = path.join(root, 'assets/miniaturas');
const INTERVAL = 0.5, COLS = 10, WIDTH = 180, QUALITY = 60, MAX_ERROR = 0.25;

const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 1 << 26 });
  if (r.status !== 0) throw new Error(`${cmd}: ${r.stderr || r.error}`);
  return r;
};

fs.mkdirSync(out, { recursive: true });
const names = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(videos).filter((f) => f.endsWith('.mp4')).map((f) => f.slice(0, -4));

for (const name of names) {
  const file = path.join(videos, name + '.mp4');
  const s = JSON.parse(run('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-count_packets', '-show_entries', 'stream=width,height,r_frame_rate,nb_read_packets', '-of', 'json', file]).stdout).streams[0];
  const [num, den] = s.r_frame_rate.split('/').map(Number);
  const fps = num / den, frames = Number(s.nb_read_packets);
  const picks = [];
  // the last one may be the video's last frame (the end of the bar), as long as it is still close enough to its time
  for (let i = 0; ; i++) {
    const k = Math.min(frames - 1, Math.floor(i * INTERVAL * fps + 1e-6));
    if (Math.abs(k / fps - i * INTERVAL) > MAX_ERROR || k === picks[picks.length - 1]) break;
    picks.push(k);
  }
  const count = picks.length, rows = Math.ceil(count / COLS);
  const h = 2 * Math.round((WIDTH * s.height) / s.width / 2);
  const select = picks.map((k) => `eq(n\\,${k})`).join('+');
  const log = run('ffmpeg', ['-hide_banner', '-y', '-i', file, '-an', '-vf', `select='${select}',showinfo,scale=${WIDTH}:${h},tile=${COLS}x${rows}`,
    '-frames:v', '1', '-c:v', 'libwebp', '-quality', String(QUALITY), path.join(out, name + '.webp')]).stderr;
  const times = [...log.matchAll(/pts_time:\s*([\d.]+)/g)].map((m) => Number(m[1]));
  if (times.length !== count) throw new Error(`${name}: ${times.length} frames instead of ${count}`);
  const error = Math.max(...times.map((t, i) => Math.abs(t - i * INTERVAL)));
  if (error > MAX_ERROR) throw new Error(`${name}: a frame is ${error.toFixed(3)} s away from its time`);
  fs.writeFileSync(path.join(out, name + '.json'), JSON.stringify({ interval: INTERVAL, cols: COLS, rows, count, w: WIDTH, h }) + '\n');
  console.log(`${name}: ${count} frames, ${WIDTH}×${h}, max error ${error.toFixed(3)} s, ${Math.round(fs.statSync(path.join(out, name + '.webp')).size / 1024)} KB`);
}

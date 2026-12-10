import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import ffmpegPath from 'ffmpeg-static';
import { PNG } from 'pngjs';

const videoPath = path.resolve('LiquorCounter.mp4');
const outDir = path.resolve('reference', 'frames_rapid');
fs.mkdirSync(outDir, { recursive: true });

// Rapid interaction windows where dropdowns, modals, alerts, and table rows change fast
const windows = [
  { name: 'w1_login_icdc', ss: '0', to: '13', fps: 5 },
  { name: 'w2_home_sale_entry', ss: '14', to: '25', fps: 5 },
  { name: 'w3_sale_actions_closing', ss: '52', to: '95', fps: 4 },
  { name: 'w4_transfer', ss: '245', to: '286', fps: 4 },
  { name: 'w5_reports_menu_multi', ss: '286', to: '342', fps: 4 },
];

for (const w of windows) {
  const dir = path.join(outDir, w.name);
  fs.mkdirSync(dir, { recursive: true });
  execFileSync(ffmpegPath, [
    '-y',
    '-ss', w.ss,
    '-to', w.to,
    '-i', videoPath,
    '-vf', `fps=${w.fps}`,
    path.join(dir, 'f_%04d.png')
  ], { stdio: 'ignore' });

  // Deduplicate frames that differ by less than 0.15% pixels
  const files = fs.readdirSync(dir).sort();
  let prev = null;
  let kept = 0;
  for (const f of files) {
    const p = path.join(dir, f);
    const buf = fs.readFileSync(p);
    const png = PNG.sync.read(buf);
    if (prev) {
      let diff = 0;
      const total = png.data.length / 4;
      for (let i = 0; i < png.data.length; i += 4) {
        if (Math.abs(png.data[i] - prev.data[i]) > 12 ||
            Math.abs(png.data[i+1] - prev.data[i+1]) > 12 ||
            Math.abs(png.data[i+2] - prev.data[i+2]) > 12) {
          diff++;
        }
      }
      if (diff / total < 0.0015) {
        fs.unlinkSync(p);
        continue;
      }
    }
    prev = png;
    kept++;
  }
  console.log(`${w.name}: kept ${kept} distinct frames out of ${files.length}`);
}

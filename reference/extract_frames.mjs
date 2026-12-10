import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import ffmpegPath from 'ffmpeg-static';
import ffprobeStatic from 'ffprobe-static';

const videoPath = path.resolve('LiquorCounter.mp4');
const allFramesDir = path.resolve('reference', 'frames_1fps');
const sceneFramesDir = path.resolve('reference', 'frames_scene');
fs.mkdirSync(allFramesDir, { recursive: true });
fs.mkdirSync(sceneFramesDir, { recursive: true });

console.log('ffmpegPath:', ffmpegPath);
console.log('ffprobePath:', ffprobeStatic.path);

// Probe video metadata
const probe = execFileSync(ffprobeStatic.path, [
  '-v', 'quiet',
  '-print_format', 'json',
  '-show_format',
  '-show_streams',
  videoPath
], { encoding: 'utf8' });

fs.writeFileSync(path.resolve('reference', 'video_metadata.json'), probe);
const meta = JSON.parse(probe);
console.log('Format:', meta.format.duration, 's,', meta.format.size, 'bytes');
for (const s of meta.streams) {
  console.log('Stream:', s.codec_type, s.codec_name, s.width, 'x', s.height, s.r_frame_rate);
}

// 1. Extract 1 frame per second across entire video (00:00 to end)
console.log('Extracting 1fps frames...');
execFileSync(ffmpegPath, [
  '-y',
  '-i', videoPath,
  '-vf', 'fps=1',
  path.join(allFramesDir, 'frame_%04d.png')
], { stdio: 'inherit' });

// 2. Extract scene/transition changes (threshold 0.02 catches dropdowns, modals, button hovers/clicks)
console.log('Extracting scene transition frames...');
const sceneRes = spawnSync(ffmpegPath, [
  '-y',
  '-i', videoPath,
  '-vf', "select='gt(scene,0.025)',showinfo",
  '-vsync', 'vfr',
  path.join(sceneFramesDir, 'scene_%04d.png')
], { encoding: 'utf8' });

const showinfoLines = (sceneRes.stderr || '')
  .split(/\r?\n/)
  .filter(l => l.includes('showinfo') && l.includes('pts_time:'));

const sceneLog = showinfoLines.map((line, idx) => {
  const m = line.match(/pts_time:([0-9.]+)/);
  const t = m ? parseFloat(m[1]) : null;
  const mm = t !== null ? String(Math.floor(t / 60)).padStart(2, '0') : '??';
  const ss = t !== null ? (t % 60).toFixed(2).padStart(5, '0') : '??';
  return {
    file: `scene_${String(idx + 1).padStart(4, '0')}.png`,
    pts_time: t,
    timestamp: `${mm}:${ss}`
  };
});

fs.writeFileSync(path.resolve('reference', 'scene_timestamps.json'), JSON.stringify(sceneLog, null, 2));
console.log(`Extracted ${fs.readdirSync(allFramesDir).length} 1fps frames and ${sceneLog.length} scene frames.`);

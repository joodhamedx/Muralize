// Produces website-optimised derivatives of the approved commercial.
// The master in brand/commercial/ is only read, never modified.
// Creative content (timing, audio, artwork) is untouched: only the codec,
// bitrate and resolution change.
import { spawnSync } from 'node:child_process';
import { mkdirSync, statSync } from 'node:fs';

const SRC = 'brand/commercial/Muralize_commercial_FINAL_V10.mp4';
const OUT = 'public/media';
mkdirSync(OUT, { recursive: true });

const run = (args) => {
  console.log('ffmpeg', args.join(' '));
  const r = spawnSync('ffmpeg', ['-hide_banner', '-v', 'error', '-y', ...args], { stdio: 'inherit' });
  if (r.status !== 0) process.exit(r.status ?? 1);
};

// H.264 / AAC, 1080p and 720p, moov atom first for fast start.
run(['-i', SRC, '-c:v', 'libx264', '-preset', 'slow', '-crf', '22', '-profile:v', 'high', '-pix_fmt', 'yuv420p',
  '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', `${OUT}/muralize-commercial-1080.mp4`]);
run(['-i', SRC, '-vf', 'scale=-2:720', '-c:v', 'libx264', '-preset', 'slow', '-crf', '24', '-profile:v', 'high',
  '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '112k', '-movflags', '+faststart', `${OUT}/muralize-commercial-720.mp4`]);
// VP9 / Opus WebM.
run(['-i', SRC, '-c:v', 'libvpx-vp9', '-crf', '38', '-b:v', '0', '-row-mt', '1', '-deadline', 'good', '-cpu-used', '2',
  '-c:a', 'libopus', '-b:a', '112k', `${OUT}/muralize-commercial-1080.webm`]);
run(['-i', SRC, '-vf', 'scale=-2:720', '-c:v', 'libvpx-vp9', '-crf', '40', '-b:v', '0', '-row-mt', '1', '-deadline', 'good',
  '-cpu-used', '2', '-c:a', 'libopus', '-b:a', '96k', `${OUT}/muralize-commercial-720.webm`]);

// Posters: the first frame (what autoplay starts on) and Mix peeking out at 3.6s.
for (const [name, t] of [['poster', '3.6'], ['poster-end', '49']]) {
  run(['-ss', t, '-i', SRC, '-frames:v', '1', '-q:v', '3', `${OUT}/commercial-${name}.jpg`]);
  run(['-ss', t, '-i', SRC, '-frames:v', '1', '-c:v', 'libwebp', '-quality', '84', `${OUT}/commercial-${name}.webp`]);
  run(['-ss', t, '-i', SRC, '-frames:v', '1', '-vf', 'scale=960:-2', '-c:v', 'libwebp', '-quality', '82', `${OUT}/commercial-${name}-960.webp`]);
}
for (const f of ['muralize-commercial-1080.mp4', 'muralize-commercial-720.mp4', 'muralize-commercial-1080.webm', 'muralize-commercial-720.webm'])
  console.log(f, (statSync(`${OUT}/${f}`).size / 1e6).toFixed(2), 'MB');

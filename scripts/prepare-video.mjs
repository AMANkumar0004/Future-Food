#!/usr/bin/env node
/**
 * Turns an edited master into the web files the site serves.
 *
 *   npm run videos:prepare -- <slug> <master-file> [--webm] [--no-mix] [--force]
 *
 * It refuses masters that are too short, too long, below 1080p or not 16:9,
 * mixes any audio stems found in public/audio/ according to src/data/stories.ts,
 * normalises loudness, and writes public/videos/<id>.mp4 (H.264, fast start).
 *
 * Needs FFmpeg on your PATH, or set FFMPEG_PATH.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, renameSync, rmSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { stories } from '../src/data/stories.ts';
import { checkSpec, ffmpegPath, probe } from './video-utils.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith('--')));
const [slug, input] = args.filter((a) => !a.startsWith('--'));

const fail = (message) => {
  console.error(`✖ ${message}`);
  process.exit(1);
};

const story = stories.find((s) => s.slug === slug);
if (!story || !input) {
  fail(`Usage: npm run videos:prepare -- <slug> <master-file> [--webm] [--no-mix] [--force]\n  Slugs: ${stories.map((s) => s.slug).join(', ')}`);
}
if (!existsSync(input)) fail(`Master file not found: ${input}`);

const ffmpeg = ffmpegPath();
const source = probe(ffmpeg, input);
const problems = checkSpec(source, { master: true });
if (problems.length) fail(`${input} cannot be used:\n  - ${problems.join('\n  - ')}`);

const outDir = path.join(root, 'public/videos');
mkdirSync(outDir, { recursive: true });
const target = path.join(outDir, `${story.id}.mp4`);
if (existsSync(target) && !flags.has('--force')) fail(`${target} already exists. Add --force to replace it.`);

const duration = Math.min(source.duration, 20);
const fps = source.fps <= 24.5 ? 24 : 30;

/* ---- Audio: master sound (if any) plus configured stems ---------------- */
const layers = flags.has('--no-mix')
  ? []
  : story.audio
      .map((layer) => ({ ...layer, file: path.join(root, 'public/audio', `${layer.stem}.mp3`) }))
      .filter((layer) => {
        if (existsSync(layer.file)) return layer.from < duration;
        console.warn(`! Stem missing, skipped: public/audio/${layer.stem}.mp3`);
        return false;
      });

if (!source.hasAudio && !layers.length) {
  fail('The master has no sound and no audio stems are available. Add stems to public/audio/ or supply a master with a mixed soundtrack.');
}

const inputs = ['-i', input];
const chains = [];
const mixed = [];
if (source.hasAudio) {
  chains.push('[0:a]aformat=sample_rates=48000:channel_layouts=stereo[master]');
  mixed.push('[master]');
}
layers.forEach((layer, index) => {
  const n = index + 1;
  inputs.push('-stream_loop', '-1', '-i', layer.file);
  const end = Math.min(layer.to, duration);
  const length = end - layer.from;
  const delay = Math.round(layer.from * 1000);
  chains.push(
    `[${n}:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:${length},asetpts=PTS-STARTPTS,` +
      `volume=${layer.gain}dB,afade=t=in:d=0.4,afade=t=out:st=${Math.max(0, length - 0.8)}:d=0.8,` +
      `adelay=${delay}|${delay}[stem${n}]`,
  );
  mixed.push(`[stem${n}]`);
});
// -16 LUFS with a -1.5 dBTP ceiling: even loudness across videos and no clipping.
chains.push(
  `${mixed.join('')}amix=inputs=${mixed.length}:duration=longest:normalize=0,` +
    `loudnorm=I=-16:TP=-1.5:LRA=11,afade=t=out:st=${Math.max(0, duration - 0.6)}:d=0.6,` +
    `apad,atrim=0:${duration},aresample=48000[audio]`,
);
chains.push(`[0:v]scale=1920:1080:flags=lanczos,setsar=1,fps=${fps},format=yuv420p[video]`);

const run = (output, codecArgs) => {
  const temporary = output.replace(/(\.\w+)$/, '.partial$1');
  const result = spawnSync(
    ffmpeg,
    ['-hide_banner', '-loglevel', 'error', '-y', ...inputs, '-filter_complex', chains.join(';'), '-map', '[video]', '-map', '[audio]', '-t', String(duration), ...codecArgs, temporary],
    { stdio: 'inherit' },
  );
  if (result.status !== 0) {
    rmSync(temporary, { force: true });
    fail('FFmpeg failed.');
  }
  renameSync(temporary, output);
  console.log(`✔ ${path.relative(root, output)}  ${(statSync(output).size / 1024 / 1024).toFixed(1)} MB`);
};

run(target, [
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '21', '-profile:v', 'high', '-level', '4.1',
  '-maxrate', '8M', '-bufsize', '16M', '-g', String(fps * 2),
  '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart',
]);

const webm = path.join(outDir, `${story.id}.webm`);
if (flags.has('--webm')) {
  run(webm, ['-c:v', 'libvpx-vp9', '-crf', '32', '-b:v', '0', '-row-mt', '1', '-c:a', 'libopus', '-b:a', '128k']);
} else if (existsSync(webm)) {
  // A leftover WebM would be served instead of the new MP4.
  rmSync(webm);
  console.log(`- Removed outdated ${path.relative(root, webm)}`);
}

const result = probe(ffmpeg, target);
const remaining = checkSpec(result);
if (remaining.length) fail(`The output does not meet the specification:\n  - ${remaining.join('\n  - ')}`);
if (statSync(target).size > 12 * 1024 * 1024) {
  console.warn('! Over 12 MB. Consider external hosting (see docs/VIDEOS.md).');
}
console.log(`\n${story.name}: ${result.duration.toFixed(1)} s, ${result.width}×${result.height}, ${result.fps} fps.`);
console.log('Watch it, then set footage: "brand" in src/data/stories.ts only if it is genuine footage of your own.');

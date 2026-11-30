#!/usr/bin/env node
/**
 *   npm run videos:check         report which stories have a video and validate them
 *   npm run videos:storyboards   regenerate docs/STORYBOARDS.md from the story data
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { stories } from '../src/data/stories.ts';
import { checkSpec, ffmpegPath, probe } from './video-utils.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

if (process.argv.includes('--storyboards')) {
  const sections = stories.map((s, i) => {
    const shots = s.storyboard.map((b) => `| ${b.from}–${b.to} s | ${b.shot} | ${b.sound} |`).join('\n');
    const mix = s.audio.map((l) => `\`${l.stem}\` ${l.gain} dB (${l.from}–${l.to} s)`).join(', ');
    return `## ${i + 1}. ${s.name}: ${s.title}\n\nFile \`public/videos/${s.id}.mp4\` · Page \`/experience/${s.slug}\` · ${s.duration} s\n\n${s.videoDescription}\n\n| Time | Picture | Natural sound |\n| :--- | :--- | :--- |\n${shots}\n\nMix: ${mix}.\n\nClosing line: *${s.closingLine}*\n`;
  });
  writeFileSync(
    path.join(root, 'docs/STORYBOARDS.md'),
    `# From Farm to Food: storyboards\n\nGenerated from \`src/data/stories.ts\` by \`npm run videos:storyboards\`. Edit the data, not this file.\n\nThese are shooting plans. None of this footage exists yet.\n\n${sections.join('\n')}`,
  );
  console.log('Wrote docs/STORYBOARDS.md');
  process.exit(0);
}

const ffmpeg = ffmpegPath({ optional: true });
if (!ffmpeg) console.warn('! FFmpeg not found: checking that files exist, but not their quality.\n');

const seen = new Map();
let ready = 0;
let invalid = 0;
for (const story of stories) {
  const file = path.join(root, 'public/videos', `${story.id}.mp4`);
  if (story.remote) {
    ready++;
    console.log(`↗ ${story.slug.padEnd(22)} hosted externally (not verified here): ${story.remote.mp4}`);
    continue;
  }
  if (!existsSync(file)) {
    console.log(`· ${story.slug.padEnd(22)} missing`);
    continue;
  }
  const problems = ffmpeg ? checkSpec(probe(ffmpeg, file)) : [];
  const hash = createHash('sha256').update(readFileSync(file)).digest('hex');
  if (seen.has(hash)) problems.push(`Identical to the video for "${seen.get(hash)}". Every product needs its own.`);
  seen.set(hash, story.slug);
  if (problems.length) {
    invalid++;
    console.log(`✖ ${story.slug.padEnd(22)} ${problems.join(' ')}`);
  } else {
    ready++;
    console.log(`✔ ${story.slug.padEnd(22)} ${(statSync(file).size / 1048576).toFixed(1)} MB${ffmpeg ? '' : ' (not inspected)'}`);
  }
}
console.log(`\n${ready} of ${stories.length} videos ready, ${invalid} invalid, ${stories.length - ready - invalid} missing.`);
process.exit(invalid ? 1 : 0);

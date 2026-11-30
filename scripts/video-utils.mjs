import { spawnSync } from 'node:child_process';

export function ffmpegPath({ optional = false } = {}) {
  const candidate = process.env.FFMPEG_PATH || 'ffmpeg';
  if (spawnSync(candidate, ['-version'], { stdio: 'ignore' }).status === 0) return candidate;
  if (optional) return null;
  console.error('✖ FFmpeg was not found. Install it (Windows: winget install Gyan.FFmpeg) or set FFMPEG_PATH.');
  process.exit(1);
}

/** Read duration, size, frame rate and codecs from FFmpeg's description of a file. */
export function probe(ffmpeg, file) {
  const text = spawnSync(ffmpeg, ['-hide_banner', '-i', file], { encoding: 'utf8' }).stderr ?? '';
  const time = /Duration: (\d+):(\d+):([\d.]+)/.exec(text);
  const videoLine = text.split('\n').find((line) => /Stream #.*Video:/.test(line)) ?? '';
  const size = /, (\d{2,5})x(\d{2,5})/.exec(videoLine);
  const rate = /([\d.]+) fps/.exec(videoLine);
  // Phones often store portrait video as landscape plus a rotation flag.
  const rotated = /rotation of -?(90|270)(\.0+)? degrees/.test(text);
  let width = size ? Number(size[1]) : 0;
  let height = size ? Number(size[2]) : 0;
  if (rotated) [width, height] = [height, width];
  return {
    duration: time ? Number(time[1]) * 3600 + Number(time[2]) * 60 + Number(time[3]) : 0,
    width,
    height,
    fps: rate ? Number(rate[1]) : 0,
    videoCodec: /Video: (\w+)/.exec(videoLine)?.[1] ?? '',
    hasAudio: /Stream #.*Audio:/.test(text),
  };
}

/** Reasons a file does not meet the brief; empty when it does. */
export function checkSpec(info, { master = false } = {}) {
  const problems = [];
  if (!info.videoCodec) return ['No video stream could be read.'];
  if (info.duration < 9.95) problems.push(`Too short: ${info.duration.toFixed(1)} s (minimum 10 s).`);
  if (info.duration > 20.1) problems.push(`Too long: ${info.duration.toFixed(1)} s (maximum 20 s).`);
  if (info.width < 1920 || info.height < 1080) {
    problems.push(`Resolution ${info.width}×${info.height} is below 1920×1080. Upscaling is not accepted.`);
  }
  if (Math.abs(info.width / info.height - 16 / 9) > 0.01) {
    problems.push(`Aspect ratio ${info.width}×${info.height} is not 16:9. Re-export without stretching.`);
  }
  if (info.fps < 23.9) problems.push(`Frame rate ${info.fps} fps is below 24 fps.`);
  if (!master) {
    if (info.videoCodec !== 'h264') problems.push(`MP4 must use H.264, found ${info.videoCodec}.`);
    if (!info.hasAudio) problems.push('No audio track.');
  }
  return problems;
}

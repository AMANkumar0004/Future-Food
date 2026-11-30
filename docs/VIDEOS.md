# Adding the "From Farm to Food" videos

**Current state: no videos or audio have been supplied.** Every product page and popup shows "This story is still being filmed". The player, QR pages and tools are ready for real files.

## What to deliver for each product

| Property | Requirement |
| :--- | :--- |
| Length | 10 to 20 seconds, ideally 15 |
| Picture | 1920 × 1080 or larger, 16:9, 24 or 30 fps (no upscaling) |
| Content | Its own video, following [STORYBOARDS.md](STORYBOARDS.md) |
| Sound | Calm music plus natural sound, either already mixed in the master or supplied as stems |
| Rights | You own it, or hold a licence covering web use and promotion |

A portrait phone shows the 16:9 picture at full width, so keep subjects and any text large and central.

## Honest footage

Each story in `src/data/stories.ts` has a `footage` field.

- `"demonstration"` (default): stock, licensed or AI-generated footage. The player shows a **Demonstration footage** label.
- `"brand"`: genuine footage of your own farms, partner farms or facility. Only then is the label removed.

Never mark stock or generated footage as `"brand"`.

## Audio stems (optional)

Put licensed or original files here, using exactly these names:

```text
public/audio/soft-cinematic-music.mp3   music bed
public/audio/ambient-farm.mp3           birds and wind
public/audio/harvesting-sounds.mp3      footsteps, sickle, bundles
public/audio/grain-processing.mp3       pouring, cleaning, milling, kitchen sounds
```

The `audio` field of each story sets the level and timing of every layer. The encoding step mixes them into the video, normalises loudness to −16 LUFS with a −1.5 dB true-peak ceiling and fades the ending. One mixed track keeps sound in sync on every phone. Listen to each result and adjust the levels to taste.

Anything in `public/` can be downloaded by visitors. If a stem licence forbids redistribution, delete the stems after encoding and do not commit them.

If your editor supplies finished soundtracks, leave the folder empty or pass `--no-mix`. Kitchen or product-specific sounds belong in that finished master.

Keep a record of the source and licence of every video and sound you use.

## Add a video

1. Install FFmpeg once (`winget install Gyan.FFmpeg`), or set `FFMPEG_PATH`.
2. Keep your master outside `public/` (for example in `video-masters/`, which git ignores).
3. Encode it:

   ```sh
   npm run videos:prepare -- ragi-flour video-masters/ragi.mov --webm
   ```

   This writes `public/videos/ragi-flour.mp4` (H.264, fast start) and, with `--webm`, a VP9 copy. Masters that miss the specification are rejected. Use `--force` to replace a video.
4. Check everything: `npm run videos:check`
5. Restart the dev server (the list of videos is read at start-up), then commit and deploy.

You can instead copy an already web-ready H.264 file to `public/videos/<slug>.mp4`, then run `videos:check`.

## File names and addresses

`ragi-flour` · `bajra-flour` · `jowar-flour` · `multi-millet-flour` · `ragi-cookies` · `millet-breakfast-mix` · `ragi-malt` · `millet-energy-bars` · `millet-pancake-mix` · `millet-pasta` · `millet-noodles` · `millet-laddoo-mix` · `millet-porridge` · `millet-granola` · `millet-crackers`

Each name is both the file (`public/videos/<slug>.mp4`) and the page (`/experience/<slug>`).

## Larger files: external hosting

Fifteen clips of about 15 seconds are typically 60 to 150 MB in total, which makes the repository heavy and uses hosting bandwidth. A CDN or video host (Vercel Blob, Cloudflare R2 or Stream, Bunny, Mux with MP4 renditions) is better at scale. Upload the encoded file and point the story at it:

```ts
story({
  slug: 'ragi-flour',
  remote: { mp4: 'https://cdn.yourdomain.com/videos/ragi-flour-v1.mp4' },
  // ...
})
```

The host must serve `Content-Type: video/mp4` and support range requests (needed by iPhones). Remote files are not checked at build time, so open each page after deploying.

To replace a published video without waiting for caches, use a new file name on the CDN.

## QR codes

1. In Vercel, set `PUBLIC_SITE_URL` (your permanent domain), `ADMIN_PASSWORD` (12+ characters) and optionally `ADMIN_USER`, then redeploy.
2. Open `/admin/qr-codes`, sign in and download PNG, SVG or the ZIP.
3. Before ordering packaging, print a proof at final size and scan **every** code with an iPhone and an Android phone.

Codes contain the address `PUBLIC_SITE_URL/experience/<slug>`. After printing, never change the domain or a slug without adding a redirect.

## Playback behaviour

- Pages start muted, as phone browsers require, and offer **Tap to experience with sound**.
- If a browser blocks even muted autoplay (for example in low-power mode), a play button appears.
- Only the selected video is requested. Product pages and lists download no video.

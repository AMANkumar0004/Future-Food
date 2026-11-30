/**
 * Video player shared by the website popup and the QR experience pages.
 *
 * Autoplay is always attempted muted. Sound is only switched on from a click or
 * key press, and the choice is kept until the player is unloaded.
 */
import type { PlayerStory } from '../lib/stories';

export type PlayerState =
  | 'idle'
  | 'unavailable'
  | 'loading'
  | 'playing'
  | 'paused'
  | 'blocked'
  | 'ended'
  | 'error';

/** How long buffering may last before the viewer is offered a retry. */
const STALL_LIMIT_MS = 20000;

type IOSVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

const clock = (seconds: number) => {
  const whole = Math.max(0, Math.floor(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
};

export class StoryPlayer {
  private readonly video: IOSVideo;
  private readonly stage: HTMLElement;
  private story: PlayerStory | null = null;
  private soundOn = false;
  private usingWebm = false;
  /** Changes on every load/unload so late promises and events can be ignored. */
  private token = 0;
  private stallTimer: number | undefined;

  constructor(private readonly root: HTMLElement) {
    this.video = root.querySelector('video')!;
    this.stage = root.querySelector('[data-stage]')!;
    this.bind();
  }

  get state(): PlayerState {
    return this.root.dataset.state as PlayerState;
  }

  load(story: PlayerStory) {
    this.unload();
    this.story = story;
    this.video.setAttribute('aria-label', `${story.name}: ${story.title}. ${story.description}`);
    this.all('[data-demo-label]').forEach((el) => (el.hidden = !story.demonstration || !story.sources));
    this.all('[data-story-name]').forEach((el) => (el.textContent = story.name));
    this.updateTime(0, story.duration);

    if (!story.sources) {
      this.setState('unavailable');
      return;
    }
    const webm = story.sources.webm;
    this.usingWebm = Boolean(webm && this.video.canPlayType('video/webm; codecs="vp9, opus"') === 'probably');
    this.start(this.usingWebm ? webm! : story.sources.mp4);
  }

  /** Stop playback and downloading, and forget the sound choice. */
  unload() {
    this.token++;
    this.clearStall();
    this.story = null;
    this.soundOn = false;
    this.video.pause();
    this.video.muted = true;
    if (this.video.hasAttribute('src')) {
      this.video.removeAttribute('src');
      this.video.load();
    }
    this.setState('idle');
    this.updateSound();
  }

  /** Silence immediately, for example while a popup animates closed. */
  silence() {
    this.video.muted = true;
    this.video.pause();
  }

  private start(src: string) {
    this.setState('loading');
    this.video.muted = !this.soundOn;
    this.video.preload = 'auto';
    this.video.src = src;
    this.video.load();
    void this.play();
  }

  private async play() {
    const token = this.token;
    try {
      await this.video.play();
    } catch (error) {
      if (token !== this.token || (error as DOMException).name === 'AbortError') return;
      if (this.video.error) return; // handled by the error event
      if (!this.video.muted) {
        // Sound was refused: fall back to muted playback rather than forcing it.
        this.soundOn = false;
        this.video.muted = true;
        this.updateSound();
        await this.play();
        return;
      }
      this.clearStall();
      this.setState('blocked');
    }
  }

  private toggle() {
    if (!this.story?.sources) return;
    if (this.state === 'error') return this.retry();
    if (this.video.ended) return this.replay();
    if (this.video.paused) void this.play();
    else this.pause();
  }

  /** A deliberate pause, which must also end the buffering state. */
  private pause() {
    this.video.pause();
    this.setState('paused');
  }

  private replay() {
    if (!this.story?.sources) return;
    if (this.state === 'error') return this.retry();
    this.video.currentTime = 0;
    this.video.muted = !this.soundOn;
    this.setState('loading');
    void this.play();
  }

  private retry() {
    if (!this.story?.sources) return;
    this.token++;
    this.start(this.usingWebm ? this.story.sources.webm! : this.story.sources.mp4);
  }

  private setSound(on: boolean) {
    if (!this.story?.sources) return;
    this.soundOn = on;
    this.video.muted = !on;
    if (on && this.video.volume === 0) this.video.volume = 1;
    this.updateSound();
    if (on && this.state === 'blocked') void this.play();
  }

  private async toggleFullscreen() {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    } else if (this.stage.requestFullscreen) {
      await this.stage.requestFullscreen().catch(() => this.video.webkitEnterFullscreen?.());
    } else {
      this.video.webkitEnterFullscreen?.(); // iPhone Safari
    }
  }

  private bind() {
    const video = this.video;
    const live = () => Boolean(this.story?.sources) && video.hasAttribute('src');

    video.addEventListener('loadedmetadata', () => live() && this.updateTime(0, video.duration));
    video.addEventListener('playing', () => {
      if (!live()) return;
      this.clearStall();
      this.setState('playing');
    });
    video.addEventListener('pause', () => {
      if (live() && !video.ended && this.state === 'playing') this.setState('paused');
    });
    video.addEventListener('waiting', () => live() && this.setState('loading'));
    video.addEventListener('canplay', () => {
      if (live() && this.state === 'loading' && video.paused && video.currentTime > 0) this.setState('paused');
    });
    video.addEventListener('timeupdate', () => live() && this.updateTime(video.currentTime, video.duration));
    video.addEventListener('ended', () => {
      if (!live()) return;
      this.clearStall();
      this.setState('ended');
    });
    video.addEventListener('error', () => {
      if (!live()) return;
      if (this.usingWebm) {
        this.usingWebm = false;
        this.token++;
        this.start(this.story!.sources!.mp4);
        return;
      }
      this.clearStall();
      this.setState('error');
    });
    video.addEventListener('volumechange', () => this.updateSound());

    this.root.addEventListener('click', (event) => {
      const target = (event.target as HTMLElement).closest<HTMLElement>('[data-action], video');
      if (!target) return;
      if (target === video) return this.toggle();
      switch (target.dataset.action) {
        case 'toggle':
          return this.toggle();
        case 'sound':
          return this.setSound(!this.soundOn);
        case 'sound-on':
          this.setSound(true);
          if (video.ended) this.replay();
          else if (video.paused) void this.play();
          // The button disappears, so keep keyboard focus on a visible control.
          this.root.querySelector<HTMLElement>('button[data-action="sound"]')?.focus({ preventScroll: true });
          return;
        case 'replay':
          return this.replay();
        case 'retry':
          return this.retry();
        case 'fullscreen':
          return void this.toggleFullscreen();
      }
    });

    this.root.addEventListener('input', (event) => {
      const slider = event.target as HTMLInputElement;
      if (slider.dataset.volume === undefined) return;
      video.volume = Number(slider.value);
      this.setSound(video.volume > 0);
    });

    this.root.addEventListener('keydown', (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const onControl = (event.target as HTMLElement).closest('button, input, a');
      const key = event.key.toLowerCase();
      if (key === 'k' || (key === ' ' && !onControl)) {
        event.preventDefault();
        this.toggle();
      } else if (key === 'm') {
        this.setSound(!this.soundOn);
      } else if (key === 'f' && this.root.querySelector('[data-action="fullscreen"]')) {
        void this.toggleFullscreen();
      }
    });

    document.addEventListener('fullscreenchange', () => {
      const active = document.fullscreenElement === this.stage;
      this.all('[data-action="fullscreen"]').forEach((b) => {
        b.setAttribute('aria-label', active ? 'Exit full screen' : 'Full screen');
        b.dataset.active = String(active);
      });
    });

    // Don't keep playing sound from a hidden tab or a locked phone.
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && live() && !video.paused) this.pause();
    });
  }

  private setState(state: PlayerState) {
    this.root.dataset.state = state;
    if (state === 'loading') this.armStall();
    else this.clearStall();

    const playing = state === 'playing' || state === 'loading';
    this.all('button[data-action="toggle"]').forEach((b) =>
      b.setAttribute('aria-label', playing ? 'Pause' : 'Play'),
    );
    const usable = Boolean(this.story?.sources);
    this.all<HTMLButtonElement>('[data-controls] button, [data-controls] input').forEach(
      (control) => (control.disabled = !usable),
    );

    const messages: Partial<Record<PlayerState, string>> = {
      unavailable: 'This video is not available yet.',
      error: 'The video could not be loaded.',
      ended: 'The video has finished.',
      blocked: 'Press play to start the video.',
    };
    const status = this.root.querySelector('[data-player-status]');
    if (status) status.textContent = messages[state] ?? '';
    this.root.dispatchEvent(new CustomEvent('story:state', { detail: state, bubbles: true }));
  }

  private armStall() {
    if (this.stallTimer !== undefined) return;
    this.stallTimer = window.setTimeout(() => {
      this.stallTimer = undefined;
      if (this.state === 'loading') {
        this.video.pause();
        this.setState('error');
      }
    }, STALL_LIMIT_MS);
  }

  private clearStall() {
    window.clearTimeout(this.stallTimer);
    this.stallTimer = undefined;
  }

  private updateSound() {
    const audible = this.soundOn && !this.video.muted;
    this.root.dataset.sound = audible ? 'on' : 'off';
    this.all('button[data-action="sound"]').forEach((b) => {
      b.setAttribute('aria-label', audible ? 'Mute sound' : 'Turn sound on');
      b.setAttribute('aria-pressed', String(audible));
    });
    this.all<HTMLInputElement>('[data-volume]').forEach((s) => (s.value = String(audible ? this.video.volume : 0)));
  }

  private updateTime(current: number, total: number) {
    const length = Number.isFinite(total) && total > 0 ? total : (this.story?.duration ?? 0);
    this.all('[data-time]').forEach((el) => (el.textContent = `${clock(current)} / ${clock(length)}`));
    this.root.style.setProperty('--played', String(length ? Math.min(1, current / length) : 0));
  }

  private all<T extends HTMLElement = HTMLElement>(selector: string): T[] {
    return [...this.root.querySelectorAll<T>(selector)];
  }
}

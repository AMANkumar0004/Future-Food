/** Opens and closes the "From Farm to Food" popup on the main website. */
import { gsap } from 'gsap';
import type { PlayerStory } from '../lib/stories';
import { StoryPlayer } from './story-player';

const dialog = document.querySelector<HTMLDialogElement>('#story-dialog');

if (dialog) {
  const stories: PlayerStory[] = JSON.parse(document.getElementById('ff-stories')?.textContent ?? '[]');
  const player = new StoryPlayer(dialog.querySelector<HTMLElement>('[data-player]')!);
  const scrim = dialog.querySelector<HTMLElement>('.sd-scrim')!;
  const panel = dialog.querySelector<HTMLElement>('.sd-panel')!;
  const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
  let closing = false;

  const text = (selector: string, value: string) => (dialog.querySelector(selector)!.textContent = value);

  function open(story: PlayerStory) {
    if (dialog!.open) return;
    document.querySelectorAll<HTMLDialogElement>('dialog[open]').forEach((d) => d.close());
    closing = false;
    text('[data-dialog-title]', story.title);
    text('[data-dialog-name]', story.name);
    text('[data-dialog-duration]', String(story.duration));
    text('[data-dialog-description]', story.description);
    dialog!.showModal();
    player.load(story);
    if (motion.matches) {
      gsap.fromTo(scrim, { opacity: 0 }, { opacity: 1, duration: 0.45, ease: 'power2.out' });
      gsap.fromTo(
        panel,
        { opacity: 0, scale: 0.9, y: 28 },
        { opacity: 1, scale: 1, y: 0, duration: 0.65, ease: 'expo.out', delay: 0.05, clearProps: 'transform' },
      );
    }
  }

  function close() {
    if (!dialog!.open || closing) return;
    closing = true;
    player.silence(); // sound stops now, not after the fade
    if (!motion.matches) {
      dialog!.close();
      return;
    }
    gsap.to(scrim, { opacity: 0, duration: 0.3, ease: 'power1.in' });
    gsap.to(panel, {
      opacity: 0,
      scale: 0.95,
      y: 16,
      duration: 0.26,
      ease: 'power2.in',
      onComplete: () => dialog!.close(),
    });
  }

  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
    const trigger = (event.target as HTMLElement).closest<HTMLElement>('[data-watch-story]');
    if (!trigger) return;
    const story = stories.find((s) => s.slug === trigger.dataset.watchStory);
    if (!story) return; // fall through to the experience page link
    event.preventDefault();
    open(story);
  });

  dialog.addEventListener('click', (event) => {
    const target = event.target as HTMLElement;
    if (target.closest('[data-story-close]') || target.matches('[data-story-outside]')) close();
  });

  // Escape key
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    close();
  });

  // Runs however the dialog was closed: reset the video and stop downloading.
  dialog.addEventListener('close', () => {
    closing = false;
    player.unload();
    gsap.killTweensOf([scrim, panel]);
    gsap.set([scrim, panel], { clearProps: 'all' });
    if (document.fullscreenElement) void document.exitFullscreen();
  });

  window.addEventListener('pagehide', () => dialog.open && dialog.close());
}

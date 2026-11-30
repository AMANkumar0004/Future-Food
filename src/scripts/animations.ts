/**
 * Motion layer. Content is fully visible without this file; the `motion` class
 * (set in the document head only when the visitor allows motion) hides elements
 * until GSAP reveals them. (The above-the-fold entrance is CSS only.) Attributes are removed once an element has played,
 * so CSS hover transforms take over cleanly.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const root = document.documentElement;

declare global {
  interface Window {
    __ffMotionReady?: boolean;
  }
}

function done(el: Element, attribute: string, props = 'opacity,visibility,transform') {
  el.removeAttribute(attribute);
  gsap.set(el, { clearProps: props });
}

/** Wrap each word so headings can rise into place, keeping an accessible name. */
function splitWords(el: HTMLElement): HTMLElement[] {
  const label = el.textContent?.replace(/\s+/g, ' ').trim() ?? '';
  const words: HTMLElement[] = [];

  const walk = (node: Node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const fragment = document.createDocumentFragment();
        (child.textContent ?? '').split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            fragment.append(' ');
            return;
          }
          const mask = document.createElement('span');
          mask.style.cssText =
            'display:inline-block;overflow:hidden;vertical-align:top;padding:0.06em 0.04em 0.14em;margin:-0.06em -0.04em -0.14em;';
          const word = document.createElement('span');
          word.style.display = 'inline-block';
          word.textContent = part;
          mask.append(word);
          fragment.append(mask);
          words.push(word);
        });
        child.replaceWith(fragment);
      } else if (child instanceof HTMLElement) {
        walk(child);
      }
    });
  };

  walk(el);
  const visual = document.createElement('span');
  visual.setAttribute('aria-hidden', 'true');
  visual.append(...el.childNodes);
  const spoken = document.createElement('span');
  spoken.className = 'sr-only';
  spoken.textContent = label;
  el.append(spoken, visual);
  return words;
}

function initReveals() {
  const offsets: Record<string, gsap.TweenVars> = {
    left: { x: -48, y: 0 },
    right: { x: 48, y: 0 },
    zoom: { scale: 0.92, y: 0 },
  };

  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 90%',
    once: true,
    onEnter: (elements) => {
      elements.forEach((el, i) => {
        const kind = el.getAttribute('data-reveal') ?? '';
        gsap.fromTo(
          el,
          { autoAlpha: 0, y: 42, ...offsets[kind] },
          {
            autoAlpha: 1,
            x: 0,
            y: 0,
            scale: 1,
            duration: 1.1,
            delay: i * 0.09,
            ease: 'power3.out',
            onComplete: () => done(el, 'data-reveal'),
          },
        );
      });
    },
  });

  gsap.utils.toArray<HTMLElement>('[data-stagger]').forEach((group) => {
    const items = [...group.children] as HTMLElement[];
    gsap.fromTo(
      items,
      { autoAlpha: 0, y: 48 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 1,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: { trigger: group, start: 'top 86%', once: true },
        onComplete: () => {
          group.removeAttribute('data-stagger');
          gsap.set(items, { clearProps: 'opacity,visibility,transform' });
        },
      },
    );
  });
}

function initHeadings() {
  gsap.utils.toArray<HTMLElement>('[data-split]').forEach((heading) => {
    const words = splitWords(heading);
    gsap.fromTo(
      words,
      { yPercent: 118 },
      {
        yPercent: 0,
        duration: 1.15,
        stagger: 0.055,
        ease: 'expo.out',
        scrollTrigger: { trigger: heading, start: 'top 90%', once: true },
      },
    );
  });
}

function initImageReveals() {
  gsap.utils.toArray<HTMLElement>('[data-image-reveal]').forEach((frame) => {
    const img = frame.querySelector('img');
    const tl = gsap.timeline({
      scrollTrigger: { trigger: frame, start: 'top 85%', once: true },
    });
    tl.fromTo(
      frame,
      { clipPath: 'inset(100% 0% 0% 0%)' },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: 1.35,
        ease: 'expo.inOut',
        onComplete: () => done(frame, 'data-image-reveal', 'clipPath'),
      },
    );
    if (img) {
      tl.from(img, { scale: 1.3, duration: 1.8, ease: 'expo.out', clearProps: 'transform' }, 0.25);
    }
  });
}

function initParallax() {
  gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((el) => {
    const speed = Number(el.dataset.parallax) || 0.15;
    const trigger = el.closest<HTMLElement>('[data-parallax-scope]') ?? el.parentElement ?? el;
    const atTop = trigger.getBoundingClientRect().top + window.scrollY < 10;
    gsap.fromTo(
      el,
      { y: atTop ? 0 : speed * 140 },
      {
        y: speed * -140,
        ease: 'none',
        scrollTrigger: {
          trigger,
          start: atTop ? 'top top' : 'top bottom',
          end: 'bottom top',
          scrub: 0.6,
        },
      },
    );
  });
}

function initPointerDepth() {
  const scene = document.querySelector<HTMLElement>('[data-depth-scene]');
  if (!scene || !window.matchMedia('(pointer: fine)').matches) return;
  const layers = [...scene.querySelectorAll<HTMLElement>('[data-depth]')].map((el) => ({
    depth: Number(el.dataset.depth) || 10,
    x: gsap.quickTo(el, 'x', { duration: 1.1, ease: 'power3.out' }),
    y: gsap.quickTo(el, 'y', { duration: 1.1, ease: 'power3.out' }),
  }));
  scene.addEventListener('pointermove', (event) => {
    const rect = scene.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    layers.forEach((layer) => {
      layer.x(px * layer.depth);
      layer.y(py * layer.depth);
    });
  });
  scene.addEventListener('pointerleave', () => {
    layers.forEach((layer) => {
      layer.x(0);
      layer.y(0);
    });
  });
}

function initCounters() {
  gsap.utils.toArray<HTMLElement>('[data-counter]').forEach((el) => {
    const target = Number(el.dataset.counter);
    if (!Number.isFinite(target)) return;
    const state = { value: 0 };
    el.textContent = '0';
    gsap.to(state, {
      value: target,
      duration: 1.8,
      ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 92%', once: true },
      onUpdate: () => {
        el.textContent = String(Math.round(state.value));
      },
    });
  });
}

function initProcessLine() {
  gsap.utils.toArray<HTMLElement>('[data-process]').forEach((process) => {
    const lines = process.querySelectorAll<HTMLElement>('[data-process-line]');
    const steps = process.querySelectorAll<HTMLElement>('[data-process-step]');
    lines.forEach((line) => {
      const vertical = line.dataset.processLine === 'vertical';
      gsap.fromTo(
        line,
        vertical ? { scaleY: 0 } : { scaleX: 0 },
        {
          ...(vertical ? { scaleY: 1 } : { scaleX: 1 }),
          ease: 'none',
          scrollTrigger: {
            trigger: process,
            start: 'top 75%',
            end: vertical ? 'bottom 70%' : 'center 45%',
            scrub: 0.5,
          },
        },
      );
    });
    steps.forEach((step) => {
      ScrollTrigger.create({
        trigger: step,
        start: 'top 72%',
        onEnter: () => step.classList.add('is-active'),
        onLeaveBack: () => step.classList.remove('is-active'),
      });
    });
  });
}

if (root.classList.contains('motion')) {
  window.__ffMotionReady = true;
  initReveals();
  initHeadings();
  initImageReveals();
  initParallax();
  initPointerDepth();
  initCounters();
  initProcessLine();

  // Late-loading fonts and images shift positions; recalculate once settled.
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  window.addEventListener('load', () => ScrollTrigger.refresh());
} else {
  document.querySelectorAll('[data-process-step]').forEach((s) => s.classList.add('is-active'));
}

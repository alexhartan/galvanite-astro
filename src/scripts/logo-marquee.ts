import { reducedMotion } from './env';

const EASE_MS = 600;
const GRACE_MS = 250;
const EDGE = 16;

export function initLogoMarquee(root: HTMLElement) {
  const track = root.querySelector<HTMLElement>('[data-logo-track]');
  const tip = root.querySelector<HTMLElement>('[data-logo-tip]');
  const card = tip?.querySelector<HTMLAnchorElement>('a');
  const text = tip?.querySelector<HTMLElement>('[data-logo-tip-text]');
  if (!track || !tip || !card || !text) return;
  let active: HTMLAnchorElement | null = null;
  let rate = 1;
  let target = 1;
  let frame = 0;
  let last = 0;
  let timer = 0;
  let touch = false;

  const animation = () => track.getAnimations()[0];
  const place = () => {
    const dot = active?.querySelector('[data-logo-dot]');
    if (!dot) return;
    const box = dot.getBoundingClientRect();
    const half = tip.offsetWidth / 2;
    const x = box.left + box.width / 2;
    const max = document.documentElement.clientWidth - EDGE - half;
    tip.style.left = `${Math.max(EDGE + half, Math.min(max, x))}px`;
    tip.style.top = `${box.top}px`;
  };
  const step = (now: number) => {
    const delta = Math.min(now - last, 50) / EASE_MS;
    last = now;
    rate =
      target > rate
        ? Math.min(target, rate + delta)
        : Math.max(target, rate - delta);
    const running = animation();
    if (running) running.playbackRate = rate * rate * (3 - 2 * rate);
    place();
    frame = rate === target ? 0 : requestAnimationFrame(step);
  };
  const ease = (value: number) => {
    target = value;
    if (frame || rate === target) return;
    last = performance.now();
    frame = requestAnimationFrame(step);
  };
  const show = (link: HTMLAnchorElement) => {
    window.clearTimeout(timer);
    ease(0);
    if (link === active) return;
    active?.removeAttribute('data-active');
    active = link;
    link.setAttribute('data-active', '');
    text.textContent = link.dataset.logoText ?? '';
    card.href = link.href;
    if (!tip.matches(':popover-open')) tip.showPopover();
    place();
  };
  const hide = () => {
    window.clearTimeout(timer);
    if (!active) return;
    active.removeAttribute('data-active');
    active = null;
    tip.hidePopover();
  };
  const settle = () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      hide();
      if (!root.matches(':hover') || touch) ease(1);
    }, GRACE_MS);
  };
  const linkOf = (event: Event) =>
    (event.target as Element).closest<HTMLAnchorElement>('[data-logo-text]');

  root.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse') ease(0);
  });
  root.addEventListener('pointerleave', (event) => {
    if (event.pointerType === 'mouse') settle();
  });
  track.addEventListener('pointerover', (event) => {
    if (event.pointerType !== 'mouse') return;
    const link = linkOf(event);
    if (link) show(link);
    else if (active) settle();
  });
  tip.addEventListener('pointerenter', () => window.clearTimeout(timer));
  root.addEventListener('focusin', (event) => {
    const link = linkOf(event);
    if (!link?.matches(':focus-visible')) return;
    const running = animation();
    const box = link.getBoundingClientRect();
    const view = track.parentElement!.getBoundingClientRect();
    const duration = Number(running?.effect?.getTiming().duration);
    if (
      running &&
      duration &&
      (box.left < view.left || box.right > view.right)
    ) {
      const loop = track.scrollWidth / 2;
      const time =
        Number(running.currentTime ?? 0) +
        ((box.left - view.left - view.width / 3) / loop) * duration;
      running.currentTime = ((time % duration) + duration) % duration;
    }
    show(link);
  });
  root.addEventListener('focusout', settle);
  document.addEventListener('pointerdown', (event) => {
    touch = event.pointerType !== 'mouse';
    if (touch && active && !root.contains(event.target as Node)) {
      hide();
      ease(1);
    }
  });
  track.addEventListener('click', (event) => {
    const link = linkOf(event);
    if (!link || !touch || link === active) return;
    event.preventDefault();
    show(link);
  });
  window.addEventListener(
    'scroll',
    () => {
      if (!active) return;
      hide();
      ease(1);
    },
    { passive: true },
  );
  reducedMotion.addEventListener('change', hide);
}

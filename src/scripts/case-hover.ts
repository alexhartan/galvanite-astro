import { onScrollFrame } from './env';

const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
let x = -1;
let y = -1;
let current: Element | null = null;
let frame = 0;

const set = (next: Element | null) => {
  if (next === current) return;
  current?.removeAttribute('data-hover');
  next?.setAttribute('data-hover', '');
  current = next;
  document.dispatchEvent(new CustomEvent('scene-sky', { detail: !!next }));
  document.dispatchEvent(new Event('case-hover'));
};

const check = () => {
  frame = 0;
  const hit = fine.matches && x >= 0 ? document.elementFromPoint(x, y) : null;
  set(hit?.closest('.case-card') ?? null);
  if (current) frame = requestAnimationFrame(check);
};

const queue = () => {
  frame ||= requestAnimationFrame(check);
};

document.addEventListener(
  'pointermove',
  (event) => {
    if (event.pointerType !== 'mouse') return;
    x = event.clientX;
    y = event.clientY;
    queue();
  },
  { passive: true },
);
document.documentElement.addEventListener('pointerleave', () => {
  x = -1;
  queue();
});
onScrollFrame(queue);

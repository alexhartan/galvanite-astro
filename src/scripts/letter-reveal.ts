import { reducedMotion } from './env';
import { lab } from './lab';

const ease = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;

export function initReveal(element: HTMLElement) {
  if (reducedMotion.matches) return;
  let observer: IntersectionObserver | undefined;
  let frame = 0;
  const paint = (p: number) => element.style.setProperty('--p', p.toFixed(4));
  const play = () => {
    cancelAnimationFrame(frame);
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / lab.revealDuration);
      paint(ease(t));
      frame = t < 1 ? requestAnimationFrame(step) : 0;
    };
    frame = requestAnimationFrame(step);
  };
  const watch = () => {
    observer?.disconnect();
    observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer?.disconnect();
        element.dataset.revealed = '';
        window.dispatchEvent(new CustomEvent('reveal-start'));
        play();
      },
      { rootMargin: `0px 0px -${lab.revealTrigger}% 0px` },
    );
    observer.observe(element);
  };
  element.style.setProperty('--rev', lab.reverse ? '1' : '0');
  paint(0);
  watch();
  window.addEventListener('lab-change', () => {
    if (!('revealed' in element.dataset)) watch();
  });
  window.addEventListener('lab-replay', () => {
    paint(0);
    play();
  });
}

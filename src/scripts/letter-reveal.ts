import { reducedMotion } from './env';
import { lab } from './lab';

const ease = (t: number) => 1 - (1 - t) ** 3;
export const HALFWAY = 1 - 0.5 ** (1 / 3);

export function initReveal(element: HTMLElement) {
  if (reducedMotion.matches) return;
  let observer: IntersectionObserver | undefined;
  let frame = 0;
  const letters = [...element.querySelectorAll<HTMLElement>('.reveal-letter')];
  const shown: string[] = [];
  const paint = (p: number) => {
    const span = lab.revealWave;
    const head = p * (letters.length + span);
    letters.forEach((letter, index) => {
      const t = Math.min(Math.max((head - index) / span, 0), 1).toFixed(3);
      if (t === shown[index]) return;
      shown[index] = t;
      letter.style.setProperty('--t', t);
    });
  };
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

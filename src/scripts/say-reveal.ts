import { reducedMotion } from './env';
import { lab } from './lab';

export function initSay(element: HTMLElement) {
  if (reducedMotion.matches) return;
  let observer: IntersectionObserver | undefined;
  const watch = () => {
    observer?.disconnect();
    observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        element.dataset.say = 'shown';
        observer?.disconnect();
      },
      { rootMargin: `0px 0px -${lab.sayTrigger}% 0px` },
    );
    observer.observe(element);
  };
  const replay = () => {
    element.dataset.say = 'hidden';
    element.getBoundingClientRect();
    requestAnimationFrame(() => (element.dataset.say = 'shown'));
  };
  element.dataset.say = 'hidden';
  watch();
  window.addEventListener('lab-change', () => {
    if (element.dataset.say === 'hidden') watch();
  });
  window.addEventListener('lab-replay', replay);
}

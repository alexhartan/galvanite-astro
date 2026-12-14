import { reducedMotion } from './env';
import { lab } from './lab';
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const large = window.matchMedia('(min-width: 120rem)');

export function initReveal(element: HTMLElement) {
  const section = element.closest('section') ?? element;
  if (reducedMotion.matches) return;
  let target = 0;
  let position = 0;
  let velocity = 0;
  let last = 0;
  let frame = 0;
  const measure = () => {
    const height = window.innerHeight;
    const top = section.getBoundingClientRect().top;
    const start = height * 0.75;
    const range =
      (section === element
        ? height * 0.35
        : start * (large.matches ? 0.55 : 1)) * lab.revealRange;
    const end =
      window.scrollY + height >= document.documentElement.scrollHeight - 2;
    target = Math.max(
      target,
      end ? 1 : ease(Math.min(1, Math.max(0, (start - top) / range))),
    );
    if (target === 1) {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    }
  };
  const paint = () => element.style.setProperty('--p', position.toFixed(4));
  const step = (now: number) => {
    const dt = Math.min((now - last) / 1000, 1 / 30);
    last = now;
    const omega = lab.revealSpeed;
    velocity +=
      (omega * omega * (target - position) - 2 * omega * velocity) * dt;
    position += velocity * dt;
    if (Math.abs(target - position) < 0.0005 && Math.abs(velocity) < 0.001) {
      position = target;
      velocity = 0;
      frame = 0;
    } else {
      frame = requestAnimationFrame(step);
    }
    paint();
  };
  const schedule = () => {
    measure();
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(step);
  };
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  measure();
  position = target;
  paint();
}

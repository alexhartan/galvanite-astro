import { onScrollFrame, reducedMotion } from './env';

const clamp = (value: number) => Math.min(Math.max(value, 0), 1);

export function initPin(track: HTMLElement) {
  const items = [...track.querySelectorAll<HTMLElement>('article')];
  const count = items.length;
  const [prev, next] = (['prev', 'next'] as const).map((direction) =>
    track.querySelector<HTMLButtonElement>(`[data-step="${direction}"]`),
  );
  let current = 0;
  const go = (offset: number) => {
    const target = Math.min(Math.max(current + offset, 0), count - 1);
    const { top, height } = track.getBoundingClientRect();
    const span = (height - innerHeight) / count;
    window.scrollTo({
      top: scrollY + top + (target + 0.5) * span,
      behavior: 'smooth',
    });
  };
  prev?.addEventListener('click', () => go(-1));
  next?.addEventListener('click', () => go(1));
  const update = () => {
    if (!track.hasAttribute('data-pin')) return;
    const { top, bottom, height } = track.getBoundingClientRect();
    const t = clamp((innerHeight * 0.55 - top) / (innerHeight * 0.45));
    const fade = t * t * (3 - 2 * t);
    const progress = clamp(-top / (height - innerHeight));
    current = Math.min(Math.floor(progress * count), count - 1);
    if (prev) prev.disabled = current === 0;
    if (next) next.disabled = current === count - 1;
    track.style.setProperty('--fade', fade.toFixed(3));
    track.toggleAttribute('data-shown', fade > 0 && bottom > 0);
    track.toggleAttribute('data-live', fade > 0.999);
    items.forEach((item, index) => {
      item.toggleAttribute('data-current', index === current);
      item.toggleAttribute('data-past', index < current);
    });
  };
  const apply = () => {
    track.toggleAttribute('data-pin', !reducedMotion.matches && count > 1);
    update();
  };
  reducedMotion.addEventListener('change', apply);
  apply();
  onScrollFrame(update);
}

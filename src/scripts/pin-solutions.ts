import { onScrollFrame, reducedMotion } from './env';

const clamp = (value: number) => Math.min(Math.max(value, 0), 1);

export function initPin(track: HTMLElement) {
  const items = [...track.querySelectorAll<HTMLElement>('article')];
  const count = items.length;
  const update = () => {
    if (!track.hasAttribute('data-pin')) return;
    const { top, bottom, height } = track.getBoundingClientRect();
    const lead = innerHeight * 0.15;
    const fade = clamp((innerHeight * 0.25 - top) / (innerHeight * 0.4)) ** 2;
    const progress = clamp((-top - lead) / (height - innerHeight - lead));
    const current = Math.min(Math.floor(progress * count), count - 1);
    track.style.setProperty('--fade', fade.toFixed(3));
    track.toggleAttribute('data-shown', fade > 0 && bottom > 0);
    track.toggleAttribute('data-live', fade > 0.6);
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

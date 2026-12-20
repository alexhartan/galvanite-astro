import { onScrollFrame, reducedMotion } from './env';

export function initPin(track: HTMLElement) {
  const items = [...track.querySelectorAll<HTMLElement>('article')];
  const count = items.length;
  const apply = () => {
    track.toggleAttribute('data-pin', !reducedMotion.matches && count > 1);
  };
  reducedMotion.addEventListener('change', apply);
  apply();
  onScrollFrame(() => {
    if (!track.hasAttribute('data-pin')) return;
    const { top, height } = track.getBoundingClientRect();
    const progress = Math.min(Math.max(-top / (height - innerHeight), 0), 1);
    const current = Math.min(Math.floor(progress * count), count - 1);
    items.forEach((item, index) => {
      item.toggleAttribute('data-current', index === current);
      item.toggleAttribute('data-past', index < current);
    });
  });
}

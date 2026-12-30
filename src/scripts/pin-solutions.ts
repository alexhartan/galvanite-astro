import { onScrollFrame, reducedMotion } from './env';

const clamp = (value: number) => Math.min(Math.max(value, 0), 1);
const lead = 0.2;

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
    const mid = clamp(((target + 0.5) * (1 + lead)) / count - lead);
    window.scrollTo({
      top: scrollY + top + mid * (height - innerHeight),
      behavior: 'smooth',
    });
  };
  prev?.addEventListener('click', () => go(-1));
  next?.addEventListener('click', () => go(1));
  const update = () => {
    if (!track.hasAttribute('data-pin')) return;
    const { top, bottom, height } = track.getBoundingClientRect();
    const progress = clamp(-top / (height - innerHeight));
    current = Math.min(
      Math.floor(((progress + lead) * count) / (1 + lead)),
      count - 1,
    );
    if (prev) prev.disabled = current === 0;
    if (next) next.disabled = current === count - 1;
    track.toggleAttribute('data-live', top <= 1 && bottom > 0);
    items.forEach((item, index) => {
      item.toggleAttribute('data-current', index === current);
      item.toggleAttribute('data-past', index < current);
    });
  };
  const measure = () => {
    const heights = items.map((item) => {
      const heading = item.querySelector('hgroup')?.getBoundingClientRect();
      const body = item
        .querySelector('[data-copy] hgroup + p')
        ?.getBoundingClientRect();
      return heading && body ? body.bottom - heading.top : 0;
    });
    const tallest = `${Math.ceil(Math.max(...heights))}px`;
    if (track.style.getPropertyValue('--copy-height') !== tallest)
      track.style.setProperty('--copy-height', tallest);
  };
  const apply = () => {
    track.toggleAttribute('data-pin', !reducedMotion.matches && count > 1);
    measure();
    update();
  };
  reducedMotion.addEventListener('change', apply);
  apply();
  addEventListener('resize', measure);
  void document.fonts.ready.then(measure);
  onScrollFrame(update);
}

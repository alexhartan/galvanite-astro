const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (value: number) => Math.min(Math.max(value, 0), 1);

export function initPin(track: HTMLElement) {
  const items = [...track.querySelectorAll<HTMLElement>('article')];
  const last = items.length - 1;
  let frame = 0;
  const update = () => {
    frame = 0;
    const { top, height } = track.getBoundingClientRect();
    const raw = clamp(-top / (height - innerHeight)) * last;
    const index = Math.min(Math.floor(raw), last - 1);
    const t = clamp((raw - index - 0.25) / 0.5);
    const progress = index + t * t * (3 - 2 * t);
    const current = Math.round(progress);
    track.style.setProperty('--p', progress.toFixed(4));
    items.forEach((item, i) =>
      item.toggleAttribute('data-current', i === current),
    );
  };
  const request = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };
  const apply = () => {
    const pin = !reduced.matches && last > 0;
    track.toggleAttribute('data-pin', pin);
    if (pin) {
      addEventListener('scroll', request, { passive: true });
      addEventListener('resize', request);
      update();
    } else {
      removeEventListener('scroll', request);
      removeEventListener('resize', request);
    }
  };
  reduced.addEventListener('change', apply);
  apply();
}

import { handheld, onScrollFrame, reducedMotion } from './env';

for (const element of document.querySelectorAll<HTMLElement>(
  '[data-parallax]',
)) {
  const rate = Number(element.dataset.parallax) || 0.25;
  const fromEnter = element.dataset.parallaxFrom === 'enter';
  const clamp = element.hasAttribute('data-parallax-clamp');
  const desktopOnly = element.hasAttribute('data-parallax-desktop');
  const selector = element.dataset.parallaxFrame;
  const frame =
    (selector ? element.closest<HTMLElement>(selector) : null) ??
    element.parentElement ??
    element;
  onScrollFrame(() => {
    if (reducedMotion.matches || (desktopOnly && handheld.matches)) {
      if (element.style.getPropertyValue('--shift') !== '0px')
        element.style.setProperty('--shift', '0px');
      return;
    }
    const box = frame.getBoundingClientRect();
    const offset = fromEnter
      ? Math.min(0, box.top - window.innerHeight) * rate
      : (box.top + box.height / 2 - window.innerHeight / 2) * rate;
    const room = clamp ? (element.offsetHeight - box.height) / 2 : Infinity;
    const shift = Math.min(Math.max(-offset, -room), room);
    element.style.setProperty('--shift', `${shift.toFixed(1)}px`);
  });
}

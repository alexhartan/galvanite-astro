import { onScrollFrame } from './env';

const DARKENED = '.work-theme:has(.group\\/case:hover)';

export function initNavTone(nav: HTMLElement) {
  const logo = nav.querySelector<HTMLElement>('[data-nav-logo]');
  if (!logo) return;
  const update = () => {
    const box = logo.getBoundingClientRect();
    const y = box.top + box.height / 2;
    const section = document
      .elementsFromPoint(window.innerWidth / 2, y)
      .map((element) => element.closest('section'))
      .find(Boolean);
    const dark = Boolean(document.querySelector(DARKENED));
    nav.toggleAttribute(
      'data-light',
      section?.dataset.tone === 'light' && !dark,
    );
    nav.toggleAttribute('data-case', dark);
  };
  onScrollFrame(update);
  const onCase = (event: Event) => {
    if ((event.target as Element | null)?.closest?.('[data-slide]')) update();
  };
  document.addEventListener('pointerover', onCase, { passive: true });
  document.addEventListener('pointerout', onCase, { passive: true });
}

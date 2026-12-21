import { onScrollFrame } from './env';

const DARKENED = '.work-theme:has([data-hover])';

export function initNavTone(nav: HTMLElement) {
  const logo = nav.querySelector<HTMLElement>('[data-nav-logo]');
  if (!logo) return;
  let returning = 0;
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
    if (dark) {
      clearTimeout(returning);
      nav.removeAttribute('data-case-out');
    } else if (nav.hasAttribute('data-case')) {
      nav.setAttribute('data-case-out', '');
      returning = window.setTimeout(
        () => nav.removeAttribute('data-case-out'),
        650,
      );
    }
    nav.toggleAttribute('data-case', dark);
    nav.toggleAttribute(
      'data-clear',
      Boolean(section?.hasAttribute('data-nav-clear')),
    );
  };
  onScrollFrame(update);
  document.addEventListener('case-hover', update);
}

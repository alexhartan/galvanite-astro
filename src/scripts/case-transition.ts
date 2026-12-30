type SwapEvent = Event & {
  viewTransition?: unknown;
  activation?: { entry?: { url?: string } } | null;
};

const RETURN_KEY = 'case-return';
const ENTER_KEY = 'case-enter';
const NAME = 'case-hero';
let photo: HTMLElement | null = null;
const cover = document.querySelector<HTMLElement>('.vt-case');

const isHome = (url?: string) =>
  !url || new URL(url).pathname === import.meta.env.BASE_URL;

document.addEventListener(
  'click',
  (event) => {
    const link = (event.target as Element | null)?.closest?.('.case-card a');
    photo = link?.querySelector<HTMLElement>('.case-photo') ?? null;
  },
  { capture: true },
);

window.addEventListener('pageswap', (event) => {
  const swap = event as SwapEvent;
  if (!swap.viewTransition) return;
  if (photo) {
    photo.style.viewTransitionName = NAME;
    try {
      sessionStorage.setItem(ENTER_KEY, '1');
    } catch {}
    return;
  }
  if (cover && isHome(swap.activation?.entry?.url)) {
    const { top, bottom } = cover.getBoundingClientRect();
    if (bottom > 0 && top < innerHeight) cover.style.viewTransitionName = NAME;
    try {
      sessionStorage.setItem(RETURN_KEY, location.pathname);
    } catch {}
  }
});

window.addEventListener('pageshow', () => {
  photo?.style.removeProperty('view-transition-name');
  cover?.style.removeProperty('view-transition-name');
  photo = null;
});

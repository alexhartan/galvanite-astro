type SwapEvent = Event & {
  viewTransition?: unknown;
  activation?: { entry?: { url?: string } } | null;
};

const RETURN_KEY = 'case-return';
const NAME = 'case-hero';
let photo: HTMLElement | null = null;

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
    return;
  }
  if (
    document.querySelector('.vt-case') &&
    isHome(swap.activation?.entry?.url)
  ) {
    try {
      sessionStorage.setItem(RETURN_KEY, location.pathname);
    } catch {}
  }
});

window.addEventListener('pageshow', () => {
  photo?.style.removeProperty('view-transition-name');
  photo = null;
});

let photo: HTMLElement | null = null;

document.addEventListener(
  'click',
  (event) => {
    const link = (event.target as Element | null)?.closest?.('.case-card a');
    photo = link?.querySelector<HTMLElement>('.case-photo') ?? null;
  },
  { capture: true },
);

window.addEventListener('pageswap', (event) => {
  if (!photo || !(event as Event & { viewTransition?: unknown }).viewTransition)
    return;
  photo.style.viewTransitionName = 'case-hero';
});

window.addEventListener('pageshow', () => {
  photo?.style.removeProperty('view-transition-name');
  photo = null;
});

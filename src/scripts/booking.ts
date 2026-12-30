const SIDE_BY_SIDE = 1120;
const MIN_HEIGHT = 300;

export function initBooking(dialog: HTMLDialogElement) {
  const href = dialog.dataset.bookingHref;
  const frame = dialog.querySelector<HTMLElement>('[data-booking-frame]');
  if (!href || !frame) return;

  const load = () => {
    if (frame.querySelector('iframe')) return;
    const url = new URL(href);
    url.searchParams.set('embed_domain', location.hostname);
    url.searchParams.set('embed_type', 'Inline');
    if (frame.clientWidth < SIDE_BY_SIDE)
      url.searchParams.set('hide_event_type_details', '1');
    const iframe = document.createElement('iframe');
    iframe.title = 'Choose a time for your call with Alex';
    iframe.className = 'relative size-full';
    iframe.addEventListener('load', () =>
      frame.querySelector('[role="status"]')?.remove(),
    );
    iframe.src = url.href;
    frame.append(iframe);
  };

  addEventListener('message', ({ origin, data }) => {
    if (origin !== new URL(href).origin) return;
    if (data?.event !== 'calendly.page_height') return;
    const height = parseFloat(data.payload?.height);
    if (height > MIN_HEIGHT)
      frame.style.setProperty('--frame-height', `${height}px`);
  });
  document.addEventListener(
    'click',
    (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
      const link = (event.target as Element).closest('a');
      if (link?.getAttribute('href') !== href || dialog.contains(link)) return;
      event.preventDefault();
      dialog.showModal();
      load();
    },
    { capture: true },
  );
  dialog
    .querySelector('[data-booking-close]')
    ?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
}

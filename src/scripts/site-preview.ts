const DOMAIN = /^(https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,}(\/\S*)?$/i;
const SHOT = 'https://s.wordpress.com/mshots/v1/';
const WIDTH = 1280;

export function initSitePreview(form: HTMLFormElement) {
  const url = form.querySelector<HTMLInputElement>('[name="website"]');
  const screen = form.querySelector<HTMLElement>('[data-screen]');
  const laptop = form.querySelector<HTMLElement>('[data-laptop]');
  const boxes = [...form.querySelectorAll<HTMLInputElement>('[name="issues"]')];
  const shot = form.querySelector<HTMLImageElement>('[data-shot]');
  const message = form.querySelector<HTMLElement>('[data-url-message]');
  if (!url || !screen || !laptop || !shot || !message) return;
  const sync = () => {
    for (const box of boxes) {
      const item = form.querySelector<HTMLElement>(
        `[data-issue="${box.value}"]`,
      );
      if (item) item.hidden = !box.checked;
    }
  };
  boxes.forEach((box) => box.addEventListener('change', sync));
  sync();
  let tries = 0;
  let timer = 0;
  let target = '';
  const setError = (error: boolean) => {
    url.setAttribute('aria-invalid', String(error));
    message.hidden = !error;
  };
  const load = () => {
    shot.src = `${SHOT}${encodeURIComponent(target)}?w=${WIDTH}&h=${Math.round(WIDTH / 1.514)}&r=${tries}`;
  };
  shot.addEventListener('load', () => {
    if (shot.naturalWidth >= WIDTH) {
      screen.removeAttribute('aria-busy');
      laptop.dataset.loaded = '';
      return;
    }
    if (tries++ < 10) timer = window.setTimeout(load, 3000);
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const value = url.value.trim();
    if (!DOMAIN.test(value)) {
      setError(true);
      url.focus();
      return;
    }
    setError(false);
    window.clearTimeout(timer);
    tries = 0;
    target = /^https?:\/\//i.test(value) ? value : `https://${value}`;
    shot.alt = `Homepage of ${value}`;
    screen.setAttribute('aria-busy', 'true');
    load();
  });
  url.addEventListener('input', () => setError(false));
}

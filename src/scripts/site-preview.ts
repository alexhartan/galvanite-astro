import { sendAssessment } from './send-assessment';

const DOMAIN = /^(https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,}(\/\S*)?$/i;
const SHOT = 'https://s.wordpress.com/mshots/v1/';
const WIDTH = 1440;
const HEIGHT = 900;

type Slot = { x: number; y: number };

const FORMATIONS: Record<number, Slot[]> = {
  1: [{ x: 58, y: 46 }],
  2: [
    { x: 31, y: 35 },
    { x: 69, y: 59 },
  ],
  3: [
    { x: 29, y: 25 },
    { x: 71, y: 31 },
    { x: 49, y: 69 },
  ],
  4: [
    { x: 28, y: 22 },
    { x: 72, y: 28 },
    { x: 29, y: 63 },
    { x: 71, y: 69 },
  ],
  5: [
    { x: 27, y: 19 },
    { x: 73, y: 23 },
    { x: 50, y: 47 },
    { x: 27, y: 72 },
    { x: 73, y: 74 },
  ],
  6: [
    { x: 26, y: 16 },
    { x: 74, y: 21 },
    { x: 49, y: 38 },
    { x: 26, y: 56 },
    { x: 74, y: 59 },
    { x: 50, y: 76 },
  ],
};

const PHONE_COLUMNS = [30, 69, 37, 65, 29, 70];
const PHONE_SPREAD: Record<number, [number, number]> = {
  2: [24, 74],
  3: [8, 88],
  4: [3, 94],
};
const phoneFormation = (count: number): Slot[] => {
  const [top, bottom] = PHONE_SPREAD[count] ?? [0, 98];
  return PHONE_COLUMNS.slice(0, count).map((x, i) => ({
    x,
    y: top + ((bottom - top) * i) / (count - 1),
  }));
};

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return copy;
}

function matchClosest(current: Slot[], targets: Slot[]): number[] {
  const k = current.length;
  const n = targets.length;
  let bestCost = Infinity;
  let best: number[] = [];
  const used = new Array<boolean>(n).fill(false);
  const pick = new Array<number>(k);

  const search = (i: number, cost: number) => {
    if (cost >= bestCost) return;
    if (i === k) {
      bestCost = cost;
      best = [...pick];
      return;
    }
    const from = current[i]!;
    for (let j = 0; j < n; j++) {
      if (used[j]) continue;
      used[j] = true;
      pick[i] = j;
      const to = targets[j]!;
      search(i + 1, cost + Math.hypot(to.x - from.x, to.y - from.y));
      used[j] = false;
    }
  };
  search(0, 0);
  return best;
}

export function initSitePreview(form: HTMLFormElement) {
  const url = form.querySelector<HTMLInputElement>('[name="website"]');
  const screen = form.querySelector<HTMLElement>('[data-screen]');
  const laptop = form.querySelector<HTMLElement>('[data-laptop]');
  const boxes = [...form.querySelectorAll<HTMLInputElement>('[name="issues"]')];
  const shot = form.querySelector<HTMLImageElement>('[data-shot]');
  const message = form.querySelector<HTMLElement>('[data-url-message]');
  const report = form.querySelector<HTMLElement>('[data-report]');
  const issuesMessage = form.querySelector<HTMLElement>(
    '[data-issues-message]',
  );
  const emailMessage = form.querySelector<HTMLElement>('[data-email-message]');
  const email = form.querySelector<HTMLInputElement>('[name="email"]');
  if (!url || !screen || !laptop || !shot || !message) return;

  const phone = matchMedia('(width < 40rem)');
  const flipY = Math.random() < 0.5;
  const flipX = Math.random() < 0.5;
  const items = new Map<HTMLInputElement, HTMLElement>();
  const jitter = new Map<HTMLElement, Slot>();
  const coords = new Map<HTMLElement, Slot>();

  for (const box of boxes) {
    const item = form.querySelector<HTMLElement>(`[data-issue="${box.value}"]`);
    if (item) {
      items.set(box, item);
      jitter.set(item, {
        x: (Math.random() - 0.5) * 4.5,
        y: (Math.random() - 0.5) * 3,
      });
    }
  }

  const place = (item: HTMLElement, target: Slot) => {
    const offset = jitter.get(item) ?? { x: 0, y: 0 };
    const x = Math.min(76, Math.max(24, target.x + offset.x));
    const y = phone.matches
      ? target.y + offset.y / 2
      : Math.min(78, Math.max(15, target.y + offset.y));
    coords.set(item, { x, y });
    item.style.setProperty('--x', x.toFixed(1));
    item.style.setProperty('--y', y.toFixed(1));
  };

  const formationFor = (count: number): Slot[] => {
    const staggered = phone.matches && count > 1;
    const slots = staggered
      ? phoneFormation(count)
      : (FORMATIONS[count] ?? FORMATIONS[6]!);
    return slots.map(({ x, y }) => ({
      x: count > 1 && flipX ? 100 - x : x,
      y: !staggered && count > 1 && count < 5 && flipY ? 94 - y : y,
    }));
  };

  const layout = () => {
    const staying: HTMLElement[] = [];
    const entering: HTMLElement[] = [];

    for (const box of boxes) {
      const item = items.get(box);
      if (!item) continue;
      const wasActive = 'active' in item.dataset;
      if (box.checked) {
        if (wasActive) staying.push(item);
        else entering.push(item);
      } else if (wasActive) {
        item.style.setProperty('--delay', '0ms');
        delete item.dataset.active;
        item.setAttribute('aria-hidden', 'true');
      }
    }

    const total = staying.length + entering.length;
    if (total === 0) return;

    const targets = formationFor(total);
    const taken = new Set<number>();

    if (staying.length > 0) {
      const current = staying.map(
        (item) => coords.get(item) ?? { x: 50, y: 50 },
      );
      const matched = matchClosest(current, targets);
      staying.forEach((item, i) => {
        const index = matched[i]!;
        taken.add(index);
        item.style.setProperty('--delay', '0ms');
        place(item, targets[index]!);
      });
    }

    const open = shuffle(
      targets.map((slot, i) => ({ slot, i })).filter(({ i }) => !taken.has(i)),
    );

    entering.forEach((item, i) => {
      item.style.setProperty('--delay', '0ms');
      place(item, open[i]!.slot);
    });

    if (entering.length > 0) {
      void laptop.offsetWidth;
      for (const item of entering) {
        item.dataset.active = '';
        item.setAttribute('aria-hidden', 'false');
      }
    }
  };

  boxes.forEach((box) =>
    box.addEventListener('change', () => {
      layout();
      if (issuesMessage && box.checked) issuesMessage.hidden = true;
    }),
  );
  phone.addEventListener('change', layout);
  layout();
  let tries = 0;
  let timer = 0;
  let target = '';
  const setError = (error: boolean) => {
    url.setAttribute('aria-invalid', String(error));
    message.hidden = !error;
  };
  const load = () => {
    shot.src = `${SHOT}${encodeURIComponent(target)}?w=${WIDTH}&vpw=${WIDTH}&vph=${HEIGHT}&r=${tries}`;
  };
  shot.addEventListener('load', () => {
    if (shot.naturalWidth >= WIDTH) {
      screen.removeAttribute('aria-busy');
      if (!('loaded' in laptop.dataset)) {
        let index = 0;
        for (const item of items.values()) {
          if ('active' in item.dataset) {
            item.style.setProperty('--delay', `${index++ * 90}ms`);
          }
        }
      }
      laptop.dataset.loaded = '';
      return;
    }
    if (tries++ < 10) timer = window.setTimeout(load, 3000);
  });
  const fields = form.querySelector<HTMLElement>('[data-report-fields]');
  const sent = form.querySelector<HTMLElement>('[data-report-sent]');
  const failed = form.querySelector<HTMLElement>('[data-report-failed]');
  const send = async (button: HTMLElement | null) => {
    if (!email || !fields || !sent || !failed) return;
    if (button?.hasAttribute('aria-busy')) return;
    const checked = (name: string) =>
      form.querySelector<HTMLInputElement>(`[name="${name}"]`)?.checked;
    if (checked('botcheck')) return;
    failed.hidden = true;
    button?.setAttribute('aria-busy', 'true');
    const done = await sendAssessment(form.dataset.accessKey ?? '', {
      website: target,
      issues: boxes
        .filter((box) => box.checked)
        .map((box) => box.closest('label')?.textContent?.trim() ?? box.value),
      email: email.value.trim(),
      audit: checked('audit') ?? false,
      message:
        form
          .querySelector<HTMLTextAreaElement>('[name="message"]')
          ?.value.trim() ?? '',
    });
    button?.removeAttribute('aria-busy');
    failed.hidden = done;
    if (!done) return;
    fields.hidden = true;
    sent.hidden = false;
    sent.focus({ preventScroll: true });
  };
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (
      email &&
      report?.contains(event.submitter) &&
      document.activeElement !== url
    ) {
      const valid = email.checkValidity() && email.value.trim() !== '';
      email.setAttribute('aria-invalid', String(!valid));
      if (emailMessage) emailMessage.hidden = valid;
      if (!valid) email.focus();
      else void send(event.submitter);
      return;
    }
    const value = url.value.trim();
    if (!DOMAIN.test(value)) {
      setError(true);
      url.focus();
      return;
    }
    setError(false);
    form.dataset.submitted = '';
    if (!boxes.some((box) => box.checked)) {
      form.dataset.nudge = '';
      if (issuesMessage) {
        issuesMessage.hidden = false;
        issuesMessage.scrollIntoView({
          block: 'center',
          behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
            ? 'auto'
            : 'smooth',
        });
      }
      boxes[0]?.focus({ preventScroll: true });
    }
    window.clearTimeout(timer);
    tries = 0;
    target = /^https?:\/\//i.test(value) ? value : `https://${value}`;
    shot.alt = `Homepage of ${value}`;
    screen.setAttribute('aria-busy', 'true');
    load();
  });
  url.addEventListener('input', () => {
    setError(false);
    if (!email) return;
    const domain = url.value
      .trim()
      .replace(/^https?:\/\//i, '')
      .replace(/^www\./i, '')
      .split(/[/?#]/)[0];
    email.placeholder = `email@${domain || 'yourwebsite.com'}`;
  });
  email?.addEventListener('input', () => {
    email.setAttribute('aria-invalid', 'false');
    if (emailMessage) emailMessage.hidden = true;
  });
}

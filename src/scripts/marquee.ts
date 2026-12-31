import { handheld, reducedMotion } from './env';
import { lab } from './lab';
import { HALFWAY } from './letter-reveal';

const BASE_SPEED = 40;
const SCROLL_BOOST = 0.8;
const SPEED_EASE = 2.5;
const BOOST_DECAY = 1.5;
const DRAG_PX = 5;
const ENTER_MS = 2400;

export function initMarquee(root: HTMLElement) {
  const track = root.querySelector<HTMLElement>('[data-track]');
  const slides = track
    ? [...track.querySelectorAll<HTMLElement>('[data-slide]')]
    : [];
  if (!track || slides.length < 2) return;
  let loop = 0;
  let x = 0;
  let speed = 0;
  let enter = 0;
  let enterFrom = 0;
  let enterTo = 0;
  let lead = 0;
  let enterAt = 0;
  let squeeze = 0;
  let gap = 0;
  let boost = 0;
  let paused = false;
  let visible = false;
  let shifted = false;
  let parked = false;
  let last = 0;
  let frame = 0;
  let scrollY = window.scrollY;
  let scrollAt = performance.now();
  let drag: {
    id: number;
    x: number;
    t: number;
    v: number;
    moved: number;
  } | null = null;

  const wrap = () => {
    if (!loop || enter) return;
    while (-x >= loop) x += loop;
    lead = Math.min(lead, Math.max(x, 0));
    while (x > lead) x -= loop;
  };
  const paint = () => {
    if (track.dataset.x) {
      x = Number(track.dataset.x);
      delete track.dataset.x;
    }
    wrap();
    const waiting =
      Boolean(enter) && !(enterAt && performance.now() >= enterAt);
    const park = waiting && handheld.matches;
    if (park !== parked) {
      parked = park;
      track.style.opacity = park ? '0.001' : '';
      track.style.pointerEvents = park ? 'none' : '';
    }
    track.style.translate = `${(x + (park ? enterTo : enter)).toFixed(2)}px`;
    const pull = park ? 0 : squeeze;
    if (!pull && !shifted) return;
    shifted = pull > 0;
    slides.forEach((slide, index) => {
      slide.style.translate = pull
        ? `${((lab.reverse ? slides.length / 2 - 1 - index : -index) * gap * pull).toFixed(2)}px 0`
        : '';
    });
  };
  const measure = () => {
    const copy = slides[slides.length / 2];
    loop = copy ? copy.offsetLeft - (slides[0]?.offsetLeft ?? 0) : 0;
  };
  const step = (now: number) => {
    const dt = Math.min((now - last) / 1000, 1 / 30);
    last = now;
    if (!drag) {
      boost *= Math.exp(-BOOST_DECAY * dt);
      if (enterAt && enter) {
        const t = Math.min(Math.max((now - enterAt) / ENTER_MS, 0), 1);
        const left = Math.pow(1 - t, 3);
        enter = enterTo + (enterFrom - enterTo) * left;
        squeeze = Math.pow(left, 0.45);
        if (t === 1) {
          x += enterTo;
          lead = Math.max(x, 0);
          enter = squeeze = 0;
        }
      }
      const target =
        paused ||
        reducedMotion.matches ||
        (enter && (!enterAt || now < enterAt))
          ? 0
          : BASE_SPEED * (1 + boost * SCROLL_BOOST);
      speed += (target - speed) * (1 - Math.exp(-SPEED_EASE * dt));
      x -= speed * dt * (lab.reverse ? -1 : 1);
      paint();
    }
    frame = visible ? requestAnimationFrame(step) : 0;
  };
  const start = () => {
    if (frame || !visible) return;
    last = performance.now();
    frame = requestAnimationFrame(step);
  };

  track.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    drag = {
      id: event.pointerId,
      x: event.clientX,
      t: event.timeStamp,
      v: 0,
      moved: 0,
    };
  });
  track.addEventListener('pointermove', (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.x;
    const dt = Math.max(event.timeStamp - drag.t, 8) / 1000;
    drag.moved += Math.abs(dx);
    if (drag.moved > DRAG_PX) {
      if (enter) {
        x += enter;
        enter = enterAt = squeeze = 0;
        lead = Math.max(x, 0);
      }
      if (!track.hasPointerCapture(drag.id)) {
        track.setPointerCapture(drag.id);
      }
    }
    drag.v = drag.v * 0.6 + (dx / dt) * 0.4;
    drag.x = event.clientX;
    drag.t = event.timeStamp;
    x += dx;
    paint();
  });
  const release = (event: PointerEvent) => {
    if (!drag || event.pointerId !== drag.id) return;
    if (drag.moved > DRAG_PX) {
      const rested = event.timeStamp - drag.t > 80;
      const v = rested ? 0 : Math.max(-2400, Math.min(2400, drag.v));
      speed = lab.reverse ? v : -v;
      const suppress = (click: Event) => {
        click.preventDefault();
        click.stopPropagation();
      };
      track.addEventListener('click', suppress, { capture: true, once: true });
      window.setTimeout(
        () => track.removeEventListener('click', suppress, { capture: true }),
        0,
      );
    }
    drag = null;
  };
  track.addEventListener('pointerup', release);
  track.addEventListener('pointercancel', release);
  track.addEventListener('dragstart', (event) => event.preventDefault());

  window.addEventListener(
    'scroll',
    () => {
      const now = performance.now();
      const rate =
        Math.abs(window.scrollY - scrollY) / Math.max(now - scrollAt, 16);
      scrollY = window.scrollY;
      scrollAt = now;
      boost = Math.min(1, Math.max(boost, rate / 2));
    },
    { passive: true },
  );
  window.addEventListener('resize', measure, { passive: true });
  root.addEventListener('focusin', ({ target }) => {
    paused = !handheld.matches || (target as Element).matches(':focus-visible');
  });
  root.addEventListener('focusout', () => (paused = false));
  measure();
  const box = root.getBoundingClientRect();
  if (!reducedMotion.matches && box.top > window.innerHeight) {
    const view = track.parentElement!;
    const width =
      view.clientWidth + (parseFloat(getComputedStyle(view).marginRight) || 0);
    if (lab.reverse) {
      enter = enterFrom = -2 * loop;
      enterTo = -width / 3 - loop;
    } else {
      enter = enterFrom = window.innerWidth - box.left;
      enterTo = width / 3;
    }
    gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    squeeze = 1;
    paint();
    window.addEventListener(
      'reveal-start',
      () => {
        enterAt ||= performance.now() + lab.revealDuration * HALFWAY;
      },
      { once: true },
    );
    if (!document.querySelector('[data-reveal]'))
      new IntersectionObserver(
        ([entry], observer) => {
          if (!entry?.isIntersecting) return;
          observer.disconnect();
          enterAt ||= performance.now();
          speed = BASE_SPEED;
        },
        { threshold: 0.35 },
      ).observe(root);
  } else {
    speed = BASE_SPEED;
  }
  new IntersectionObserver(([entry]) => {
    visible = Boolean(entry?.isIntersecting);
    start();
  }).observe(root);
  new IntersectionObserver(
    ([entry]) => {
      const near = Boolean(entry?.isIntersecting);
      root.toggleAttribute('data-near', near);
      if (!near) return;
      for (const image of root.querySelectorAll('img')) {
        image.loading = 'eager';
        image.decode().catch(() => {});
      }
    },
    { rootMargin: '100% 0px' },
  ).observe(root);
}

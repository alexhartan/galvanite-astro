import { handheld } from './env';

const DRAG_PX = 5;
const MAX_SPEED = 2400;
const FRICTION = 2.5;

export function initDragLoop(track: HTMLElement) {
  let drag: {
    id: number;
    x: number;
    t: number;
    v: number;
    moved: number;
  } | null = null;
  let frame = 0;

  const shift = (dx: number) => {
    const animation = track.getAnimations()[0];
    const duration = Number(animation?.effect?.getTiming().duration);
    const loop = track.scrollWidth / 2;
    if (!animation || !duration || !loop) return;
    const time = Number(animation.currentTime ?? 0) - (dx / loop) * duration;
    animation.currentTime = ((time % duration) + duration) % duration;
  };
  const coast = (v: number) => {
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(Math.max(now - last, 0) / 1000, 0.05);
      last = now;
      v *= Math.exp(-FRICTION * dt);
      shift(v * dt);
      frame = Math.abs(v) > 10 ? requestAnimationFrame(step) : 0;
    };
    frame = requestAnimationFrame(step);
  };

  track.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    cancelAnimationFrame(frame);
    track.toggleAttribute('data-dragging', true);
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
    if (drag.moved > DRAG_PX && !track.hasPointerCapture(drag.id))
      track.setPointerCapture(drag.id);
    drag.v = drag.v * 0.6 + (dx / dt) * 0.4;
    drag.x = event.clientX;
    drag.t = event.timeStamp;
    shift(dx);
  });
  const release = (event: PointerEvent) => {
    if (!drag || event.pointerId !== drag.id) return;
    track.removeAttribute('data-dragging');
    if (drag.moved > DRAG_PX) {
      if (event.timeStamp - drag.t <= 80)
        coast(Math.max(-MAX_SPEED, Math.min(MAX_SPEED, drag.v)));
      const suppress = (click: Event) => {
        click.preventDefault();
        click.stopPropagation();
      };
      track.addEventListener('click', suppress, { capture: true, once: true });
      window.setTimeout(
        () => track.removeEventListener('click', suppress, { capture: true }),
        0,
      );
    } else if (event.type === 'pointerup' && handheld.matches)
      track.toggleAttribute('data-held', true);
    drag = null;
  };
  document.addEventListener('pointerdown', ({ target }) => {
    if (!track.contains(target as Node)) track.removeAttribute('data-held');
  });
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  track.addEventListener('dragstart', (event) => event.preventDefault());
}

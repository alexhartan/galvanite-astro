import { lab } from './lab';
import savedCamera from './hero-camera.json';
import savedSteps from './home-steps.json';
import { reducedMotion, stillScene } from './env';
import { FRAGMENT, VERTEX } from './hero-shader';

const SMOOTHING_MS = 320;
const INTRO_MS = 2200;
const SKY_MS = 600;
const MAX_DPR = 1.5;
const SLOW_FRAME_MS = 40;
const TARGET_FRAME_MS = 20;
const SCALE_STEP = 0.7;
const MIN_SCALE = 0.3;
const START_SCALE = 0.5;
const FAST_FRAMES = 30;
const ENTRY_MS = 2000;
const ENTRY_FADE_MS = 1500;
const ENTRY = {
  pose: { sunrise: 0.1, x: -0.2, y: -0.07, rotation: 71, zoom: 0.83 },
  stars: { x: 0, y: 0, rotation: 0, zoom: 1 },
  opacity: 0,
};
const PLANET_RADIUS = 0.95;
const CRESCENT = { x: 0.167, y: -0.09, radius: 0.676, facing: 137 };
const CRESCENT_SUNRISE = { from: 0.02, to: 0.12 };
const CRESCENT_DRIFT = 0.06;
const STILL_STARS = { x: 0, y: 0, rotation: 0, zoom: 1 };

export interface CameraPose {
  x: number;
  y: number;
  rotation: number;
  zoom: number;
  sunrise: number;
}

export type CameraEasing = 'linear' | 'ease-in' | 'ease-out' | 'ease-in-out';

export interface CameraPath {
  start: CameraPose;
  end: CameraPose;
  easing: CameraEasing;
  stars: { x: number; y: number; rotation: number; zoom?: number };
}

export const defaultCamera = savedCamera as CameraPath;

export type Stars = CameraPath['stars'];

export interface SceneStep {
  section: string;
  at: number;
  pose: CameraPose;
  stars: Stars;
  opacity?: number;
  instant?: boolean;
}

export const defaultSteps = savedSteps as SceneStep[];

const footerSteps = defaultSteps
  .filter(({ section }) => section === 'faq' || section === 'contact')
  .map((step) =>
    step.section === 'faq' ? { ...step, section: 'contact', at: -1.45 } : step,
  );

const parkedSteps = defaultSteps.filter(
  ({ section, at }) => section === 'page' && at === 0.5,
);

const easings: Record<CameraEasing, (t: number) => number> = {
  linear: (t) => t,
  'ease-in': (t) => t * t,
  'ease-out': (t) => t * (2 - t),
  'ease-in-out': (t) => t * t * (3 - 2 * t),
};

let camera = defaultCamera;
let invalidate = () => {};

export function setHeroCamera(path: CameraPath) {
  camera = path;
  invalidate();
}

let steps: SceneStep[] | null = null;
let preview: { pose: CameraPose; stars: Stars; opacity?: number } | null = null;

export function setSceneSteps(next: SceneStep[]) {
  steps = next;
  invalidate();
}

let starLock = false;

export function setStarLock(next: boolean) {
  starLock = next;
  invalidate();
}

export function setScenePreview(next: typeof preview) {
  preview = next;
  invalidate();
}

export function stepScroll({ section, at }: Pick<SceneStep, 'section' | 'at'>) {
  const height = window.innerHeight;
  const max = document.documentElement.scrollHeight - height;
  if (section === 'page') return Math.min(at * height - height / 2, max);
  const box = document.getElementById(section)?.getBoundingClientRect();
  if (!box) return 0;
  return Math.min(box.top + window.scrollY + at * box.height - height / 2, max);
}

export function stepAt(scroll: number) {
  const height = window.innerHeight;
  const line = scroll + height / 2;
  if (line < height) return { section: 'page', at: line / height };
  let found: Pick<SceneStep, 'section' | 'at'> | null = null;
  for (const el of document.querySelectorAll<HTMLElement>(
    'main section[id], footer[id]',
  )) {
    const box = el.getBoundingClientRect();
    const top = box.top + window.scrollY;
    if (top > line) break;
    found = { section: el.id, at: (line - top) / box.height };
  }
  return found ?? { section: 'page', at: line / height };
}

export function anchorStep(step: SceneStep): SceneStep {
  if (step.section !== 'page' || step.at <= 1) return step;
  const height = window.innerHeight;
  return { ...step, ...stepAt(step.at * height - height / 2) };
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function poseAt(list: SceneStep[], scroll: number) {
  const points = list
    .map((step) => ({ step, y: stepScroll(step) }))
    .sort((a, b) => a.y - b.y);
  const first = points[0]!;
  const last = points[points.length - 1]!;
  if (scroll <= first.y)
    return {
      pose: first.step.pose,
      stars: first.step.stars,
      opacity: first.step.opacity ?? 100,
    };
  if (scroll >= last.y)
    return {
      pose: last.step.pose,
      stars: last.step.stars,
      opacity: last.step.opacity ?? 100,
    };
  const index = points.findIndex((point) => point.y > scroll);
  const a = points[index - 1]!;
  const b = points[index]!;
  const t = b.step.instant ? 0 : (scroll - a.y) / (b.y - a.y);
  const pose = {} as CameraPose;
  for (const key of Object.keys(a.step.pose) as (keyof CameraPose)[])
    pose[key] = lerp(a.step.pose[key], b.step.pose[key], t);
  return {
    pose,
    opacity: lerp(a.step.opacity ?? 100, b.step.opacity ?? 100, t),
    stars: {
      x: lerp(a.step.stars.x, b.step.stars.x, t),
      y: lerp(a.step.stars.y, b.step.stars.y, t),
      rotation: lerp(a.step.stars.rotation, b.step.stars.rotation, t),
      zoom: lerp(a.step.stars.zoom ?? 1, b.step.stars.zoom ?? 1, t),
    },
  };
}

type Shot = { pose: CameraPose; stars: Stars; opacity?: number };

function blend(a: Shot, b: Shot, t: number, fade = t): Shot {
  const pose = {} as CameraPose;
  for (const key of Object.keys(a.pose) as (keyof CameraPose)[])
    pose[key] = lerp(a.pose[key], b.pose[key], t);
  return {
    pose,
    opacity: lerp(a.opacity ?? 100, b.opacity ?? 100, fade),
    stars: {
      x: lerp(a.stars.x, b.stars.x, t),
      y: lerp(a.stars.y, b.stars.y, t),
      rotation: lerp(a.stars.rotation, b.stars.rotation, t),
      zoom: lerp(a.stars.zoom ?? 1, b.stars.zoom ?? 1, t),
    },
  };
}

function crescentPose(width: number, height: number, reveal: number) {
  const base = Math.min(width, height * 0.75) / height;
  const aspect = width / height;
  const zoom = (CRESCENT.radius * base) / PLANET_RADIUS;
  const drift = CRESCENT_DRIFT * (1 - reveal);
  const viewX = (aspect / 2 + (CRESCENT.x + drift) * base) / zoom;
  const viewY = ((CRESCENT.y - drift) * base - 0.5) / zoom;
  const rotation = 180 + lerp(37.7, 3, CRESCENT_SUNRISE.to) - CRESCENT.facing;
  const cos = Math.cos((rotation * Math.PI) / 180);
  const sin = Math.sin((rotation * Math.PI) / 180);
  return {
    x: aspect / 2 + 0.13 - (cos * viewX - sin * viewY),
    y: 0.75 - (sin * viewX + cos * viewY),
    rotation,
    zoom,
    sunrise: lerp(CRESCENT_SUNRISE.from, CRESCENT_SUNRISE.to, reveal),
  };
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const VIGNETTE_FADE = 0.12;
const smoothstep = (min: number, max: number, value: number) => {
  const t = clamp01((value - min) / (max - min));
  return t * t * (3 - 2 * t);
};

function createProgram(gl: WebGLRenderingContext) {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return program;
}

function linked(gl: WebGLRenderingContext, program: WebGLProgram) {
  const parallel = gl.getExtension('KHR_parallel_shader_compile');
  return new Promise<boolean>((resolve) => {
    const check = () => {
      if (
        parallel &&
        !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)
      ) {
        requestAnimationFrame(check);
        return;
      }
      resolve(gl.getProgramParameter(program, gl.LINK_STATUS));
    };
    check();
  });
}

async function createRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', {
    alpha: false,
    antialias: false,
    powerPreference: 'high-performance',
  });
  const program = gl && createProgram(gl);
  if (!gl || !program || !(await linked(gl, program))) return null;

  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  const position = gl.getAttribLocation(program, 'aPosition');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const uRes = uniform('uRes');
  const uPointer = uniform('uPointer');
  const uSun = uniform('uSun');
  const uStars = uniform('uStars');
  const uStarRot = uniform('uStarRot');
  const uStarLock = uniform('uStarLock');
  const uStarZoom = uniform('uStarZoom');
  const uIntro = uniform('uIntro');
  const uTime = uniform('uTime');
  const uFlareSpread = uniform('uFlareSpread');
  const uVignette = uniform('uVignette');
  const uSky = uniform('uSky');
  const uCamPan = uniform('uCamPan');
  const uCamRot = uniform('uCamRot');
  const uCamZoom = uniform('uCamZoom');

  return {
    resize(scale = 1) {
      const dpr = Math.min(window.devicePixelRatio, MAX_DPR) * scale;
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
    },
    draw(
      intro: number,
      time: number,
      pointerX: number,
      pointerY: number,
      pose: CameraPose,
      stars: CameraPath['stars'],
      vignette = 1,
      sky = 0,
    ) {
      gl.uniform2f(uStars, stars.x, stars.y);
      gl.uniform1f(uStarRot, stars.rotation);
      gl.uniform1f(uStarLock, starLock ? 1 : 0);
      gl.uniform1f(uStarZoom, stars.zoom ?? 1);
      gl.uniform2f(uCamPan, pose.x, pose.y);
      gl.uniform1f(uCamRot, (pose.rotation * Math.PI) / 180);
      gl.uniform1f(uCamZoom, pose.zoom);
      gl.uniform1f(uSun, pose.sunrise);
      gl.uniform1f(uIntro, intro);
      gl.uniform1f(uTime, time);
      gl.uniform1f(uFlareSpread, lab.flareSpread);
      gl.uniform1f(uVignette, vignette);
      gl.uniform1f(uSky, sky);
      gl.uniform2f(uPointer, pointerX, pointerY);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

type Renderer = NonNullable<Awaited<ReturnType<typeof createRenderer>>>;

function createMirror(source: HTMLCanvasElement, target: HTMLCanvasElement) {
  const context = target.getContext('2d');
  return (alpha = 1) => {
    if (!context || !source.width) return;
    const ratio = source.width / source.clientWidth;
    const height = Math.round(target.clientHeight * ratio);
    if (target.width !== source.width || target.height !== height) {
      target.width = source.width;
      target.height = height;
    }
    context.clearRect(0, 0, target.width, target.height);
    context.globalAlpha = alpha;
    context.drawImage(
      source,
      0,
      0,
      source.width,
      height,
      0,
      0,
      source.width,
      height,
    );
    target.toggleAttribute('data-ready', true);
  };
}

export function initHeroScene(
  canvas: HTMLCanvasElement,
  window_?: HTMLCanvasElement | null,
) {
  const mirror = window_ ? createMirror(canvas, window_) : null;
  let renderer: Renderer | null = null;
  let frameTotal = 0;
  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
  let target = 0;
  let progress = 0;
  let scrollTarget = canvas.hasAttribute('data-sky-only') ? 0 : window.scrollY;
  let scroll = scrollTarget;
  let visible = true;
  let frame = 0;
  let last = 0;
  let started = 0;
  let scale = START_SCALE;
  let slowFrames = 0;
  let fastFrames = 0;
  let throttled = false;
  let entry = window.scrollY === 0 && !reducedMotion.matches ? -1 : 0;
  let entering = false;
  const fixed = canvas.hasAttribute('data-sky-only');
  const parked = canvas.hasAttribute('data-parked');

  const hero = canvas.closest<HTMLElement>('[data-hero]');
  const layer = canvas.closest<HTMLElement>('[data-scene-layer]');
  let fade = '';
  if (hero?.hasAttribute('data-scene-steps')) steps ??= defaultSteps;
  const zone = document.querySelector<HTMLElement>('[data-scene-path]');
  const zonePath = zone
    ? (JSON.parse(zone.dataset.scenePath ?? '') as CameraPath)
    : null;
  const start =
    document.querySelector<HTMLElement>('[data-scene-start]') ?? zone;
  const end = zone
    ? document.querySelector<HTMLElement>('[data-scene-end]')
    : null;
  let zoneActive = false;
  let skyOnly = fixed;
  let sky = +fixed;
  if (fixed || parked) entry = 0;
  if (fixed) {
    hero?.toggleAttribute('data-sky', true);
  }

  const content = hero?.querySelector<HTMLElement>('[data-hero-content]');
  const guide = document.querySelector<HTMLElement>('#intro [data-guide]');
  const clipped = [
    ...(content?.querySelectorAll<HTMLElement>('[data-hero-clip]') ?? []),
  ];
  const footer = fixed ? document.getElementById('contact') : null;
  const resetStill = () => {
    zoneActive = false;
    hero?.removeAttribute('data-scene');
    hero?.removeAttribute('data-sky');
    content?.style.removeProperty('--shift');
    content?.style.removeProperty('--fade');
    clipped.forEach((element) => element.style.removeProperty('clip-path'));
    document.documentElement.style.setProperty('--grid-invert', '1');
  };

  const renderStill = (now: number) => {
    if (!renderer) return;
    started ||= now;
    if (entry < 0) entry = now;
    const elapsed =
      entry > 0 && !reducedMotion.matches
        ? Math.min(now - entry, INTRO_MS)
        : INTRO_MS;
    entering = elapsed < INTRO_MS;
    if (!entering && scale < 1) {
      scale = 1;
      renderer.resize(scale);
    }
    const k = elapsed / INTRO_MS;
    const alpha = easings['ease-in'](clamp01(elapsed / ENTRY_FADE_MS));
    layer?.style.setProperty('opacity', alpha.toFixed(3));
    fade = '';
    renderer.draw(
      1 - Math.pow(1 - k, 3),
      elapsed / 1000,
      0,
      0,
      crescentPose(
        canvas.clientWidth,
        canvas.clientHeight,
        easings['ease-out'](k),
      ),
      STILL_STARS,
    );
    mirror?.(alpha);
    canvas.toggleAttribute('data-ready', true);
    if (entering) schedule();
  };

  const measure = () => {
    if (parked) {
      progress = 0;
      return;
    }
    if (fixed) {
      visible = true;
      const near =
        !!footer &&
        footer.getBoundingClientRect().top < window.innerHeight * 1.25;
      scrollTarget = near ? window.scrollY : 0;
      if (near === skyOnly) {
        skyOnly = !near;
        sky = +skyOnly;
        scroll = scrollTarget;
        hero?.toggleAttribute('data-sky', skyOnly);
      }
      return;
    }
    if (content) {
      const shift = reducedMotion.matches
        ? 0
        : Math.min(window.scrollY, window.innerHeight) * 0.5;
      content.style.setProperty('--shift', `${(-shift).toFixed(1)}px`);
      const passed = window.scrollY / window.innerHeight;
      content.style.setProperty('--fade', clamp01(2 - passed * 2).toFixed(3));
      const edge = guide?.getBoundingClientRect().top ?? window.innerHeight;
      const cuts = clipped.map(
        (element) => element.getBoundingClientRect().bottom - edge,
      );
      clipped.forEach((element, index) => {
        const cut = cuts[index] ?? 0;
        element.style.clipPath =
          cut > 0 ? `inset(0 0 ${cut.toFixed(1)}px 0)` : '';
      });
    }
    const height = window.innerHeight;
    const box = zone ? start?.getBoundingClientRect() : undefined;
    const active = !!box && box.top < height * 1.25 && window.scrollY >= height;
    if (active !== zoneActive) {
      zoneActive = active;
      hero?.toggleAttribute('data-scene', active);
      progress = -1;
    }
    if (active) {
      if (box && end) {
        const from = box.top - height * 1.25;
        const to = end.getBoundingClientRect().top - height * 0.5;
        target = clamp01(from / (from - to));
      } else {
        target = 0;
      }
      visible = true;
    } else {
      target = clamp01(window.scrollY / height);
      visible = target < 1;
    }
    if (skyOnly || sky > 0) visible = true;
    if (progress < 0) progress = target;
    scrollTarget = window.scrollY;
  };

  const render = (now: number) => {
    frame = 0;
    if (stillScene.matches) {
      renderStill(now);
      return;
    }
    if (renderer) started ||= now;
    const still = reducedMotion.matches || !visible;
    const ease = still
      ? 1
      : 1 - Math.exp(-(now - (last || now)) / SMOOTHING_MS);
    const delta = last ? now - last : 0;
    last = now;
    if (renderer && !still && delta > 0 && delta < 1000) {
      const slow = delta > SLOW_FRAME_MS;
      slowFrames = slow ? slowFrames + 1 : 0;
      frameTotal = slow ? frameTotal + delta : 0;
      fastFrames = delta < TARGET_FRAME_MS ? fastFrames + 1 : 0;
      if (!throttled && fastFrames >= FAST_FRAMES && scale < 1) {
        scale = 1;
        renderer.resize(scale);
      }
      if (slowFrames >= 2 && scale > MIN_SCALE) {
        throttled = true;
        const fit = Math.sqrt((TARGET_FRAME_MS * slowFrames) / frameTotal);
        scale = Math.max(MIN_SCALE, scale * Math.min(fit, SCALE_STEP));
        slowFrames = 0;
        frameTotal = 0;
        renderer.resize(scale);
      }
    }
    progress += (target - progress) * (still ? 1 : Math.max(ease, 0.02));
    scroll += (scrollTarget - scroll) * (still ? 1 : Math.max(ease, 0.02));
    pointer.x += (pointer.targetX - pointer.x) * ease;
    pointer.y += (pointer.targetY - pointer.y) * ease;

    document.documentElement.style.setProperty(
      '--grid-invert',
      (fixed || parked || zoneActive ? 1 : smoothstep(0.85, 1, target)).toFixed(
        4,
      ),
    );

    if (renderer) {
      const path = zoneActive && zonePath ? zonePath : camera;
      const t = easings[path.easing](progress);
      const mix = (key: keyof CameraPose) =>
        path.start[key] + (path.end[key] - path.start[key]) * t;
      if (entry < 0) entry = now;
      const k = entry > 0 ? clamp01((now - entry) / ENTRY_MS) : 1;
      entering = k < 1;
      const list = parked
        ? parkedSteps
        : fixed && !skyOnly
          ? footerSteps
          : steps;
      const base = list?.length
        ? poseAt(list, scroll)
        : {
            pose: {
              x: mix('x'),
              y: mix('y'),
              rotation: mix('rotation'),
              zoom: mix('zoom'),
              sunrise: mix('sunrise'),
            },
            stars: path.stars,
          };
      const shot =
        entering && !preview
          ? blend(
              ENTRY,
              base,
              easings['ease-out'](k),
              easings['ease-in'](clamp01((now - entry) / ENTRY_FADE_MS)),
            )
          : base;
      if (sky !== +skyOnly) {
        const step = still ? 1 : (delta || 16) / SKY_MS;
        sky = skyOnly ? Math.min(1, sky + step) : Math.max(0, sky - step);
        if (!skyOnly && sky === 0) {
          hero?.toggleAttribute('data-sky', false);
          measure();
        }
      }
      const alpha =
        skyOnly || sky > 0
          ? 1
          : clamp01(((shot as { opacity?: number }).opacity ?? 100) / 100);
      const value = alpha.toFixed(3);
      if (layer && value !== fade) {
        fade = value;
        layer.style.setProperty('opacity', value);
      }
      const intro = still ? 1 : clamp01((now - started) / INTRO_MS);
      renderer.draw(
        1 - Math.pow(1 - intro, 3),
        still ? 0 : (now - started) / 1000,
        pointer.x,
        pointer.y,
        shot.pose,
        shot.stars,
        zoneActive
          ? 0
          : 1 - smoothstep(0, window.innerHeight * VIGNETTE_FADE, scroll),
        0.5 - 0.5 * Math.cos(Math.PI * sky),
      );
      mirror?.(alpha);
      canvas.toggleAttribute('data-ready', true);
    }

    const settled =
      Math.abs(target - progress) < 0.0002 &&
      Math.abs(scrollTarget - scroll) < 0.5 &&
      sky === +skyOnly;
    if (
      visible &&
      !document.hidden &&
      (entering ||
        (fixed && skyOnly && !reducedMotion.matches) ||
        !(settled && (still || !renderer)))
    ) {
      schedule();
    } else {
      last = 0;
    }
  };

  const schedule = () => {
    frame ||= requestAnimationFrame(render);
  };

  const update = () => {
    if (!stillScene.matches) measure();
    schedule();
  };

  invalidate = update;

  createRenderer(canvas).then((ready) => {
    if (!ready) return;
    renderer = ready;
    ready.resize(scale);
    new ResizeObserver(() => {
      ready.resize(scale);
      update();
    }).observe(canvas);
    window.addEventListener(
      'pointermove',
      (event) => {
        if (
          stillScene.matches ||
          skyOnly ||
          reducedMotion.matches ||
          event.pointerType !== 'mouse'
        )
          return;
        pointer.targetX = (event.clientX / window.innerWidth) * 2 - 1;
        pointer.targetY = (event.clientY / window.innerHeight) * 2 - 1;
      },
      { passive: true },
    );
    update();
  });

  let skyTimer = 0;
  document.addEventListener('scene-sky', (event) => {
    if (fixed || stillScene.matches) return;
    const next = (event as CustomEvent<boolean>).detail;
    clearTimeout(skyTimer);
    const apply = () => {
      skyOnly = next;
      if (skyOnly) hero?.toggleAttribute('data-sky', true);
      update();
    };
    if (next) apply();
    else skyTimer = window.setTimeout(apply, 350);
  });
  window.addEventListener(
    'scroll',
    () => {
      if (!stillScene.matches) update();
    },
    { passive: true },
  );
  stillScene.addEventListener('change', () => {
    entry = 0;
    last = 0;
    if (stillScene.matches) resetStill();
    else {
      skyOnly = fixed;
      sky = +fixed;
      hero?.toggleAttribute('data-sky', fixed);
    }
    update();
  });
  window.addEventListener('resize', update, { passive: true });
  document.addEventListener('visibilitychange', update);
  reducedMotion.addEventListener('change', update);
  if (stillScene.matches) resetStill();
  update();
}

const TURN = -Math.PI;
const REVEAL = { duration: 1500, from: TURN };
const SPIN = { duration: 1400, from: TURN };
const CENTER = 33.375;
const MIDDLE = 25;
const GIRDLE = 33.375;
const TABLE = 16.6875;
const SIDES = Array.from(
  { length: 6 },
  (_, index) => ((30 + index * 60) * Math.PI) / 180,
);
const bend = (angle: number, amount: number) =>
  angle - amount * Math.sin(2 * angle);

const grow = (t: number) => 1 - (1 - t) ** 4;
const turn = (t: number) => 1 - (1 - t) ** 2;
const spin = (t: number) => (1 - Math.cos(Math.PI * t)) / 2;
const path = (points: number[][]) =>
  `M${points.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join('L')}Z`;

export function gemAt(angle: number) {
  const corners = SIDES.map((side) => {
    const edge = bend(side + angle, 0.1);
    return {
      x: GIRDLE * Math.sin(edge),
      top: TABLE * Math.sin(bend(side + angle, 0.026)),
      front: Math.cos(edge) > 0,
    };
  });
  const reach = (values: number[]) => [
    Math.min(...values),
    Math.max(...values),
  ];
  const [left, right] = reach(corners.map(({ x }) => x));
  const [topLeft, topRight] = reach(corners.map(({ top }) => top));
  const edges = corners
    .filter(({ front }) => front)
    .map(({ x, top }) => ({
      x: CENTER + x,
      top: CENTER + top,
      cut: Math.min(1, (x - left) / 14, (right - x) / 14),
    }))
    .filter(({ cut }) => cut > 0.02)
    .sort((a, b) => a.x - b.x);
  const outline = path([
    [CENTER + topLeft, 0],
    [CENTER + topRight, 0],
    [CENTER + right, 16.6875],
    [CENTER, 50.0635],
    [CENTER + left, 16.6875],
  ]);
  const belt = path([
    [CENTER + left + 2.6, 16.87],
    ...edges.map(({ x, cut }) => [x, 16.87 - 0.58 * cut]),
    [CENTER + right - 2.6, 16.87],
    ...edges.map(({ x, cut }) => [x, 16.87 + 1.8 * cut]).reverse(),
  ]);
  const cuts = edges.map(({ x, top, cut }) => {
    const tip = x + (CENTER - x) * 0.82;
    return (
      path([
        [top - 0.27 * cut, 1.15],
        [top + 0.27 * cut, 1.15],
        [x + 1.12 * cut, 17.5],
        [x - 1.12 * cut, 17.5],
      ]) +
      path([
        [x - 1.17 * cut, 17.5],
        [x + 1.17 * cut, 17.5],
        [tip + 0.27 * cut, 44.55],
        [tip - 0.27 * cut, 44.55],
      ])
    );
  });
  return { outline, cuts: belt + cuts.join('') };
}

export function initGem(gem: SVGGElement) {
  const shape = gem.querySelector<SVGPathElement>('[data-gem-shape]')!;
  const cuts = gem.querySelector<SVGPathElement>('[data-gem-cuts]')!;
  const still = shape.getAttribute('d')!;
  const place = gem.getAttribute('transform')!;
  let busy = true;
  const paint = (angle: number, scale: number) => {
    const drawn = gemAt(angle);
    shape.setAttribute('d', drawn.outline);
    shape.setAttribute('mask', 'url(#gem-mask)');
    cuts.setAttribute('d', drawn.cuts);
    gem.setAttribute(
      'transform',
      `${place} translate(${CENTER} ${MIDDLE}) scale(${scale}) translate(${-CENTER} ${-MIDDLE})`,
    );
  };
  const run = (duration: number, draw: (t: number) => void) => {
    busy = true;
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / duration));
      if (t < 1) {
        draw(t);
        requestAnimationFrame(step);
        return;
      }
      shape.setAttribute('d', still);
      shape.removeAttribute('mask');
      gem.setAttribute('transform', place);
      busy = false;
    };
    requestAnimationFrame(step);
  };
  paint(REVEAL.from, 0);
  return {
    reveal: () =>
      run(REVEAL.duration, (t) => paint(REVEAL.from * (1 - turn(t)), grow(t))),
    spin: () => {
      if (!busy) run(SPIN.duration, (t) => paint(SPIN.from * (1 - spin(t)), 1));
    },
  };
}

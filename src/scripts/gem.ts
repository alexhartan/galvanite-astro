const DURATION = 1500;
const TURN = -Math.PI / 2;
const CENTER = 33.375;
const MIDDLE = 25;
const GIRDLE = 33.375;
const TABLE = 16.6875;
const SIDES = [0, 1].flatMap((half) =>
  [25, 90, 155].map((angle) => ((angle + half * 180) * Math.PI) / 180),
);
const TABLE_LEAN = (3.7 * Math.PI) / 180;

const grow = (t: number) => 1 - (1 - t) ** 4;
const turn = (t: number) => 1 - (1 - t) ** 2;
const path = (points: number[][]) =>
  `M${points.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join('L')}Z`;

export function gemAt(angle: number) {
  const corners = SIDES.map((side, index) => {
    const lean = [TABLE_LEAN, 0, -TABLE_LEAN][index % 3];
    return {
      x: GIRDLE * Math.sin(side + angle),
      top: TABLE * Math.sin(side + lean + angle),
      front: Math.cos(side + angle) > 0,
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
  const paint = (t: number) => {
    const drawn = gemAt(TURN * (1 - turn(t)));
    shape.setAttribute('d', drawn.outline);
    cuts.setAttribute('d', drawn.cuts);
    gem.setAttribute(
      'transform',
      `${place} translate(${CENTER} ${MIDDLE}) scale(${grow(t)}) translate(${-CENTER} ${-MIDDLE})`,
    );
  };
  shape.setAttribute('mask', 'url(#gem-mask)');
  paint(0);
  return () => {
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / DURATION));
      if (t < 1) {
        paint(t);
        requestAnimationFrame(step);
        return;
      }
      shape.setAttribute('d', still);
      shape.removeAttribute('mask');
      gem.setAttribute('transform', place);
    };
    requestAnimationFrame(step);
  };
}

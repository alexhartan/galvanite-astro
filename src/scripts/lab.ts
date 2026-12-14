export interface Lab {
  reverse: boolean;
  revealWave: number;
  revealSpeed: number;
  revealRange: number;
  flareSpread: number;
}

const KEY = 'galvanite-lab';
export const LAB_DEFAULTS: Lab = {
  reverse: false,
  revealWave: 6,
  revealSpeed: 3,
  revealRange: 1,
  flareSpread: 0.5,
};

const read = (): Lab => {
  try {
    return {
      ...LAB_DEFAULTS,
      ...JSON.parse(localStorage.getItem(KEY) ?? '{}'),
    };
  } catch {
    return { ...LAB_DEFAULTS };
  }
};

export const lab: Lab = read();

const apply = () =>
  document.documentElement.style.setProperty(
    '--reveal-wave',
    String(lab.revealWave),
  );
apply();

export function setLab(patch: Partial<Lab>) {
  Object.assign(lab, patch);
  try {
    localStorage.setItem(KEY, JSON.stringify(lab));
  } catch {}
  apply();
  window.dispatchEvent(new CustomEvent('lab-change'));
}

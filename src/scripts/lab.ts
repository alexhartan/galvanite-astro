import shipped from './lab-defaults.json';

export type Lab = typeof shipped;

const KEY = 'galvanite-lab';
export const LAB_DEFAULTS: Lab = { ...shipped };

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

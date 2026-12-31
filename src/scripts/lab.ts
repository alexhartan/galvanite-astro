import shipped from './lab-defaults.json';

export type Lab = typeof shipped;

const KEY = 'galvanite-lab';
export const LAB_DEFAULTS: Lab = { ...shipped };

export const lab: Lab = { ...LAB_DEFAULTS };

export function setLab(patch: Partial<Lab>) {
  Object.assign(lab, patch);
  try {
    localStorage.setItem(KEY, JSON.stringify(lab));
  } catch {}
  window.dispatchEvent(new CustomEvent('lab-change'));
}

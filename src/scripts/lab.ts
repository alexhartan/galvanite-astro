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

const apply = () => {
  const style = document.documentElement.style;
  style.setProperty('--say-duration', `${lab.sayDuration}ms`);
  style.setProperty('--say-stagger', `${lab.sayStagger}ms`);
  style.setProperty('--say-rise', `${lab.sayRise}%`);
  style.setProperty('--say-beat', `${lab.sayBeat}ms`);
};
apply();

export function setLab(patch: Partial<Lab>) {
  Object.assign(lab, patch);
  try {
    localStorage.setItem(KEY, JSON.stringify(lab));
  } catch {}
  apply();
  window.dispatchEvent(new CustomEvent('lab-change'));
}

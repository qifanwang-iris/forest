export const STEP = 1800000,
  DAY = 16 * STEP,
  clamp = (x) => Math.max(0, Math.min(100, x));
export const needs = {
  hp: [35, "虚弱"],
  mood: [22, "生气"],
  food: [22, "饿肚子"],
  clean: [22, "脏兮兮"],
};

export const DOSE = 12;

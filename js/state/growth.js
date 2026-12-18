import { DAY } from "../data/balance.js";
import { slots } from "../data/items.js";
export const daysAt = (s, t) => Math.floor((t - s.birth) / DAY) + 1;
export const stageAt = (s, t) =>
  daysAt(s, t) < 4 ? 0 : daysAt(s, t) < 8 ? 1 : 2;
export function equip(s, t, form, gear) {
  if (
    t - s.birth < 7 * DAY ||
    ![0, 1, 2].includes(form) ||
    !Array.isArray(gear) ||
    gear.length !== 3 ||
    !slots.every((options, j) => options.includes(gear[j]))
  )
    return false;
  s.form = form;
  s.outfits[form] = [...gear];
  return true;
}
export function appearance(s, t) {
  let age = t - s.birth;
  return age < 3 * DAY ? 0 : age < 7 * DAY ? 1 : s.form;
}

import { DAY } from "../data/balance.js";
import { slots } from "../data/items.js";
export const daysAt = (s, t) => Math.floor((t - s.birth) / DAY) + 1;
export const stageAt = (s, t) =>
  daysAt(s, t) < 4 ? 0 : daysAt(s, t) < 8 ? 1 : 2;
export function equip(s, t, form, gear) {
  const stage = stageAt(s, t);
  if (
    (stage !== 2 && form !== stage) ||
    ![0, 1, 2].includes(form) ||
    !Array.isArray(gear) ||
    gear.length !== 3 ||
    !slots.every((options, j) => options.includes(gear[j]))
  )
    return false;
  // 未成年只保存当前搭配，避免成年当天仍停在少年外形。
  if (stage === 2) s.form = form;
  s.outfits[form] = [...gear];
  return true;
}
export function appearance(s, t) {
  let age = t - s.birth;
  return age < 3 * DAY ? 0 : age < 7 * DAY ? 1 : s.form;
}

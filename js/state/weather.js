import { STEP, DAY } from "../data/balance.js";
export function dayFraction(s, t) {
  return ((((t - s.birth) % DAY) + DAY) % DAY) / DAY;
}
export function forestPhase(s, t) {
  const u = dayFraction(s, t);
  return u < 0.125 ? "dawn" : u < 0.5 ? "day" : u < 0.625 ? "dusk" : "moon";
}
export function greeting(s, t) {
  const phase = forestPhase(s, t),
    hour = new Date(t).getHours();
  if (s.away || s.sleep) return "";
  if (phase === "day") {
    if (hour >= 5 && hour < 11) return "早上好呀～";
    if (hour >= 11 && hour < 14) return "中午好呀～";
  }
  return phase === "moon" && hour >= 18 ? "晚上好呀～" : "";
}
// The same save and settlement time always yield the same roll across tabs and offline catch-up.
export function weatherRoll(birth, boundary) {
  let n =
    (birth ^ Math.imul(Math.floor((boundary - birth) / STEP), 0x9e3779b1)) >>>
    0;
  n = Math.imul(n ^ (n >>> 16), 0x7feb352d);
  n = Math.imul(n ^ (n >>> 15), 0x846ca68b);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
// 1 is the first, guaranteed half-hour. 2 is the second or any later period.
export function nextSnow(snow, roll) {
  return snow === 1
    ? 2
    : snow === 2
      ? roll < 0.6
        ? 2
        : 0
      : roll < 0.12
        ? 1
        : 0;
}

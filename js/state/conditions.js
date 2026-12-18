import { needs, clamp } from "../data/balance.js";
export function trackNeeds(s, before) {
  s.reminders = Object.keys(needs).filter(
    (k) =>
      s[k] <= needs[k][0] &&
      (s[k] < before[k] || (s[k] === before[k] && s.reminders.includes(k))),
  );
}
export function takeReminder(s) {
  if (s.sleep || s.away || !s.reminders.length) return "";
  return needs[s.reminders.shift()][1];
}
export function state(s) {
  return s.away
    ? "出走中"
    : s.sleep
      ? "熟睡中"
      : needs[Object.keys(needs).find((k) => s[k] <= needs[k][0])]?.[1] ||
        (s.mood >= 75 ? "开心" : "悠闲");
}
export function judge(s) {
  for (let k of ["food", "mood", "clean", "hp"]) s[k] = clamp(s[k]);
  if (!s.sleep && (s.mood === 0 || (s.food === 0 && s.clean === 0)))
    s.away = true;
}

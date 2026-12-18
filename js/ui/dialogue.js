import { groups } from "../data/dialogues.js";
import { greeting } from "../state/weather.js";
export function talkFor(k, s, stage, pick) {
  if (!groups[k]) return k;
  const list = groups[k][stage() + 1].split("|");
  if (k === "wake" && greeting(s, Date.now())) return greeting(s, Date.now());
  return pick(list);
}

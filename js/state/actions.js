import { DOSE, clamp } from "../data/balance.js";
import { judge, trackNeeds } from "./conditions.js";
import { advance } from "./time.js";
export function act(s, a, t) {
  advance(s, t);
  const before = { ...s };
  const reply = perform(s, a, t);
  trackNeeds(s, before);
  return reply;
}
function perform(s, a, t) {
  if (a === "home" && s.away) {
    s.away = false;
    s.food = Math.max(12, s.food);
    s.mood = 28;
    return "home";
  }
  if (s.away) return "出走中";
  if (a === "med") {
    if (s.hp === 100) return "healthy";
    s.hp = clamp(s.hp + DOSE);
    return "dose";
  }
  if (a === "pet") return s.sleep ? "熟睡中" : "pet";
  if (s.sleep) {
    if (a !== "sleep") return "sleeping";
    s.sleep = 0;
    return "wake";
  }
  if (a === "sleep") {
    const d = new Date(t);
    if (d.getHours() >= 7 && d.getHours() < 20) return "early";
    if (d.getHours() >= 20) d.setDate(d.getDate() + 1);
    s.sleep = d.setHours(7, 0, 0, 0);
    return "bed";
  }
  let response = a;
  if (a === "feed") {
    if (s.food >= 96) {
      s.mood -= 4;
      s.hp -= 3;
      response = "full";
    } else {
      s.food += 8;
      s.mood += 1;
      s.clean -= 1;
    }
  }
  if (a === "play") {
    s.food -= 4;
    s.clean -= 3;
    s.mood += s.food <= 10 ? -5 : 7;
    if (s.food <= 10) s.hp -= 4;
  }
  if (a === "bath") {
    if (s.clean >= 96) {
      s.mood -= 4;
      response = "wet";
    } else {
      s.clean += 9;
      s.mood += 1;
    }
  }
  judge(s);
  return s.away ? "出走中" : response;
}

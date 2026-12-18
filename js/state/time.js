import { STEP } from "../data/balance.js";
import { weatherRoll, nextSnow } from "./weather.js";
import { judge, trackNeeds } from "./conditions.js";
export function advance(s, t) {
  while (t - s.last >= STEP) {
    const before = { ...s };
    s.last += STEP;
    s.snow = nextSnow(s.snow, weatherRoll(s.birth, s.last));
    if (s.sleep && s.last > s.sleep) s.sleep = 0;
    if (!s.away && !s.sleep) {
      s.food -= 3;
      s.clean -= 2;
      s.mood -= s.food <= 20 || s.clean <= 20 ? 5 : 2;
      s.hp +=
        Math.min(s.food, s.clean, s.mood) <= 10
          ? -8
          : Math.min(s.food, s.clean, s.mood) <= 25
            ? -4
            : Math.min(s.food, s.clean, s.mood) >= 60
              ? 1
              : 0;
    } else if (s.away) s.hp -= 5;
    judge(s);
    trackNeeds(s, before);
  }
  if (s.sleep && t >= s.sleep) s.sleep = 0;
}

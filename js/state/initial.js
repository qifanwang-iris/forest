import { wardrobe } from "../data/items.js";
export const SAVE_VERSION = 2;
export function fresh(t) {
  return {
    version: SAVE_VERSION,
    birth: t,
    last: t,
    food: 76,
    mood: 88,
    clean: 82,
    hp: 96,
    reminders: [],
    sleep: 0,
    away: false,
    sound: true,
    snow: 0,
    form: 2,
    outfits: wardrobe(),
  };
}

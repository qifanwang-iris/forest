import { DAY, clamp, needs, DOSE } from "../data/balance.js";
import { wardrobe } from "../data/items.js";
import { fresh, SAVE_VERSION } from "../state/initial.js";

// 每一步只负责一个版本。新增字段时在这里追加升级函数，并同步更新 fresh 和校验。
const migrations = {
  1(x) {
    const pending = x.med === true;
    if (pending) x.hp = clamp(x.hp + DOSE);
    delete x.med;
    x.reminders = Object.keys(needs).filter(
      (k) =>
        x[k] <= needs[k][0] &&
        !(pending && k === "hp") &&
        (!Array.isArray(x.reminders) || x.reminders.includes(k)),
    );
    return {
      ...x,
      version: 2,
      snow: x.snow ?? 0,
      form: x.form ?? 2,
      outfits: x.outfits ?? wardrobe(),
    };
  },
};
function invalid() {
  throw Error("存档格式或时间有误，原数据已保留。");
}
export function migrate(raw, t = Date.now()) {
  let x;
  try {
    x = JSON.parse(raw);
  } catch {
    invalid();
  }
  if (x?.version > SAVE_VERSION)
    throw Error("存档来自更新版本，请先更新游戏。");
  if (
    !Number.isInteger(x?.version) ||
    x.version < 1 ||
    !["food", "mood", "clean", "hp"].every(
      (k) => Number.isInteger(x[k]) && clamp(x[k]) === x[k],
    ) ||
    !["away", "sound"].every((k) => typeof x[k] === "boolean") ||
    !["birth", "last", "sleep"].every(
      (k) => Number.isSafeInteger(x[k]) && x[k] >= 0,
    ) ||
    x.birth < 1600000000000 ||
    x.last < x.birth ||
    x.last > t + 60000 ||
    x.sleep > t + DAY * 2
  )
    invalid();
  while (x.version < SAVE_VERSION) {
    const v = x.version;
    if (!migrations[v]) invalid();
    x = migrations[v](x);
    if (x.version !== v + 1) invalid();
  }
  if (
    ![0, 1, 2].includes(x.snow) ||
    ![0, 1, 2].includes(x.form) ||
    JSON.stringify(x.outfits) !== JSON.stringify(wardrobe(x.outfits)) ||
    !Array.isArray(x.reminders) ||
    new Set(x.reminders).size !== x.reminders.length ||
    !x.reminders.every(
      (k) =>
        typeof k === "string" && Object.hasOwn(needs, k) && x[k] <= needs[k][0],
    )
  )
    invalid();
  return Object.fromEntries(Object.keys(fresh(t)).map((k) => [k, x[k]]));
}

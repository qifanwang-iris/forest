import { migrate } from "./migration.js";
import { fresh, SAVE_VERSION } from "../state/initial.js";
export const KEY = "binini.save";
const BACKUP = KEY + ".backup";
export function repository(db) {
  let last,
    locked = false;
  function current() {
    if (locked || last !== db.getItem(KEY))
      throw Error("存档已变更或受保护，请刷新页面。");
  }
  function write(s, backup = false) {
    const raw = JSON.stringify(s);
    current();
    if (backup && last !== null) db.setItem(BACKUP, last);
    db.setItem(KEY, raw);
    last = raw;
  }
  function read(now) {
    locked = true;
    last = db.getItem(KEY);
    const s = last === null ? fresh(now) : migrate(last, now);
    locked = false;
    return s;
  }
  return {
    read,
    write,
    start(now) {
      const s = read(now);
      if (last === null || JSON.parse(last).version < SAVE_VERSION) {
        try {
          write(s, true);
        } catch (err) {
          locked = true;
          throw err;
        }
      }
      return s;
    },
    hasBackup: () => db.getItem(BACKUP) !== null,
    snapshot: () => db.getItem(BACKUP),
    raw: () => last,
    recover(now, imported) {
      const s = imported ?? migrate(db.getItem(BACKUP), now);
      if (locked) {
        if (last == null || db.getItem(KEY) !== last)
          throw Error("请刷新后重试。");
        let data;
        try {
          data = JSON.parse(last);
        } catch {}
        if (data?.version > SAVE_VERSION) throw Error("请先更新游戏。");
        if (data?.last > now + 60000) throw Error("请检查设备时间并刷新。");
        db.setItem(KEY + ".protected", last);
        locked = false;
        try {
          write(s);
        } catch (e) {
          locked = true;
          throw e;
        }
      } else write(s, true);
      return s;
    },
  };
}

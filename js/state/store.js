import { act } from "./actions.js";
import { advance } from "./time.js";
import { takeReminder } from "./conditions.js";
import { equip } from "./growth.js";

// 纯状态模块。持久化和 UI 均通过订阅接入。
function freeze(s) {
  s.outfits.forEach(Object.freeze);
  Object.freeze(s.outfits);
  Object.freeze(s.reminders);
  return Object.freeze(s);
}
export function createStore(initial) {
  let state = freeze(structuredClone(initial));
  const listeners = new Set();
  function dispatch(type, payload, now = Date.now()) {
    const previous = state;
    let next = structuredClone(state),
      result;
    switch (type) {
      case "tick":
        advance(next, now);
        if (next.last === state.last && next.sleep === state.sleep)
          return false;
        break;
      case "action":
        result = act(next, payload, now);
        break;
      case "sound":
        next.sound = !next.sound;
        break;
      case "equip":
        result = equip(next, now, payload.form, payload.gear);
        if (!result) return false;
        break;
      case "notice":
        result = takeReminder(next);
        if (!result) return "";
        break;
      case "replace":
        next = structuredClone(payload);
        break;
      default:
        throw Error("未知事件 " + type);
    }
    state = freeze(next);
    for (const fn of listeners) fn(state, { type, payload, previous, result });
    return result ?? true;
  }
  return {
    getState: () => state,
    dispatch,
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}

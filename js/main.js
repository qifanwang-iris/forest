import { createStore } from "./state/store.js";
import { fresh } from "./state/initial.js";
import { repository, KEY } from "./storage/save.js";
import { mount } from "./ui/render.js";
import { loadArt } from "./ui/character.js";
const el = (id) => document.getElementById(id);
async function start() {
  await loadArt();
  const repo = repository({
    getItem: (k) => localStorage.getItem(k),
    setItem: (k, v) => localStorage.setItem(k, v),
  });
  let initial,
    warning = "",
    protectedSave = false;
  function status() {
    try {
      el("recover").disabled = !repo.hasBackup();
    } catch {
      el("recover").disabled = true;
    }
    el("storage").textContent =
      warning || "已自动保存在当前浏览器。换设备或清除数据前，请导出存档。";
    el("config").style.background = warning ? "#ffae9c" : "";
    el("backup").disabled = protectedSave;
  }
  function fail(error) {
    warning = "无法自动保存。" + error.message;
    status();
  }
  try {
    initial = repo.start(Date.now());
  } catch (err) {
    protectedSave = repo.raw() != null;
    initial = fresh(Date.now());
    fail(err);
    alert(
      warning +
        (protectedSave
          ? " 原档受保护，当前为临时画面。请检查设置或刷新。"
          : " 本次仅可临时游玩，请导出备份。"),
    );
  }
  const store = createStore(initial);
  store.subscribe((next, { type }) => {
    if (type === "replace") {
      warning = "";
      protectedSave = false;
      status();
      return;
    }
    if (protectedSave) return;
    try {
      repo.write(next);
      if (warning) {
        warning = "";
        status();
      }
    } catch (err) {
      fail(err);
    }
  });
  status();
  mount(store, repo, status, () => !warning || protectedSave);
  window.addEventListener("storage", (event) => {
    if (event.key !== KEY && event.key !== null) return;
    if (event.newValue === null) {
      protectedSave = true;
      fail(Error("其他页面已清空存档，请刷新。"));
      return;
    }
    try {
      store.dispatch("replace", repo.read(Date.now()));
    } catch (err) {
      protectedSave = true;
      fail(err);
    }
  });
}
start().catch((err) => {
  console.error(err);
  alert("森林加载失败，请检查网络和文件是否完整，再刷新页面。");
});

import { parseFile, download } from "../storage/transfer.js";
export function setupSettings({
  $,
  dialog,
  tick,
  say,
  store,
  repo,
  status,
  replace,
}) {
  $("config").onclick = () => {
    tick();
    status();
    dialog.showModal();
  };
  $("closeBtn").onclick = () => dialog.close();
  $("full").onclick = async () => {
    dialog.close();
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      say("可用浏览器的「添加到主屏幕」哦。");
    }
  };

  $("backup").onclick = () => {
    tick();
    download(JSON.stringify(store.getState()));
  };
  $("importBtn").onclick = () => $("file").click();
  $("file").onchange = async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      const next = await parseFile(file);
      if (!confirm("导入会替换当前进度，原进度将自动备份。继续吗？")) return;
      replace(repo.recover(Date.now(), next));
    } catch (err) {
      alert("导入失败。" + err.message);
    }
  };
  $("recover").onclick = () => {
    if (!confirm("恢复上次备份？当前进度会被替换，时间仍按现实补算。")) return;
    try {
      replace(repo.recover(Date.now()));
    } catch (err) {
      alert("恢复失败。" + err.message);
    }
  };
}

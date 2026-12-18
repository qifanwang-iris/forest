import { migrate } from "./migration.js";
export async function parseFile(file) {
  if (file.size > 1000000) throw Error("存档文件过大。");
  return migrate(await file.text());
}
export function download(raw) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([raw], { type: "application/json" }),
  );
  link.download =
    "binini-save-" + new Date().toISOString().replace(/:/g, "-") + ".json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
}

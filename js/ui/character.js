import { slots } from "../data/items.js";
const baseArt = [],
  items = {};
async function asset(name) {
  const response = await fetch(
    new URL("../../assets/" + name + ".svg", import.meta.url),
  );
  if (!response.ok) throw Error(name);
  return (await response.text()).trim();
}
export async function loadArt() {
  await Promise.all([
    asset("backgrounds/forest").then((svg) =>
      document
        .getElementById("flurries")
        .insertAdjacentHTML("beforebegin", svg),
    ),
    ...[0, 1, 2].map(async (i) => (baseArt[i] = await asset("character/" + i))),
    ...slots
      .flat()
      .filter((k) => k !== "none")
      .map(
        async (k) =>
          (items[k] = (await asset("items/" + k)).replace(
            /^<svg[^>]*>|<\/svg>$/g,
            "",
          )),
      ),
  ]);
}
export { items };
export function drawPet(i, set, preview = false) {
  const [cloth, hand, hat] = set;
  let figure = baseArt[i];
  let wear =
    cloth === "none"
      ? ""
      : '<g transform="translate(100 ' +
        [0, -6, -9][i] +
        ") scale(" +
        [1, 1, 1.035][i] +
        ' 1) translate(-100 0)">' +
        items[cloth] +
        "</g>";
  let grip = "";
  if (hand === "wind") {
    figure = figure.replace(
      "M142 166C191 181 191 225 152 204L144 184",
      "M142 166Q163 174 164 194L152 201 144 184",
    );
    grip =
      '<g transform="translate(' +
      [-4, 0, 2][i] +
      " " +
      [6, 0, -4][i] +
      ')">' +
      items.wind +
      "</g>";
  }
  figure = figure
    .replace("CLOTH", wear)
    .replace("HELD", grip)
    .replace("HAT", items[hat] || "");
  if (preview)
    figure = figure
      .replace(/<path id="happyL"[\s\S]*?(?=<ellipse cx="100" cy="133")/, "")
      .replace(
        /<path id="tongue"[^>]*\/>|<path id="sad"[^>]*\/>|<ellipse id="oh"[^>]*\/>/g,
        "",
      )
      .replace(/id="(\w+)"/g, 'id="p' + i + '$1"')
      .replaceAll("#head", "#p" + i + "head")
      .replaceAll("#mask", "#p" + i + "mask")
      .replace('viewBox="0 0 200 254"', 'viewBox="-29 -46 264 310"');
  return figure;
}

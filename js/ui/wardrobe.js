import { slots, namesByItem, views } from "../data/items.js";
import { drawPet, items } from "./character.js";
export function wardrobePanel({
  $,
  book,
  look,
  stage,
  fitted,
  tick,
  idle,
  chime,
  store,
}) {
  let selected = 0,
    pending;
  const cards = [...document.querySelectorAll(".agePick")];
  function loadPlan() {
    selected = look();
    pending = [...fitted(selected)];
  }
  function selectForm(i) {
    if (stage() !== 2) return;
    selected = i;
    pending = [...fitted(i)];
    gallery();
  }
  function gallery() {
    const adult = stage() === 2;
    if (!adult) loadPlan();
    cards.forEach((card, i) => {
      card.disabled = !adult;
      card.setAttribute("aria-pressed", selected === i);
      card.querySelector(".mini").innerHTML = drawPet(
        i,
        i === selected ? pending : fitted(i),
        true,
      );
      card.querySelector("small").textContent = adult
        ? look() === i
          ? "使用中"
          : selected === i
            ? "试穿中"
            : "试穿"
        : ["第 1 天", "第 4 天", "第 8 天"][i];
    });
    $("hint").textContent = adult
      ? "每类限选一件，每种形态单独保存搭配。"
      : "第 8 天成年后，可自由切换形态和道具。";
    for (let el of $("gear").querySelectorAll("button")) {
      el.disabled = !adult;
      el.setAttribute(
        "aria-pressed",
        el.dataset.item === pending[+el.dataset.slot],
      );
    }
    const dirty =
      selected !== look() || pending.some((v, j) => v !== fitted(selected)[j]);
    $("apply").disabled = !adult || !dirty;
    $("apply").textContent = !adult
      ? "成年后解锁"
      : dirty
        ? "应用搭配"
        : "已应用";
  }
  slots.forEach((options, j) => {
    const row = document.createElement("div");
    row.className = "rack";
    const heading = document.createElement("b");
    heading.textContent = ["衣服", "手持", "头饰"][j];
    row.append(heading);
    for (let item of options) {
      const b = document.createElement("button");
      b.dataset.slot = j;
      b.dataset.item = item;
      b.innerHTML =
        '<svg aria-hidden="true" viewBox="' +
        (views[item] || "0 0 40 40") +
        '" stroke="#482f29" stroke-linecap="round" stroke-linejoin="round">' +
        (item === "wind"
          ? items.wind.split('<path fill=\"#fffbea\"')[0]
          : items[item] ||
            '<circle cx="20" cy="20" r="14" fill="none" stroke="#99776a" stroke-width="3"/><path d="M10 30L30 10" stroke="#99776a" stroke-width="3"/>') +
        "</svg>" +
        namesByItem[item];
      b.onclick = () => {
        if (stage() === 2) {
          pending[j] = item;
          gallery();
        }
      };
      row.append(b);
    }
    $("gear").append(row);
  });
  cards.forEach(
    (card, i) =>
      (card.onclick = () => {
        if (i !== selected) selectForm(i);
      }),
  );
  $("album").onclick = () => {
    tick();
    loadPlan();
    gallery();
    book.showModal();
    book.scrollTop = 0;
  };
  $("done").onclick = () => book.close();
  $("apply").onclick = () => {
    tick();
    if (!store.dispatch("equip", { form: selected, gear: pending })) return;
    idle();
    chime();
    book.close();
  };
  return gallery;
}

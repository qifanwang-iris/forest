import { icon } from "../../assets/icons/icons.js";
import { build } from "../data/config.js";
import { STEP } from "../data/balance.js";
import { defaults } from "../data/items.js";
import { salutations, snowWords } from "../data/dialogues.js";
import { stageAt, daysAt, appearance } from "../state/growth.js";
import { state } from "../state/conditions.js";
import { dayFraction, forestPhase, greeting } from "../state/weather.js";
import { mute, playSound } from "../audio/sound.js";
import { drawPet } from "./character.js";
import { wardrobePanel } from "./wardrobe.js";
import { talkFor } from "./dialogue.js";
import { bindHold, earMotion } from "./interaction.js";
import { setupSettings } from "./settings.js";
export function mount(store, repo, status, canReload) {
  const $ = (id) => document.getElementById(id),
    pet = $("pet"),
    room = $("room"),
    dialog = document.querySelector("dialog"),
    pick = (a) => a[Math.floor(Math.random() * a.length)];

  let s = store.getState(),
    timer,
    poseTimer,
    active = false,
    holding = false;
  const days = () => daysAt(s, Date.now()),
    stage = () => stageAt(s, Date.now());
  const book = $("book"),
    look = () => appearance(s, Date.now());
  const talk = (k) => talkFor(k, s, stage, pick);
  const chime = (a) => playSound(a, s.sound);
  const bounceEars = earMotion($);
  function hold(el) {
    bindHold({
      el,
      pick,
      holdingNow: () => holding,
      setHolding: (v) => (holding = v),
      stopTimer: (ms) => {
        clearTimeout(timer);
        if (ms) timer = setTimeout(idle, ms);
      },
      doIt,
      pet,
      room,
      store,
      chime,
      bounceEars,
      sparkle,
      pose,
      idle,
    });
  }
  for (const k of ["logo", "album", "config"]) $(k).innerHTML = icon(k);
  const stats = [
    ["food", "饱腹", "feed", "#ffb54e"],
    ["mood", "心情", "mood", "#fe889e"],
    ["clean", "清洁", "clean", "#68c6e9"],
    ["hp", "健康", "hp", "#82c97a"],
  ];
  for (let [k, n, i, c] of stats)
    $("stats").insertAdjacentHTML(
      "beforeend",
      '<article aria-label="' +
        n +
        '">' +
        icon(i) +
        '<div role="meter" aria-label="' +
        n +
        '" aria-valuemin="0" aria-valuemax="100"><i id="bar' +
        k +
        '" style="--bar:' +
        c +
        '"></i></div></article>',
    );
  for (let [k, n, b, c] of [
    ["feed", "喂食", "ffe2a3", "efb067"],
    ["play", "玩耍", "ffd2d7", "ee979e"],
    ["bath", "洗澡", "c9edff", "87c5e1"],
    ["sleep", "睡觉", "e1d9ff", "b7a6df"],
    ["med", "吃药", "daf1bf", "9bc784"],
    ["pet", "抚摸", "ffdac1", "eeaa81"],
  ]) {
    let btn = document.createElement("button");
    btn.innerHTML =
      icon(k) +
      '<span style="color:inherit;font-size:inherit" id="btn' +
      k +
      '">' +
      n +
      "</span>";
    btn.style = "--bg:#" + b + ";--edge:#" + c;
    if (k === "pet") hold(btn);
    else btn.onclick = () => doIt(k);
    document.querySelector("nav").append(btn);
  }
  function fitted(i) {
    return stage() === 2 ? s.outfits[i] : defaults[i];
  }

  const gallery = wardrobePanel({
    $,
    book,
    look,
    stage,
    fitted,
    tick,
    idle,
    chime,
    store,
  });
  store.subscribe((next, event) => {
    s = next;
    if (event.type !== "notice") render();
    if (event.type === "replace") {
      clearTimeout(timer);
      dialog.close();
      skyTime();
      idle();
    }
  });
  function skyTime() {
    const now = Date.now(),
      u = dayFraction(s, now),
      phase = forestPhase(s, now);
    let f = u < 0.625 ? u / 0.625 : (u - 0.625) / 0.375;
    $("sky").dataset.phase = phase;
    $("orb").style.left = 14 + 72 * f + "%";
    $("orb").style.top = 20 - 12 * Math.sin(f * Math.PI) + "%";
    $("hand").setAttribute(
      "transform",
      "rotate(" + 360 * Math.max(0, (now - s.last) / STEP) + " 24 25)",
    );
  }
  for (let i = 0; i < 44; i++) {
    let star = document.createElement("i");
    star.style =
      "left:" +
      Math.random() * 98 +
      "%;top:" +
      Math.random() * 54 +
      "%;animation-delay:-" +
      Math.random() * 4 +
      "s";
    $("stars").append(star);
  }

  function say(msg) {
    $("thought").classList.toggle("long", msg.length > 16);
    $("thought").textContent = msg;
    $("thought").animate(
      [
        { opacity: 0.4, transform: "scale(.93)" },
        { opacity: 1, transform: "scale(1)" },
      ],
      { duration: 340 },
    );
  }
  function pose(a) {
    let st = state(s);
    pet.className =
      s.sleep || st === "虚弱"
        ? "tired"
        : st === "生气"
          ? "mad"
          : a === "med" || st === "饿肚子"
            ? "wow hug"
            : a === "feed"
              ? "hug joy"
              : a === "bath"
                ? "joy"
                : a || (st === "开心" && Math.random() < 0.36)
                  ? Math.random() < 0.11
                    ? "joy both"
                    : pick(["wink wave", "laugh", "wink", "joy hug", "joy"])
                  : "";
    clearTimeout(poseTimer);
    if (pet.classList.contains("both"))
      poseTimer = setTimeout(() => pet.classList.remove("both"), 780);
  }
  function render() {
    updateWeather();
    let d = days(),
      form = look();
    const suit = fitted(form),
      id = form + ":" + suit.join("-");
    if ($("portrait").dataset.look !== id) {
      $("portrait").innerHTML = drawPet(form, suit);
      $("portrait").dataset.look = id;
      $("portrait").dataset.wind = suit[1] === "wind";
      room.dataset.cap = suit[2] === "santa" ? String(form) : "off";
    }
    if (book.open) gallery();
    $("age").textContent =
      (d < 4 ? "宝宝" : d < 8 ? "少年" : "成年") + " · 第 " + d + " 天";
    pet.style.setProperty(
      "--size",
      [47, 51, 55][form] - (suit[2] === "santa" ? 4 : 0) + "%",
    );
    for (let [k] of stats) {
      $("bar" + k).parentNode.setAttribute("aria-valuenow", s[k]);
      $("bar" + k).style.width = s[k] + "%";
    }
    $("audioBtn").innerHTML = icon(s.sound ? "audioBtn" : "mute");
    $("btnsleep").textContent = s.sleep ? "叫醒" : "睡觉";
    room.classList.toggle("night", !!s.sleep);
    pet.hidden = $("shadow").hidden = s.away;
    $("note").hidden = !s.away;
  }
  let greeted = "",
    lastSnowLine = -1;
  function updateWeather() {
    const sky = $("sky"),
      flakes = $("flurries");
    sky.classList.toggle("snow", !!s.snow);
    if (!s.snow) {
      lastSnowLine = -1;
      return;
    }
    if (flakes.childElementCount) return;
    for (let i = 0; i < 82; i++) {
      const f = document.createElement("i"),
        r = i % 7 === 0 ? 3 : 2 + Math.floor(Math.random() * 4);
      f.style.cssText =
        "left:" +
        Math.random() * 100 +
        "%;--y:" +
        Math.random() * 90 +
        "%;--r:" +
        r +
        "px;--o:" +
        (Math.random() * 0.5 + 0.42) +
        ";--d:" +
        (12 - r + Math.random() * 4) +
        "s;--delay:-" +
        Math.random() * 17 +
        "s;--x:" +
        (Math.random() * 60 - 30) +
        "px";
      flakes.append(f);
    }
  }
  function idle(arrival = false, allowNotice = false) {
    active = false;
    pose();
    const st = state(s),
      hello = greeting(s, Date.now());
    const notice =
      allowNotice && !document.hidden && !book.open && !dialog.open
        ? store.dispatch("notice")
        : "";
    if (notice) {
      say(talk(notice));
      clearTimeout(timer);
      timer = setTimeout(() => idle(), 4200);
      return;
    }
    let msg = talk(s.sleep || s.away ? st : st === "开心" ? "开心" : "悠闲");
    if (!s.sleep && !s.away && !["虚弱", "生气"].includes(st)) {
      if (s.snow && lastSnowLine === -1) {
        lastSnowLine = 0;
        msg = snowWords[0];
      } else if (hello && hello !== greeted) {
        greeted = hello;
        msg = hello;
      } else if (s.snow && Math.random() < 0.35) {
        lastSnowLine = (lastSnowLine + 1 + Math.floor(Math.random() * 2)) % 3;
        msg = snowWords[lastSnowLine];
      } else if (arrival) msg = talk("wake");
    }
    say(msg);
  }
  function tick(force = false, interacting = false) {
    const now = Date.now(),
      sleeping = s.sleep,
      last = s.last;
    store.dispatch("tick", null, now);
    skyTime();
    const hello = greeting(s, now),
      shown = $("thought").textContent;
    if (hello !== greeted) greeted = "";
    if (force || last !== s.last || sleeping !== s.sleep) {
      if (force) render();
      if (!interacting && (force || (!active && !holding))) {
        clearTimeout(timer);
        idle(!!sleeping && !s.sleep && now - sleeping < 3600000, true);
      }
    } else if (
      (salutations.includes(shown) && shown !== hello) ||
      (!s.snow && snowWords.includes(shown))
    ) {
      idle();
    }
  }

  function sparkle(a, x, y) {
    let el = document.createElement("div");
    el.className = "fx";
    el.innerHTML = s.sleep
      ? "z Z"
      : icon(
          a === "bath"
            ? "clean"
            : ["feed", "med", "play"].includes(a)
              ? a
              : "mood",
        );
    el.style.left = x + "%";
    el.style.top = y + "%";
    room.append(el);
    el.animate(
      [
        { opacity: 0, transform: "scale(.3)" },
        { opacity: 1, offset: 0.28, transform: "translateY(-18px) scale(1)" },
        {
          opacity: 0,
          transform:
            "translate(" +
            pick([-16, 16]) +
            "px,-72px) scale(.62) rotate(15deg)",
        },
      ],
      { duration: 1450, easing: "ease-out" },
    ).onfinish = () => el.remove();
  }
  function doIt(a) {
    tick(false, true);
    let old = { ...s },
      msg = store.dispatch("action", a),
      st = state(s);
    chime(a);
    active = true;
    clearTimeout(timer);
    pose(a);
    let bad = ["生气", "虚弱", "出走中", "饿肚子", "脏兮兮"].includes(st);
    say(talk(msg));
    if (a === "feed" && s.food > old.food)
      $("snack").animate(
        [
          { opacity: 0, transform: "translateY(22px)" },
          { opacity: 1, offset: 0.2 },
          {
            opacity: 1,
            transform: "translateY(-10px) scale(.92)",
            offset: 0.75,
          },
          { opacity: 0, transform: "translateY(-17px) scale(.25)" },
        ],
        { duration: 1100 },
      );
    let high = a === "play" && !bad && !s.sleep;
    if (high || a === "pet") bounceEars(high);
    pet.animate(
      [
        "scale(1)",
        "scale(1.05,.93)",
        "translateY(" +
          (high ? -Math.min(25, room.clientHeight * 0.052) : -5) +
          "px) rotate(-4deg)",
        "rotate(3deg)",
        "scale(1)",
      ].map((transform) => ({ transform })),
      { duration: high ? 1040 : 780, easing: "ease-in-out" },
    );
    if (!s.away && (!bad || a === "med" || a === "pet"))
      for (let i = 0; i < 3; i++)
        setTimeout(
          () =>
            sparkle(
              a,
              i % 2 ? 69 : 24 + Math.random() * 6,
              45 + Math.random() * 24,
            ),
          i * 180,
        );
    timer = setTimeout(idle, 3600);
  }
  hold(pet);
  $("note").onclick = () => doIt("home");

  $("audioBtn").onclick = () => {
    store.dispatch("sound");
    if (!s.sound) mute();
    else chime();
  };
  setupSettings({
    $,
    dialog,
    tick,
    say,
    store,
    repo,
    status,
    replace: (next) => {
      store.dispatch("replace", next);
      tick(true);
      status();
    },
  });
  tick(true);
  pet.className = state(s) === "开心" ? "" : pet.className;
  setInterval(tick, 1000);
  setInterval(() => {
    if (!holding && !active && !document.hidden) {
      pose();
      if (s.sleep) sparkle("sleep", 67, 37);
    }
  }, 5400);
  setInterval(() => {
    if (!holding && !active && !document.hidden) idle(false, true);
  }, 22000);
  async function check() {
    if (location.protocol === "file:" || document.hidden) return;
    try {
      let r = await fetch("version.json", { cache: "no-store" });
      if (r.ok && (await r.json()).build > build) $("update").hidden = false;
    } catch {}
  }
  $("update").onclick = () => {
    if (canReload()) location.reload();
  };
  setInterval(check, 120000);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      tick();
      check();
    }
  });
}

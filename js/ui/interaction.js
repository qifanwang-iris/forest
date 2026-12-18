export function earMotion($) {
  let earFrame = 0;
  return function bounceEars(jump = false) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const h = $("head");
    if (!h) return;
    cancelAnimationFrame(earFrame);
    const start = performance.now(),
      strength = jump ? 1 : 0.73;
    function spring(ms) {
      if (ms < 0 || ms > 495) return 0;
      let u = ms / 495;
      return strength * Math.sin(u * 3.6 * Math.PI) * (1 - u) ** 1.6;
    }
    function frame(now) {
      const t = now - start;
      const flex = (m) =>
        jump
          ? -0.65 * spring(m - 116) + spring(m - 405) - 0.75 * spring(m - 735)
          : spring(m);
      const l = flex(t),
        r = flex(t - 44);
      h.setAttribute(
        "d",
        "M18 111Q15 78 34 54C" +
          [14 - 3 * l, 29 - 6 * l, 50 - 3 * l, 3 - 9 * l, 65, 25 - 3 * l].join(
            " ",
          ) +
          "Q69 30 69 37Q99 32 129 37C" +
          [132 + 2 * r, 4 - 9 * r, 184 + 4 * r, 17 - 6 * r, 166, 52].join(" ") +
          "Q186 79 182 110C211 153 162 175 101 175S-10 154 18 111Z",
      );
      if (t < (jump ? 1280 : 550) && h.isConnected)
        earFrame = requestAnimationFrame(frame);
    }
    earFrame = requestAnimationFrame(frame);
  };
}
export function bindHold({
  el,
  pick,
  holdingNow,
  setHolding,
  stopTimer,
  doIt,
  pet,
  room,
  store,
  chime,
  bounceEars,
  sparkle,
  pose,
  idle,
}) {
  let pulse = null,
    origin = null;
  function end() {
    if (!pulse) return;
    clearTimeout(pulse);
    pulse = null;
    setHolding(false);
    stopTimer(1700);
  }
  el.style.touchAction = "none";
  el.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0 || holdingNow()) return;
    el.setPointerCapture(e.pointerId);
    origin = e;
    doIt("pet");
    if (store.getState().away) return;
    setHolding(true);
    stopTimer();
    let beat = 0;
    const repeat = () => {
      if (store.getState().away || document.hidden) return end();
      chime("pet");
      if (beat % 2 === 0) bounceEars();
      let r = room.getBoundingClientRect();
      sparkle(
        "pet",
        el === pet
          ? Math.min(
              92,
              Math.max(1, ((origin.clientX - r.left) * 100) / r.width),
            )
          : pick([28, 61]),
        el === pet
          ? Math.min(
              86,
              Math.max(25, ((origin.clientY - r.top) * 100) / r.height),
            )
          : 50,
      );
      if (Math.random() < 0.38) pose("pet");
      pulse = setTimeout(repeat, [450, 365, 560, 395][beat++ % 4]);
    };
    pulse = setTimeout(repeat, 370);
  };
  el.onpointermove = (e) => {
    if (pulse) origin = e;
  };
  el.onlostpointercapture = el.onpointerup = el.onpointercancel = end;
  el.onclick = (e) => {
    if (!e.detail && !e.pointerType) doIt("pet");
  };
  window.addEventListener("blur", end);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) end();
  });
}

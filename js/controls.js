// Keyboard and touch inputs.

function press(key, repeat = false) {
  if (key === "p" || key === "P" || key === "Escape") {
    if (!repeat) togglePause();
    return;
  }
  if (state !== "running") return;
  if (key === "ArrowLeft" && !repeat) lane = Math.max(0, lane - 1);
  if (key === "ArrowRight" && !repeat) lane = Math.min(2, lane + 1);
  if (key === "ArrowUp" || key === "ArrowDown") held.add(key);
}
window.addEventListener("keydown", (e) => {
  if (
    [
      "ArrowLeft",
      "ArrowRight",
      "ArrowUp",
      "ArrowDown",
      " ",
      "Escape",
      "p",
      "P",
    ].includes(e.key)
  ) {
    e.preventDefault();
    if (e.key === " " && state !== "running" && !e.repeat) {
      $("start").click();
      return;
    }
    press(e.key, e.repeat);
  }
});
window.addEventListener("keyup", (e) => held.delete(e.key));
window.addEventListener("blur", () => {
  held.clear();
  if (state === "running") togglePause();
});
document.querySelectorAll("[data-key]").forEach((b) => {
  b.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    b.setPointerCapture(e.pointerId);
    press(b.dataset.key);
  });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach((ev) =>
    b.addEventListener(ev, () => held.delete(b.dataset.key)),
  );
});
$("start").onclick = () => (state === "paused" ? togglePause() : begin());
$("pause").onclick = togglePause;

// HUD, start, pause and collision results.

function hud() {
  $("dist").innerHTML = Math.floor(distance) + " <small>m</small>";
  $("speed").innerHTML = Math.round(speed) + " <small>km/h</small>";
  $("speedbar").style.width = (speed / 120) * 100 + "%";
  $("laneNo").textContent = lane + 1;
  [...$("lane").children].forEach((x, i) =>
    x.classList.toggle("active", i === lane),
  );
  $("best").textContent = "BEST DISTANCE · " + Math.floor(best) + " m";
}
function show(title, msg, btn, eyebrow) {
  $("heading").innerHTML = title;
  $("message").textContent = msg;
  $("start").textContent = btn;
  $("eyebrow").textContent = eyebrow;
  $("overlay").classList.remove("hidden");
  hud();
}
function begin() {
  lane = 1;
  steer = 1;
  speed = 60;
  distance = 0;
  travel = 0;
  spawn = 1.0;
  obstacles = [];
  held.clear();
  state = "running";
  $("overlay").classList.add("hidden");
  hud();
}
function togglePause() {
  if (state === "running") {
    state = "paused";
    held.clear();
    show(
      "Paused",
      "Take a moment. Your forest run is waiting.",
      "Resume drive",
      "DRIVE PAUSED",
    );
  } else if (state === "paused") {
    state = "running";
    $("overlay").classList.add("hidden");
  }
}
function crash() {
  state = "over";
  held.clear();
  if (distance > best) {
    best = Math.floor(distance);
    try {
      localStorage.setItem("forest-shift-best", best);
    } catch {}
  }
  show(
    "Drive<br>ended",
    "You covered " +
      Math.floor(distance) +
      " m. Try another run and beat your best distance.",
    "Drive again",
    "OBSTACLE HIT",
  );
}

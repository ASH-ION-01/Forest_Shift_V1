// Shared game state, constants, and canvas resizing.

const c = document.querySelector("#game"),
  g = c.getContext("2d"),
  $ = (id) => document.getElementById(id);

let W,
  H,
  DPR,
  horizon,
  roadW,
  state = "ready",
  lane = 1,
  steer = 1,
  speed = 60,
  distance = 0,
  travel = 0,
  last = 0,
  spawn = 0,
  obstacles = [],
  held = new Set(),
  best = 0;

try {
  best = Number(localStorage.getItem("forest-shift-best")) || 0;
} catch {}
const MAXZ = 780,
  CARZ = 34;
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const ease = (x) => x * x;

function resize() {
  DPR = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth;
  H = innerHeight;
  c.width = W * DPR;
  c.height = H * DPR;
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  horizon = H * 0.37;
  roadW = Math.min(W * 0.45, H * 0.68);
  if (W < 600) roadW = W * 0.48;
}
window.addEventListener("resize", resize);
resize();

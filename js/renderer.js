// Canvas projection, trees, road, obstacles, and car rendering.

function poly(points, fill) {
  g.fillStyle = fill;
  g.beginPath();
  points.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)));
  g.closePath();
  g.fill();
}
function line(x1, y1, x2, y2, col, weight = 1) {
  g.strokeStyle = col;
  g.lineWidth = weight;
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2, y2);
  g.stroke();
}
function ellipse(x, y, rx, ry, col) {
  g.fillStyle = col;
  g.beginPath();
  g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, Math.PI * 2);
  g.fill();
}
function project(z) {
  let p = clamp(1 - z / MAXZ, 0, 1);
  let k = 0.035 + 0.965 * p * p;
  return { x: W / 2, y: horizon + (H - horizon) * p * p, w: roadW * k, k };
}
function roadPoint(z, l) {
  const p = project(z);
  return [p.x + ((l - 1) * p.w * 2) / 3, p.y, p.k];
}
const trees = [];
for (let z = 0; z < MAXZ + 120; z += 20) {
  for (let side of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      trees.push({
        z: z + rand(0, 19),
        side,
        offset: 1.08 + j * 0.57 + rand(0, 0.45),
        height: rand(0.65, 1.35),
        kind: Math.random(),
        shade: Math.floor(rand(0, 3)),
      });
    }
  }
}
function tree(x, y, s, t) {
  const h = H * 0.42 * s * t.height,
    w = h * 0.39;
  const tones = [
    ["#244937", "#285941", "#417152"],
    ["#173d32", "#235445", "#32684a"],
    ["#294d3a", "#32634b", "#4c7954"],
  ][t.shade];
  g.fillStyle = "#4b4435";
  g.fillRect(x - w * 0.06, y - h * 0.65, w * 0.12, h * 0.65);
  for (let j = 0; j < 3; j++) {
    let top = y - h * (1 - j * 0.22),
      bottom = y - h * (0.28 - j * 0.105),
      width = w * (0.55 + j * 0.25);
    poly(
      [
        [x, top],
        [x - width, bottom],
        [x + width, bottom],
      ],
      tones[j],
    );
    poly(
      [
        [x, top],
        [x, bottom],
        [x + width, bottom],
      ],
      "rgba(9,28,24,.22)",
    );
  }
}
function backdrop() {
  let sky = g.createLinearGradient(0, 0, 0, horizon + 90);
  sky.addColorStop(0, "#8fae9f");
  sky.addColorStop(0.7, "#d6dcb1");
  sky.addColorStop(1, "#b7c5a6");
  g.fillStyle = sky;
  g.fillRect(0, 0, W, H);
  let sun = g.createRadialGradient(
    W * 0.68,
    H * 0.19,
    0,
    W * 0.68,
    H * 0.19,
    H * 0.27,
  );
  sun.addColorStop(0, "#fff9c0c0");
  sun.addColorStop(1, "#ffffcc00");
  g.fillStyle = sun;
  g.fillRect(0, 0, W, horizon + H * 0.1);
  for (let layer = 0; layer < 3; layer++) {
    let pts = [[0, horizon + 50]];
    for (let i = 0; i <= 30; i++) {
      let x = (W * i) / 30;
      let y =
        horizon -
        (Math.sin(i * 0.82 + layer * 2) ** 2 * 0.06 +
          Math.cos(i * 0.39 + layer) ** 2 * 0.05 +
          0.03 * layer) *
          H;
      pts.push([x, y]);
    }
    pts.push([W, horizon + 50]);
    poly(pts, ["#8ca997", "#6f9380", "#4f7966"][layer]);
  }
  let grass = g.createLinearGradient(0, horizon, 0, H);
  grass.addColorStop(0, "#688a60");
  grass.addColorStop(1, "#283e2e");
  g.fillStyle = grass;
  g.fillRect(0, horizon, W, H - horizon);
  let a = project(MAXZ),
    b = project(0);
  poly(
    [
      [a.x - a.w * 1.12, a.y],
      [a.x + a.w * 1.12, a.y],
      [b.x + b.w * 1.12, b.y],
      [b.x - b.w * 1.12, b.y],
    ],
    "#b1a784",
  );
  poly(
    [
      [a.x - a.w, a.y],
      [a.x + a.w, a.y],
      [b.x + b.w, b.y],
      [b.x - b.w, b.y],
    ],
    "#454e4c",
  );
  for (let side of [-1, 1]) {
    poly(
      [
        [a.x + a.w * side * 0.95, a.y],
        [a.x + a.w * side, a.y],
        [b.x + b.w * side, b.y],
        [b.x + b.w * side * 0.95, b.y],
      ],
      "#c4c2a0",
    );
  }
  for (let z = -(travel % 105); z < MAXZ; z += 105) {
    let p1 = project(Math.max(0, z)),
      p2 = project(Math.min(MAXZ, z + 45));
    for (let side of [-1, 1]) {
      let x1 = p1.x + (side * p1.w) / 3,
        x2 = p2.x + (side * p2.w) / 3;
      poly(
        [
          [x1 - p1.k * 3, p1.y],
          [x1 + p1.k * 3, p1.y],
          [x2 + p2.k * 3, p2.y],
          [x2 - p2.k * 3, p2.y],
        ],
        "#d9dbc8",
      );
    }
  }
  let sorted = trees
    .map((t) => ({
      t,
      z: (((t.z - travel) % (MAXZ + 120)) + (MAXZ + 120)) % (MAXZ + 120),
    }))
    .filter((o) => o.z < MAXZ)
    .sort((a, b) => b.z - a.z);
  for (let o of sorted) {
    let p = project(o.z),
      x = p.x + o.t.side * p.w * o.t.offset;
    if (x > -H * 0.5 && x < W + H * 0.5) tree(x, p.y, p.k, o.t);
  }
}
function obstacle(o) {
  let [x, y, k] = roadPoint(o.z, o.lane),
    u = roadW * 0.24 * k;
  ellipse(x, y, u * 1.12, u * 0.3, "#14242078");
  if (o.type === 0) {
    poly(
      [
        [x - u, y],
        [x - u * 0.85, y - u * 0.48],
        [x - u * 0.3, y - u * 0.88],
        [x + u * 0.36, y - u * 0.72],
        [x + u, y - u * 0.22],
        [x + u * 0.7, y],
      ],
      "#686e66",
    );
    poly(
      [
        [x - u * 0.85, y - u * 0.48],
        [x - u * 0.3, y - u * 0.88],
        [x + u * 0.36, y - u * 0.72],
        [x + u * 0.16, y - u * 0.32],
        [x - u * 0.4, y - u * 0.27],
      ],
      "#a6aca0",
    );
    poly(
      [
        [x + u * 0.36, y - u * 0.72],
        [x + u, y - u * 0.22],
        [x + u * 0.7, y],
        [x + u * 0.16, y - u * 0.32],
      ],
      "#454b46",
    );
  } else if (o.type === 1) {
    g.fillStyle = "#68442b";
    g.fillRect(x - u, y - u * 0.48, u * 2, u * 0.45);
    g.fillStyle = "#a77545";
    g.fillRect(x - u, y - u * 0.48, u * 2, u * 0.11);
    ellipse(x + u, y - u * 0.25, u * 0.25, u * 0.24, "#dbad70");
    ellipse(x + u, y - u * 0.25, u * 0.16, u * 0.16, "#9c6b40");
    ellipse(x + u, y - u * 0.25, u * 0.085, u * 0.085, "#d5a875");
    for (let i = 0; i < 4; i++)
      line(
        x - u + i * u * 0.42,
        y - u * 0.4,
        x - u + i * u * 0.42 + u * 0.3,
        y - u * 0.2,
        "#48331d",
        Math.max(1, k * 2),
      );
  } else {
    g.fillStyle = "#262d29";
    g.fillRect(x - u * 0.8, y - u * 0.65, u * 0.18, u * 0.65);
    g.fillRect(x + u * 0.62, y - u * 0.65, u * 0.18, u * 0.65);
    poly(
      [
        [x - u, y - u * 0.35],
        [x + u, y - u * 0.35],
        [x + u, y - u * 0.83],
        [x - u, y - u * 0.83],
      ],
      "#e7ad43",
    );
    for (let i = 0; i < 4; i++) {
      let a = x - u + i * u * 0.5;
      poly(
        [
          [a, y - u * 0.35],
          [a + u * 0.23, y - u * 0.35],
          [a + u * 0.5, y - u * 0.83],
          [a + u * 0.27, y - u * 0.83],
        ],
        "#433c28",
      );
    }
  }
}
function car() {
  const [x, y, k] = roadPoint(CARZ, steer);
  let u = Math.min(roadW * 0.24, H * 0.115) * k;
  g.save();
  g.translate(x, y - u * 0.18);
  ellipse(0, u * 0.1, u * 1.13, u * 0.32, "#0a1b16a0");
  g.fillStyle = "#182220";
  g.fillRect(-u * 1.04, -u * 0.65, u * 0.3, u * 0.79);
  g.fillRect(u * 0.74, -u * 0.65, u * 0.3, u * 0.79);
  poly(
    [
      [-u, -u * 0.12],
      [-u, -u * 0.79],
      [-u * 0.7, -u * 1.38],
      [u * 0.7, -u * 1.38],
      [u, -u * 0.79],
      [u, -u * 0.12],
    ],
    "#a63d28",
  );
  poly(
    [
      [-u, -u * 0.79],
      [-u * 0.7, -u * 1.38],
      [u * 0.7, -u * 1.38],
      [u, -u * 0.79],
    ],
    "#d67543",
  );
  poly(
    [
      [-u * 0.64, -u * 1.25],
      [u * 0.64, -u * 1.25],
      [u * 0.8, -u * 0.84],
      [-u * 0.8, -u * 0.84],
    ],
    "#243b39",
  );
  poly(
    [
      [-u * 0.64, -u * 1.25],
      [-u * 0.15, -u * 1.25],
      [-u * 0.48, -u * 0.84],
      [-u * 0.8, -u * 0.84],
    ],
    "#55746a",
  );
  g.fillStyle = "#e59653";
  g.fillRect(-u * 0.88, -u * 0.75, u * 1.76, u * 0.13);
  g.fillStyle = "#f85136";
  g.fillRect(-u * 0.83, -u * 0.55, u * 0.51, u * 0.18);
  g.fillRect(u * 0.32, -u * 0.55, u * 0.51, u * 0.18);
  g.fillStyle = "#ffb35e";
  g.fillRect(-u * 0.83, -u * 0.55, u * 0.51, u * 0.05);
  g.fillRect(u * 0.32, -u * 0.55, u * 0.51, u * 0.05);
  g.fillStyle = "#202c29";
  g.fillRect(-u * 0.86, -u * 0.28, u * 1.72, u * 0.2);
  g.fillStyle = "#dad7aa";
  g.fillRect(-u * 0.23, -u * 0.31, u * 0.46, u * 0.15);
  g.fillStyle = "#252e2b";
  g.font = "bold " + Math.max(5, u * 0.09) + "px system-ui";
  g.textAlign = "center";
  g.fillText("FST 01", 0, -u * 0.2);
  g.restore();
}
function render() {
  backdrop();
  obstacles
    .slice()
    .sort((a, b) => b.z - a.z)
    .forEach(obstacle);
  car();
  let v = g.createRadialGradient(
    W / 2,
    H * 0.5,
    H * 0.25,
    W / 2,
    H * 0.5,
    Math.max(W, H) * 0.75,
  );
  v.addColorStop(0, "#0000");
  v.addColorStop(1, "#06181261");
  g.fillStyle = v;
  g.fillRect(0, 0, W, H);
}

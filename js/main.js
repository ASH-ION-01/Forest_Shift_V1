// Frame updates, obstacle spawning and collisions.

function step(t) {
  let dt = Math.min((t - last) / 1000, 0.05) || 0;
  last = t;
  if (state === "running") {
    if (held.has("ArrowUp")) speed += 35 * dt;
    if (held.has("ArrowDown")) speed -= 48 * dt;
    speed = clamp(speed, 25, 120);
    let dz = speed * 2.25 * dt;
    distance += (speed / 3.6) * dt;
    travel += dz;
    steer += (lane - steer) * Math.min(1, dt * 12);
    spawn -= dt;
    if (spawn <= 0) {
      let l = Math.floor(Math.random() * 3);
      obstacles.push({
        z: MAXZ - 12,
        lane: l,
        type: Math.floor(Math.random() * 3),
      });
      if (distance > 230 && Math.random() < 0.35) {
        obstacles.push({
          z: MAXZ - 12,
          lane: (l + 1 + Math.floor(Math.random() * 2)) % 3,
          type: Math.floor(Math.random() * 3),
        });
      }
      spawn = Math.max(0.72, 1.55 - distance / 2200) * rand(0.9, 1.2);
    }
    for (let o of obstacles) {
      let prev = o.z;
      o.z -= dz;
      if (
        prev > CARZ - 18 &&
        o.z < CARZ + 24 &&
        Math.abs(o.lane - steer) < 0.6
      ) {
        crash();
        break;
      }
    }
    obstacles = obstacles.filter((o) => o.z > 0);
    hud();
  }
  render();
  requestAnimationFrame(step);
}
hud();
requestAnimationFrame(step);

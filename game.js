// Hero mini-game: the Pixel Lessons mascot runs through a pixel city. Space / tap to jump.
// Drawn on a low-res buffer (one "cell" = several screen pixels) and scaled up with smoothing off.
(() => {
  const canvas = document.getElementById("game");
  if (!canvas) return;
  const hero = canvas.closest(".hero");
  const ctx = canvas.getContext("2d");
  const buf = document.createElement("canvas");
  const b = buf.getContext("2d");
  const C = { ink: "#0A0A0B", g1: "#141417", g2: "#1E1E23", g3: "#2A2A30", steel: "#8A8A93", lime: "#CCFF00", lime2: "#E6FF3D", limeD: "#9ec400", mint: "#3DFFB4", mintD: "#22b37e", spark: "#D97757", sparkL: "#F2A27F", sparkD: "#B05A3E", white: "#FFFFFF", black: "#000000" };
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let PS = 6, W = 0, H = 0, GROUND = 0, dpr = 1;

  const rnd = (i, s = 1) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
  const rect = (x, y, w, h, c) => { b.fillStyle = c; b.fillRect(Math.round(x), Math.round(y), w, h); };

  function resize() {
    const r = hero.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    PS = r.width < 700 ? 5 : r.width < 1200 ? 6 : 7;
    canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
    canvas.style.width = r.width + "px"; canvas.style.height = r.height + "px";
    W = Math.ceil(r.width / PS); H = Math.ceil(r.height / PS);
    buf.width = W; buf.height = H;
    GROUND = H - 16;
  }

  // ---- world state ----
  const S = { t: 0, x: 0, speed: 38, vy: 0, y: 0, air: false, score: 0, coins: 0, items: [], parts: [], lastInput: -99, hurt: 0, nextSpawn: 2 };
  const heroX = () => Math.round(W * (W > 160 ? 0.62 : 0.5));
  const scoreEl = document.getElementById("score"), coinEl = document.getElementById("coins");
  const hud = () => { if (scoreEl) scoreEl.textContent = String(S.score).padStart(6, "0"); if (coinEl) coinEl.textContent = "×" + String(S.coins).padStart(2, "0"); };

  function jump(user) {
    if (S.air) return;
    S.vy = 84; S.air = true;
    if (user) S.lastInput = S.t;
    burst(heroX(), GROUND, C.steel, 5, 18);
  }
  function burst(x, y, c, n, sp) { for (let i = 0; i < n; i++) { const a = -Math.PI * (0.1 + 0.8 * Math.random()); S.parts.push({ x, y, vx: Math.cos(a) * sp * (0.5 + Math.random()), vy: Math.sin(a) * sp * (0.5 + Math.random()), life: 0.5 + Math.random() * 0.3, c }); } }

  function spawn() {
    const r = Math.random();
    const x = S.x + W + 10;
    if (r < 0.45) { // a row of coins, sometimes up in the air
      const high = Math.random() < 0.5, n = 3 + Math.floor(Math.random() * 3);
      for (let i = 0; i < n; i++) S.items.push({ k: "coin", x: x + i * 7, y: GROUND - (high ? 18 + Math.sin((i / (n - 1)) * Math.PI) * 6 : 6) });
    } else if (r < 0.8) S.items.push({ k: "bug", x, y: GROUND, dir: -1 });
    else S.items.push({ k: "block", x, y: GROUND - 36, hit: false });
    S.nextSpawn = S.t + 1.2 + Math.random() * 1.4;
  }

  // ---- drawing helpers ----
  function skyline(par, seed, base, col, win, hMin, hMax) {
    const off = (S.x * par) % 400;
    let bx = -off - 60, i = Math.floor((S.x * par) / 400) * 40;
    while (bx < W + 60) {
      const bw = 10 + Math.floor(rnd(i, seed) * 14), bh = hMin + Math.floor(rnd(i, seed + 1) * (hMax - hMin));
      rect(bx, base - bh, bw, bh, col);
      if (win) for (let yy = base - bh + 3; yy < base - 3; yy += 4) for (let xx = bx + 2; xx < bx + bw - 2; xx += 3) {
        const on = rnd(xx * 3 + yy * 7 + i, seed + 2) > 0.72; if (on) rect(xx, yy, 1, 2, rnd(xx + yy, 9) > 0.8 ? C.lime : "#3a3f2a");
      }
      bx += bw + 2; i++;
    }
  }
  function mascot(cx, feet, f, air, hurt) {
    if (hurt > 0 && Math.floor(S.t * 20) % 2) return;
    // legs
    const s = air ? 0 : (f % 2 ? 1 : -1);
    rect(cx - 3, feet - 5, 2, 4 + (s > 0 ? 0 : -1), C.g3); rect(cx + 1, feet - 5, 2, 4 + (s > 0 ? -1 : 0), C.g3);
    rect(cx - 4 + (air ? -1 : s), feet - 1, 3, 1, C.steel); rect(cx + 1 + (air ? 1 : -s), feet - 1, 3, 1, C.steel);
    // hoodie
    rect(cx - 4, feet - 11, 8, 7, C.black); rect(cx - 3, feet - 11, 6, 6, C.lime); rect(cx + 1, feet - 11, 2, 6, C.limeD); rect(cx - 1, feet - 8, 2, 1, C.black);
    // arms
    if (air) { rect(cx - 6, feet - 15, 2, 4, C.lime); rect(cx + 4, feet - 15, 2, 4, C.lime); }
    else { rect(cx - 5, feet - 10 + (s > 0 ? 1 : 0), 2, 3, C.lime); rect(cx + 3, feet - 10 + (s > 0 ? 0 : 1), 2, 3, C.lime); }
    // spark head: 8 rays + core, with an ink outline
    const hx = cx, hy = feet - 18, R = 7.2, spin = 0;
    const segD = (px, py, ax, ay) => { const t = Math.max(0, Math.min(1, (px * ax + py * ay) / (ax * ax + ay * ay))); return Math.hypot(px - ax * t, py - ay * t); };
    const inHead = (dx, dy, pad) => {
      if (Math.hypot(dx, dy) < 4.0 + pad) return true;
      for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4 + spin; if (segD(dx, dy, Math.cos(a) * R, Math.sin(a) * R) < 1.45 + pad) return true; }
      return false;
    };
    for (let dy = -9; dy <= 9; dy++) for (let dx = -9; dx <= 9; dx++) {
      if (inHead(dx, dy, 0)) rect(hx + dx, hy + dy, 1, 1, dx + dy < -4 ? C.sparkL : dx + dy > 4 ? C.sparkD : C.spark);
      else if (inHead(dx, dy, 1)) rect(hx + dx, hy + dy, 1, 1, C.black);
    }
    // eyes: white with a dark pupil
    rect(hx - 3, hy - 2, 2, 2, C.white); rect(hx + 1, hy - 2, 2, 2, C.white); rect(hx - 2, hy - 1, 1, 1, C.black); rect(hx + 2, hy - 1, 1, 1, C.black);
    if (hurt > 0 || air) rect(hx - 1, hy + 1, 2, 2, C.black); else { rect(hx - 1, hy + 2, 2, 1, C.black); rect(hx - 2, hy + 1, 1, 1, C.black); rect(hx + 1, hy + 1, 1, 1, C.black); }
  }
  function coin(x, y) { const w = [3, 2, 1, 2][Math.floor(S.t * 8) % 4]; rect(x - Math.floor(w / 2) - 1, y - 3, w + 2, 6, C.black); rect(x - Math.floor(w / 2), y - 2, w, 4, C.lime); if (w > 1) rect(x - Math.floor(w / 2), y - 2, 1, 2, C.white); }
  function bug(x, y, f) {
    for (let i = 0; i < 3; i++) { rect(x - 5 + i * 3, y - 1 + (f % 2 && i % 2 ? -1 : 0), 1, 1, C.black); }
    for (let dy = -4; dy <= 0; dy++) for (let dx = -4; dx <= 4; dx++) if ((dx * dx) / 20 + (dy * dy) / 12 < 1) rect(x + dx, y - 2 + dy, 1, 1, dy < -2 ? "#9fffe0" : dx > 1 ? C.mintD : C.mint);
    rect(x - 2, y - 4, 1, 1, C.white); rect(x + 1, y - 4, 1, 1, C.white); rect(x - 2, y - 7, 1, 2, C.black); rect(x + 2, y - 7, 1, 2, C.black);
  }
  function block(x, y, hit) { rect(x - 4, y - 4, 9, 9, C.black); rect(x - 3, y - 3, 7, 7, hit ? C.g3 : C.lime); if (!hit) { rect(x - 3, y - 3, 7, 1, C.lime2); rect(x - 1, y - 1, 3, 3, C.ink); rect(x, y - 2, 1, 1, C.ink); } }

  // ---- loop ----
  let last = performance.now(), running = true, raf = 0;
  function step(dt) {
    S.t += dt; S.x += S.speed * dt;
    S.score += Math.round(dt * 60);
    // physics
    if (S.air) { S.vy -= 240 * dt; S.y += S.vy * dt; if (S.y <= 0) { S.y = 0; S.vy = 0; S.air = false; burst(heroX(), GROUND, C.steel, 4, 14); } }
    if (S.hurt > 0) S.hurt -= dt;
    if (S.t > S.nextSpawn) spawn();
    const hx = heroX(), feet = GROUND - S.y, demo = S.t - S.lastInput > 4;
    for (const it of S.items) {
      const sx = it.x - S.x;
      if (it.k === "bug") { it.x -= 8 * dt; if (demo && !S.air && sx - hx > 6 && sx - hx < 14) jump(false); }
      if (it.k === "block" && demo && !S.air && sx - hx > 3 && sx - hx < 9 && Math.random() < 0.5) jump(false);
      if (it.k === "coin" && !it.got && Math.abs(sx - hx) < 4 && Math.abs(it.y - (feet - 10)) < 12) { it.got = true; S.coins = (S.coins + 1) % 100; S.score += 100; burst(sx, it.y, C.lime, 6, 22); }
      if (it.k === "bug" && !it.dead && Math.abs(sx - hx) < 5) {
        if (S.air && S.vy < 0 && feet > it.y - 8) { it.dead = true; S.vy = 60; S.score += 200; burst(sx, it.y - 2, C.mint, 10, 26); }
        else if (!S.air && S.hurt <= 0) { S.hurt = 1; S.score = Math.max(0, S.score - 300); }
      }
      if (it.k === "block" && !it.hit && Math.abs(sx - hx) < 5 && S.air && S.vy > 0 && feet - 25 <= it.y + 5 && feet - 25 >= it.y - 3) { it.hit = true; S.vy = -10; S.items.push({ k: "coin", x: it.x, y: it.y - 9, pop: S.t }); S.score += 100; burst(sx, it.y - 4, C.lime2, 8, 20); }
    }
    for (const it of S.items) if (it.pop && S.t - it.pop < 0.4) it.y -= 30 * dt;
    S.items = S.items.filter((it) => it.x - S.x > -30 && !(it.k === "coin" && it.got) && !(it.k === "bug" && it.dead));
    for (const p of S.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 60 * dt; p.life -= dt; }
    S.parts = S.parts.filter((p) => p.life > 0);
  }
  function draw() {
    rect(0, 0, W, H, C.ink);
    for (let i = 0; i < 90; i++) { const sx = ((rnd(i, 3) * W * 1.5 - S.x * 0.05) % W + W) % W, sy = rnd(i, 4) * (GROUND - 30); if (rnd(i + Math.floor(S.t * 2), 5) > 0.15) rect(sx, sy, 1, 1, i % 9 === 0 ? C.lime : i % 7 === 0 ? C.mint : "#3b3b44"); }
    // moon
    const mx = Math.round(W * 0.82), my = Math.round(H * 0.2);
    for (let dy = -7; dy <= 7; dy++) for (let dx = -7; dx <= 7; dx++) if (dx * dx + dy * dy < 50) rect(mx + dx, my + dy, 1, 1, dx * dx + dy * dy < 30 ? C.lime : C.limeD);
    rect(mx - 3, my - 2, 2, 2, C.limeD); rect(mx + 2, my + 2, 2, 1, C.limeD);
    skyline(0.15, 11, GROUND, "#121216", true, 18, 52);
    skyline(0.45, 21, GROUND, C.g1, true, 10, 30);
    // ground: lime top + bricks
    rect(0, GROUND, W, 2, C.lime); rect(0, GROUND + 2, W, 1, C.limeD);
    const off = Math.floor(S.x) % 8;
    for (let y = GROUND + 3; y < H; y += 4) for (let x = -off - ((y / 4) % 2) * 4; x < W; x += 8) { rect(x, y, 7, 3, C.g2); }
    // items
    const fr = Math.floor(S.t * 8);
    for (const it of S.items) { const sx = it.x - S.x; if (it.k === "coin") coin(sx, it.y); else if (it.k === "bug") bug(sx, it.y, fr); else block(sx, it.y, it.hit); }
    for (const p of S.parts) rect(p.x, p.y, 1, 1, p.c);
    mascot(heroX(), GROUND - Math.round(S.y), fr, S.air, S.hurt);
    // blit
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(buf, 0, 0, W * PS * dpr, H * PS * dpr);
  }
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (running) { step(dt); draw(); hud(); }
    raf = requestAnimationFrame(loop);
  }

  resize();
  addEventListener("resize", resize);
  if (reduce) { step(0.016); draw(); return; }
  raf = requestAnimationFrame(loop);
  // pause when off screen or tab hidden
  new IntersectionObserver(([e]) => { running = e.isIntersecting; last = performance.now(); }, { threshold: 0.05 }).observe(hero);
  document.addEventListener("visibilitychange", () => { running = !document.hidden; last = performance.now(); });
  // input
  hero.addEventListener("pointerdown", (e) => { if (e.target.closest("a,button,input,kbd")) return; jump(true); });
  addEventListener("keydown", (e) => {
    if ((e.code === "Space" || e.code === "ArrowUp") && running && !e.target.closest("input,textarea,button,a,select,summary")) {
      const r = hero.getBoundingClientRect(); if (r.bottom < 80) return;
      e.preventDefault(); jump(true);
    }
  });
})();

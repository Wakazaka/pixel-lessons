// Hero mini-game: the Pixel Lessons mascot runs through a pixel city.
// Demo mode runs on its own; Space / tap starts a real game: 3 lives, chiptune music, game over after 3 hits.
// Drawn on a low-res buffer (one "cell" = several screen pixels) and scaled up with smoothing off.
(() => {
  const canvas = document.getElementById("game");
  if (!canvas) return;
  const hero = canvas.closest(".hero");
  const ctx = canvas.getContext("2d");
  const buf = document.createElement("canvas");
  const b = buf.getContext("2d");
  const C = { ink: "#0A0A0B", g1: "#141417", g2: "#1E1E23", g3: "#2A2A30", steel: "#8A8A93", lime: "#CCFF00", lime2: "#E6FF3D", limeD: "#9ec400", mint: "#3DFFB4", mintD: "#22b37e", spark: "#D97757", sparkL: "#F2A27F", sparkD: "#B05A3E", white: "#FFFFFF", black: "#000000", coral: "#FF6B5E" };
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let PS = 6, W = 0, H = 0, GROUND = 0, dpr = 1;
  const MAX_LIVES = 3;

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

  // =====================================================================
  //  Audio: an original chiptune loop + sound effects, all synthesised
  //  with Web Audio (no audio files). Starts on the first jump (browsers
  //  only allow sound after a tap or key press).
  // =====================================================================
  const Audio = (() => {
    let ac = null, master = null, musicBus = null, sfxBus = null, timer = 0, nextT = 0, step = 0, playing = false;
    let muted = false;
    try { muted = localStorage.getItem("pl-muted") === "1"; } catch (e) {}
    const BPM = 144, S16 = 60 / BPM / 4;
    const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
    // A minor: Am - F - C - G, 16 steps per bar. Lead / bass as MIDI notes (0 = rest).
    const LEAD = [
      69, 0, 72, 0, 76, 0, 72, 76, 81, 0, 79, 0, 76, 0, 72, 0,
      65, 0, 69, 0, 72, 0, 69, 72, 77, 0, 76, 0, 72, 0, 69, 0,
      67, 0, 72, 0, 76, 0, 72, 76, 79, 0, 76, 0, 72, 0, 76, 79,
      67, 0, 71, 0, 74, 0, 71, 74, 79, 0, 74, 0, 71, 74, 76, 0,
    ];
    const ROOT = [45, 41, 48, 43];
    const ensure = () => {
      if (ac) return true;
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
      ac = new AC();
      master = ac.createGain(); master.gain.value = muted ? 0 : 0.5; master.connect(ac.destination);
      musicBus = ac.createGain(); musicBus.gain.value = 0.32; musicBus.connect(master);
      sfxBus = ac.createGain(); sfxBus.gain.value = 0.55; sfxBus.connect(master);
      return true;
    };
    const tone = (type, f, t, dur, vol, bus, slideTo) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + 0.02);
    };
    let noiseBuf = null;
    const noise = (t, dur, vol, bus, hp = 6000) => {
      if (!noiseBuf) { noiseBuf = ac.createBuffer(1, ac.sampleRate * 0.5, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      s.buffer = noiseBuf; f.type = "highpass"; f.frequency.value = hp;
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(f); f.connect(g); g.connect(bus); s.start(t); s.stop(t + dur + 0.02);
    };
    const schedule = () => {
      while (nextT < ac.currentTime + 0.12) {
        const i = step % 64, bar = Math.floor(i / 16), s = i % 16;
        if (LEAD[i]) tone("square", hz(LEAD[i]), nextT, S16 * 1.6, 0.13, musicBus);
        if (s % 2 === 0) tone("triangle", hz(ROOT[bar] + (s % 8 === 4 ? 12 : 0)), nextT, S16 * 1.8, 0.32, musicBus);
        if (s % 4 === 2) noise(nextT, 0.04, 0.09, musicBus);
        if (s % 8 === 0) tone("sine", 120, nextT, 0.12, 0.5, musicBus, 40);
        if (s === 0) [0, 3, 7].forEach((n, k) => tone("square", hz(ROOT[bar] + 24 + n), nextT + k * 0.02, S16 * 3, 0.03, musicBus));
        nextT += S16; step++;
      }
    };
    return {
      get muted() { return muted; },
      start() {
        if (!ensure()) return; ac.resume();
        if (playing) return; playing = true; nextT = ac.currentTime + 0.06; step = 0;
        musicBus.gain.cancelScheduledValues(ac.currentTime); musicBus.gain.setValueAtTime(0.32, ac.currentTime);
        timer = setInterval(schedule, 25); schedule();
      },
      stop(fade = 0.3) {
        if (!ac || !playing) return; playing = false; clearInterval(timer);
        const t = ac.currentTime; musicBus.gain.cancelScheduledValues(t); musicBus.gain.setValueAtTime(musicBus.gain.value, t); musicBus.gain.linearRampToValueAtTime(0, t + fade);
      },
      pause() { if (ac && ac.state === "running") ac.suspend(); },
      resume() { if (ac && ac.state === "suspended") ac.resume(); },
      setMuted(m) { muted = m; try { localStorage.setItem("pl-muted", m ? "1" : "0"); } catch (e) {} if (ac) master.gain.setTargetAtTime(m ? 0 : 0.5, ac.currentTime, 0.05); },
      sfx(kind) {
        if (!ac || muted) return; const t = ac.currentTime;
        if (kind === "jump") tone("square", 330, t, 0.16, 0.12, sfxBus, 880);
        if (kind === "coin") { tone("square", hz(88), t, 0.06, 0.1, sfxBus); tone("square", hz(93), t + 0.06, 0.18, 0.1, sfxBus); }
        if (kind === "stomp") { tone("square", 520, t, 0.1, 0.12, sfxBus, 180); noise(t, 0.08, 0.15, sfxBus, 2000); }
        if (kind === "bonk") tone("triangle", 220, t, 0.12, 0.3, sfxBus, 330);
        if (kind === "hit") { tone("sawtooth", 200, t, 0.35, 0.16, sfxBus, 60); noise(t, 0.25, 0.25, sfxBus, 800); }
        if (kind === "over") [76, 72, 69, 64, 57].forEach((n, k) => tone("square", hz(n), t + k * 0.16, 0.2, 0.12, sfxBus));
        if (kind === "start") [69, 72, 76, 81].forEach((n, k) => tone("square", hz(n), t + k * 0.07, 0.1, 0.1, sfxBus));
      },
    };
  })();

  // ---- world state ----
  const fresh = () => ({ t: 0, x: 0, speed: 38, vy: 0, y: 0, air: false, score: 0, coins: 0, items: [], parts: [], hurt: 0, nextSpawn: 1.6, lives: MAX_LIVES, mode: "demo", playT: 0, overT: 0, deadY: 0, deadVy: 0 });
  let S = fresh();
  const heroX = () => Math.round(W * (W > 160 ? 0.62 : 0.5));
  const scoreEl = document.getElementById("score"), coinEl = document.getElementById("coins"), livesEl = document.getElementById("lives"), muteEl = document.getElementById("mute"), hintEl = document.querySelector(".hud .hint");
  let lastHud = "";
  const hud = () => {
    const key = S.score + "|" + S.coins + "|" + S.lives + "|" + S.mode;
    if (key === lastHud) return; lastHud = key;
    if (scoreEl) scoreEl.textContent = String(S.score).padStart(6, "0");
    if (coinEl) coinEl.textContent = "×" + String(S.coins).padStart(2, "0");
    if (livesEl) { livesEl.innerHTML = Array.from({ length: MAX_LIVES }, (_, i) => `<i class="${i < S.lives || S.mode === "demo" ? "on" : ""}"></i>`).join(""); livesEl.setAttribute("aria-label", `${S.mode === "demo" ? MAX_LIVES : S.lives} lives left`); }
    if (hintEl) hintEl.innerHTML = S.mode === "play" ? "Jump on the bugs · 3 hits and you're out" : S.mode === "over" ? "<kbd>SPACE</kbd> / tap to play again" : "<kbd>SPACE</kbd> / tap to play";
  };

  function startGame() {
    S = fresh(); S.mode = "play"; S.items = []; S.nextSpawn = 1.2;
    Audio.start(); Audio.sfx("start");
  }
  function jump(user) {
    if (S.mode === "over") { if (user && S.t - S.overT > 0.9) startGame(); return; }
    if (user && S.mode === "demo") { startGame(); }
    if (S.air) return;
    S.vy = 84; S.air = true;
    if (user) Audio.sfx("jump");
    burst(heroX(), GROUND, C.steel, 5, 18);
  }
  function burst(x, y, c, n, sp) { for (let i = 0; i < n; i++) { const a = -Math.PI * (0.1 + 0.8 * Math.random()); S.parts.push({ x, y, vx: Math.cos(a) * sp * (0.5 + Math.random()), vy: Math.sin(a) * sp * (0.5 + Math.random()), life: 0.5 + Math.random() * 0.3, c }); } }

  function spawn() {
    const r = Math.random(), play = S.mode === "play";
    const x = S.x + W + 10;
    if (r < (play ? 0.35 : 0.45)) { // a row of coins, sometimes up in the air
      const high = Math.random() < 0.5, n = 3 + Math.floor(Math.random() * 3);
      for (let i = 0; i < n; i++) S.items.push({ k: "coin", x: x + i * 7, y: GROUND - (high ? 18 + Math.sin((i / (n - 1)) * Math.PI) * 6 : 6) });
    } else if (r < 0.82) S.items.push({ k: "bug", x, y: GROUND });
    else S.items.push({ k: "block", x, y: GROUND - 36, hit: false });
    const gap = play ? Math.max(0.75, 1.3 - S.playT * 0.01) : 1.2;
    S.nextSpawn = S.t + gap + Math.random() * 1.1;
  }

  function hit() {
    S.lives--; S.hurt = 1.4; Audio.sfx("hit");
    burst(heroX(), GROUND - 12, C.coral, 14, 30);
    shake = 0.35;
    if (S.lives <= 0) { S.mode = "over"; S.overT = S.t; S.deadY = 0; S.deadVy = 70; Audio.stop(0.15); setTimeout(() => Audio.sfx("over"), 120); }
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
  function mascot(cx, feet, f, air, hurt, dead) {
    if (!dead && hurt > 0 && Math.floor(S.t * 20) % 2) return;
    const s = air || dead ? 0 : (f % 2 ? 1 : -1);
    rect(cx - 3, feet - 5, 2, 4 + (s > 0 ? 0 : -1), C.g3); rect(cx + 1, feet - 5, 2, 4 + (s > 0 ? -1 : 0), C.g3);
    rect(cx - 4 + (air ? -1 : s), feet - 1, 3, 1, C.steel); rect(cx + 1 + (air ? 1 : -s), feet - 1, 3, 1, C.steel);
    rect(cx - 4, feet - 11, 8, 7, C.black); rect(cx - 3, feet - 11, 6, 6, C.lime); rect(cx + 1, feet - 11, 2, 6, C.limeD); rect(cx - 1, feet - 8, 2, 1, C.black);
    if (air || dead) { rect(cx - 6, feet - 15, 2, 4, C.lime); rect(cx + 4, feet - 15, 2, 4, C.lime); }
    else { rect(cx - 5, feet - 10 + (s > 0 ? 1 : 0), 2, 3, C.lime); rect(cx + 3, feet - 10 + (s > 0 ? 0 : 1), 2, 3, C.lime); }
    const hx = cx, hy = feet - 18, R = 7.2;
    const segD = (px, py, ax, ay) => { const t = Math.max(0, Math.min(1, (px * ax + py * ay) / (ax * ax + ay * ay))); return Math.hypot(px - ax * t, py - ay * t); };
    const inHead = (dx, dy, pad) => {
      if (Math.hypot(dx, dy) < 4.0 + pad) return true;
      for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; if (segD(dx, dy, Math.cos(a) * R, Math.sin(a) * R) < 1.45 + pad) return true; }
      return false;
    };
    for (let dy = -9; dy <= 9; dy++) for (let dx = -9; dx <= 9; dx++) {
      if (inHead(dx, dy, 0)) rect(hx + dx, hy + dy, 1, 1, dx + dy < -4 ? C.sparkL : dx + dy > 4 ? C.sparkD : C.spark);
      else if (inHead(dx, dy, 1)) rect(hx + dx, hy + dy, 1, 1, C.black);
    }
    if (dead) { // X eyes
      for (const ex of [-2, 2]) { rect(hx + ex - 1, hy - 2, 1, 1, C.black); rect(hx + ex + 1, hy - 2, 1, 1, C.black); rect(hx + ex, hy - 1, 1, 1, C.black); rect(hx + ex - 1, hy, 1, 1, C.black); rect(hx + ex + 1, hy, 1, 1, C.black); }
      rect(hx - 1, hy + 2, 3, 1, C.black); return;
    }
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
  let last = performance.now(), running = true, shake = 0;
  function step(dt) {
    S.t += dt;
    const over = S.mode === "over";
    if (S.mode === "play") { S.playT += dt; S.speed = Math.min(66, 38 + S.playT * 0.7); }
    if (!over) { S.x += S.speed * dt; S.score += Math.round(dt * (S.mode === "play" ? 60 : 30)); }
    if (shake > 0) shake -= dt;
    // physics
    if (over) { S.deadVy -= 200 * dt; S.deadY += S.deadVy * dt; }
    else if (S.air) { S.vy -= 240 * dt; S.y += S.vy * dt; if (S.y <= 0) { S.y = 0; S.vy = 0; S.air = false; burst(heroX(), GROUND, C.steel, 4, 14); } }
    if (S.hurt > 0) S.hurt -= dt;
    if (!over && S.t > S.nextSpawn) spawn();
    const hx = heroX(), feet = GROUND - S.y, demo = S.mode === "demo";
    if (!over) for (const it of S.items) {
      const sx = it.x - S.x;
      if (it.k === "bug") { it.x -= 8 * dt; if (demo && !S.air && sx - hx > 6 && sx - hx < 14) jump(false); }
      if (it.k === "block" && demo && !S.air && sx - hx > 3 && sx - hx < 9 && Math.random() < 0.5) jump(false);
      if (it.k === "coin" && !it.got && Math.abs(sx - hx) < 4 && Math.abs(it.y - (feet - 10)) < 12) { it.got = true; S.coins = (S.coins + 1) % 100; S.score += 100; burst(sx, it.y, C.lime, 6, 22); Audio.sfx("coin"); }
      if (it.k === "bug" && !it.dead && Math.abs(sx - hx) < 5) {
        if (S.air && S.vy < 0 && feet > it.y - 8) { it.dead = true; S.vy = 60; S.score += 200; burst(sx, it.y - 2, C.mint, 10, 26); Audio.sfx("stomp"); }
        else if (S.y < 6 && S.hurt <= 0 && !it.passed) { it.passed = true; if (S.mode === "play") hit(); else S.hurt = 0.6; }
      }
      if (it.k === "block" && !it.hit && Math.abs(sx - hx) < 5 && S.air && S.vy > 0 && feet - 25 <= it.y + 5 && feet - 25 >= it.y - 3) { it.hit = true; S.vy = -10; S.items.push({ k: "coin", x: it.x, y: it.y - 9, pop: S.t }); S.score += 100; burst(sx, it.y - 4, C.lime2, 8, 20); Audio.sfx("bonk"); }
    }
    for (const it of S.items) if (it.pop && S.t - it.pop < 0.4) it.y -= 30 * dt;
    S.items = S.items.filter((it) => it.x - S.x > -30 && !(it.k === "coin" && it.got) && !(it.k === "bug" && it.dead));
    for (const p of S.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 60 * dt; p.life -= dt; }
    S.parts = S.parts.filter((p) => p.life > 0);
  }
  // pixel text for the game-over screen (3×5 font)
  const FONT = { A: "010101111101101", E: "111100110100111", G: "011100101101011", M: "101111111101101", O: "010101101101010", R: "110101110101101", V: "101101101101010", " ": "000000000000000", P: "110101110100100", L: "100100100100111", Y: "101101010010010", T: "111010010010010", S: "011100010001110", C: "011100100100011", "0": "111101101101111", "1": "010110010010111", "2": "110001010100111", "3": "110001010001110", "4": "101101111001001", "5": "111100110001110", "6": "011100111101111", "7": "111001010010010", "8": "111101111101111", "9": "111101111001110", N: "110101101101101", I: "111010010010111", H: "101101111101101", K: "101101110101101", U: "101101101101111", ":": "000010000010000", "!": "010010010000010", "/": "001001010100100" };
  function ptext(str, cx, y, sc, col) {
    const w = str.length * 4 * sc - sc; let x = Math.round(cx - w / 2);
    for (const ch of str) { const g = FONT[ch] || FONT[" "]; for (let i = 0; i < 15; i++) if (g[i] === "1") rect(x + (i % 3) * sc, y + Math.floor(i / 3) * sc, sc, sc, col); x += 4 * sc; }
  }
  // small game-over card, drawn at screen resolution (finer than the game's pixel grid)
  function ptextHi(str, cx, y, px, col) {
    const w = str.length * 4 * px - px; let x = Math.round(cx - w / 2);
    ctx.fillStyle = col;
    for (const ch of str) { const g = FONT[ch] || FONT[" "]; for (let i = 0; i < 15; i++) if (g[i] === "1") ctx.fillRect(x + (i % 3) * px, y + Math.floor(i / 3) * px, px, px); x += 4 * px; }
  }
  function gameOverCard() {
    const u = Math.max(2, Math.round(2 * dpr)), big = u + Math.round(dpr);
    const cx = Math.round((W > 160 ? W * 0.7 : W / 2) * PS * dpr), cy = Math.round((GROUND - 30) * PS * dpr);
    const bw = 17 * 4 * u + 14 * u, bh = 5 * big + 10 * u + 26 * u;
    ctx.fillStyle = C.lime; ctx.fillRect(cx - bw / 2 - u, cy - u, bw + 2 * u, bh + 2 * u);
    ctx.fillStyle = C.ink; ctx.fillRect(cx - bw / 2, cy, bw, bh);
    let y = cy + 7 * u;
    ptextHi("GAME OVER", cx, y, big, C.coral); y += 5 * big + 7 * u;
    ptextHi("SCORE " + String(S.score).padStart(6, "0"), cx, y, u, C.white); y += 5 * u + 6 * u;
    if (Math.floor(S.t * 2) % 2) ptextHi("TAP TO RETRY", cx, y, u, C.lime);
  }
  function draw() {
    rect(0, 0, W, H, C.ink);
    for (let i = 0; i < 90; i++) { const sx = ((rnd(i, 3) * W * 1.5 - S.x * 0.05) % W + W) % W, sy = rnd(i, 4) * (GROUND - 30); if (rnd(i + Math.floor(S.t * 2), 5) > 0.15) rect(sx, sy, 1, 1, i % 9 === 0 ? C.lime : i % 7 === 0 ? C.mint : "#3b3b44"); }
    const mx = Math.round(W * 0.82), my = Math.round(H * 0.2);
    for (let dy = -7; dy <= 7; dy++) for (let dx = -7; dx <= 7; dx++) if (dx * dx + dy * dy < 50) rect(mx + dx, my + dy, 1, 1, dx * dx + dy * dy < 30 ? C.lime : C.limeD);
    rect(mx - 3, my - 2, 2, 2, C.limeD); rect(mx + 2, my + 2, 2, 1, C.limeD);
    skyline(0.15, 11, GROUND, "#121216", true, 18, 52);
    skyline(0.45, 21, GROUND, C.g1, true, 10, 30);
    rect(0, GROUND, W, 2, C.lime); rect(0, GROUND + 2, W, 1, C.limeD);
    const off = Math.floor(S.x) % 8;
    for (let y = GROUND + 3; y < H; y += 4) for (let x = -off - ((y / 4) % 2) * 4; x < W; x += 8) { rect(x, y, 7, 3, C.g2); }
    const fr = Math.floor(S.t * 8);
    for (const it of S.items) { const sx = it.x - S.x; if (it.k === "coin") coin(sx, it.y); else if (it.k === "bug") bug(sx, it.y, fr); else block(sx, it.y, it.hit); }
    for (const p of S.parts) rect(p.x, p.y, 1, 1, p.c);
    const over = S.mode === "over";
    mascot(heroX(), GROUND - Math.round(over ? S.deadY : S.y), fr, S.air, S.hurt, over);
    ctx.imageSmoothingEnabled = false;
    const sh = shake > 0 ? Math.round((Math.random() - 0.5) * 6 * dpr) : 0;
    ctx.drawImage(buf, sh, sh ? Math.round((Math.random() - 0.5) * 6 * dpr) : 0, W * PS * dpr, H * PS * dpr);
    if (over && S.t - S.overT > 0.5) gameOverCard();
  }
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (running) { step(dt); draw(); hud(); }
    requestAnimationFrame(loop);
  }

  resize();
  addEventListener("resize", resize);
  hud();
  // mute button
  const paintMute = () => { if (!muteEl) return; muteEl.classList.toggle("off", Audio.muted); muteEl.setAttribute("aria-pressed", String(!Audio.muted)); muteEl.setAttribute("aria-label", Audio.muted ? "Turn game music on" : "Turn game music off"); };
  if (muteEl) { paintMute(); muteEl.addEventListener("click", (e) => { e.stopPropagation(); Audio.setMuted(!Audio.muted); paintMute(); }); }
  if (reduce) { step(0.016); draw(); }
  else requestAnimationFrame(loop);
  // pause the game and its music when off screen or the tab is hidden
  const setRunning = (r) => { running = r; last = performance.now(); if (r) Audio.resume(); else Audio.pause(); };
  new IntersectionObserver(([e]) => setRunning(e.isIntersecting && !document.hidden), { threshold: 0.05 }).observe(hero);
  document.addEventListener("visibilitychange", () => setRunning(!document.hidden && hero.getBoundingClientRect().bottom > 0));
  // input
  hero.addEventListener("pointerdown", (e) => { if (e.target.closest("a,button,input,kbd")) return; jump(true); if (reduce) { step(0.016); draw(); hud(); } });
  addEventListener("keydown", (e) => {
    if ((e.code === "Space" || e.code === "ArrowUp") && running && !e.target.closest("input,textarea,button,a,select,summary")) {
      const r = hero.getBoundingClientRect(); if (r.bottom < 80) return;
      e.preventDefault(); if (!e.repeat) jump(true);
    }
  });
})();

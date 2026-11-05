(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // ---------- links from config ----------
  $$('[data-href="channel"]').forEach((a) => (a.href = SITE.channelUrl));
  $$('[data-href="video"]').forEach((a) => (a.href = SITE.latestVideoUrl));

  // ---------- toast + copy ----------
  const toast = $(".toast"); let tt = 0;
  const say = (msg) => { toast.textContent = msg; toast.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove("on"), 1800); };
  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); }
    catch { const ta = document.createElement("textarea"); ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.append(ta); ta.select(); document.execCommand("copy"); ta.remove(); }
  }
  document.addEventListener("click", async (e) => {
    const btn = e.target.closest(".copy"); if (!btn) return;
    const src = btn.dataset.copy ? $(btn.dataset.copy) : btn.closest("[data-prompt]");
    const text = btn.dataset.copy ? src.textContent.trim() : src.dataset.prompt;
    await copyText(text);
    const old = btn.textContent; btn.textContent = "Copied ✓"; btn.classList.add("done");
    setTimeout(() => { btn.textContent = old; btn.classList.remove("done"); }, 1400);
    say("Prompt copied to clipboard");
    burstAt(e.clientX, e.clientY);
  });

  // ---------- character spec ----------
  $("#char-spec").textContent = CHAR_SPEC;

  // ---------- prompt lab cards ----------
  const clipsEl = $("#clips");
  clipsEl.innerHTML = CLIPS.map((c, i) => `
    <article class="clip tilt reveal" data-style="${c.style}" data-prompt="${esc(c.prompt)}" style="--d:${(i % 3) * 80}ms">
      <div class="phone">
        <video muted loop playsinline preload="none" poster="${c.src}.jpg" aria-label="${esc(c.name)} clip"><source data-src="${c.src}.mp4" type="video/mp4"></video>
        <span class="style-tag s-${c.style}">${c.label}</span>
      </div>
      <div class="clip-body">
        <h3>${esc(c.name)}</h3>
        <p class="prompt-text">${esc(c.prompt)}</p>
        <button class="copy">Copy prompt</button>
      </div>
    </article>`).join("");

  // lazy-load + play clips only while visible
  const vio = new IntersectionObserver((ents) => ents.forEach(({ target: v, isIntersecting }) => {
    if (isIntersecting) {
      const s = v.querySelector("source[data-src]"); if (s) { s.src = s.dataset.src; s.removeAttribute("data-src"); v.load(); }
      if (!reduce) v.play().catch(() => {});
    } else v.pause();
  }), { rootMargin: "120px", threshold: 0.25 });
  $$("#clips video").forEach((v) => vio.observe(v));

  // ---------- tabs + search ----------
  let filter = "all", query = "";
  const ink = $(".tab-ink");
  function moveInk() { const on = $('.tabs [aria-selected="true"]'); ink.style.width = on.offsetWidth + "px"; ink.style.transform = `translateX(${on.offsetLeft}px)`; }
  function apply() {
    let shown = 0;
    $$("#clips .clip").forEach((el) => {
      const ok = (filter === "all" || el.dataset.style === filter) && (!query || el.dataset.prompt.toLowerCase().includes(query) || el.querySelector("h3").textContent.toLowerCase().includes(query));
      el.hidden = !ok; if (ok) shown++;
      el.querySelectorAll(".prompt-text").forEach((p) => {
        const raw = el.dataset.prompt;
        p.innerHTML = query ? esc(raw).replace(new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), (m) => `<mark>${m}</mark>`) : esc(raw);
      });
    });
    $("#prompts .empty").hidden = shown > 0;
  }
  $$(".tabs [role=tab]").forEach((t) => t.addEventListener("click", () => {
    $$(".tabs [role=tab]").forEach((x) => x.setAttribute("aria-selected", String(x === t)));
    filter = t.dataset.filter; moveInk(); apply();
  }));
  $("#q").addEventListener("input", (e) => { query = e.target.value.trim().toLowerCase(); apply(); });
  addEventListener("resize", moveInk); document.fonts.ready.then(moveInk); moveInk();

  // ---------- full briefs ----------
  $("#briefs-list").innerHTML = BRIEFS.map((b) => `
    <details class="brief reveal" data-prompt="${esc(b.text)}" style="--c:${b.color}">
      <summary><span class="bn">${b.n}</span><span class="bt">${b.name}</span><span class="bb">Best for: ${esc(b.best)}</span><span class="chev" aria-hidden="true"></span></summary>
      <div class="brief-body"><p class="prompt-text">${esc(b.text)}</p><button class="copy">Copy full brief</button></div>
    </details>`).join("");

  // ---------- prompt builder ----------
  const pick = BUILDER.map(() => 0);
  $("#rows").innerHTML = BUILDER.map((r, i) => `
    <div class="row"><span class="rk">${r.key}</span><div class="opts" role="radiogroup" aria-label="${r.key}">
      ${r.opts.map((o, j) => `<button role="radio" aria-checked="${j === 0}" data-r="${i}" data-o="${j}">${esc(o)}</button>`).join("")}
    </div></div>`).join("");
  function build() {
    const v = BUILDER.map((r, i) => r.opts[pick[i]]);
    let s = `${v[0]} ${v[1]} ${v[2]}, ${v[3]}, ${v[4]}, ${v[5]}.`;
    if (v[6] !== "no sound") s += ` Sound: ${v[6]}.`;
    const out = $("#built");
    if (reduce) { out.textContent = s; return; }
    typeInto(out, s);
  }
  let typing = 0;
  function typeInto(el, s) { const id = ++typing; let n = 0; const tick = () => { if (id !== typing) return; n = Math.min(s.length, n + 3); el.textContent = s.slice(0, n); if (n < s.length) requestAnimationFrame(tick); }; tick(); }
  $("#rows").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-r]"); if (!b) return;
    const r = +b.dataset.r; pick[r] = +b.dataset.o;
    $$(`button[data-r="${r}"]`).forEach((x) => x.setAttribute("aria-checked", String(x === b)));
    build();
  });
  $("#shuffle").addEventListener("click", () => {
    BUILDER.forEach((r, i) => { pick[i] = Math.floor(Math.random() * r.opts.length); $$(`button[data-r="${i}"]`).forEach((x) => x.setAttribute("aria-checked", String(+x.dataset.o === pick[i]))); });
    build();
  });
  build();

  $("#tool-prompts").innerHTML = TOOL_PROMPTS.map((t, i) => `
    <article class="tp reveal" data-prompt="${esc(t.text)}" style="--d:${(i % 3) * 70}ms">
      <header><a href="${t.url}" target="_blank" rel="noopener">${esc(t.tool)} ↗</a><span>${esc(t.meta)}</span></header>
      <p class="prompt-text">${esc(t.text)}</p>
      <button class="copy">Copy</button>
    </article>`).join("");

  // ---------- title card reel ----------
  $("#reel").innerHTML = TITLES.map((t) => `
    <figure class="tc reveal" tabindex="0">
      <video muted loop playsinline preload="none" poster="${t.src}.jpg"><source data-src="${t.src}.mp4" type="video/mp4"></video>
      <figcaption>${esc(t.name)}</figcaption>
    </figure>`).join("");
  $$("#reel .tc").forEach((f) => {
    const v = f.querySelector("video");
    const load = () => { const s = v.querySelector("source[data-src]"); if (s) { s.src = s.dataset.src; s.removeAttribute("data-src"); v.load(); } };
    const on = () => { load(); v.currentTime = 0; v.play().catch(() => {}); f.classList.add("playing"); };
    const off = () => { v.pause(); f.classList.remove("playing"); };
    f.addEventListener("mouseenter", on); f.addEventListener("mouseleave", off);
    f.addEventListener("focus", on); f.addEventListener("blur", off);
    f.addEventListener("click", () => (v.paused ? on() : off()));
  });

  // ---------- terminal typing ----------
  const term = $("#term");
  const lines = ["> npx create-video@latest", "  ✓ Created claude-styles", "> npm install", "  ✓ added 412 packages", "> npx remotion studio", "  ✓ Studio running at http://localhost:3000"];
  let termDone = false;
  new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting || termDone) return; termDone = true; o.disconnect();
    if (reduce) { term.textContent = lines.join("\n"); return; }
    let li = 0, ci = 0;
    const tick = () => {
      if (li >= lines.length) { term.innerHTML = esc(term.textContent) + '<span class="caret"></span>'; return; }
      const l = lines[li]; ci++;
      term.textContent = lines.slice(0, li).join("\n") + (li ? "\n" : "") + l.slice(0, ci);
      if (ci >= l.length) { li++; ci = 0; setTimeout(tick, l.startsWith(">") ? 380 : 260); } else setTimeout(tick, l.startsWith(">") ? 38 : 8);
    };
    tick();
  }, { threshold: 0.5 }).observe(term);

  // ---------- thumbnail stack: cycle on click / every few seconds ----------
  const stack = $(".thumb-stack");
  const cycle = () => { const imgs = $$("img", stack); stack.insertBefore(imgs[imgs.length - 1], imgs[0]); };
  stack.addEventListener("click", (e) => { if (!e.target.closest(".play")) cycle(); });
  stack.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); cycle(); } });
  if (!reduce) setInterval(() => { if (!document.hidden && stack.getBoundingClientRect().top < innerHeight) cycle(); }, 3200);

  // ---------- text scramble (pixel decode) ----------
  const glyphs = "▓▒░█▄▀■□01<>/\\+*#";
  function scramble(el) {
    const text = el.dataset.text; if (reduce) { el.textContent = text; return; }
    let f = 0; const total = 22;
    const tick = () => {
      f++; let out = "";
      for (let i = 0; i < text.length; i++) out += text[i] === " " ? " " : f / total > i / text.length + 0.15 ? text[i] : glyphs[Math.floor(Math.random() * glyphs.length)];
      el.textContent = out; if (f < total + 8) requestAnimationFrame(tick); else el.textContent = text;
    };
    tick();
  }

  // ---------- reveals ----------
  const rio = new IntersectionObserver((ents) => ents.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    if (e.target.classList.contains("scramble")) scramble(e.target);
    rio.unobserve(e.target);
  }), { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
  $$(".reveal, .scramble, .sec-head, .guide, .spec, .builder, .latest, .two > div, .cta-band").forEach((el) => rio.observe(el));

  // ---------- progress bar + nav state ----------
  const bar = $(".progress span"), nav = $(".nav");
  const secs = $$("main section[id]"); const navLinks = $$(".links a");
  function onScroll() {
    const h = document.documentElement; const p = h.scrollTop / (h.scrollHeight - h.clientHeight);
    bar.style.transform = `scaleX(${p})`; nav.classList.toggle("solid", h.scrollTop > 40);
    let cur = ""; secs.forEach((s) => { if (s.getBoundingClientRect().top < innerHeight * 0.4) cur = s.id; });
    navLinks.forEach((a) => a.classList.toggle("on", a.getAttribute("href") === "#" + cur));
  }
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // ---------- mobile menu ----------
  const menu = $(".menu");
  menu.addEventListener("click", () => { const open = nav.classList.toggle("open"); menu.setAttribute("aria-expanded", String(open)); });
  $$(".links a").forEach((a) => a.addEventListener("click", () => { nav.classList.remove("open"); menu.setAttribute("aria-expanded", "false"); }));

  if (reduce || !fine) return;

  // ---------- tilt ----------
  document.addEventListener("pointermove", (e) => {
    const el = e.target.closest(".tilt");
    $$(".tilt.tilting").forEach((t) => { if (t !== el) { t.classList.remove("tilting"); t.style.transform = ""; } });
    if (!el) return;
    const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    el.classList.add("tilting");
    el.style.transform = `perspective(900px) rotateX(${-y * 6}deg) rotateY(${x * 8}deg) translateY(-4px)`;
    el.style.setProperty("--mx", `${(x + 0.5) * 100}%`); el.style.setProperty("--my", `${(y + 0.5) * 100}%`);
  });

  // ---------- magnetic buttons ----------
  $$(".magnetic").forEach((m) => {
    m.addEventListener("pointermove", (e) => { const r = m.getBoundingClientRect(); m.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.28}px)`; });
    m.addEventListener("pointerleave", () => (m.style.transform = ""));
  });

  // ---------- pixel cursor + trail ----------
  const cur = $(".cursor"), cv = $(".trail"), cx = cv.getContext("2d");
  document.documentElement.classList.add("has-cursor");
  let mx = -100, my = -100, px = -100, py = -100; const dots = [];
  const size = () => { cv.width = innerWidth; cv.height = innerHeight; };
  size(); addEventListener("resize", size);
  addEventListener("pointermove", (e) => {
    mx = e.clientX; my = e.clientY;
    if (Math.random() < 0.6) dots.push({ x: Math.round(mx / 6) * 6, y: Math.round(my / 6) * 6, life: 1, c: Math.random() < 0.7 ? "#CCFF00" : "#3DFFB4" });
    cur.classList.toggle("hover", !!e.target.closest("a,button,summary,.tc,input,[tabindex]"));
  });
  addEventListener("pointerdown", () => cur.classList.add("down")); addEventListener("pointerup", () => cur.classList.remove("down"));
  window.burstAt = (x, y) => { for (let i = 0; i < 18; i++) dots.push({ x, y, vx: (Math.random() - 0.5) * 9, vy: (Math.random() - 0.8) * 9, life: 1, c: i % 3 ? "#CCFF00" : "#3DFFB4" }); };
  (function loop() {
    px += (mx - px) * 0.22; py += (my - py) * 0.22;
    cur.style.transform = `translate(${px}px, ${py}px)`;
    cx.clearRect(0, 0, cv.width, cv.height);
    for (const d of dots) { if (d.vx !== undefined) { d.x += d.vx; d.y += d.vy; d.vy += 0.35; } d.life -= 0.035; cx.globalAlpha = Math.max(0, d.life); cx.fillStyle = d.c; cx.fillRect(Math.round(d.x / 6) * 6 - 3, Math.round(d.y / 6) * 6 - 3, 6, 6); }
    cx.globalAlpha = 1;
    for (let i = dots.length - 1; i >= 0; i--) if (dots[i].life <= 0) dots.splice(i, 1);
    requestAnimationFrame(loop);
  })();
})();
function burstAt() {}

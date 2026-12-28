// Counts visits and clicks with GoatCounter: no cookies, no personal data.
// Put your GoatCounter code into data.js (statsCode). Without a code nothing is loaded and nothing is counted.
(() => {
  const code = (window.SITE && SITE.statsCode || "").trim(); if (!/^[a-z0-9-]+$/i.test(code)) return;
  const s = document.createElement("script"); s.async = true; s.src = "https://gc.zgo.at/count.js"; s.dataset.goatcounter = `https://${code}.goatcounter.com/count`; document.head.append(s);

  const wait = [], send = (path, title) => { const g = window.goatcounter; if (g && g.count) g.count({ path, title, event: true }); else wait.push([path, title]); };
  s.addEventListener("load", () => { while (wait.length) send(...wait.shift()); });
  const file = (u) => u.split(/[?#]/)[0].split("/").pop();

  document.addEventListener("click", (e) => {
    const b = e.target.closest("a, button"); if (!b) return; const href = b.getAttribute("href") || "";
    if (b.classList.contains("copy") && !b.classList.contains("w-link")) { const card = b.closest(".w-card, dialog"), name = card && card.querySelector("h2, h3"); return send("copy-" + (name ? "word: " + name.textContent.trim() : "prompt: " + (b.dataset.copy || (b.closest("article") || document.body).querySelector("h3")?.textContent.trim() || "other").replace(/^#/, "")), "Copied a prompt"); }
    if (href.startsWith("blob:")) return;
    if (b.hasAttribute("download") || /\.(zip|pdf)$/i.test(file(href))) return send((b.hasAttribute("download") ? "download: " : "read: ") + file(href), "Opened a file");
    if (b.id === "get-pack") return send("download: 14-styles-skill-pack.zip", "Opened a file");
    if (b.dataset.report) return send("report: " + b.dataset.report, "Report a problem");
    if (b.dataset.href === "video") return send("click: watch video", "To YouTube, video");
    if (b.dataset.href === "channel") return send("click: subscribe", "To YouTube, channel");
  }, true);

  // films: once per film and visit
  document.querySelectorAll("video[controls]").forEach((v) => v.addEventListener("play", () => send("play: " + file(v.currentSrc || "film"), "Played a film"), { once: true }));

  // vocabulary: which words people open
  const dlg = document.querySelector("dialog.w-big"), seen = new Set(); if (!dlg) return; const name = dlg.querySelector("h2");
  const look = () => { const n = name.textContent.trim(); if (dlg.open && n && !seen.has(n)) { seen.add(n); send("word: " + n, "Opened a word"); } };
  new MutationObserver(look).observe(dlg, { attributes: true, attributeFilter: ["open"] }); new MutationObserver(look).observe(name, { childList: true, characterData: true, subtree: true });
})();

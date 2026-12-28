// Skill Pack: "Download all" collects the 15 single zips into one zip in the browser, then says thank you.
(() => {
  const btn = document.getElementById("get-pack"), msg = document.getElementById("pack-msg"), box = document.getElementById("thanks"); if (!btn || !box) return;
  const links = [...document.querySelectorAll(".style-grid a[download]")];

  // ---------- thank you, once per visit; the download never waits for it ----------
  let thanked = false;
  const thank = () => { if (thanked || !box.showModal) return; thanked = true; setTimeout(() => box.showModal(), 700); };
  links.forEach((a) => a.addEventListener("click", thank));
  box.addEventListener("click", (e) => { if (e.target === box || e.target.closest(".w-x, a")) box.close(); });

  // ---------- a plain zip without compression: the parts are zips already ----------
  const T = new Uint32Array(256).map((_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  const crc = (u) => { let c = 0xFFFFFFFF; for (let i = 0; i < u.length; i++) c = T[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  const rec = (parts) => { const b = new DataView(new ArrayBuffer(parts.reduce((s, p) => s + p[0], 0))); let o = 0; for (const [n, v] of parts) { n === 2 ? b.setUint16(o, v, true) : b.setUint32(o, v, true); o += n; } return new Uint8Array(b.buffer); };
  function zip(files) {
    const d = new Date(), time = d.getHours() << 11 | d.getMinutes() << 5 | d.getSeconds() >> 1, day = (d.getFullYear() - 1980) << 9 | (d.getMonth() + 1) << 5 | d.getDate();
    const out = [], dir = []; let at = 0, size = 0;
    for (const [name, data] of files) {
      const n = new TextEncoder().encode(name), same = [[2, 20], [2, 0x800], [2, 0], [2, time], [2, day], [4, crc(data)], [4, data.length], [4, data.length], [2, n.length], [2, 0]];
      const head = rec([[4, 0x04034b50], ...same]); out.push(head, n, data);
      const c = rec([[4, 0x02014b50], [2, 20], ...same, [2, 0], [2, 0], [2, 0], [4, 0], [4, at]]); dir.push(c, n); size += c.length + n.length;
      at += head.length + n.length + data.length;
    }
    return new Blob([...out, ...dir, rec([[4, 0x06054b50], [2, 0], [2, 0], [2, files.length], [2, files.length], [4, size], [4, at], [2, 0]])], { type: "application/zip" });
  }

  const label = btn.textContent;
  btn.addEventListener("click", async () => {
    btn.disabled = true; msg.textContent = ""; let done = 0; const step = () => (btn.textContent = `Getting the skills… ${done} of ${links.length}`); step();
    const get = async (url) => { const r = await fetch(url); if (!r.ok) throw new Error(url + " " + r.status); return new Uint8Array(await r.arrayBuffer()); };
    try {
      const guide = get("START-HERE.txt");
      const files = await Promise.all(links.map(async (a) => { const f = a.getAttribute("href"), u = await get(f); done++; step(); return [f, u]; }));
      const url = URL.createObjectURL(zip([["START HERE.md", await guide], ...files]));
      const a = document.createElement("a"); a.href = url; a.download = "14-styles-skill-pack.zip"; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
      msg.textContent = "Saved as 14-styles-skill-pack.zip. Unzip it once and read START HERE."; thank();
    } catch { msg.textContent = "The download stopped. Try it again, or take the single skills below."; }
    btn.disabled = false; btn.textContent = label;
  });
})();

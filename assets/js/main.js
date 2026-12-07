// fajarudeen/portfolio — vanilla JS, no dependencies.
(() => {
  "use strict";

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement;
  const EMAIL = "muhammadfajarudeen66@gmail.com";

  /* ---------- toast + clipboard ---------- */
  const toast = $("#toast");
  let toastTimer;
  const notify = (msg) => {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 1800);
  };
  const copy = async (text, msg = "Copied") => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = Object.assign(document.createElement("textarea"), { value: text });
      document.body.append(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    notify(msg);
  };
  $$("[data-copy]").forEach((b) => b.addEventListener("click", () => copy(b.dataset.copy, "Email copied")));
  $$("[data-copy-target]").forEach((b) =>
    b.addEventListener("click", () => copy(document.getElementById(b.dataset.copyTarget).textContent, "Copied stack.yml"))
  );

  /* ---------- theme ---------- */
  const setTheme = (t) => {
    root.setAttribute("data-theme", t);
    localStorage.setItem("theme", t);
  };
  const toggleTheme = () => setTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark");
  $("#theme-toggle").addEventListener("click", toggleTheme);

  /* ---------- sidebar (mobile drawer) ---------- */
  const sidebar = $("#sidebar"), backdrop = $("#backdrop"), menuBtn = $("#menu-toggle");
  const setDrawer = (open) => {
    sidebar.classList.toggle("open", open);
    backdrop.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
  };
  menuBtn.addEventListener("click", () => setDrawer(!sidebar.classList.contains("open")));
  backdrop.addEventListener("click", () => setDrawer(false));
  sidebar.addEventListener("click", (e) => { if (e.target.closest("a")) setDrawer(false); });

  /* ---------- scroll spy ---------- */
  const treeLinks = $$(".tree a");
  const targets = treeLinks.map((a) => document.getElementById(a.hash.slice(1))).filter(Boolean);
  const spy = () => {
    const y = window.scrollY + window.innerHeight * 0.3;
    let current = targets[0];
    for (const t of targets) if (t.getBoundingClientRect().top + window.scrollY <= y) current = t;
    if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) current = targets[targets.length - 1];
    treeLinks.forEach((a) => a.classList.toggle("active", a.hash === "#" + current.id));
  };
  let ticking = false;
  addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { spy(); ticking = false; });
  }, { passive: true });
  spy();

  /* ---------- clock + dates ---------- */
  const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });
  const tick = () => { $("#clock").textContent = `Kannur, IN · ${fmt.format(new Date())} IST`; };
  tick();
  setInterval(tick, 20000);
  $("#year").textContent = new Date().getFullYear();
  const lm = new Date(document.lastModified);
  if (!isNaN(lm)) $("#updated").textContent = lm.toISOString().slice(0, 10);

  /* ---------- API reference ---------- */
  const API = {
    me: {
      desc: "Basic profile.",
      body: {
        name: "Muhammad Fajarudeen",
        title: "Backend / MERN Developer",
        experience_years: 3,
        location: { city: "Kannur", state: "Kerala", country: "IN", tz: "UTC+05:30" },
        current: { company: "Emstell Technology Consulting", role: "Node.js Developer", since: "2024-12", remote: true },
        core: ["node.js", "typescript", "adonis.js", "express", "mongodb", "mysql"],
        links: { github: "https://github.com/Fajarudeen", linkedin: "https://linkedin.com/in/muhammad-fajarudeen-kp" },
      },
    },
    projects: {
      desc: "Projects in production.",
      body: {
        count: 3,
        data: [
          { slug: "approach", url: "https://tryapproach.net", type: "marketplace", backend: ["adonis.js", "mysql"], status: "live" },
          { slug: "emerging-markets-conference", url: "https://www.emergingmarketsconference.org", type: "conference platform", backend: ["express", "mongodb"], status: "live" },
          { slug: "ikounselor", url: "https://www.ikounselor.com", type: "edtech", backend: ["express", "mongodb"], status: "live" },
        ],
      },
    },
    experience: {
      desc: "Work history, newest first.",
      body: {
        data: [
          { company: "Emstell Technology Consulting", role: "Node.js Developer", from: "2024-12", to: null, impact: { data_retrieval: "+30%", page_load: "-25%", deploy_time: "-20%" } },
          { company: "Urbanhub Innovations", role: "Backend Developer", from: "2023-03", to: "2024-11", impact: { api_response_time: "-40%", feature_dev_time: "-30%" } },
          { company: "Intplus LLP", role: "Live Project Assistant (Intern)", from: "2021-11", to: "2022-05" },
        ],
      },
    },
    availability: {
      desc: "Whether I'm open to new roles.",
      body: {
        open_to_work: true,
        roles: ["Backend Developer", "Node.js Developer", "MERN / Full-stack Developer"],
        work_mode: ["remote", "hybrid"],
        contact: { email: EMAIL, phone_in: "+91 87143 59066", phone_uae: "+971 55 558 6879" },
      },
    },
  };

  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const highlight = (json) =>
    esc(json).replace(
      /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?)/g,
      (m, str, colon, lit, num) => {
        if (str) return colon ? `<span class="tk-f">${str}</span><span class="tk-p">${colon}</span>` : `<span class="tk-s">${str}</span>`;
        if (lit) return `<span class="tk-k">${lit}</span>`;
        if (num) return `<span class="tk-n">${num}</span>`;
        return m;
      }
    );

  const epUrl = $("#ep-url"), epDesc = $("#ep-desc"), epReq = $("#ep-req"), epRes = $("#ep-res"), epStatus = $("#ep-status");
  let current = "me", reqId = 0;
  const select = (ep) => {
    current = ep;
    $$(".api-tab").forEach((t) => t.classList.toggle("active", t.dataset.ep === ep));
    epUrl.textContent = "/v1/" + ep;
    epDesc.textContent = API[ep].desc;
    epReq.innerHTML = `<span class="tk-f">curl</span> -s <span class="tk-s">https://api.example.dev/v1/${ep}</span> \\\n  -H <span class="tk-s">"Accept: application/json"</span>`;
    epStatus.textContent = "—";
    epRes.innerHTML = '<span class="tk-c">// press Send</span>';
  };
  const send = () => {
    const id = ++reqId;
    const t0 = performance.now();
    epStatus.textContent = "pending…";
    epRes.innerHTML = '<span class="tk-c">// …</span>';
    setTimeout(() => {
      if (id !== reqId) return;
      const json = JSON.stringify(API[current].body, null, 2);
      const ms = Math.round(performance.now() - t0);
      epStatus.innerHTML = `<span class="ok">200 OK</span> · ${ms} ms · ${new Blob([json]).size} B`;
      epRes.innerHTML = highlight(json);
    }, 120 + Math.random() * 160);
  };
  $$(".api-tab").forEach((t) => t.addEventListener("click", () => { select(t.dataset.ep); send(); }));
  $("#ep-run").addEventListener("click", send);
  select("me");

  /* ---------- command palette ---------- */
  const palette = $("#palette"), pInput = $("#palette-input"), pList = $("#palette-list");
  const go = (hash) => () => {
    const el = document.querySelector(hash);
    if (el) el.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    history.replaceState(null, "", hash);
  };
  const open = (url) => () => window.open(url, "_blank", "noopener");
  const fileCmds = treeLinks.map((a) => ({ g: "Files", l: a.textContent.trim(), ic: a.querySelector(".ic").textContent, run: go(a.hash) }));
  const COMMANDS = [
    ...fileCmds,
    { g: "Actions", l: "Copy email address", ic: "@", run: () => copy(EMAIL, "Email copied") },
    { g: "Actions", l: "Send an email", ic: "✉", run: () => { location.href = "mailto:" + EMAIL; } },
    { g: "Actions", l: "Toggle dark / light theme", ic: "◐", hint: "t", run: toggleTheme },
    { g: "Actions", l: "Run GET /v1/availability", ic: "{}", run: () => { go("#api")(); select("availability"); send(); } },
    { g: "Links", l: "GitHub — @Fajarudeen", ic: "↗", run: open("https://github.com/Fajarudeen") },
    { g: "Links", l: "LinkedIn", ic: "↗", run: open("https://linkedin.com/in/muhammad-fajarudeen-kp") },
    { g: "Links", l: "tryapproach.net", ic: "↗", run: open("https://tryapproach.net/") },
    { g: "Links", l: "emergingmarketsconference.org", ic: "↗", run: open("https://www.emergingmarketsconference.org/") },
    { g: "Links", l: "ikounselor.com", ic: "↗", run: open("https://www.ikounselor.com/") },
  ];
  let results = COMMANDS, active = 0;
  const render = () => {
    const q = pInput.value.trim().toLowerCase();
    results = COMMANDS.filter((c) => !q || (c.l + " " + c.g).toLowerCase().includes(q));
    active = Math.min(active, Math.max(0, results.length - 1));
    if (!results.length) { pList.innerHTML = `<div class="palette-empty">No matches for “${esc(q)}”</div>`; return; }
    let html = "", group = "";
    results.forEach((c, i) => {
      if (c.g !== group) { group = c.g; html += `<div class="palette-group">${group}</div>`; }
      html += `<button class="palette-item${i === active ? " active" : ""}" data-i="${i}"><span class="ic">${esc(c.ic)}</span>${esc(c.l)}${c.hint ? `<span class="hint">${c.hint}</span>` : ""}</button>`;
    });
    pList.innerHTML = html;
    const a = $(".palette-item.active", pList);
    if (a) a.scrollIntoView({ block: "nearest" });
  };
  const openPalette = () => { palette.classList.add("open"); pInput.value = ""; active = 0; render(); pInput.focus(); };
  const closePalette = () => palette.classList.remove("open");
  const runItem = (i) => { const c = results[i]; if (!c) return; closePalette(); setDrawer(false); c.run(); };

  $("#open-palette").addEventListener("click", openPalette);
  pInput.addEventListener("input", () => { active = 0; render(); });
  pList.addEventListener("click", (e) => { const b = e.target.closest(".palette-item"); if (b) runItem(+b.dataset.i); });
  palette.addEventListener("click", (e) => { if (e.target === palette) closePalette(); });

  const isMac = /Mac|iPhone|iPad/.test(navigator.platform);
  if (!isMac) $("#kbd-hint").textContent = "Ctrl K";

  document.addEventListener("keydown", (e) => {
    const isOpen = palette.classList.contains("open");
    const typing = /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName);
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); isOpen ? closePalette() : openPalette(); return; }
    if (e.key === "Escape") { closePalette(); setDrawer(false); return; }
    if (!isOpen) {
      if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "/") { e.preventDefault(); openPalette(); }
      else if (e.key === "t") toggleTheme();
      return;
    }
    if (e.key === "ArrowDown") { e.preventDefault(); active = (active + 1) % results.length; render(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); active = (active - 1 + results.length) % results.length; render(); }
    else if (e.key === "Enter") { e.preventDefault(); runItem(active); }
  });

  /* ---------- footer: real page metrics ---------- */
  addEventListener("load", () => {
    setTimeout(() => {
      const nav = performance.getEntriesByType("navigation")[0];
      const res = performance.getEntriesByType("resource");
      const bytes = [nav, ...res].reduce((s, e) => s + (e && e.encodedBodySize ? e.encodedBodySize : 0), 0);
      const ms = nav ? Math.round(nav.loadEventStart || nav.domContentLoadedEventEnd) : 0;
      const parts = [`${res.length + 1} requests`];
      if (bytes > 0) parts.push(`${Math.round(bytes / 1024)} KB`);
      if (ms > 0) parts.push(`loaded in ${ms} ms`);
      $("#perf").innerHTML = `this page: <b>${parts.join(" · ")}</b> · no framework`;
    }, 0);
  });

  console.log(
    "%c$ whoami%c\nMuhammad Fajarudeen — backend / MERN developer.\nThis site is plain HTML, CSS and JS. Say hi: " + EMAIL,
    "font: 600 13px ui-monospace, monospace",
    "font: 12px ui-monospace, monospace; color: #71717a"
  );
})();

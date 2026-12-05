/* =========================================================
   Muhammad Fajarudeen — Portfolio interactions
   ========================================================= */
(() => {
  "use strict";

  const EMAIL = "muhammadfajarudeen66@gmail.com";
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const rand = (a, b) => Math.round(a + Math.random() * (b - a));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  /* ---------------- smooth scroll ---------------- */
  let lenis = null;
  if (window.Lenis && !reduceMotion) {
    lenis = new window.Lenis({ duration: 1.15, smoothWheel: true });
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  const scrollToTarget = (hash) => {
    const el = hash === "#top" ? 0 : $(hash);
    if (el === null) return;
    const top = el === 0 ? 0 : Math.max(0, el.getBoundingClientRect().top + window.scrollY - 24);
    if (lenis) {
      // re-sync Lenis with the real scroll position before animating (it can go stale while stopped)
      lenis.scrollTo(window.scrollY, { immediate: true, force: true });
      lenis.scrollTo(top, { force: true });
    } else window.scrollTo({ top, behavior: reduceMotion ? "auto" : "smooth" });
  };
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const hash = a.getAttribute("href");
    if (hash.length < 2) return;
    e.preventDefault();
    closeMenu();
    scrollToTarget(hash);
    history.replaceState(null, "", hash === "#top" ? location.pathname : hash);
  });

  /* ---------------- loader ---------------- */
  const loader = $("#loader");
  const ready = () => root.classList.add("is-ready");
  const seen = sessionStorage.getItem("fj-loaded");
  if (seen || reduceMotion) {
    loader.remove();
    requestAnimationFrame(ready);
  } else {
    document.body.classList.add("is-locked");
    lenis && lenis.stop();
    const countEl = $("#loader-count"), bar = $("#loader-bar");
    const start = performance.now(), dur = 1300;
    const tick = (now) => {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      const v = Math.round(eased * 100);
      countEl.textContent = String(v).padStart(3, "0");
      bar.style.width = v + "%";
      if (p < 1) return requestAnimationFrame(tick);
      setTimeout(() => {
        loader.classList.add("is-done");
        document.body.classList.remove("is-locked");
        lenis && lenis.start();
        setTimeout(ready, 250);
        setTimeout(() => loader.remove(), 1000);
        sessionStorage.setItem("fj-loaded", "1");
      }, 180);
    };
    requestAnimationFrame(tick);
  }

  /* ---------------- nav ---------------- */
  const nav = $("#nav");
  const navProgress = $("#nav-progress");
  let lastY = 0;
  const onScroll = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    navProgress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    const menuOpen = $("#mobile-menu").classList.contains("is-open");
    if (!menuOpen) nav.classList.toggle("is-hidden", y > 400 && y > lastY + 4);
    if (y < lastY - 4 || y < 400) nav.classList.remove("is-hidden");
    lastY = y;
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const navLinks = $$(".nav-links a");
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + en.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  ["work", "system", "about", "experience", "stack", "credentials", "contact"].forEach((id) => { const s = document.getElementById(id); s && spy.observe(s); });

  /* mobile menu */
  const menuBtn = $("#menu-btn"), mobileMenu = $("#mobile-menu");
  function closeMenu() {
    if (!mobileMenu.classList.contains("is-open")) return;
    mobileMenu.classList.remove("is-open");
    menuBtn.classList.remove("is-open");
    menuBtn.setAttribute("aria-expanded", "false");
    document.body.classList.remove("is-locked");
    lenis && lenis.start();
  }
  menuBtn.addEventListener("click", () => {
    const open = !mobileMenu.classList.contains("is-open");
    if (!open) return closeMenu();
    mobileMenu.classList.add("is-open");
    menuBtn.classList.add("is-open");
    menuBtn.setAttribute("aria-expanded", "true");
    document.body.classList.add("is-locked");
    lenis && lenis.stop();
  });

  /* ---------------- reveal + counters ---------------- */
  const countUp = (el) => {
    const target = +el.dataset.count;
    if (reduceMotion) { el.textContent = target; return; }
    const start = performance.now(), dur = 1600;
    const step = (now) => {
      const p = Math.min(1, (now - start) / dur);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 4)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const revealIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target;
      const siblings = el.parentElement ? [...el.parentElement.children].filter((c) => c.hasAttribute("data-reveal")) : [];
      const idx = Math.max(0, siblings.indexOf(el));
      el.style.transitionDelay = `${Math.min(idx, 5) * 90}ms`;
      el.classList.add("is-in");
      $$("[data-count]", el).forEach(countUp);
      revealIO.unobserve(el);
    });
  }, { rootMargin: "0px 0px -10% 0px", threshold: 0.08 });

  /* ---------------- data: stack + marquee ---------------- */
  const DI = "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/";
  const ico = (p, inv) => ({ src: DI + p + ".svg", inv });
  const TECH = {
    "Node.js": ico("nodejs/nodejs-original"), "Express": ico("express/express-original", 1),
    "Adonis.js": ico("adonisjs/adonisjs-original"), "TypeScript": ico("typescript/typescript-original"),
    "JavaScript": ico("javascript/javascript-original"), "MongoDB": ico("mongodb/mongodb-original"),
    "Mongoose": ico("mongoose/mongoose-original", 1), "MySQL": ico("mysql/mysql-original", 1),
    "React": ico("react/react-original"), "Next.js": ico("nextjs/nextjs-original", 1),
    "Nuxt 3": ico("nuxtjs/nuxtjs-original"), "Tailwind CSS": ico("tailwindcss/tailwindcss-original"),
    "Bootstrap": ico("bootstrap/bootstrap-original"), "Vercel": ico("vercel/vercel-original", 1),
    "Netlify": ico("netlify/netlify-original"), "Git": ico("git/git-original"),
    "GitHub": ico("github/github-original", 1), "Firebase": ico("firebase/firebase-original"),
    "Postman": ico("postman/postman-original"),
  };
  const MONO = { "REST APIs": "{}", "Amazon S3": "S3", "Coolify": "Co", "DreamHost": "DH", "Stripe": "S", "Razorpay": "R", "MyFatoorah": "MF", "Brevo": "B", "OneSignal": "1S", "Hoppscotch": "H" };
  const STACK = [
    { t: "Backend", n: "the core", wide: true, items: [["Node.js", 1], ["TypeScript", 1], ["Adonis.js", 1], ["Express", 1], ["JavaScript", 1], ["REST APIs", 1]] },
    { t: "Databases", n: "data layer", items: [["MongoDB", 1], ["MySQL", 1], ["Mongoose"]] },
    { t: "Frontend", n: "when it counts", items: [["React"], ["Next.js"], ["Nuxt 3"], ["Tailwind CSS"], ["Bootstrap"]] },
    { t: "Cloud & DevOps", n: "ship it", wide: true, items: [["Git", 1], ["GitHub", 1], ["Vercel"], ["Netlify"], ["Amazon S3"], ["Coolify"], ["DreamHost"]] },
    { t: "Integrations", n: "money & messages", wide: true, items: [["Stripe"], ["Razorpay"], ["MyFatoorah"], ["Firebase"], ["Brevo"], ["OneSignal"]] },
    { t: "Tooling", n: "daily drivers", items: [["Postman"], ["Hoppscotch"]] },
  ];
  const techChip = (name, core) => {
    const i = TECH[name];
    const icon = i ? `<img src="${i.src}" alt="" loading="lazy" width="22" height="22"${i.inv ? ' class="inv"' : ""} />` : `<span class="mono-ico">${MONO[name] || name[0]}</span>`;
    return `<span class="tech${core ? " core" : ""}">${icon}${name}</span>`;
  };
  $("#stack-grid").innerHTML = STACK.map((g) => `
    <div class="stack-card${g.wide ? " wide" : ""}" data-reveal>
      <h4>${g.t}<span>${g.n}</span></h4>
      <div class="stack-items">${g.items.map(([n, c]) => techChip(n, c)).join("")}</div>
    </div>`).join("");

  const marqueeItems = ["Node.js", "TypeScript", "Adonis.js", "Express", "MongoDB", "MySQL", "React", "Next.js", "Nuxt 3", "Tailwind CSS", "Firebase", "Vercel", "Git"];
  const mHTML = marqueeItems.map((n) => {
    const i = TECH[n];
    return `<span class="marquee-item"><img src="${i.src}" alt="" loading="lazy"${i.inv ? ' class="inv"' : ""} />${n}<span class="sep">✦</span></span>`;
  }).join("");
  $("#marquee").innerHTML = mHTML + mHTML;

  $$("[data-reveal]").forEach((el) => revealIO.observe(el));

  /* ---------------- pointer effects ---------------- */
  if (finePointer && !reduceMotion) {
    const spot = $(".spotlight");
    addEventListener("pointermove", (e) => {
      spot.style.setProperty("--mx", e.clientX + "px");
      spot.style.setProperty("--my", e.clientY + "px");
    }, { passive: true });

    $$(".impact-card").forEach((c) => c.addEventListener("pointermove", (e) => {
      const r = c.getBoundingClientRect();
      c.style.setProperty("--cx", e.clientX - r.left + "px");
      c.style.setProperty("--cy", e.clientY - r.top + "px");
    }));

    $$(".magnetic").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        el.style.transform = `translate(${dx * 0.2}px, ${dy * 0.3}px)`;
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });

    const portrait = $("#portrait");
    const wrap = portrait.parentElement;
    wrap.addEventListener("pointermove", (e) => {
      const r = wrap.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      portrait.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
    });
    wrap.addEventListener("pointerleave", () => { portrait.style.transform = ""; });
  }

  /* ---------------- local time ---------------- */
  const timeEl = $("#local-time");
  const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });
  const updTime = () => { timeEl.textContent = `Kannur, IN · ${fmt.format(new Date())} IST`; };
  updTime(); setInterval(updTime, 15000);
  $("#year").textContent = new Date().getFullYear();

  /* ---------------- toast + copy ---------------- */
  const toast = $("#toast"), toastText = $("#toast-text");
  let toastT;
  const showToast = (msg) => {
    toastText.textContent = msg;
    toast.classList.add("is-on");
    clearTimeout(toastT);
    toastT = setTimeout(() => toast.classList.remove("is-on"), 2200);
  };
  const copyEmail = async () => {
    try { await navigator.clipboard.writeText(EMAIL); }
    catch {
      const ta = Object.assign(document.createElement("textarea"), { value: EMAIL });
      document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove();
    }
    showToast("Email copied to clipboard");
    $$("[data-copy-label]").forEach((l) => {
      const prev = l.dataset.prev || l.textContent;
      l.dataset.prev = prev;
      l.textContent = "Copied ✓";
      setTimeout(() => { l.textContent = prev; }, 1800);
    });
  };
  $$("[data-copy-email]").forEach((b) => b.addEventListener("click", copyEmail));

  /* ---------------- architecture diagram ---------------- */
  const svg = $("#diagram");
  const packetsG = $("#packets");
  const edges = Object.fromEntries($$(".d-edge", svg).map((p) => [p.id, { el: p, len: p.getTotalLength() }]));
  const nodes = Object.fromEntries($$(".d-node", svg).map((g) => [g.dataset.node, g]));
  const ROUTE = {
    "client>api": ["e-client-api", 0], "api>client": ["e-client-api", 1],
    "api>svc": ["e-api-svc", 0], "svc>api": ["e-api-svc", 1],
    "svc>mongo": ["e-svc-mongo", 0], "mongo>svc": ["e-svc-mongo", 1],
    "svc>mysql": ["e-svc-mysql", 0], "mysql>svc": ["e-svc-mysql", 1],
    "svc>pay": ["e-svc-pay", 0], "pay>svc": ["e-svc-pay", 1],
    "svc>notify": ["e-svc-notify", 0], "svc>s3": ["e-svc-s3", 0],
    "ci>api": ["e-ci-api", 0],
  };
  const flash = (n) => {
    const g = nodes[n]; if (!g) return;
    g.classList.add("is-hot");
    clearTimeout(g._t); g._t = setTimeout(() => g.classList.remove("is-hot"), 380);
  };
  const travel = (from, to, cls) => new Promise((res) => {
    const [id, rev] = ROUTE[`${from}>${to}`];
    const { el, len } = edges[id];
    const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    c.setAttribute("r", "3.2"); c.setAttribute("class", "d-packet" + (cls ? " " + cls : ""));
    packetsG.appendChild(c);
    const dur = Math.max(220, len * 3.2), start = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - start) / dur);
      const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      const pt = el.getPointAtLength((rev ? 1 - e : e) * len);
      c.setAttribute("cx", pt.x); c.setAttribute("cy", pt.y);
      if (p < 1) requestAnimationFrame(step);
      else { c.remove(); flash(to); res(); }
    };
    requestAnimationFrame(step);
  });
  const walk = async (path, cls) => { for (let i = 0; i < path.length - 1; i++) await travel(path[i], path[i + 1], cls); };

  const FLOWS = [
    { m: "GET", p: "/v1/universities?country=UK", s: 200, ms: [24, 58], db: "mongo" },
    { m: "POST", p: "/v1/bookings", s: 201, ms: [62, 118], db: "mysql", side: "notify" },
    { m: "POST", p: "/v1/papers/submit", s: 201, ms: [84, 160], db: "mongo", side: "s3" },
    { m: "GET", p: "/v1/artists?category=voice", s: 200, ms: [28, 66], db: "mysql" },
    { m: "POST", p: "/v1/checkout", s: 201, ms: [96, 180], db: "mysql", side: "pay" },
    { m: "PATCH", p: "/v1/admin/scholarships/42", s: 200, ms: [38, 88], db: "mongo" },
    { m: "GET", p: "/v1/vendors/stock", s: 200, ms: [22, 52], db: "mongo", side: "notify" },
    { m: "GET", p: "/v1/courses?intake=sep", s: 200, ms: [26, 61], db: "mongo" },
    { m: "POST", p: "/v1/auth/login", s: 200, ms: [48, 92], db: "mysql" },
    { m: "GET", p: "/v1/admin/stats", s: 401, ms: [3, 9], db: null },
    { evt: "webhook", p: "myfatoorah → payment.paid", s: "ack" },
    { evt: "deploy", p: "main@" + Math.random().toString(16).slice(2, 9) + " → prod", s: "live" },
  ];
  const logEl = $("#log");
  const clock = () => new Date().toTimeString().slice(0, 8);
  const pushLog = (m, p, s, extra, isEvt, warn) => {
    const line = document.createElement("div");
    line.className = "log-line" + (isEvt ? " evt" : "");
    line.innerHTML = `<span class="t">${clock()}</span><span class="m">${m}</span><span class="p"></span><span class="s${warn ? " warn" : ""}">${s}${extra ? " · " + extra : ""}</span>`;
    line.querySelector(".p").textContent = p;
    logEl.appendChild(line);
    while (logEl.children.length > 16) logEl.firstChild.remove();
  };

  const series = { req: [], p95: [], err: [] };
  const latencies = [];
  let reqRate = 1180, errRate = 0.12;
  const spark = (id, arr) => {
    const el = document.getElementById(id); if (!el || arr.length < 2) return;
    const max = Math.max(...arr), min = Math.min(...arr), span = max - min || 1;
    el.setAttribute("points", arr.map((v, i) => `${(i / (arr.length - 1)) * 100},${18 - ((v - min) / span) * 16}`).join(" "));
  };
  const updMetrics = () => {
    reqRate = Math.max(820, Math.min(1560, reqRate + rand(-60, 60)));
    errRate = Math.max(0.02, Math.min(0.4, errRate + (Math.random() - 0.5) * 0.05));
    const sorted = [...latencies].sort((a, b) => a - b);
    const p95 = sorted.length ? sorted[Math.floor(sorted.length * 0.95) - 1] || sorted[sorted.length - 1] : 0;
    [["req", reqRate], ["p95", p95], ["err", errRate]].forEach(([k, v]) => { series[k].push(v); if (series[k].length > 30) series[k].shift(); });
    $("#m-req").textContent = reqRate.toLocaleString();
    $("#m-p95").textContent = p95;
    $("#m-err").textContent = errRate.toFixed(2);
    spark("spark-req", series.req); spark("spark-p95", series.p95); spark("spark-err", series.err);
  };

  const runFlow = async (f) => {
    if (f.evt === "deploy") {
      await walk(["ci", "api"], "v");
      pushLog("CI", f.p.replace(/main@\w+/, "main@" + Math.random().toString(16).slice(2, 9)), f.s, "", true);
      return;
    }
    if (f.evt === "webhook") {
      await walk(["pay", "svc", "mysql"], "v");
      pushLog("HOOK", f.p, f.s, "", true);
      return;
    }
    const ms = rand(...f.ms);
    latencies.push(ms); if (latencies.length > 40) latencies.shift();
    if (!f.db) {
      await walk(["client", "api", "svc"]);
      await walk(["svc", "api", "client"]);
      pushLog(f.m, f.p, f.s, ms + "ms", false, true);
      return;
    }
    await walk(["client", "api", "svc"]);
    const sideP = f.side ? walk(["svc", f.side], "v") : null;
    await walk(["svc", f.db, "svc", "api", "client"]);
    await sideP;
    pushLog(f.m, f.p, f.s, ms + "ms");
  };

  let diagramOn = false, loopStarted = false;
  const loop = async () => {
    while (true) {
      if (!diagramOn || document.hidden) { await new Promise((r) => setTimeout(r, 400)); continue; }
      const f = Math.random() < 0.14 ? pick(FLOWS.filter((x) => x.evt)) : pick(FLOWS.filter((x) => !x.evt));
      runFlow(f);
      await new Promise((r) => setTimeout(r, rand(650, 1300)));
    }
  };
  // seed log so it's never empty
  for (let i = 0; i < 9; i++) {
    const f = pick(FLOWS.filter((x) => !x.evt));
    const ms = rand(...f.ms); latencies.push(ms);
    pushLog(f.m, f.p, f.s, ms + "ms", false, f.s >= 400);
  }
  for (let i = 0; i < 12; i++) updMetrics();
  new IntersectionObserver(([en]) => {
    diagramOn = en.isIntersecting;
    if (diagramOn && !loopStarted && !reduceMotion) { loopStarted = true; loop(); setInterval(() => diagramOn && updMetrics(), 1400); }
  }, { threshold: 0.15 }).observe(svg);

  /* ---------------- API console ---------------- */
  const API = {
    me: {
      name: "Muhammad Fajarudeen",
      role: "Node.js / MERN Stack Developer",
      experience_years: 3,
      location: "Kannur, Kerala, India",
      timezone: "Asia/Kolkata (UTC+05:30)",
      currently: { company: "Emstell Technology Consulting", base: "Kuwait", mode: "remote", since: "2024-12" },
      open_to: ["remote", "hybrid"],
      strengths: ["REST API design", "query & performance tuning", "payments & integrations", "end-to-end ownership"],
      links: { github: "github.com/Fajarudeen", linkedin: "linkedin.com/in/muhammad-fajarudeen-kp" },
    },
    stack: {
      languages: ["JavaScript", "TypeScript", "SQL", "NoSQL"],
      backend: ["Node.js", "Express", "Adonis.js"],
      frontend: ["React", "Next.js", "Nuxt 3", "Tailwind CSS"],
      databases: ["MongoDB (Atlas, Mongoose)", "MySQL"],
      cloud: ["Amazon S3", "Vercel", "Netlify", "Coolify", "DreamHost"],
      integrations: ["Stripe", "Razorpay", "MyFatoorah", "Firebase", "Brevo", "OneSignal"],
      tools: ["Git", "GitHub", "Postman", "Hoppscotch"],
    },
    projects: [
      { name: "Approach", url: "https://tryapproach.net", type: "booking marketplace", stack: ["React", "Adonis.js", "TypeScript", "MySQL"], status: "live" },
      { name: "Emerging Markets Conference", url: "https://www.emergingmarketsconference.org", type: "conference platform", stack: ["Next.js", "Node.js", "Express", "MongoDB"], status: "live" },
      { name: "iKounselor", url: "https://www.ikounselor.com", type: "study-abroad platform", stack: ["Next.js", "Node.js", "Express", "MongoDB"], status: "live" },
    ],
    experience: [
      { role: "Node.js Developer", company: "Emstell Technology Consulting", period: "2024-12 → present", wins: ["+30% data retrieval", "−25% page load", "−20% deploy time"] },
      { role: "Backend Developer", company: "Urbanhub Innovations", period: "2023-03 → 2024-11", wins: ["−40% API response time", "−30% feature dev time"] },
      { role: "Live Project Assistant (Intern)", company: "Intplus LLP", period: "2021-11 → 2022-05", wins: ["first production MERN app"] },
    ],
    education: [
      { degree: "Master of Computer Applications", school: "Manipal University (Online)", years: "2024 → 2026", cgpa: 8.12 },
      { degree: "Bachelor of Computer Applications", school: "Kannur University", years: "2019 → 2022", cgpa: 6.9 },
    ],
    hire: {
      available: true,
      roles: ["Backend Developer", "Node.js Developer", "MERN / Full-stack Developer"],
      work_modes: ["remote", "hybrid"],
      response_time: "< 24h",
      contact: { email: EMAIL, phone: "+91 87143 59066" },
      next_step: "Copy the email above — or hit ⌘K → 'Email me'",
    },
  };
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const highlight = (json) => esc(json).replace(
    /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?)|([{}\[\],])/g,
    (m, str, colon, bool, num, punc) => {
      if (str) return colon ? `<span class="k">${str}</span><span class="p">${colon}</span>` : `<span class="s">${str}</span>`;
      if (bool) return `<span class="b">${bool}</span>`;
      if (num) return `<span class="n">${num}</span>`;
      if (punc) return `<span class="p">${punc}</span>`;
      return m;
    });

  const body = $("#console-body"), pathEl = $("#console-path");
  const cTime = $("#c-time"), cSize = $("#c-size"), cStatus = $("#c-status");
  let current = "me", typing = 0;
  const send = (ep = current) => {
    current = ep;
    const token = ++typing;
    pathEl.textContent = "/v1/" + ep;
    $$(".endpoint").forEach((b) => b.classList.toggle("is-active", b.dataset.ep === ep));
    const json = JSON.stringify(API[ep], null, 2);
    const lines = highlight(json).split("\n");
    cStatus.textContent = "…"; cTime.textContent = "— ms"; cSize.textContent = "— B";
    body.innerHTML = '<span class="caret"></span>';
    const latency = rand(18, 64);
    setTimeout(() => {
      if (token !== typing) return;
      cStatus.textContent = "200 OK";
      cTime.textContent = latency + " ms";
      cSize.textContent = new Blob([json]).size.toLocaleString() + " B";
      if (reduceMotion) { body.innerHTML = lines.join("\n"); return; }
      let i = 0;
      const next = () => {
        if (token !== typing) return;
        i++;
        body.innerHTML = lines.slice(0, i).join("\n") + (i < lines.length ? '\n<span class="caret"></span>' : "");
        if (i < lines.length) setTimeout(next, 14);
      };
      next();
    }, latency * 4);
  };
  $$(".endpoint").forEach((b) => b.addEventListener("click", () => send(b.dataset.ep)));
  $("#send-btn").addEventListener("click", () => send());
  new IntersectionObserver(([en], obs) => { if (en.isIntersecting) { send("me"); obs.disconnect(); } }, { threshold: 0.3 }).observe(body);

  /* ---------------- command palette ---------------- */
  const cmdk = $("#cmdk"), cmdInput = $("#cmdk-input"), cmdList = $("#cmdk-list");
  const open = (url) => window.open(url, "_blank", "noopener");
  const COMMANDS = [
    { g: "Navigate", l: "Selected work", i: "01", a: () => scrollToTarget("#work"), k: "projects portfolio" },
    { g: "Navigate", l: "How I build", i: "02", a: () => scrollToTarget("#system"), k: "architecture system approach" },
    { g: "Navigate", l: "About & API console", i: "03", a: () => scrollToTarget("#about"), k: "bio json" },
    { g: "Navigate", l: "Experience", i: "04", a: () => scrollToTarget("#experience"), k: "jobs career timeline" },
    { g: "Navigate", l: "Stack", i: "05", a: () => scrollToTarget("#stack"), k: "skills tech tools" },
    { g: "Navigate", l: "Education & certifications", i: "06", a: () => scrollToTarget("#credentials"), k: "degree mca bca coursera" },
    { g: "Navigate", l: "Contact", i: "07", a: () => scrollToTarget("#contact"), k: "hire email" },
    { g: "Actions", l: "Copy email address", i: "@", a: copyEmail, h: "clipboard", k: "mail" },
    { g: "Actions", l: "Email me", i: "✉", a: () => { location.href = "mailto:" + EMAIL; }, h: "mailto", k: "contact hire" },
    { g: "Actions", l: "Open LinkedIn", i: "in", a: () => open("https://linkedin.com/in/muhammad-fajarudeen-kp"), h: "↗", k: "social" },
    { g: "Actions", l: "Open GitHub", i: "gh", a: () => open("https://github.com/Fajarudeen"), h: "↗", k: "code social" },
    { g: "Projects", l: "Approach — tryapproach.net", i: "A", a: () => open("https://tryapproach.net/"), h: "↗", k: "marketplace adonis mysql" },
    { g: "Projects", l: "Emerging Markets Conference", i: "E", a: () => open("https://www.emergingmarketsconference.org/"), h: "↗", k: "emc academic" },
    { g: "Projects", l: "iKounselor — ikounselor.com", i: "i", a: () => open("https://www.ikounselor.com/"), h: "↗", k: "study abroad education" },
    { g: "API", l: "GET /v1/hire", i: "{}", a: () => { scrollToTarget("#about"); setTimeout(() => send("hire"), 700); }, h: "json", k: "available recruit" },
  ];
  let filtered = COMMANDS, active = 0;
  const renderCmd = () => {
    const q = cmdInput.value.trim().toLowerCase();
    filtered = COMMANDS.filter((c) => !q || (c.l + " " + c.g + " " + (c.k || "")).toLowerCase().includes(q));
    active = Math.min(active, Math.max(0, filtered.length - 1));
    if (!filtered.length) { cmdList.innerHTML = `<div class="cmdk-empty">No results for “${esc(q)}”</div>`; return; }
    let lastG = "", html = "";
    filtered.forEach((c, i) => {
      if (c.g !== lastG) { html += `<div class="cmdk-group">${c.g}</div>`; lastG = c.g; }
      html += `<button class="cmdk-item${i === active ? " is-active" : ""}" data-i="${i}"><span class="ico">${c.i}</span>${esc(c.l)}${c.h ? `<span class="hint">${c.h}</span>` : ""}</button>`;
    });
    cmdList.innerHTML = html;
    const a = $(".cmdk-item.is-active", cmdList); a && a.scrollIntoView({ block: "nearest" });
  };
  const openCmd = () => {
    cmdk.classList.add("is-open"); cmdInput.value = ""; active = 0; renderCmd();
    lenis && lenis.stop(); cmdInput.focus();
  };
  const closeCmd = () => { cmdk.classList.remove("is-open"); lenis && lenis.start(); };
  const runCmd = (i) => { const c = filtered[i]; if (!c) return; closeCmd(); setTimeout(c.a, 60); };
  cmdInput.addEventListener("input", () => { active = 0; renderCmd(); });
  cmdList.addEventListener("click", (e) => { const b = e.target.closest(".cmdk-item"); b && runCmd(+b.dataset.i); });
  cmdList.addEventListener("pointermove", (e) => {
    const b = e.target.closest(".cmdk-item"); if (!b || +b.dataset.i === active) return;
    active = +b.dataset.i; $$(".cmdk-item", cmdList).forEach((x) => x.classList.toggle("is-active", +x.dataset.i === active));
  });
  cmdk.addEventListener("click", (e) => { if (e.target === cmdk) closeCmd(); });
  $$("[data-cmdk-open]").forEach((b) => b.addEventListener("click", openCmd));
  document.addEventListener("keydown", (e) => {
    const isOpen = cmdk.classList.contains("is-open");
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); isOpen ? closeCmd() : openCmd(); return; }
    if (!isOpen && e.key === "/" && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); openCmd(); return; }
    if (e.key === "Escape") { if (isOpen) closeCmd(); closeMenu(); return; }
    if (!isOpen) return;
    if (e.key === "ArrowDown") { e.preventDefault(); active = (active + 1) % filtered.length; renderCmd(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); active = (active - 1 + filtered.length) % filtered.length; renderCmd(); }
    else if (e.key === "Enter") { e.preventDefault(); runCmd(active); }
  });

  /* ---------------- hello, fellow dev ---------------- */
  console.log(
    "%cf%c  Hey, you opened DevTools — my kind of person.\n    Hand-built with vanilla JS, no framework. Let's talk: " + EMAIL,
    "background:#c8ff4d;color:#0b0d04;font:italic 20px Georgia;padding:2px 9px;border-radius:6px",
    "color:#b4b4b8;font:12px ui-monospace,monospace"
  );
})();

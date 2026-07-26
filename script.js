/* ============================================================
   STAND UP ($JERRI) — Cinematic Edition Script
   Vanilla JS only. Sections:
   0 Config · 1 Loader · 2 Cursor · 3 Particles · 4 Scroll Progress
   5 Chapter Rail + Scene Grade · 6 Nav · 7 Hero Parallax + Letters
   8 Generic Reveal · 9 Relate Sequence · 10 Magnetic Buttons
   11 Dashboard/API stub · 12 Contract + Buy links
   ============================================================ */

(function () {
  "use strict";

  /* ------------------------------------------------------------
     0. CONFIG — edit when the token goes live
  ------------------------------------------------------------ */
  const CONFIG = {
    contractAddress: "",
    pumpFunUrl: "",
    chartUrl: "",
    dataApiUrl: ""
  };

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isCoarsePointer = window.matchMedia("(hover: none), (pointer: coarse)").matches;

  /* ------------------------------------------------------------
     1. LOADER — cinematic shutter open
  ------------------------------------------------------------ */
  function initLoader() {
    const loader = document.getElementById("loader");
    if (!loader) return;
    document.body.style.overflow = "hidden";
    const done = () => {
      loader.classList.add("hidden");
      document.body.style.overflow = "";
      setTimeout(() => { loader.style.display = "none"; }, 1200);
    };
    window.addEventListener("load", () => setTimeout(done, 900));
    setTimeout(done, 3200); // safety net
  }

  /* ------------------------------------------------------------
     2. CUSTOM CURSOR
  ------------------------------------------------------------ */
  function initCursor() {
    if (isCoarsePointer || reduceMotion) return;
    const ring = document.getElementById("cursorRing");
    const dot = document.getElementById("cursorDot");
    if (!ring || !dot) return;

    let rx = window.innerWidth / 2, ry = window.innerHeight / 2;
    let tx = rx, ty = ry;

    window.addEventListener("mousemove", (e) => {
      tx = e.clientX; ty = e.clientY;
      dot.style.transform = `translate(${tx}px, ${ty}px) translate(-50%,-50%)`;
    });

    function loop() {
      rx += (tx - rx) * 0.16;
      ry += (ty - ry) * 0.16;
      ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%,-50%)`;
      requestAnimationFrame(loop);
    }
    loop();

    const interactive = "a, button, .btn, .rail-dot, .diff-card, .dash-card, .tl-item";
    document.querySelectorAll(interactive).forEach((el) => {
      el.addEventListener("mouseenter", () => ring.classList.add("active"));
      el.addEventListener("mouseleave", () => ring.classList.remove("active"));
    });
  }

  /* ------------------------------------------------------------
     3. PARTICLES (soft aurum starfield)
  ------------------------------------------------------------ */
  function initParticles() {
    const canvas = document.getElementById("particles");
    if (!canvas || reduceMotion) return;
    const ctx = canvas.getContext("2d");
    let particles = [];
    let w, h;

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = document.documentElement.scrollHeight;
    }
    function makeParticles() {
      const count = Math.min(110, Math.floor((w * window.innerHeight) / 16000));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.5 + 0.4,
        vy: Math.random() * 0.2 + 0.04,
        alpha: Math.random() * 0.45 + 0.1,
        gold: Math.random() > 0.65
      }));
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      const viewTop = window.scrollY - 200;
      const viewBottom = window.scrollY + window.innerHeight + 200;
      particles.forEach((p) => {
        if (p.y < viewTop || p.y > viewBottom) return;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.gold ? `rgba(232,185,78,${p.alpha})` : `rgba(243,239,230,${p.alpha * 0.5})`;
        ctx.fill();
        p.y -= p.vy;
        if (p.y < viewTop - 20) p.y = viewBottom + 20;
      });
      requestAnimationFrame(draw);
    }
    resize(); makeParticles(); draw();
    window.addEventListener("resize", () => { resize(); makeParticles(); });
  }

  /* ------------------------------------------------------------
     4. SCROLL PROGRESS BAR
  ------------------------------------------------------------ */
  function initScrollProgress() {
    const bar = document.getElementById("scrollProgressBar");
    if (!bar) return;
    function update() {
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
      bar.style.width = pct + "%";
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
  }

  /* ------------------------------------------------------------
     5. CHAPTER RAIL + SCENE COLOR GRADE
  ------------------------------------------------------------ */
  function initChapterRailAndGrade() {
    const scenes = Array.from(document.querySelectorAll(".scene"));
    const railDots = Array.from(document.querySelectorAll(".rail-dot"));
    const grade = document.getElementById("sceneGrade");
    if (!scenes.length) return;

    const sectionToRail = {};
    railDots.forEach((dot) => {
      const id = dot.getAttribute("href").replace("#", "");
      sectionToRail[id] = dot;
    });

    if (!("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          railDots.forEach((d) => d.classList.remove("active"));
          if (sectionToRail[id]) sectionToRail[id].classList.add("active");

          if (grade) {
            const rgb = entry.target.dataset.grade;
            if (rgb) grade.style.backgroundColor = `rgb(${rgb})`;
          }
        });
      },
      { threshold: 0.5 }
    );
    scenes.forEach((s) => observer.observe(s));
  }

  /* ------------------------------------------------------------
     6. NAV — scrolled state + mobile toggle
  ------------------------------------------------------------ */
  function initNav() {
    const nav = document.getElementById("siteNav");
    const toggle = document.getElementById("navToggle");
    if (!nav) return;
    const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    if (toggle) {
      toggle.addEventListener("click", () => {
        const open = nav.classList.toggle("open");
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
      });
      nav.querySelectorAll(".nav-links a").forEach((link) => {
        link.addEventListener("click", () => {
          nav.classList.remove("open");
          toggle.setAttribute("aria-expanded", "false");
        });
      });
    }
  }

  /* ------------------------------------------------------------
     7. HERO PARALLAX + LETTER STAGGER TITLE
  ------------------------------------------------------------ */
  function initHeroParallax() {
    const layers = document.querySelectorAll(".hero-layer");
    if (!layers.length || reduceMotion) return;
    function onScroll() {
      const y = window.scrollY;
      layers.forEach((layer) => {
        const speed = parseFloat(layer.dataset.speed || "0.1");
        layer.style.transform = `translateY(${y * speed}px)`;
      });
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  function initLetterStagger() {
    const el = document.querySelector(".letter-stagger");
    if (!el) return;
    const text = el.dataset.text || el.textContent;
    el.innerHTML = "";
    text.split("").forEach((ch, i) => {
      const span = document.createElement("span");
      span.className = "char";
      span.textContent = ch === " " ? "\u00A0" : ch;
      span.style.transitionDelay = (i * 0.045) + "s";
      el.appendChild(span);
    });

    if (reduceMotion) {
      el.querySelectorAll(".char").forEach((c) => c.classList.add("in-view"));
      return;
    }
    // Reveal shortly after load so it reads as part of the intro sequence
    setTimeout(() => {
      el.querySelectorAll(".char").forEach((c) => c.classList.add("in-view"));
    }, 600);
  }

  /* ------------------------------------------------------------
     8. GENERIC SCROLL REVEAL (.reveal / .split-reveal)
  ------------------------------------------------------------ */
  function initScrollReveal() {
    const targets = document.querySelectorAll(".reveal, .split-reveal");
    if (!targets.length) return;
    if (reduceMotion || !("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("in-view"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -60px 0px" }
    );
    targets.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------
     9. RELATE — crossfading question sequence, then payoff
  ------------------------------------------------------------ */
  function initRelateSequence() {
    const section = document.getElementById("relate");
    const stage = document.getElementById("relateStage");
    const finalReveal = document.getElementById("relateReveal");
    if (!section || !stage) return;

    const questions = Array.from(stage.querySelectorAll(".relate-question"))
      .sort((a, b) => Number(a.dataset.order) - Number(b.dataset.order));

    if (reduceMotion || !("IntersectionObserver" in window)) {
      questions.forEach((q) => q.classList.add("in-view"));
      if (finalReveal) finalReveal.classList.add("in-view");
      return;
    }

    let triggered = false;
    const HOLD = 1500; // ms each question stays visible

    function runSequence() {
      questions.forEach((q, i) => {
        setTimeout(() => {
          questions.forEach((other) => other.classList.remove("in-view", "out-view"));
          q.classList.add("in-view");
          if (i > 0) questions[i - 1].classList.add("out-view");
        }, i * HOLD);
      });
      setTimeout(() => {
        if (finalReveal) finalReveal.classList.add("in-view");
      }, questions.length * HOLD + 300);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !triggered) {
            triggered = true;
            runSequence();
            observer.disconnect();
          }
        });
      },
      { threshold: 0.5 }
    );
    observer.observe(section);
  }

  /* ------------------------------------------------------------
     10. MAGNETIC BUTTONS
  ------------------------------------------------------------ */
  function initMagneticButtons() {
    if (isCoarsePointer || reduceMotion) return;
    document.querySelectorAll(".magnetic").forEach((btn) => {
      btn.addEventListener("mousemove", (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.18}px, ${y * 0.28}px)`;
      });
      btn.addEventListener("mouseleave", () => {
        btn.style.transform = "translate(0,0)";
      });
    });
  }

  /* ------------------------------------------------------------
     11. LIVE TOKEN DASHBOARD — placeholders now, API-ready later
  ------------------------------------------------------------ */
  function formatUSD(n) {
    if (n === null || n === undefined || isNaN(n)) return "$—";
    return "$" + Number(n).toLocaleString(undefined, { maximumFractionDigits: 2 });
  }
  function applyDashboardData(data) {
    const map = {
      price: data.price !== undefined ? "$" + Number(data.price).toFixed(8) : null,
      marketCap: formatUSD(data.marketCap),
      liquidity: formatUSD(data.liquidity),
      volume24h: formatUSD(data.volume24h),
      holders: data.holders !== undefined ? Number(data.holders).toLocaleString() : null,
      network: data.network || null,
      status: data.status || null,
      supply: data.supply !== undefined ? Number(data.supply).toLocaleString() : null
    };
    Object.entries(map).forEach(([key, value]) => {
      if (value === null) return;
      const card = document.querySelector(`.dash-card[data-metric="${key}"] .dash-value`);
      if (card) card.textContent = value;
    });
  }
  async function fetchLiveData() {
    if (!CONFIG.dataApiUrl) return;
    try {
      const res = await fetch(CONFIG.dataApiUrl);
      if (!res.ok) throw new Error("Bad response from data API");
      const json = await res.json();
      applyDashboardData({
        price: json.price, marketCap: json.marketCap, liquidity: json.liquidity,
        volume24h: json.volume24h, holders: json.holders, network: json.network,
        status: json.status, supply: json.supply
      });
    } catch (err) {
      console.warn("[STAND UP] Live data fetch skipped:", err.message);
    }
  }

  /* ------------------------------------------------------------
     12. CONTRACT ADDRESS + BUY LINKS
  ------------------------------------------------------------ */
  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove("show"), 2200);
  }
  function shortenAddress(addr) {
    if (addr.length <= 12) return addr;
    return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
  }
  function initContractAndLinks() {
    const addressEls = [document.getElementById("contractAddress"), document.getElementById("contractAddress2")].filter(Boolean);
    const copyBtns = [document.getElementById("copyContractBtn"), document.getElementById("copyContractBtn2")].filter(Boolean);
    const chartBtns = [document.getElementById("viewChartBtn"), document.getElementById("viewChartBtn2")].filter(Boolean);
    const buyBtns = [
      document.getElementById("buyPumpBtn"),
      document.getElementById("buyPumpBtn2"),
      document.getElementById("buyPumpBtn3"),
      document.getElementById("pumpSocialBtn")
    ].filter(Boolean);

    const hasAddress = Boolean(CONFIG.contractAddress);
    if (hasAddress) addressEls.forEach((el) => (el.textContent = shortenAddress(CONFIG.contractAddress)));

    copyBtns.forEach((btn) => {
      btn.addEventListener("click", async () => {
        if (!hasAddress) { showToast("Contract goes live at launch"); return; }
        try {
          await navigator.clipboard.writeText(CONFIG.contractAddress);
          showToast("Contract address copied");
        } catch {
          showToast("Copy failed — select manually");
        }
      });
    });

    chartBtns.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        if (!CONFIG.chartUrl) { e.preventDefault(); showToast("Chart goes live at launch"); }
        else btn.setAttribute("href", CONFIG.chartUrl);
      });
    });

    buyBtns.forEach((btn) => {
      const scrollsToSection = btn.getAttribute("href") === "#buy";
      btn.addEventListener("click", (e) => {
        if (!CONFIG.pumpFunUrl) {
          if (!scrollsToSection) e.preventDefault();
          showToast("Buy link goes live at launch");
        } else {
          btn.setAttribute("href", CONFIG.pumpFunUrl);
        }
      });
    });
  }

  /* ------------------------------------------------------------
     INIT
  ------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    initLoader();
    initCursor();
    initParticles();
    initScrollProgress();
    initChapterRailAndGrade();
    initNav();
    initHeroParallax();
    initLetterStagger();
    initScrollReveal();
    initRelateSequence();
    initMagneticButtons();
    initContractAndLinks();
    fetchLiveData();
  });
})();

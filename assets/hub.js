(() => {
  "use strict";
  const toast = document.querySelector("#toast");
  let toastTimer;
  const say = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
  };
  document.querySelectorAll("[data-missing-link]").forEach((link) =>
    link.addEventListener("click", (event) => {
      event.preventDefault();
      say(link.dataset.missingLink || "该入口尚未配置");
    }),
  );
  const deferredGameImages = [...document.querySelectorAll("img[data-hub-src]")];
  if (deferredGameImages.length) {
    const imageQueue = [];
    let imageLoads = 0;
    const loadNextImage = () => {
      while (imageLoads < 2 && imageQueue.length) {
        const image = imageQueue.shift();
        if (!image?.dataset.hubSrc) continue;
        imageLoads++;
        const done = () => {
          imageLoads--;
          image.removeEventListener("load", done);
          image.removeEventListener("error", done);
          loadNextImage();
        };
        image.addEventListener("load", done);
        image.addEventListener("error", done);
        image.src = image.dataset.hubSrc;
        delete image.dataset.hubSrc;
      }
    };
    const queueImage = (image) => {
      if (!image?.dataset.hubSrc || image.dataset.hubQueued) return;
      image.dataset.hubQueued = "1";
      imageQueue.push(image);
      loadNextImage();
    };
    if ("IntersectionObserver" in window) {
      const gameImageObserver = new IntersectionObserver(
        (entries) =>
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            gameImageObserver.unobserve(entry.target);
            queueImage(entry.target);
          }),
        { rootMargin: "260px 0px" },
      );
      deferredGameImages.forEach((image) => gameImageObserver.observe(image));
    } else deferredGameImages.forEach(queueImage);
  }

  const tabs = document.querySelector("[data-tabs]");
  if (tabs) {
    tabs.addEventListener("click", (e) => {
      const b = e.target.closest("[data-tab]");
      if (!b) return;
      tabs
        .querySelectorAll("[data-tab]")
        .forEach((x) => x.classList.toggle("active", x === b));
      document.querySelectorAll("[data-panel]").forEach((p) => {
        const selected = p.dataset.panel === b.dataset.tab;
        p.style.display = selected
          ? p.classList.contains("draw-current")
            ? "flex"
            : "block"
          : "none";
      });
      if (b.dataset.tab === "trend") drawTrend();
    });
  }
  const typeBar = document.querySelector(".game-types"),
    search = document.querySelector("#gameSearch");
  let activeType = "all",
    activePlatform = "all";
  const filterGames = () => {
    let shown = 0,
      q = (search?.value || "").trim().toLowerCase();
    document.querySelectorAll(".game-card").forEach((c) => {
      let ok =
        (activeType === "all" || c.dataset.category === activeType) &&
        (activePlatform === "all" ||
          (c.dataset.name || "").includes(activePlatform)) &&
        (!q || (c.dataset.name || "").toLowerCase().includes(q));
      c.hidden = !ok;
      if (ok) shown++;
    });
    const empty = document.querySelector("#gameEmpty");
    if (empty) empty.hidden = shown > 0;
  };
  typeBar?.addEventListener("click", (e) => {
    const b = e.target.closest("[data-filter]");
    if (!b) return;
    activeType = b.dataset.filter;
    typeBar
      .querySelectorAll("[data-filter]")
      .forEach((x) => x.classList.toggle("active", x === b));
    filterGames();
  });
  search?.addEventListener("input", filterGames);
  document.querySelectorAll(".platform-card").forEach((card) =>
    card.addEventListener("click", (e) => {
      if (card.getAttribute("href") === "#games") {
        e.preventDefault();
        activePlatform = card.dataset.platform || "all";
        const games = document.querySelector("#games");
        if (games) games.hidden = false;
        filterGames();
        requestAnimationFrame(() =>
          games?.scrollIntoView({ behavior: "smooth", block: "start" }),
        );
      }
    }),
  );
  const catalogCards = [...document.querySelectorAll("[data-game-card]")],
    keyword = document.querySelector("#gameKeyword"),
    searchButton = document.querySelector("#gameSearchButton"),
    loadMore = document.querySelector("#loadMoreGames");
  let catalogLimit = 30;
  const renderCatalog = () => {
    const q = (keyword?.value || "").trim().toLowerCase();
    let matches = 0;
    catalogCards.forEach((card) => {
      const matched = !q || (card.dataset.name || "").includes(q);
      if (matched) matches++;
      card.hidden = !matched || (!q && matches > catalogLimit);
    });
    if (loadMore) loadMore.hidden = !!q || catalogLimit >= matches;
  };
  keyword?.addEventListener("input", () => {
    catalogLimit = 30;
    renderCatalog();
  });
  searchButton?.addEventListener("click", renderCatalog);
  loadMore?.addEventListener("click", () => {
    catalogLimit += 30;
    renderCatalog();
  });
  if (catalogCards.length) renderCatalog();
  document.querySelectorAll("[data-auth-tab]").forEach((b) =>
    b.addEventListener("click", () => {
      document
        .querySelectorAll("[data-auth-tab]")
        .forEach((x) => x.classList.toggle("active", x === b));
      document
        .querySelectorAll("[data-auth-panel]")
        .forEach((p) => (p.hidden = p.dataset.authPanel !== b.dataset.authTab));
    }),
  );
  const modal = document.querySelector("#demoModal"),
    title = document.querySelector("#demoTitle"),
    machine = document.querySelector("#demoMachine"),
    result = document.querySelector("#demoResult"),
    start = document.querySelector("#demoStart");
  document.querySelectorAll("[data-demo]").forEach((b) =>
    b.addEventListener("click", () => {
      if (title) title.textContent = b.dataset.demo || "免费试玩";
      if (result) result.textContent = "点击开始，体验免费积分游戏";
      if (modal) modal.hidden = false;
    }),
  );
  document.querySelectorAll("[data-demo-close]").forEach((b) =>
    b.addEventListener("click", () => {
      if (modal) modal.hidden = true;
    }),
  );
  start?.addEventListener("click", () => {
    start.disabled = true;
    const timer = setInterval(
      () => machine?.querySelectorAll("b").forEach((x) => (x.textContent = String(Math.floor(Math.random() * 10)))),
      70,
    );
    const numbers = [Math.floor(Math.random() * 10), Math.floor(Math.random() * 10), Math.floor(Math.random() * 10)];
    const won = numbers[0] === numbers[1] || numbers[1] === numbers[2];
    setTimeout(() => {
      clearInterval(timer);
      machine?.querySelectorAll("b").forEach((x, i) => (x.textContent = String(numbers[i])));
      result.textContent = won ? "恭喜获得 20 试玩积分（静态站不保存）" : "本轮体验完成，再试一次吧";
      start.disabled = false;
    }, 650);
  });
  const dataEl = document.querySelector("#drawData");
  let draws = [];
  try {
    draws = JSON.parse(dataEl?.textContent || "[]");
  } catch (_) {
    draws = [];
  }
  function nums(d) {
    return String(d.numbers || "")
      .split(/[,，\s]+/)
      .map(Number)
      .filter(Number.isFinite);
  }
  function drawTrend() {
    const c = document.querySelector("#trendCanvas");
    if (!c || c.dataset.drawn) return;
    c.dataset.drawn = "1";
    const ctx = c.getContext("2d"),
      w = c.width,
      h = c.height,
      p = 35,
      vals = draws
        .slice(0, 18)
        .reverse()
        .map((d) => nums(d).reduce((a, b) => a + b, 0));
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = "#e8e0f0";
    ctx.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      let y = p + ((h - 2 * p) * i) / 4;
      ctx.beginPath();
      ctx.moveTo(p, y);
      ctx.lineTo(w - p, y);
      ctx.stroke();
    }
    if (!vals.length) return;
    let max = Math.max(1, ...vals),
      min = Math.min(0, ...vals);
    ctx.strokeStyle =
      getComputedStyle(document.documentElement).getPropertyValue(
        "--primary",
      ) || "#7441c8";
    ctx.lineWidth = 5;
    ctx.lineJoin = "round";
    ctx.beginPath();
    vals.forEach((v, i) => {
      let x = p + (w - 2 * p) * (vals.length === 1 ? 0 : i / (vals.length - 1)),
        y = h - p - ((v - min) / (max - min || 1)) * (h - 2 * p);
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    });
    ctx.stroke();
  }
  if (draws.length) {
    const miss = document.querySelector("#missingGrid");
    if (miss) {
      let latest = draws.slice(0, 20).map(nums);
      miss.innerHTML = Array.from({ length: 10 }, (_, n) => {
        let i = latest.findIndex((a) => a.includes(n));
        return `<div><b>${n}</b><span>${i < 0 ? "20+" : i} 期未出</span></div>`;
      }).join("");
    }
    const dragon = document.querySelector("#dragonList");
    if (dragon) {
      let labels = ["大", "小", "单", "双"],
        rows = labels.map((label) => {
          let streak = 0;
          for (const d of draws) {
            if (String(d.result || "").includes(label)) streak++;
            else break;
          }
          return `<div><b>${label}</b><span>连续 ${streak} 期</span></div>`;
        });
      dragon.innerHTML = rows.join("");
    }
  }
})();

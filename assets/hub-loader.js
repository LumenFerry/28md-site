(() => {
  "use strict";

  const listNode = document.querySelector("#preloadImages");
  const bar = document.querySelector("#loaderBar");
  const percent = document.querySelector("#loaderPercent");
  const count = document.querySelector("#loaderCount");
  const text = document.querySelector("#loaderText");
  const started = performance.now();
  const deadline = 4200;
  const concurrency = 6;
  let images = [];
  let completed = 0;
  let cursor = 0;
  let active = 0;
  let redirected = false;

  try {
    images = [...new Set(JSON.parse(listNode?.textContent || "[]"))].filter(
      (url) => typeof url === "string" && url.length > 0,
    );
  } catch (_) {
    images = [];
  }

  const update = () => {
    const value = images.length
      ? Math.min(100, Math.round((completed / images.length) * 100))
      : 100;
    if (bar) bar.style.width = `${value}%`;
    if (percent) percent.textContent = String(value);
    if (count) count.textContent = `${completed} / ${images.length}`;
  };

  const enter = () => {
    if (redirected) return;
    redirected = true;
    if (text) text.textContent = "分类卡片已就绪，正在进入试玩大厅…";
    if (bar) bar.style.width = "100%";
    if (percent) percent.textContent = "100";
    const remaining = Math.max(0, 700 - (performance.now() - started));
    setTimeout(
      () => location.replace("/hub-games.html"),
      remaining + 120,
    );
  };

  const pump = () => {
    if (!images.length || completed >= images.length) {
      enter();
      return;
    }
    while (!redirected && active < concurrency && cursor < images.length) {
      const url = images[cursor++];
      const image = new Image();
      active++;
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        active--;
        completed++;
        update();
        pump();
      };
      image.onload = done;
      image.onerror = done;
      image.decoding = "async";
      image.fetchPriority = cursor <= 6 ? "high" : "auto";
      image.src = url;
      setTimeout(done, 2600);
    }
  };

  update();
  pump();
  setTimeout(enter, deadline);
})();

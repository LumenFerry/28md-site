(() => {
  const toast = document.getElementById('toast');
  let toastTimer;
  const say = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 1800);
  };
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href]');
    if (!link || !link.hasAttribute('data-missing-link')) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    say(link.dataset.missingLink || '该入口尚未配置');
  }, true);
  const copy = document.getElementById('copy');
  if (copy) copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(location.origin); say('官网地址已复制'); }
    catch (_) { prompt('复制官网地址', location.origin); }
  });
  const loadImage = (img) => {
    if (img?.dataset.src && !img.getAttribute('src')) { img.src = img.dataset.src; delete img.dataset.src; }
  };
  window.initHomeContent = () => {
    const slides = [...document.querySelectorAll('.slide')];
    const dots = document.querySelector('.dots');
    const carousel = document.querySelector('.carousel-container');
    slides.forEach((slide) => {
      const img = slide.querySelector('.slide-image');
      if (!img) return;
      const fail = () => slide.classList.add('image-error');
      img.addEventListener('error', fail);
      if (img.getAttribute('src') && img.complete && !img.naturalWidth) fail();
    });
    if (slides.length > 1 && dots && carousel) {
      let i = 0, timer;
      const prepare = (n) => loadImage(slides[(n + slides.length) % slides.length]?.querySelector('.slide-image'));
      const show = (n) => {
        const next = (n + slides.length) % slides.length;
        prepare(next);
        slides[i].classList.remove('visible');
        dots.children[i]?.classList.remove('active');
        i = next;
        slides[i].classList.add('visible');
        dots.children[i]?.classList.add('active');
        setTimeout(() => prepare(i + 1), 500);
      };
      slides.forEach((_, n) => {
        const dot = document.createElement('i');
        if (!n) dot.classList.add('active');
        dot.addEventListener('click', () => show(n));
        dots.appendChild(dot);
      });
      const start = () => { timer = setInterval(() => show(i + 1), +(carousel.dataset.delay || 5000)); };
      const stop = () => clearInterval(timer);
      let x = 0;
      carousel.addEventListener('touchstart', (e) => { x = e.touches[0].clientX; stop(); }, {passive: true});
      carousel.addEventListener('touchend', (e) => {
        const dx = e.changedTouches[0].clientX - x;
        if (Math.abs(dx) > 35) show(i + (dx < 0 ? 1 : -1));
        start();
      }, {passive: true});
      if ('requestIdleCallback' in window) requestIdleCallback(() => prepare(1), {timeout: 1800});
      else setTimeout(() => prepare(1), 1200);
      start();
    }
    const ticker = document.querySelector('.ticker-inner');
    if (ticker?.children.length) ticker.append(...[...ticker.children].map((child) => child.cloneNode(true)));
    const popup = document.getElementById('sitePopup');
    if (popup && !popup.hidden) {
      const key = 'navNotice:' + location.host;
      const close = () => {
        popup.classList.remove('show');
        popup.setAttribute('aria-hidden', 'true');
        sessionStorage.setItem(key, '1');
        document.body.classList.remove('popup-open');
      };
      if (!sessionStorage.getItem(key)) setTimeout(() => {
        loadImage(popup.querySelector('[data-src]'));
        popup.classList.add('show');
        popup.setAttribute('aria-hidden', 'false');
        document.body.classList.add('popup-open');
      }, 260);
      popup.querySelectorAll('[data-popup-close]').forEach((el) => el.addEventListener('click', close));
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && popup.classList.contains('show')) close(); });
    }
  };
})();

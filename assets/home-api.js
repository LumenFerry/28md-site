(() => {
  const q = (selector, root = document) => root.querySelector(selector);
  const el = (tag, className, content) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content != null) node.textContent = String(content);
    return node;
  };
  const safeLink = (value) => {
    if (typeof value !== 'string') return '#';
    if (value.startsWith('/') && !value.startsWith('//')) return value;
    try { const url = new URL(value); if (['http:', 'https:'].includes(url.protocol)) return url.href; } catch (_) {}
    return '#';
  };
  const safeImage = (value) => {
    if (typeof value !== 'string') return '';
    if (value.startsWith('/') && !value.startsWith('//')) return value;
    try { const url = new URL(value); if (['http:', 'https:'].includes(url.protocol)) return url.href; } catch (_) {}
    return '';
  };
  const img = (src, alt, className, width, height) => {
    const node = el('img', className);
    node.src = safeImage(src);
    node.alt = alt || '';
    node.width = width;
    node.height = height;
    node.decoding = 'async';
    return node;
  };
  const appLink = (app, className, missing) => {
    const link = el('a', className);
    link.href = safeLink(app.url);
    link.dataset.trackId = String(app.id || 0);
    link.dataset.trackName = app.name || '';
    link.dataset.trackUrl = link.href;
    if (link.getAttribute('href') === '#') link.dataset.missingLink = missing;
    return link;
  };
  const render = (data) => {
    const site = data.site, visible = data.visible, apps = data.apps || [];
    document.title = site.name || '官方导航';
    const cssColor = /^#[0-9a-fA-F]{6}$/;
    if (cssColor.test(site.primary_color)) document.documentElement.style.setProperty('--ng-shell-primary', site.primary_color);
    if (cssColor.test(site.secondary_color)) document.documentElement.style.setProperty('--ng-button-color', site.secondary_color);
    const header = q('.ng-brand-header');
    header.hidden = !visible.header;
    const brand = q('.brand-logo', header);
    brand.src = safeImage(site.brand) || '/assets/aurora-brand.webp';
    brand.alt = site.name;
    const member = q('.ng-member-entry', header);
    member.href = safeLink(site.login_link);
    q('img', member).src = safeImage(site.login_icon) || '/assets/aurora-login.webp';
    q('span', member).textContent = site.login_text || '';
    q('.ng-page-title').textContent = site.name || '';
    q('.ng-page-title').hidden = false;

    const carousel = q('.carousel-container');
    carousel.hidden = !visible.banner;
    carousel.dataset.delay = String(data.banner_delay || 5000);
    const banners = data.banners?.length ? data.banners : [{image: '/assets/aurora-banner.webp', title: '首页轮播图', url: '#'}];
    const slides = q('.slides', carousel);
    banners.forEach((banner, index) => {
      const slide = el('a', 'slide has-image' + (index === 0 ? ' visible' : ''));
      slide.href = safeLink(banner.url);
      if (slide.getAttribute('href') === '#') slide.dataset.missingLink = '轮播图跳转链接尚未配置';
      const picture = img(banner.image || '/assets/aurora-banner.webp', banner.title || '首页轮播图', 'slide-image', 1280, 550);
      picture.loading = 'eager';
      if (index === 0) picture.fetchPriority = 'high';
      slide.append(picture);
      slides.append(slide);
    });

    const notice = q('.notice-section');
    notice.hidden = !visible.announce || !data.announcements?.length;
    const ticker = q('.ticker-inner', notice);
    ticker.style.animationDuration = `${data.ticker_speed || 22}s`;
    (data.announcements || []).forEach((text) => ticker.append(el('span', '', text)));

    const quick = q('.ng-platform-logo-carousel');
    quick.hidden = !visible.quicklinks || !apps.length;
    const quickTrack = q('.quick-track', quick);
    for (let copy = 0; copy < 2; copy++) {
      const group = el('div', 'ng-platform-logo-group quick-group');
      if (copy) group.setAttribute('aria-hidden', 'true');
      apps.slice(0, data.quick_count || 12).forEach((app) => {
        const link = appLink(app, 'ng-platform-logo-link quick-item', '该平台链接尚未配置');
        if (app.image) {
          const picture = img(app.image, app.name, '', 128, 128);
          picture.loading = 'eager';
          link.append(picture);
        } else link.append(el('span', '', [...(app.name || '')][0] || ''));
        group.append(link);
      });
      quickTrack.append(group);
    }

    const cards = q('#cardsScroll');
    cards.hidden = !visible.apps;
    q('.pk16-category-title', cards).textContent = site.apps_title || '';
    const grid = q('[data-ng-platforms]', cards);
    apps.forEach((app, index) => {
      const link = appLink(app, 'card card--standard', '该平台链接尚未配置');
      link.dataset.cat = app.category_id || 'none';
      link.dataset.ngResourceType = 'platform';
      const badge = app.badge || '官方';
      const tone = badge.includes('热') ? 'hot' : badge.includes('官方') ? 'official' : 'recommend';
      link.append(el('span', 'card-rec-badge badge-' + tone, badge));
      if (app.image) {
        const picture = img(app.image, app.name, 'avatar', 128, 128);
        picture.loading = 'eager';
        if (index < 6) picture.fetchPriority = 'high';
        link.append(picture);
      } else link.append(el('span', 'avatar avatar-placeholder', [...(app.name || '')][0] || ''));
      const meta = el('span', 'meta');
      meta.append(el('b', 'title', app.name), el('small', 'desc', app.subtitle));
      link.append(meta, el('span', 'go', site.enter_text));
      grid.append(link);
    });
    const footer = q('.ng-home-main footer');
    footer.hidden = !visible.footer;
    footer.textContent = site.footer || '';

    const nav = q('.ng-bottom-nav');
    nav.hidden = !visible.bottom;
    (data.nav || []).forEach((item, index) => {
      const link = el('a', 'ng-bottom-nav__item' + (index === 2 ? ' selected ng-bottom-nav__item--home' : ''));
      link.href = safeLink(item.url);
      if (index === 2) link.setAttribute('aria-current', 'page');
      const icon = el('span', 'ng-bottom-nav__icon');
      const picture = img(item.icon, '', '', 38, 38);
      picture.loading = 'eager';
      icon.append(picture);
      link.append(icon, el('span', 'ng-bottom-nav__label', item.label));
      nav.append(link);
    });
    const service = q('.ng-support-launcher');
    service.hidden = !visible.service;
    service.href = safeLink(site.service_link);
    service.setAttribute('aria-label', site.service_text || '联系客服');
    q('span', service).textContent = site.service_text || '';

    const popup = q('#sitePopup');
    popup.hidden = !data.popup;
    if (data.popup) {
      if (data.popup.image) {
        const picture = img('', '', 'popup-image', 720, 360);
        picture.removeAttribute('src');
        picture.dataset.src = safeImage(data.popup.image);
        q('.popup-card', popup).insertBefore(picture, q('.popup-body', popup));
      }
      q('h2', popup).textContent = data.popup.title || '';
      q('p', popup).textContent = data.popup.text || '';
      q('p', popup).style.whiteSpace = 'pre-line';
    }
    window.initHomeContent?.();
  };
  fetch('/api/home.json?ts=' + Date.now(), {credentials: 'same-origin', cache: 'no-store', headers: {'Accept': 'application/json'}})
    .then(async (response) => {
      if (!response.ok || !(response.headers.get('Content-Type') || '').includes('application/json')) throw new Error('API 不可用');
      return response.json();
    })
    .then(render)
    .catch(() => {
      const message = el('p', 'home-load-error', '内容加载失败，请刷新页面重试。');
      q('.fixed-area')?.append(message);
    });
})();

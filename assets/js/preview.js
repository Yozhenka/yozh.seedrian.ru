const Laybox = (() => {
  const $ = (id) => document.getElementById(id);
  let el, items = [], cur = 0, opts = {};

  function init() {
    if (el) return true;
    let box = $('laybox');
    if (!box) {
      document.body.insertAdjacentHTML(
        'beforeend',
        `<div class="laybox" id="laybox">
        <button class="close" id="laybox-close">×</button>
        <button class="arrow prev" id="laybox-prev">‹</button>
        <button class="arrow next" id="laybox-next">›</button>
        <img class="preview" id="laybox-img" src="" alt="">
        <video class="preview" id="laybox-video" controls playsinline></video>
        <span class="text" id="laybox-counter"></span>
        <span class="text" id="laybox-caption"></span>
      </div>`
      );
      box = $('laybox');
    }
    if (!box) return false;

    el = {
      box,
      img: $('laybox-img'),
      video: $('laybox-video'),
      counter: $('laybox-counter'),
      caption: $('laybox-caption'),
    };

    $('laybox-close')?.addEventListener('click', close);
    $('laybox-prev')?.addEventListener('click', () => step(-1));
    $('laybox-next')?.addEventListener('click', () => step(1));
    box.addEventListener('click', (e) => e.target === box && close());

    document.addEventListener('keydown', (e) => {
      if (!box.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
    });

    return true;
  }

  function update() {
    const item = items[cur];
    if (!item) return;
    const isVideo = item.type === 'video' || /\.(mp4|webm|ogg)$/i.test(item.full || '');

    el.video.pause();
    el.img.style.display = isVideo ? 'none' : 'block';
    el.video.style.display = isVideo ? 'block' : 'none';

    if (isVideo) {
      el.video.src = item.full;
      el.video.load();
    } else {
      el.video.removeAttribute('src');
      el.img.src = item.full;
      el.img.alt = item.alt || '';
    }

    el.counter.textContent = `${cur + 1} / ${items.length}`;
    el.caption.textContent = item.caption || '';
    opts.onChange?.(cur, item);
  }

  function open(list, index = 0, options = {}) {
    if (!init() || !list?.length) return;
    items = list;
    cur = Math.max(0, Math.min(index, items.length - 1));
    opts = options;
    update();
    el.box.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function close() {
    if (!el) return;
    el.box.classList.remove('open');
    document.body.style.overflow = '';
    el.video.pause();
    el.video.removeAttribute('src');
    opts.onClose?.(cur);
  }

  function step(dir) {
    if (!items.length) return;
    cur = (cur + dir + items.length) % items.length;
    update();
  }

  function initLinks() {
    const groups = {};
    document.querySelectorAll('a.laybox-link').forEach((a) => {
      const g = a.dataset.group || 'default';
      const img = a.querySelector('img');
      const href = a.getAttribute('href') || '';
      const list = (groups[g] = groups[g] || []);
      const idx = list.push({
        full: href,
        thumb: img?.src || href,
        alt: img?.alt || a.title || '',
        caption: a.title || '',
        type: /\.(mp4|webm|ogg)$/i.test(href) ? 'video' : 'image',
      }) - 1;

      a.addEventListener('click', (e) => {
        e.preventDefault();
        open(groups[g], idx);
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLinks);
  } else {
    initLinks();
  }

  return { open, close, step, prev: () => step(-1), next: () => step(1), initLinks };
})();
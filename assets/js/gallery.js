(function () {
  const PAGE_SIZE = 8;
  const base = '/assets/img/gallery/';
  const thumbBase = '/assets/img/gallery/thumb/';

  const grid = document.getElementById('gallery-grid');
  const prevBtn = document.getElementById('gallery-prev');
  const nextBtn = document.getElementById('gallery-next');
  const pageLabel = document.getElementById('gallery-page-label');
  const dataScript = document.getElementById('gallery-data');

  if (!grid || !dataScript) return;

  const data = JSON.parse(dataScript.textContent);
  const authors = data.authors || [];

  const artworks = data.items.map((item, i) => {
    let [file, authorIdx, customThumb] = Array.isArray(item) ? item : [item, 0];
    if (file && !file.includes('/') && !file.includes('.')) file = `${i + 1}.${file}`;

    const full = file.startsWith('/') ? file : base + file;
    const name = file.split('/').pop().replace(/\.[^/.]+$/, '');
    const thumb = customThumb ? (customThumb.startsWith('/') ? customThumb : thumbBase + customThumb) : `${thumbBase}${name}.webp`;
    const author = authors[authorIdx] || '';

    return {
      full,
      thumb,
      alt: `Арт ${i + 1}`,
      caption: author ? (author.startsWith('by ') ? author : `by ${author}`) : '',
      type: /\.(mp4|webm|ogg)$/i.test(full) ? 'video' : 'image',
    };
  });

  const totalPages = Math.ceil(artworks.length / PAGE_SIZE) || 1;
  let currentPage = 0;

  function setPage(page) {
    currentPage = Math.max(0, Math.min(page, totalPages - 1));
    const start = currentPage * PAGE_SIZE;

    grid.innerHTML = Array.from({ length: PAGE_SIZE }, (_, i) => {
      const art = artworks[start + i];
      return art
        ? `<div class="thumb" data-index="${start + i}"><img src="${art.thumb}" alt="${art.alt}" loading="lazy"></div>`
        : '<div class="thumb empty"></div>';
    }).join('');

    pageLabel.textContent = `${currentPage + 1} / ${totalPages}`;
    prevBtn.disabled = currentPage === 0;
    nextBtn.disabled = currentPage >= totalPages - 1;
  }

  grid.addEventListener('click', (e) => {
    const cell = e.target.closest('.thumb[data-index]');
    if (!cell) return;
    Laybox.open(artworks, Number(cell.dataset.index), {
      onChange: (idx) => setPage(Math.floor(idx / PAGE_SIZE)),
    });
  });

  prevBtn.onclick = () => setPage(currentPage - 1);
  nextBtn.onclick = () => setPage(currentPage + 1);

  setPage(0);
})();
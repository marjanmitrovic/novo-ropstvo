(() => {
  const gallery = document.getElementById('gallery');
  const excluded = new Set((gallery.dataset.exclude || '').split(',').map(Number));
  const lightbox = document.getElementById('lightbox');
  const source = lightbox.querySelector('source');
  const image = lightbox.querySelector('img');
  const items = [];
  let current = 0;

  function show(index) {
    current = (index + items.length) % items.length;
    const item = items[current];
    source.srcset = item.large;
    image.src = item.original;
    image.alt = item.alt;
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
  }

  function close() {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    image.removeAttribute('src');
    source.removeAttribute('srcset');
  }

  for (let i = 1; i <= 30; i++) {
    if (excluded.has(i)) continue;
    const index = items.length;
    const base = `images/webp/galerija/skica${i}`;
    const original = `images/skica${i}.png`;
    const alt = `${gallery.dataset.label} ${i}`;
    items.push({ original, large: `${base}.webp`, alt });

    const card = document.createElement('a');
    card.href = original;
    card.className = 'card';
    card.setAttribute('role', 'listitem');
    card.innerHTML = `
      <picture>
        <source type="image/webp" srcset="${base}-thumb.webp">
        <img src="${original}" alt="${alt}" width="360" height="180"
             loading="${index < 3 ? 'eager' : 'lazy'}" decoding="async">
      </picture>
      <span class="cap">#${i}</span>
    `;
    card.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      show(index);
    });
    gallery.appendChild(card);
  }

  lightbox.querySelector('.close').onclick = close;
  lightbox.querySelector('.prev').onclick = () => show(current - 1);
  lightbox.querySelector('.next').onclick = () => show(current + 1);
  lightbox.addEventListener('click', event => {
    if (event.target === lightbox) close();
  });
  window.addEventListener('keydown', event => {
    if (!lightbox.classList.contains('open')) return;
    if (event.key === 'Escape') close();
    if (event.key === 'ArrowLeft') show(current - 1);
    if (event.key === 'ArrowRight') show(current + 1);
  });
})();

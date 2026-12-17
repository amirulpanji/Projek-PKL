(function () {
    const lightbox = document.getElementById('galleryLightbox');
    const lightboxImg = document.getElementById('lightboxImage');
    const counterEl = document.getElementById('lightboxCounter');
    const closeBtn = document.getElementById('lightboxCloseBtn');
    const prevBtn = document.getElementById('lightboxPrevBtn');
    const nextBtn = document.getElementById('lightboxNextBtn');
    const backdrop = lightbox ? lightbox.querySelector('.lightbox-backdrop') : null;

    if (!lightbox || !lightboxImg) return;

    // Cari otomatis seluruh foto di dalam section Our Gallery
    function getGalleryImages() {
      let imgs = Array.from(document.querySelectorAll('.gallery-section img, .our-gallery img'));

      if (!imgs.length) {
        const sections = document.querySelectorAll('section');
        for (const sec of sections) {
          if (sec.textContent && sec.textContent.toLowerCase().includes('our gallery')) {
            imgs = Array.from(sec.querySelectorAll('img'));
            break;
          }
        }
      }

      return imgs.filter((img) => !img.classList.contains('decor-leaf') && !img.classList.contains('corner-bouquet'));
    }

    const galleryImages = getGalleryImages();
    if (!galleryImages.length) return;

    let currentIndex = 0;
    let touchStartX = 0;

    function showSlide(index) {
      currentIndex = (index + galleryImages.length) % galleryImages.length;
      const targetImg = galleryImages[currentIndex];

      lightboxImg.classList.remove('is-ready');
      lightboxImg.src = targetImg.currentSrc || targetImg.src;
      lightboxImg.alt = targetImg.alt || `Foto Galeri ${currentIndex + 1}`;

      if (counterEl) {
        counterEl.textContent = `${currentIndex + 1} / ${galleryImages.length}`;
      }

      requestAnimationFrame(() => {
        lightboxImg.classList.add('is-ready');
      });
    }

    function openLightbox(index) {
      showSlide(index);
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    // Pasang trigger klik pada setiap foto galeri
    galleryImages.forEach((img, idx) => {
      img.classList.add('gallery-zoomable');
      img.addEventListener('click', () => openLightbox(idx));
    });

    if (prevBtn) prevBtn.addEventListener('click', () => showSlide(currentIndex - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => showSlide(currentIndex + 1));
    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    if (backdrop) backdrop.addEventListener('click', closeLightbox);

    // Navigasi keyboard (ESC, Panah Kiri, Panah Kanan)
    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showSlide(currentIndex - 1);
      if (e.key === 'ArrowRight') showSlide(currentIndex + 1);
    });

    // Navigasi swipe kiri/kanan di layar sentuh HP
    lightbox.addEventListener(
      'touchstart',
      (e) => {
        touchStartX = e.changedTouches[0].clientX;
      },
      { passive: true }
    );

    lightbox.addEventListener(
      'touchend',
      (e) => {
        const deltaX = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(deltaX) > 45) {
          if (deltaX > 0) {
            showSlide(currentIndex - 1);
          } else {
            showSlide(currentIndex + 1);
          }
        }
      },
      { passive: true }
    );
  })();
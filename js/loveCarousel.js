(function () {
    const track = document.getElementById('loveStoryTrack');
    const prevBtn = document.getElementById('lovePrevBtn');
    const nextBtn = document.getElementById('loveNextBtn');
    const dotsWrap = document.getElementById('loveStoryDots');

    if (!track) return;

    const cards = Array.from(track.querySelectorAll('.love-card'));
    if (!cards.length) return;

    function getStep() {
      const style = window.getComputedStyle(track);
      const gap = parseFloat(style.columnGap || style.gap) || 24;
      return cards[0].offsetWidth + gap;
    }

    function getMaxScroll() {
      return Math.max(0, track.scrollWidth - track.clientWidth);
    }

    function getPageCount() {
      const maxScroll = getMaxScroll();
      if (maxScroll <= 4) return 1;
      return Math.max(2, Math.round(maxScroll / getStep()) + 1);
    }

    function getCurrentPage() {
      const maxScroll = getMaxScroll();
      const pageCount = getPageCount();
      if (pageCount <= 1 || maxScroll <= 4) return 0;
      if (track.scrollLeft >= maxScroll - 4) return pageCount - 1;
      return Math.min(pageCount - 1, Math.max(0, Math.round(track.scrollLeft / getStep())));
    }

    function goToPage(pageIndex) {
      const pageCount = getPageCount();
      const maxScroll = getMaxScroll();
      const safePage = (pageIndex + pageCount) % pageCount;
      const targetLeft = safePage === pageCount - 1 ? maxScroll : Math.min(safePage * getStep(), maxScroll);

      track.scrollTo({
        left: targetLeft,
        behavior: 'smooth'
      });
    }

    function updateDots() {
      if (!dotsWrap) return;
      const activePage = getCurrentPage();
      dotsWrap.querySelectorAll('.love-dot-btn').forEach((dot, idx) => {
        dot.classList.toggle('active', idx === activePage);
      });
    }

    function renderDots() {
      if (!dotsWrap) return;
      const pageCount = getPageCount();

      dotsWrap.innerHTML = Array.from({ length: pageCount }, (_, idx) =>
        `<button type="button" class="love-dot-btn ${idx === 0 ? 'active' : ''}" data-page="${idx}" aria-label="Slide cerita ${idx + 1}"></button>`
      ).join('');

      dotsWrap.querySelectorAll('.love-dot-btn').forEach((dot) => {
        dot.addEventListener('click', () => goToPage(Number(dot.dataset.page)));
      });

      const controls = track.parentElement.querySelector('.love-story-controls');
      if (controls) {
        controls.style.display = pageCount <= 1 ? 'none' : '';
      }

      updateDots();
    }

    if (prevBtn) prevBtn.addEventListener('click', () => goToPage(getCurrentPage() - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => goToPage(getCurrentPage() + 1));

    track.addEventListener('scroll', updateDots, { passive: true });
    window.addEventListener('resize', renderDots);

    // Drag-to-scroll khusus mouse di desktop (touch mobile tetap native swipe)
    let isDragging = false;
    let startX = 0;
    let startScrollLeft = 0;

    track.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      isDragging = true;
      startX = e.clientX;
      startScrollLeft = track.scrollLeft;
      track.classList.add('is-dragging');
      track.setPointerCapture(e.pointerId);
    });

    track.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      track.scrollLeft = startScrollLeft - (e.clientX - startX);
    });

    function stopDrag(e) {
      if (!isDragging) return;
      isDragging = false;
      track.classList.remove('is-dragging');
      if (e && e.pointerId !== undefined && track.hasPointerCapture(e.pointerId)) {
        track.releasePointerCapture(e.pointerId);
      }
    }

    track.addEventListener('pointerup', stopDrag);
    track.addEventListener('pointercancel', stopDrag);
    track.addEventListener('pointerleave', stopDrag);

    renderDots();
  })();
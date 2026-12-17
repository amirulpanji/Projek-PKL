(function () {
    const track = document.getElementById('loveStoryTrack');
    const prevBtn = document.getElementById('lovePrevBtn');
    const nextBtn = document.getElementById('loveNextBtn');
    const dotsWrap = document.getElementById('loveStoryDots');

    if (!track) return;

    const cards = Array.from(track.querySelectorAll('.love-card'));
    const total = cards.length;
    if (!total) return;

    let activeIndex = 0;
    let isAnimating = false;
    let didSwipe = false;

    function updateDots() {
      if (!dotsWrap) return;
      dotsWrap.querySelectorAll('.love-dot-btn').forEach((dot, idx) => {
        dot.classList.toggle('active', idx === activeIndex);
      });
    }

    function applyPositions() {
      cards.forEach((card, idx) => {
        const pos = (idx - activeIndex + total) % total;
        card.dataset.pos = String(pos);
        card.setAttribute('aria-hidden', pos === 0 ? 'false' : 'true');
      });
      updateDots();
    }

    function renderDots() {
      if (!dotsWrap) return;
      dotsWrap.innerHTML = cards
        .map(
          (_, idx) =>
            `<button type="button" class="love-dot-btn ${idx === activeIndex ? 'active' : ''}" data-index="${idx}" aria-label="Slide cerita ${idx + 1}"></button>`
        )
        .join('');

      dotsWrap.querySelectorAll('.love-dot-btn').forEach((dot) => {
        dot.addEventListener('click', () => goTo(Number(dot.dataset.index)));
      });
    }

    function saveFromVars(card) {
      const cs = window.getComputedStyle(card);
      card.style.setProperty('--from-tx', cs.getPropertyValue('--tx').trim() || '0px');
      card.style.setProperty('--from-ty', cs.getPropertyValue('--ty').trim() || '0px');
      card.style.setProperty('--from-rot', cs.getPropertyValue('--rot').trim() || '0deg');
      card.style.setProperty('--from-sc', cs.getPropertyValue('--sc').trim() || '1');
      card.style.setProperty('--from-op', cs.opacity || '1');
    }

    function shuffleTo(targetIndex, direction) {
      if (isAnimating || total <= 1 || targetIndex === activeIndex) return;
      isAnimating = true;

      const safeTarget = (targetIndex + total) % total;
      const oldFront = cards[activeIndex];
      const newFront = cards[safeTarget];
      const animCard = direction === 'prev' ? newFront : oldFront;
      const animClass = direction === 'prev' ? 'is-shuffle-in' : 'is-shuffle-out';

      animCard.classList.remove('is-shuffle-out', 'is-shuffle-in');
      saveFromVars(animCard);

      activeIndex = safeTarget;
      applyPositions();
      animCard.classList.add(animClass);

      let done = false;
      function cleanup(e) {
        if (e && e.target !== animCard) return;
        if (done) return;
        done = true;
        clearTimeout(fallbackTimer);
        animCard.removeEventListener('animationend', cleanup);
        animCard.classList.remove(animClass);
        isAnimating = false;
      }

      const fallbackTimer = setTimeout(cleanup, 680);
      animCard.addEventListener('animationend', cleanup);
    }

    function goNext() {
      shuffleTo(activeIndex + 1, 'next');
    }

    function goPrev() {
      shuffleTo(activeIndex - 1, 'prev');
    }

    function goTo(index) {
      if (index === activeIndex) return;
      const prevIdx = (activeIndex - 1 + total) % total;
      shuffleTo(index, index === prevIdx ? 'prev' : 'next');
    }

    if (prevBtn) prevBtn.addEventListener('click', goPrev);
    if (nextBtn) nextBtn.addEventListener('click', goNext);

    // Klik kartu yang mengintip di belakang untuk langsung maju ke kartu tersebut
    cards.forEach((card, idx) => {
      card.addEventListener('click', () => {
        if (didSwipe) {
          didSwipe = false;
          return;
        }
        if (idx === activeIndex) {
          goNext();
        } else {
          goTo(idx);
        }
      });
    });

    // Gesture swipe kiri/kanan (mobile touch & drag mouse desktop)
    let startX = 0;
    let startY = 0;
    let isPointerDown = false;

    track.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      isPointerDown = true;
      didSwipe = false;
      startX = e.clientX;
      startY = e.clientY;
    });

    track.addEventListener('pointerup', (e) => {
      if (!isPointerDown) return;
      isPointerDown = false;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
        didSwipe = true;
        if (dx < 0) goNext();
        else goPrev();
      }
    });

    track.addEventListener('pointercancel', () => {
      isPointerDown = false;
    });

    renderDots();
    applyPositions();
  })();
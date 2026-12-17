(function () {
    const STORAGE_KEY = 'wedding_siti_ijay_wishes_v3';
    const wishesList = document.getElementById('wishesList');
    const wishesCount = document.getElementById('wishesCount');
    const wishesDots = document.getElementById('wishesDots');
    const prevBtn = document.getElementById('wishPrevBtn');
    const nextBtn = document.getElementById('wishNextBtn');
    const rsvpForm = document.getElementById('rsvpForm') || document.querySelector('.rsvp-card form');

    if (!wishesList) return;

    const defaultWishes = [
      {
        name: 'Reza & Ladesh',
        attendance: 'Hadir (2 Tamu)',
        message: 'Selamat menempuh hidup baru Siti & Ijay! Semoga menjadi keluarga yang sakinah, mawaddah, warahmah.',
        time: 'Baru saja'
      },
      {
        name: 'Afgan Mareno',
        attendance: 'Hadir (1 Tamu)',
        message: 'Barakallahu lakuma wa baraka alaikuma. Lancar terus sampai hari H bro!',
        time: '2 jam lalu'
      },
      {
        name: 'Keluarga Besar Bpk. Fuad',
        attendance: 'Berhalangan Hadir',
        message: 'Mohon maaf belum bisa hadir langsung, doa terbaik selalu menyertai pernikahan kalian berdua.',
        time: '1 hari lalu'
      }
    ];

    function escapeHtml(str) {
      return String(str)
        .replace(/&/g, '&')
        .replace(/</g, '<')
        .replace(/>/g, '>')
        .replace(/"/g, '"')
        .replace(/'/g, "'");
    }

    function getWishes() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return [...defaultWishes];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) && parsed.length > 0 ? parsed : [...defaultWishes];
      } catch {
        return [...defaultWishes];
      }
    }

    function saveWishes(data) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      } catch (err) {
        console.warn('Gagal menyimpan ucapan:', err);
      }
    }

    function getStep() {
      return wishesList.clientWidth + 16;
    }

    function getCurrentIndex() {
      const step = getStep();
      if (step <= 0) return 0;
      const total = wishesList.querySelectorAll('.wish-slide').length;
      return Math.min(total - 1, Math.max(0, Math.round(wishesList.scrollLeft / step)));
    }

    function goToSlide(index) {
      const total = wishesList.querySelectorAll('.wish-slide').length;
      if (!total) return;
      const safeIndex = (index + total) % total;
      wishesList.scrollTo({
        left: safeIndex * getStep(),
        behavior: 'smooth'
      });
    }

    function updateActiveDot() {
      if (!wishesDots) return;
      const dots = wishesDots.querySelectorAll('.wish-dot');
      const activeIndex = getCurrentIndex();
      dots.forEach((dot, idx) => {
        dot.classList.toggle('active', idx === activeIndex);
      });
    }

    function renderWishes() {
      const list = getWishes();
      if (wishesCount) {
        wishesCount.textContent = `${list.length} Ucapan`;
      }

      wishesList.innerHTML = list
        .map((item) => {
          const safeName = escapeHtml(item.name || 'Tamu');
          const safeAtt = escapeHtml(item.attendance || 'Hadir');
          const safeMsg = escapeHtml(item.message || '');
          const safeTime = escapeHtml(item.time || 'Baru saja');
          const isAbsent = safeAtt.toLowerCase().includes('berhalangan') || safeAtt === '0';

          return `
            <div class="wish-slide text-start">
              <div class="d-flex align-items-center justify-content-between gap-2 mb-2">
                <div class="min-w-0">
                  <strong class="wish-author fs16 text-navy d-block text-truncate">${safeName}</strong>
                  <span class="wish-time fs12 d-block">${safeTime}</span>
                </div>
                <span class="wish-badge fs12 ${isAbsent ? 'is-absent' : 'is-present'}">${safeAtt}</span>
              </div>
              <div class="wish-body-box">
                <p class="wish-message fs16 mb-0">“${safeMsg}”</p>
              </div>
            </div>
          `;
        })
        .join('');

      if (wishesDots) {
        wishesDots.innerHTML = list
          .map(
            (_, idx) =>
              `<button type="button" class="wish-dot ${idx === 0 ? 'active' : ''}" data-index="${idx}" aria-label="Slide ucapan ${idx + 1}"></button>`
          )
          .join('');

        wishesDots.querySelectorAll('.wish-dot').forEach((dot) => {
          dot.addEventListener('click', () => {
            goToSlide(Number(dot.dataset.index));
          });
        });
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => goToSlide(getCurrentIndex() - 1));
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => goToSlide(getCurrentIndex() + 1));
    }

    wishesList.addEventListener('scroll', updateActiveDot, { passive: true });
    renderWishes();

    if (rsvpForm) {
      rsvpForm.addEventListener('submit', function (e) {
        e.preventDefault();

        const nameInput = document.getElementById('rsvpNameInput') || rsvpForm.querySelector('input[type="text"]');
        const attendanceInput = document.getElementById('rsvpAttendanceInput') || rsvpForm.querySelector('select');
        const messageInput = document.getElementById('rsvpMessageInput') || rsvpForm.querySelector('textarea');
        const feedbackEl = document.getElementById('rsvpFeedback');

        const name = nameInput ? nameInput.value.trim() : '';
        const message = messageInput ? messageInput.value.trim() : '';
        const attendance =
          attendanceInput && attendanceInput.options[attendanceInput.selectedIndex]
            ? attendanceInput.options[attendanceInput.selectedIndex].text
            : 'Hadir';

        if (!name || !message) return;

        const current = getWishes();
        current.unshift({
          name,
          attendance,
          message,
          time: 'Baru saja'
        });

        saveWishes(current);
        renderWishes();

        if (messageInput) messageInput.value = '';
        goToSlide(0);

        if (feedbackEl) {
          feedbackEl.classList.remove('d-none');
          setTimeout(() => feedbackEl.classList.add('d-none'), 3500);
        }
      });
    }
  })();
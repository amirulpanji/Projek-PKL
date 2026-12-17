(function () {
    const toastEl = document.getElementById('weddingToast');
    const toastText = document.getElementById('weddingToastText');
    const toastIcon = document.getElementById('weddingToastIcon');
    let toastTimer = null;

    function showWeddingToast(message, iconClass = 'bi-check-circle-fill') {
      if (!toastEl || !toastText) return;

      toastText.textContent = message;
      if (toastIcon) {
        toastIcon.className = `bi ${iconClass}`;
      }

      toastEl.classList.add('is-visible');
      toastEl.setAttribute('aria-hidden', 'false');

      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        toastEl.classList.remove('is-visible');
        toastEl.setAttribute('aria-hidden', 'true');
      }, 2600);
    }

    // Ekspos ke global agar bisa dipanggil dari bagian lain jika perlu
    window.showWeddingToast = showWeddingToast;

    // 1. Copy Rekening / Teks dengan Feedback "Copied ✓"
    async function copyToClipboard(text) {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return;
      }
      const tempInput = document.createElement('textarea');
      tempInput.value = text;
      tempInput.style.position = 'fixed';
      tempInput.style.opacity = '0';
      document.body.appendChild(tempInput);
      tempInput.select();
      document.execCommand('copy');
      document.body.removeChild(tempInput);
    }

    document.addEventListener('click', async function (e) {
      const copyBtn = e.target.closest('.btn-copy-gift, [data-copy]');
      if (!copyBtn) return;

      const rawText = copyBtn.getAttribute('data-copy') || copyBtn.dataset.account || '';
      const label = copyBtn.getAttribute('data-label') || 'Nomor rekening';
      if (!rawText) return;

      try {
        await copyToClipboard(rawText.trim());

        if (!copyBtn.dataset.originalHtml) {
          copyBtn.dataset.originalHtml = copyBtn.innerHTML;
        }

        copyBtn.classList.add('is-copied');
        copyBtn.innerHTML = '<i class="bi bi-check2 me-1"></i> Copied';
        showWeddingToast(`${label} berhasil disalin!`, 'bi-clipboard-check-fill');

        setTimeout(() => {
          copyBtn.classList.remove('is-copied');
          copyBtn.innerHTML = copyBtn.dataset.originalHtml;
        }, 2000);
      } catch (err) {
        showWeddingToast('Gagal menyalin otomatis, silakan salin manual.', 'bi-exclamation-circle-fill');
      }
    });

    // 2. Feedback Interaktif Tombol Musik Latar
    // 2. Feedback Interaktif Tombol Musik Latar (Deteksi Mute & Pause)
    const musicBtn = document.getElementById('musicToggleBtn') || document.querySelector('.music-btn, .btn-music');
    const bgAudio = document.getElementById('bgMusic') || document.querySelector('audio');

    if (musicBtn && bgAudio) {
      musicBtn.addEventListener('click', function () {
        setTimeout(() => {
          const isMutedOrPaused =
            bgAudio.paused ||
            bgAudio.muted ||
            bgAudio.volume === 0 ||
            musicBtn.classList.contains('muted') ||
            musicBtn.classList.contains('is-muted') ||
            Boolean(musicBtn.querySelector('.bi-volume-mute, .bi-volume-mute-fill, .bi-volume-off, .bi-volume-off-fill'));

          if (isMutedOrPaused) {
            showWeddingToast('Musik latar dimatikan', 'bi-volume-mute-fill');
          } else {
            showWeddingToast('Musik latar diputar', 'bi-music-note-beamed');
          }
        }, 80);
      });
    }

    // 3. Feedback Toast saat Form RSVP Dikirim
    const rsvpForm = document.getElementById('rsvpForm') || document.querySelector('.rsvp-card form');
    if (rsvpForm) {
      rsvpForm.addEventListener('submit', function () {
        showWeddingToast('Terima kasih! Konfirmasi & ucapanmu terkirim.', 'bi-heart-fill');
      });
    }
  })();
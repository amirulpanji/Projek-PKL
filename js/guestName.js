function initGuestName() {
    const params = new URLSearchParams(window.location.search);
    const rawGuest = params.get('to') || params.get('kepada');

    if (rawGuest && rawGuest.trim() !== '') {
      const cleanName = rawGuest.trim();
      const guestGreeting = document.getElementById('guestGreeting');
      const guestNameDisplay = document.getElementById('guestNameDisplay');
      const rsvpNameInput = document.getElementById('rsvpNameInput');

      // Menggunakan textContent agar aman dari karakter HTML/script
      guestNameDisplay.textContent = cleanName;
      guestGreeting.classList.remove('d-none');

      if (rsvpNameInput) {
        rsvpNameInput.value = cleanName;
      }
    }
  }

  initGuestName();
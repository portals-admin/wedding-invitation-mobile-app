/* ============================================================
   Wedding Invitation – app.js
   ============================================================ */

(function () {
  'use strict';

  /* ----------------------------------------------------------
     Countdown Timer
  ---------------------------------------------------------- */
  const WEDDING_DATE = new Date('2026-06-14T16:00:00');

  function updateCountdown() {
    const now  = new Date();
    const diff = WEDDING_DATE - now;

    if (diff <= 0) {
      document.getElementById('cd-days').textContent  = '0';
      document.getElementById('cd-hours').textContent = '0';
      document.getElementById('cd-mins').textContent  = '0';
      return;
    }

    const days  = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const mins  = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    document.getElementById('cd-days').textContent  = days;
    document.getElementById('cd-hours').textContent = String(hours).padStart(2, '0');
    document.getElementById('cd-mins').textContent  = String(mins).padStart(2, '0');
  }

  updateCountdown();
  setInterval(updateCountdown, 30000); // refresh every 30 s

  /* ----------------------------------------------------------
     Scroll Reveal
  ---------------------------------------------------------- */
  function initReveal() {
    const targets = document.querySelectorAll(
      '.details, .venue, .story, .countdown, .rsvp, .registry, .footer, .divider'
    );

    targets.forEach(el => el.classList.add('reveal'));

    if (!('IntersectionObserver' in window)) {
      targets.forEach(el => el.classList.add('visible'));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    targets.forEach(el => io.observe(el));
  }

  initReveal();

  /* ----------------------------------------------------------
     RSVP – show/hide guest count based on attendance
  ---------------------------------------------------------- */
  const attendanceRadios = document.querySelectorAll('input[name="attendance"]');
  const guestsField      = document.getElementById('guests-field');

  function toggleGuests() {
    const selected = document.querySelector('input[name="attendance"]:checked');
    if (selected && selected.value === 'no') {
      guestsField.classList.add('hidden');
    } else {
      guestsField.classList.remove('hidden');
    }
  }

  attendanceRadios.forEach(r => r.addEventListener('change', toggleGuests));

  /* ----------------------------------------------------------
     RSVP Form – validation & submission
  ---------------------------------------------------------- */
  const form        = document.getElementById('rsvpForm');
  const successDiv  = document.getElementById('rsvpSuccess');
  const successMsg  = document.getElementById('successMsg');
  const submitBtn   = form.querySelector('.btn-submit');

  function showError(fieldId, msg) {
    const el = document.getElementById(fieldId + '-error');
    const input = document.getElementById(fieldId) || form.querySelector('[name="' + fieldId + '"]');
    if (el)    el.textContent = msg;
    if (input) input.classList.add('invalid');
  }

  function clearError(fieldId) {
    const el = document.getElementById(fieldId + '-error');
    const input = document.getElementById(fieldId) || form.querySelector('[name="' + fieldId + '"]');
    if (el)    el.textContent = '';
    if (input) input.classList.remove('invalid');
  }

  function validateForm() {
    let valid = true;

    // Name
    const name = document.getElementById('name').value.trim();
    if (!name) {
      showError('name', 'Please enter your name.');
      valid = false;
    } else {
      clearError('name');
    }

    // Email
    const email = document.getElementById('email').value.trim();
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
      showError('email', 'Please enter your email address.');
      valid = false;
    } else if (!emailRe.test(email)) {
      showError('email', 'Please enter a valid email address.');
      valid = false;
    } else {
      clearError('email');
    }

    // Attendance
    const attending = document.querySelector('input[name="attendance"]:checked');
    if (!attending) {
      showError('attendance', 'Please let us know if you can attend.');
      valid = false;
    } else {
      clearError('attendance');
    }

    return valid;
  }

  // Live clearing of errors as user types
  document.getElementById('name').addEventListener('input', () => clearError('name'));
  document.getElementById('email').addEventListener('input', () => clearError('email'));
  attendanceRadios.forEach(r => r.addEventListener('change', () => clearError('attendance')));

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    if (!validateForm()) {
      // Scroll to first error
      const firstError = form.querySelector('.invalid');
      if (firstError) firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    // Simulate async submission
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;

    const attending = document.querySelector('input[name="attendance"]:checked').value;
    const name      = document.getElementById('name').value.trim().split(' ')[0];

    setTimeout(() => {
      form.hidden = true;
      successDiv.hidden = false;
      successDiv.removeAttribute('hidden');

      if (attending === 'yes') {
        successMsg.textContent = `We're so excited to celebrate with you, ${name}!`;
      } else {
        successMsg.textContent = `We'll miss you, ${name}. Thank you for letting us know.`;
      }

      successDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 1200);
  });

  /* ----------------------------------------------------------
     Touch ripple on submit button
  ---------------------------------------------------------- */
  submitBtn.addEventListener('touchstart', function (e) {
    const rect = submitBtn.getBoundingClientRect();
    const touch = e.touches[0];
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;

    const ripple = document.createElement('span');
    const size   = Math.max(rect.width, rect.height) * 1.5;
    ripple.style.cssText = `
      position: absolute;
      border-radius: 50%;
      background: rgba(255,255,255,0.3);
      width: ${size}px;
      height: ${size}px;
      left: ${x - size / 2}px;
      top: ${y - size / 2}px;
      transform: scale(0);
      animation: ripple 0.5s ease-out forwards;
      pointer-events: none;
    `;

    // Inject keyframe once
    if (!document.getElementById('ripple-style')) {
      const s = document.createElement('style');
      s.id = 'ripple-style';
      s.textContent = '@keyframes ripple { to { transform: scale(1); opacity: 0; } }';
      document.head.appendChild(s);
    }

    submitBtn.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove());
  }, { passive: true });

  /* ----------------------------------------------------------
     Smooth anchor to RSVP from any future "RSVP" deep-link
  ---------------------------------------------------------- */
  if (window.location.hash === '#rsvp') {
    setTimeout(() => {
      document.getElementById('rsvp').scrollIntoView({ behavior: 'smooth' });
    }, 600);
  }

})();

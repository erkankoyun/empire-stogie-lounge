(() => {
  const event = document.getElementById('foundationEvent');
  if (!event) return;

  const deadline = Date.parse(event.querySelector('time').dateTime);
  const clock = event.querySelector('.foundation-event-clock');
  const digits = clock.querySelectorAll('strong');
  let timeout;

  function update() {
    const remaining = deadline - Date.now();
    if (remaining <= 0) {
      event.hidden = true;
      return;
    }

    const seconds = Math.ceil(remaining / 1000);
    const values = [
      Math.floor(seconds / 86400),
      Math.floor(seconds / 3600) % 24,
      Math.floor(seconds / 60) % 60,
      seconds % 60,
    ];

    digits.forEach((digit, index) => {
      digit.textContent = String(values[index]).padStart(2, '0');
    });
    clock.hidden = false;
    timeout = setTimeout(update, remaining % 1000 || 1000);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      clearTimeout(timeout);
      update();
    }
  });
  update();
})();

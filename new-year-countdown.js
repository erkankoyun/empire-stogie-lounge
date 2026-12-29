// Seasonal countdown. Both dates are fixed to midnight in America/New_York (EST).
(function () {
  'use strict';
  const card = document.getElementById('empireNewYear');
  if (!card) return;
  const target = Date.parse('2027-01-01T00:00:00-05:00');
  const expiry = Date.parse('2027-01-05T00:00:00-05:00');
  const timer = card.querySelector('#newYearTimer');
  const heading = card.querySelector('#newYearTitle');
  const caption = card.querySelector('#newYearCaption');
  const units = ['days', 'hours', 'minutes', 'seconds'].map(unit =>
    card.querySelector('[data-ny-unit="' + unit + '"]')
  );
  if (!timer || !heading || !caption || units.some(unit => !unit)) return;
  let interval = null;

  function update() {
    const now = Date.now();
    if (now >= expiry) {
      card.hidden = true;
      if (interval !== null) clearInterval(interval);
      interval = null;
      return;
    }
    const remaining = Math.max(0, Math.ceil((target - now) / 1000));
    if (now >= target) {
      timer.hidden = true;
      heading.textContent = 'Happy New Year, New York!';
      caption.textContent = 'Best wishes for 2027 from all of us at Empire Stogie Lounge.';
      card.hidden = false;
      if (interval !== null) clearInterval(interval);
      interval = setInterval(update, 60000);
      return;
    }
    timer.hidden = false;
    const values = [
      Math.floor(remaining / 86400),
      Math.floor((remaining % 86400) / 3600),
      Math.floor((remaining % 3600) / 60),
      remaining % 60
    ];
    units.forEach((unit, index) => {
      const value = String(values[index]).padStart(2, '0');
      if (unit.textContent !== value) unit.textContent = value;
    });
    card.hidden = false;
  }

  update();
  if (Date.now() < target) interval = setInterval(update, 1000);
  window.addEventListener('pageshow', update);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) update();
  });
})();

const gate = document.getElementById('ageGate');
const enter = document.getElementById('enterSite');
const header = document.querySelector('.site-header');
const menuButton = document.getElementById('menuButton');
const nav = document.getElementById('mainNav');

// Verified business facts belong here. Unknown facts stay blank instead of being guessed.
const BUSINESS = {
  phone: '+15182802139',
  timezone: 'America/New_York',
  instagram: 'https://www.instagram.com/empirestogielounge',
  facebook: 'https://www.facebook.com/share/1Djrby26UD/?mibextid=wwXIfr',
  hours: {
    0: ['11:00', '18:00'],
    1: ['11:00', '18:00'],
    2: ['11:00', '21:00'],
    3: ['11:00', '21:00'],
    4: ['11:00', '21:00'],
    5: ['11:00', '21:00'],
    6: ['11:00', '21:00']
  }
};

// Age gate: accessible focus management without collecting personal data.
const gateFocusable = () => gate ? Array.from(gate.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')) : [];
const backgroundNodes = () => Array.from(document.body.children).filter((node) => node !== gate && node.tagName !== 'SCRIPT');

function setAgeGateOpen(open, restoreFocus = false) {
  if (!gate) return;
  document.documentElement.classList.toggle('age-gate-active', open);
  backgroundNodes().forEach((node) => { node.inert = open; });
  gate.setAttribute('aria-hidden', String(!open));
  if (open) {
    gate.classList.remove('hidden');
    requestAnimationFrame(() => (enter || gateFocusable()[0])?.focus());
  } else {
    gate.classList.add('hidden');
    if (restoreFocus) document.querySelector('.brand')?.focus();
  }
}

let allowed = false;
try { allowed = localStorage.getItem('empireAgeVerified') === 'true'; } catch (_) {}
setAgeGateOpen(!allowed);

if (enter && gate) {
  enter.addEventListener('click', () => {
    try { localStorage.setItem('empireAgeVerified', 'true'); } catch (_) {}
    setAgeGateOpen(false, true);
  });
  gate.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab') return;
    const items = gateFocusable();
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });
}

// Mobile navigation.
if (menuButton && header && nav) {
  menuButton.addEventListener('click', () => {
    const open = header.classList.toggle('nav-open');
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.textContent = open ? 'Close' : 'Menu';
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      header.classList.remove('nav-open');
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.textContent = 'Menu';
    });
  });
}

// Header polish on scroll.
function updateHeaderState() {
  header?.classList.toggle('is-scrolled', window.scrollY > 18);
}
updateHeaderState();
window.addEventListener('scroll', updateHeaderState, { passive: true });

// Phone CTA appears only when a verified public number is configured.
if (BUSINESS.phone) {
  const tel = `tel:${BUSINESS.phone.replace(/[^+\d]/g, '')}`;
  ['callEmpire', 'mobileCallEmpire'].forEach((id) => {
    const link = document.getElementById(id);
    if (link) {
      link.href = tel;
      link.classList.remove('is-hidden');
    }
  });
}

// Verified regular hours. NFL game nights may run later than the posted closing time.
const hoursStatus = document.getElementById('hoursStatus');
const visitHoursText = document.getElementById('visitHoursText');

function formatBusinessTime(value) {
  const [hourText, minuteText] = value.split(':');
  const hour = Number(hourText);
  const minute = Number(minuteText);
  const displayHour = hour % 12 || 12;
  const suffix = hour >= 12 ? 'PM' : 'AM';
  return `${displayHour}${minute ? `:${String(minute).padStart(2, '0')}` : ''} ${suffix}`;
}

function updateTodayHours() {
  if (!BUSINESS.hours || !hoursStatus) return;
  const weekdayName = new Intl.DateTimeFormat('en-US', {
    timeZone: BUSINESS.timezone,
    weekday: 'long'
  }).format(new Date());
  const dayIndex = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].indexOf(weekdayName);
  const schedule = BUSINESS.hours[dayIndex];
  if (!schedule) return;
  hoursStatus.textContent = `Today’s hours · ${formatBusinessTime(schedule[0])}–${formatBusinessTime(schedule[1])}`;
}

updateTodayHours();
if (visitHoursText) {
  visitHoursText.textContent = 'Sun–Mon · 11 AM–6 PM | Tue–Sat · 11 AM–9 PM';
}

// Premium gallery lightbox.
const galleryItems = Array.from(document.querySelectorAll('.gallery-card'));
const lightbox = document.getElementById('lightbox');
const lightboxImage = document.getElementById('lightboxImage');
const lightboxCaption = document.getElementById('lightboxCaption');
const lightboxClose = document.getElementById('lightboxClose');
const lightboxPrev = document.getElementById('lightboxPrev');
const lightboxNext = document.getElementById('lightboxNext');
let activeGalleryIndex = 0;
let lastGalleryTrigger = null;

const lightboxFocusable = () => lightbox ? Array.from(lightbox.querySelectorAll('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')) : [];
const lightboxBackgroundNodes = () => Array.from(document.body.children).filter((node) => node !== lightbox && node.tagName !== 'SCRIPT');

function renderLightbox(index) {
  if (!galleryItems.length || !lightboxImage) return;
  activeGalleryIndex = (index + galleryItems.length) % galleryItems.length;
  const item = galleryItems[activeGalleryIndex];
  const image = item.querySelector('img');
  lightboxImage.src = item.dataset.full || image?.src || '';
  lightboxImage.alt = image?.alt || 'Empire Stogie Lounge photo';
  if (lightboxCaption) lightboxCaption.textContent = item.dataset.caption || image?.alt || '';
}

function openLightbox(index, trigger) {
  if (!lightbox) return;
  lastGalleryTrigger = trigger || null;
  renderLightbox(index);
  lightboxBackgroundNodes().forEach((node) => { node.inert = true; });
  lightbox.classList.add('open');
  lightbox.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  requestAnimationFrame(() => lightboxClose?.focus());
}

function closeLightbox() {
  if (!lightbox) return;
  lightbox.classList.remove('open');
  lightbox.setAttribute('aria-hidden', 'true');
  lightboxBackgroundNodes().forEach((node) => { node.inert = false; });
  document.body.style.overflow = '';
  lastGalleryTrigger?.focus();
}

galleryItems.forEach((item, index) => {
  item.addEventListener('click', () => openLightbox(index, item));
});

lightboxClose?.addEventListener('click', closeLightbox);
lightboxPrev?.addEventListener('click', () => renderLightbox(activeGalleryIndex - 1));
lightboxNext?.addEventListener('click', () => renderLightbox(activeGalleryIndex + 1));

lightbox?.addEventListener('click', (event) => {
  if (event.target === lightbox) closeLightbox();
});

lightbox?.addEventListener('keydown', (event) => {
  if (event.key !== 'Tab') return;
  const items = lightboxFocusable();
  if (!items.length) return;
  const first = items[0], last = items[items.length - 1];
  if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
  else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
});

document.addEventListener('keydown', (event) => {
  if (!lightbox?.classList.contains('open')) return;
  if (event.key === 'Escape') closeLightbox();
  if (event.key === 'ArrowLeft') renderLightbox(activeGalleryIndex - 1);
  if (event.key === 'ArrowRight') renderLightbox(activeGalleryIndex + 1);
});

// Subtle reveal animation with a no-JS-safe default and reduced-motion respect.
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const revealItems = Array.from(document.querySelectorAll('[data-reveal]'));
if (!reduceMotion && revealItems.length && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('js-reveal');
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -28px 0px' });
  revealItems.forEach((item) => observer.observe(item));
}

// Keep the copyright current without a yearly manual edit.
const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

// Keep every visible number unmistakably numeric even inside the serif display font.
function applyClearNumberGlyphs(root = document.body) {
  if (!root) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode);

  textNodes.forEach((node) => {
    const parent = node.parentElement;
    const text = node.nodeValue || '';
    if (!parent || !/\d/.test(text)) return;
    if (parent.closest('script, style, .site-number, #empireHolidayHome')) return;

    const parts = text.split(/(\d+(?::\d+)?)/g);
    if (parts.length < 2) return;

    const fragment = document.createDocumentFragment();
    parts.forEach((part) => {
      if (/^\d+(?::\d+)?$/.test(part)) {
        const span = document.createElement('span');
        span.className = 'site-number';
        span.textContent = part;
        span.style.fontFamily = "Inter, Arial, sans-serif";
        span.style.fontVariantNumeric = 'lining-nums tabular-nums';
        span.style.fontFeatureSettings = '"lnum" 1, "tnum" 1';
        fragment.appendChild(span);
      } else if (part) {
        fragment.appendChild(document.createTextNode(part));
      }
    });
    node.replaceWith(fragment);
  });
}

applyClearNumberGlyphs();

// Only load this homepage feature where it belongs, and never load it twice.
if (document.querySelector('#drinks') && !document.querySelector('script[src^="cigar4soldiers.js"]')) {
  const c4sSectionScript = document.createElement('script');
  c4sSectionScript.src = 'cigar4soldiers.js?v=1.6';
  c4sSectionScript.defer = true;
  c4sSectionScript.addEventListener('load', () => applyClearNumberGlyphs(document.getElementById('cigar-4-soldier')));
  document.head.appendChild(c4sSectionScript);
}

// Christmas 2026 closure notice: same-origin script for strict CSP.

(function () {
  // 2027-01-02 00:00 in America/New_York (EST).
  var expires = Date.parse('2027-01-02T05:00:00Z');
  var christmasStart = Date.parse('2026-12-25T05:00:00Z');
  var christmasEnd = Date.parse('2026-12-26T05:00:00Z');
  function updateHoliday() {
    var now = Date.now();
    document.querySelectorAll('.empire-holiday-notice').forEach(function (notice) {
      notice.hidden = now >= expires;
    });
    var hours = document.getElementById('hoursStatus');
    if (hours && now >= christmasStart && now < christmasEnd) {
      hours.textContent = 'Closed today · Christmas Day';
      hours.classList.add('empire-holiday-closed');
      var chip = hours.closest('.status-chip');
      if (chip) chip.classList.add('empire-holiday-closed-chip');
    } else if (hours && hours.classList.contains('empire-holiday-closed')) {
      hours.classList.remove('empire-holiday-closed');
      var previousChip = hours.closest('.status-chip');
      if (previousChip) previousChip.classList.remove('empire-holiday-closed-chip');
      if (typeof updateTodayHours === 'function') updateTodayHours();
    }
  }
  updateHoliday();
  document.addEventListener('DOMContentLoaded', updateHoliday);
  window.addEventListener('pageshow', updateHoliday);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) updateHoliday(); });
  setInterval(updateHoliday, 60000);
})();

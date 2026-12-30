const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Scroll progress bar, 3D cube open & navbar glass state
const root = document.documentElement;
let scrollTicking = false;
const updateScrollUI = () => {
  const scrollTop = window.scrollY;
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const progress = Math.min(1, Math.max(0, scrollTop / maxScroll));
  root.style.setProperty('--scroll-progress', progress.toFixed(4));
  document.body.classList.toggle('scrolled', scrollTop > 40);
  scrollTicking = false;
};
updateScrollUI();
window.addEventListener('scroll', () => {
  if (!scrollTicking) {
    scrollTicking = true;
    requestAnimationFrame(updateScrollUI);
  }
}, { passive: true });

// Active nav link highlight
const navAnchors = Array.from(document.querySelectorAll('.nav-links > a:not(.nav-cta)'));
const sections = navAnchors
  .map((a) => document.querySelector(a.getAttribute('href')))
  .filter(Boolean);

if (sections.length) {
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const id = `#${entry.target.id}`;
      navAnchors.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === id));
    });
  }, { rootMargin: '-40% 0px -45% 0px' });
  sections.forEach((section) => sectionObserver.observe(section));
}

// Background & 3D Hero parallax
const pageBackground = document.querySelector('.page-background');
if (!prefersReducedMotion) {
  let pointerRaf = false;
  let px = window.innerWidth / 2;
  let py = window.innerHeight / 2;

  const applyParallax = () => {
    const nx = px / window.innerWidth - 0.5;
    const ny = py / window.innerHeight - 0.5;
    if (pageBackground) {
      const rotateY = nx * 4;
      const rotateX = -ny * 4;
      pageBackground.style.transform = `perspective(1400px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale(1.03)`;
    }
    pointerRaf = false;
  };

  window.addEventListener('pointermove', (event) => {
    px = event.clientX;
    py = event.clientY;
    if (!pointerRaf) {
      pointerRaf = true;
      requestAnimationFrame(applyParallax);
    }
  }, { passive: true });

  window.addEventListener('deviceorientation', (event) => {
    if (!pageBackground || event.gamma == null || event.beta == null) return;
    pageBackground.style.transform = `perspective(1400px) rotateX(${Math.max(-4, Math.min(4, event.beta / 10))}deg) rotateY(${Math.max(-4, Math.min(4, event.gamma / 10))}deg) scale(1.03)`;
  }, { passive: true });

  // Interactive 3D tilt + spotlight glare on navbar and cards
  const tiltTargets = document.querySelectorAll('.nav, .team-card, .card, .event-card, .stat, .join-panel');
  tiltTargets.forEach((el) => {
    const isNav = el.classList.contains('nav');
    const isLead = el.classList.contains('team-card-featured');
    const maxTilt = isNav ? 3.5 : isLead ? 14 : el.classList.contains('join-panel') ? 5 : 10;
    const maxTiltY = isNav ? 2.5 : maxTilt;
    el.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch') return;
      const rect = el.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const rx = ((y / rect.height) - 0.5) * -maxTilt;
      const ry = ((x / rect.width) - 0.5) * maxTiltY;
      el.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
      el.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
      el.style.setProperty('--mx', `${((x / rect.width) * 100).toFixed(1)}%`);
      el.style.setProperty('--my', `${((y / rect.height) * 100).toFixed(1)}%`);
    });
    el.addEventListener('pointerleave', () => {
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
    });
  });
}

// Animated counters
const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const counter = entry.target;
    const target = Number(counter.dataset.count);
    if (prefersReducedMotion) {
      counter.textContent = String(target);
      counterObserver.unobserve(counter);
      return;
    }
    const duration = 1200;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      counter.textContent = Math.round(target * eased);
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    counterObserver.unobserve(counter);
  });
}, { threshold: 0.7 });

document.querySelectorAll('[data-count]').forEach((counter) => counterObserver.observe(counter));

// Mobile menu toggle
const nav = document.querySelector('.nav');
const menuToggle = document.querySelector('.menu-toggle');
menuToggle.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(open));
});

document.querySelectorAll('.nav-links a').forEach((link) => {
  link.addEventListener('click', () => {
    nav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  });

  // Reliable navbar Join Us scroll
  const navJoinLink = document.querySelector('.nav-cta[href="#join"]');
  const joinSection = document.querySelector('#join');
  if (navJoinLink && joinSection) {
    navJoinLink.addEventListener('click', (event) => {
      event.preventDefault();
      joinSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      history.replaceState(null, '', '#join');
    });
  }
});

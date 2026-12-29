const menu = document.querySelector('.menu');
const nav = document.querySelector('nav');

menu.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('open');
  menu.setAttribute('aria-expanded', isOpen);
  menu.textContent = isOpen ? '✕' : '☰';
});
nav.addEventListener('click', (e) => {
  const parentLink = e.target.closest('.nav-item > a');
  if (parentLink && window.innerWidth <= 1000) {
    const item = parentLink.parentElement;
    if (!item.classList.contains('is-open')) {
      e.preventDefault();
      document.querySelectorAll('.nav-item.is-open').forEach((openItem) => {
        if (openItem !== item) openItem.classList.remove('is-open');
      });
      item.classList.add('is-open');
      return;
    }
  }
  if (e.target.closest('a')) {
    nav.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false');
    menu.textContent = '☰';
    document.querySelectorAll('.nav-item.is-open').forEach((item) => item.classList.remove('is-open'));
  }
});

const banner = document.querySelector('.banner');
const slides = Array.from(document.querySelectorAll('.slide'));
const dots = Array.from(document.querySelectorAll('.slide-dots button'));
const prevBtn = document.querySelector('.slide-arrow.prev');
const nextBtn = document.querySelector('.slide-arrow.next');

if (banner && slides.length > 1) {
  let current = 0;
  let timer = null;

  const goTo = (index) => {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => slide.classList.toggle('is-active', i === current));
    dots.forEach((dot, i) => {
      const active = i === current;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-selected', String(active));
    });
  };

  const stopAuto = () => {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  };

  const startAuto = () => {
    stopAuto();
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      timer = setInterval(() => goTo(current + 1), 6000);
    }
  };

  prevBtn?.addEventListener('click', () => { goTo(current - 1); startAuto(); });
  nextBtn?.addEventListener('click', () => { goTo(current + 1); startAuto(); });
  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => { goTo(i); startAuto(); });
  });

  banner.addEventListener('mouseenter', stopAuto);
  banner.addEventListener('mouseleave', startAuto);
  banner.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { goTo(current - 1); startAuto(); }
    if (e.key === 'ArrowRight') { goTo(current + 1); startAuto(); }
  });

  startAuto();
}

// Sticky navbar elevation on scroll across the whole site
const navbar = document.querySelector('.navbar');
const topbar = document.querySelector('.topbar');
const heroHeader = document.querySelector('header.hero');
if (navbar) {
  const onScroll = () => {
    const threshold = topbar ? topbar.offsetHeight : 54;
    const stuck = window.scrollY > threshold;
    navbar.classList.toggle('is-scrolled', stuck);
    if (heroHeader) {
      heroHeader.style.paddingTop = stuck ? `${navbar.offsetHeight}px` : '';
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();
}

// Buttery-smooth momentum wheel & anchor scrolling (disabled on reduced-motion / touch)
const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && !isTouch) {
  let currentY = window.scrollY;
  let targetY = window.scrollY;
  let rafId = null;

  const step = () => {
    currentY += (targetY - currentY) * 0.085;
    window.scrollTo(0, currentY);
    if (Math.abs(targetY - currentY) > 0.5) {
      rafId = requestAnimationFrame(step);
    } else {
      window.scrollTo(0, targetY);
      currentY = targetY;
      rafId = null;
    }
  };

  const kick = () => {
    if (!rafId) rafId = requestAnimationFrame(step);
  };

  window.addEventListener('wheel', (e) => {
    if (e.ctrlKey || e.target.closest('textarea, select')) return;
    e.preventDefault();
    const maxY = document.documentElement.scrollHeight - window.innerHeight;
    targetY = Math.max(0, Math.min(maxY, targetY + e.deltaY));
    kick();
  }, { passive: false });

  window.addEventListener('scroll', () => {
    if (!rafId) {
      currentY = window.scrollY;
      targetY = window.scrollY;
    }
  }, { passive: true });

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const offset = navbar ? navbar.offsetHeight : 0;
      const maxY = document.documentElement.scrollHeight - window.innerHeight;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      targetY = Math.max(0, Math.min(maxY, top));
      kick();
    });
  });
}

// Smooth scroll-reveal animations across all sections
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const revealTargets = [
  '#about .container > div',
  '.head',
  '.case-head',
  '.service-card',
  '.case-card',
  '.stats > div',
  '.awards-marquee',
  '.attorney-card',
  '.bento-intro',
  '.bento-card',
  '#clients .card',
  '.blog-card',
  '.pa-card',
  '.cr-card',
  '.tm-card',
  '.c-card',
  '.prose > *',
  '.side-box',
  '.cta-banner .cta-content',
  '.form-wrap',
  '.footer-cols > *',
];

const animatedEls = document.querySelectorAll(revealTargets.join(', '));
animatedEls.forEach((el) => {
  el.classList.add('reveal');
  const siblings = el.parentElement ? Array.from(el.parentElement.children) : [];
  const idx = siblings.indexOf(el);
  if (siblings.length > 1 && idx >= 0) {
    el.style.setProperty('--d', `${Math.min(idx, 5) * 0.12}s`);
  }
});

const animateCount = (el) => {
  const raw = el.textContent.trim();
  const match = raw.match(/^([\d,]+)(.*)$/);
  if (!match) return;
  const target = parseInt(match[1].replace(/,/g, ''), 10);
  const suffix = match[2];
  const duration = 1200;
  const start = performance.now();
  const tick = (now) => {
    const t = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = Math.round(target * eased).toLocaleString() + suffix;
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

if (!prefersReduced && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      const stat = entry.target.matches('.stats > div') ? entry.target.querySelector('strong') : null;
      if (stat && !stat.dataset.counted) {
        stat.dataset.counted = '1';
        animateCount(stat);
      }
      io.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  animatedEls.forEach((el) => io.observe(el));
} else {
  animatedEls.forEach((el) => el.classList.add('is-visible'));
}

// Interactive sidebar Testimonials & Case Results loops
const sideReviews = [
  { quote: '"Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua."', author: '- SARAH THOMPSON' },
  { quote: '"Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat."', author: '- MICHAEL CHEN' },
  { quote: '"Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur."', author: '- EMILY RODRIGUEZ' },
  { quote: '"Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum."', author: '- DAVID PATEL' },
];
const sideCases = [
  { title: '4.9 / 5', text: '★★★★★ Client Rating', stat: '1,200+ Clients Represented', sub: '98% Client Satisfaction' },
  { title: '500+', text: 'Verified Reviews', stat: '4.9 / 5 Client Rating', sub: '98% Client Satisfaction' },
  { title: '98%', text: 'Client Satisfaction', stat: '500+ Verified Reviews', sub: '1,200+ Clients Represented' },
  { title: '1,200+', text: 'Clients Represented', stat: '4.9 / 5 Client Rating', sub: '500+ Verified Reviews' },
];

document.querySelectorAll('.side-box.side-center').forEach((box) => {
  const arrows = box.querySelectorAll('.side-arrows span');
  if (arrows.length < 2) return;
  const isCase = box.classList.contains('accent');
  const items = isCase ? sideCases : sideReviews;
  let idx = 0;
  let loopTimer = null;

  const render = (nextIdx) => {
    idx = (nextIdx + items.length) % items.length;
    const item = items[idx];
    const ps = box.querySelectorAll('p');
    if (isCase) {
      if (ps[0]) ps[0].innerHTML = `<strong>${item.title}</strong>`;
      if (ps[1]) ps[1].textContent = item.text;
      const outcome = box.querySelector('.cr-outcome');
      if (outcome) outcome.innerHTML = `${item.stat}<strong>${item.sub}</strong>`;
    } else {
      if (ps[0]) ps[0].textContent = item.quote;
      if (ps[1]) ps[1].innerHTML = `<strong>${item.author}</strong>`;
    }
  };

  const startLoop = () => {
    clearInterval(loopTimer);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      loopTimer = setInterval(() => render(idx + 1), 5000);
    }
  };

  arrows[0].setAttribute('role', 'button');
  arrows[0].setAttribute('tabindex', '0');
  arrows[0].setAttribute('aria-label', 'Previous');
  arrows[1].setAttribute('role', 'button');
  arrows[1].setAttribute('tabindex', '0');
  arrows[1].setAttribute('aria-label', 'Next');

  arrows[0].addEventListener('click', () => { render(idx - 1); startLoop(); });
  arrows[1].addEventListener('click', () => { render(idx + 1); startLoop(); });
  box.addEventListener('mouseenter', () => clearInterval(loopTimer));
  box.addEventListener('mouseleave', startLoop);
  startLoop();
});

// Search results filtering on search.html
const searchGrid = document.querySelector('#search-results');
if (searchGrid) {
  const params = new URLSearchParams(window.location.search);
  const q = (params.get('q') || '').trim();
  const input = document.querySelector('#search-input');
  const status = document.querySelector('#search-status');
  if (input && q) input.value = q;
  const items = Array.from(searchGrid.querySelectorAll('.pa-card'));
  let shown = 0;
  items.forEach((item) => {
    const match = !q || item.textContent.toLowerCase().includes(q.toLowerCase());
    item.style.display = match ? '' : 'none';
    if (match) shown += 1;
  });
  if (status) {
    status.textContent = q
      ? `Showing ${shown} result${shown === 1 ? '' : 's'} for "${q}"`
      : `Showing all ${shown} pages & articles`;
  }
}

// Blog page live filtering & pagination state
const blogCat = document.querySelector('#blog-cat');
const blogMonth = document.querySelector('#blog-month');
const blogQuery = document.querySelector('#blog-q');
const blogCards = Array.from(document.querySelectorAll('.inner-sec .blog-card'));
if (blogCards.length && (blogCat || blogMonth || blogQuery)) {
  const filterBlogs = () => {
    const cat = (blogCat?.value || '').toLowerCase();
    const mon = (blogMonth?.value || '').toLowerCase();
    const q = (blogQuery?.value || '').trim().toLowerCase();
    blogCards.forEach((card) => {
      const cText = card.querySelector('.blog-cat')?.textContent.toLowerCase() || '';
      const mText = card.querySelector('.blog-meta')?.textContent.toLowerCase() || '';
      const allText = card.textContent.toLowerCase();
      const ok = (!cat || cText.includes(cat)) && (!mon || mText.includes(mon)) && (!q || allText.includes(q));
      card.style.display = ok ? '' : 'none';
    });
  };
  blogCat?.addEventListener('change', filterBlogs);
  blogMonth?.addEventListener('change', filterBlogs);
  blogQuery?.addEventListener('input', filterBlogs);
}
document.querySelectorAll('.pagination a:not(.pg-arrow)').forEach((pg) => {
  pg.addEventListener('click', (e) => {
    e.preventDefault();
    document.querySelectorAll('.pagination a').forEach((a) => a.classList.remove('is-active'));
    pg.classList.add('is-active');
  });
});

// Form submission handling
document.querySelectorAll('form').forEach((form) => {
  if (form.classList.contains('side-search') || form.classList.contains('search-bar') || form.classList.contains('blog-search')) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (form.id === 'consult') {
      window.location.href = 'thank-you.html';
      return;
    }
    const note = form.querySelector('.note');
    if (note) note.textContent = 'Demo form: your details have not been sent yet.';
  });
});

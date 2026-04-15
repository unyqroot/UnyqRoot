(function () {
  const STORAGE_KEY = 'unyq_theme';
  const header = document.querySelector('.site-header');
  const mobileOverlay = document.querySelector('[data-mobile-overlay]');
  const menuBtn = document.querySelector('[data-menu-toggle]');
  const themeButtons = document.querySelectorAll('[data-theme-toggle]');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function applyTheme(theme) {
    document.body.setAttribute('data-theme', theme);
    themeButtons.forEach((btn) => {
      const nextTheme = theme === 'dark' ? 'light' : 'dark';
      btn.setAttribute('aria-pressed', String(theme === 'light'));
      btn.setAttribute('aria-label', `Switch to ${nextTheme} mode`);
      btn.textContent = nextTheme === 'light' ? 'Light Mode' : 'Dark Mode';
    });
  }

  let storedTheme = null;
  try {
    storedTheme = localStorage.getItem(STORAGE_KEY);
  } catch (_) {
    storedTheme = null;
  }

  const preferredTheme = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  applyTheme(storedTheme || preferredTheme);

  themeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const current = document.body.getAttribute('data-theme') || 'dark';
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch (_) {
        /* ignore storage write errors */
      }
    });
  });

  function updateOnScroll() {
    if (header) header.classList.toggle('scrolled', window.scrollY > 72);

    if (prefersReducedMotion) return;

    const heroBg = document.querySelector('.hero-bg');
    const quote = document.querySelector('[data-parallax]');

    if (heroBg && window.innerWidth > 860) {
      heroBg.style.setProperty('--parallax', `${window.scrollY * 0.13}px`);
    }

    if (quote && window.innerWidth > 860) {
      quote.style.transform = `translate3d(0, ${window.scrollY * 0.06}px, 0)`;
    }
  }

  let scrollTicking = false;
  window.addEventListener(
    'scroll',
    () => {
      if (scrollTicking) return;
      scrollTicking = true;
      window.requestAnimationFrame(() => {
        updateOnScroll();
        scrollTicking = false;
      });
    },
    { passive: true }
  );
  updateOnScroll();

  if (menuBtn && mobileOverlay) {
    menuBtn.addEventListener('click', () => {
      const isOpen = mobileOverlay.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    mobileOverlay.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        mobileOverlay.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
  }

  const revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length) {
    revealEls.forEach((el, index) => {
      el.style.setProperty('--reveal-delay', `${Math.min(index * 42, 420)}ms`);
    });

    if (prefersReducedMotion) {
      revealEls.forEach((el) => el.classList.add('visible'));
    } else {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('visible');
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.14, rootMargin: '0px 0px -12% 0px' }
      );
      revealEls.forEach((el) => io.observe(el));
    }
  }

  if (!prefersReducedMotion && hasFinePointer) {
    const tiltCards = document.querySelectorAll('[data-tilt]');
    tiltCards.forEach((card) => {
      let rafId = null;
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const rx = ((y / rect.height) - 0.5) * -7;
        const ry = ((x / rect.width) - 0.5) * 8;

        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
          card.style.setProperty('--tilt-x', `${rx}deg`);
          card.style.setProperty('--tilt-y', `${ry}deg`);
        });
      });

      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--tilt-x', '0deg');
        card.style.setProperty('--tilt-y', '0deg');
      });
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('href');
      if (!id || id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const y = target.getBoundingClientRect().top + window.scrollY - 88;
      window.scrollTo({ top: y, behavior: 'smooth' });
    });
  });

  document.querySelectorAll('[data-faq]').forEach((item) => {
    const trigger = item.querySelector('.faq-q');
    if (!trigger) return;
    trigger.addEventListener('click', () => {
      item.classList.toggle('open');
    });
  });

  const newsletter = document.querySelector('[data-newsletter]');
  if (newsletter) {
    newsletter.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = newsletter.querySelector('input[type="email"]');
      const note = newsletter.querySelector('[data-form-note]');
      const email = input ? input.value.trim() : '';
      const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!valid) {
        if (note) note.textContent = 'Please enter a valid email address.';
        if (input) input.setAttribute('aria-invalid', 'true');
        return;
      }
      if (input) input.removeAttribute('aria-invalid');
      if (note) note.textContent = 'Thank you for subscribing to UnyqRoot rituals.';
      newsletter.reset();
    });
  }

  const ingredientSearch = document.querySelector('[data-ingredient-search]');
  if (ingredientSearch) {
    ingredientSearch.addEventListener('input', () => {
      const query = ingredientSearch.value.toLowerCase().trim();
      document.querySelectorAll('[data-ingredient-card]').forEach((card) => {
        const text = card.textContent.toLowerCase();
        card.style.display = text.includes(query) ? '' : 'none';
      });
    });
  }

  const pills = document.querySelectorAll('[data-filter]');
  if (pills.length) {
    const activeByGroup = {};
    pills.forEach((pill) => {
      const group = pill.getAttribute('data-group') || 'product';
      if (!activeByGroup[group]) activeByGroup[group] = 'all';
      if (pill.classList.contains('active')) activeByGroup[group] = pill.getAttribute('data-filter') || 'all';
    });

    function applyFilters(target) {
      const targetItems = document.querySelectorAll(`[data-filter-item="${target}"]`);
      const rules = Object.entries(activeByGroup).filter(([_, v]) => v && v !== 'all');
      targetItems.forEach((item) => {
        const tags = (item.getAttribute('data-tags') || '').split(' ');
        const visible = rules.every(([_, v]) => tags.includes(v));
        item.style.display = visible ? '' : 'none';
      });
    }

    pills.forEach((pill) => {
      pill.addEventListener('click', () => {
        const group = pill.getAttribute('data-group') || 'product';
        const val = pill.getAttribute('data-filter') || 'all';
        const target = pill.getAttribute('data-target') || group;

        document.querySelectorAll(`[data-group="${group}"]`).forEach((p) => p.classList.remove('active'));
        pill.classList.add('active');
        activeByGroup[group] = val;
        applyFilters(target);
      });
    });
  }

  requestAnimationFrame(() => {
    document.body.classList.add('is-loaded');
  });
})();

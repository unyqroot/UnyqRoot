(function () {
  const STORAGE_KEY = 'unyq_theme';
  const header = document.querySelector('.site-header');
  const mobileOverlay = document.querySelector('[data-mobile-overlay]');
  const menuBtn = document.querySelector('[data-menu-toggle]');
  const themeButtons = document.querySelectorAll('[data-theme-toggle]');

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

  function onScroll() {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 80);

    const heroBg = document.querySelector('.hero-bg');
    const quote = document.querySelector('[data-parallax]');
    if (heroBg) heroBg.style.setProperty('--parallax', `${window.scrollY * 0.15}px`);
    if (quote) quote.style.transform = `translateY(${window.scrollY * 0.08}px)`;
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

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
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );
    revealEls.forEach((el) => io.observe(el));
  }

  const tiltCards = document.querySelectorAll('[data-tilt]');
  tiltCards.forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const rx = ((y / rect.height) - 0.5) * -10;
      const ry = ((x / rect.width) - 0.5) * 12;
      card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg)';
    });
  });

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
})();

(function () {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const body = document.body;
  const pageTransition = document.querySelector("[data-page-transition]");
  const progressBar = document.querySelector(".scroll-progress__bar");
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector("[data-nav-toggle]");
  const menu = document.querySelector("[data-nav-menu]");
  const cursorDot = document.querySelector(".cursor-dot");
  const cursorRing = document.querySelector(".cursor-ring");
  const cursorRingLabel = cursorRing ? cursorRing.querySelector("span") : null;

  function updateScrollState() {
    const scrollTop = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const progress = max > 0 ? (scrollTop / max) * 100 : 0;
    if (progressBar) {
      progressBar.style.width = progress + "%";
    }
    if (header) {
      header.classList.toggle("is-scrolled", scrollTop > 60);
    }
  }

  updateScrollState();
  window.addEventListener("scroll", updateScrollState, { passive: true });

  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      const open = menu.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });

    menu.querySelectorAll("a").forEach(function (link, index) {
      link.style.transitionDelay = index * 45 + "ms";
      link.addEventListener("click", function () {
        menu.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  if (!reduceMotion && window.Lenis) {
    const lenis = new Lenis({
      duration: 1.2,
      lerp: 0.075,
      smoothWheel: true,
      syncTouch: true,
    });

    window.lenis = lenis;

    if (window.gsap && window.ScrollTrigger) {
      lenis.on("scroll", window.ScrollTrigger.update);
      window.gsap.ticker.add(function (time) {
        lenis.raf(time * 1000);
      });
      window.gsap.ticker.lagSmoothing(0);
    } else {
      function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }
  }

  if (!reduceMotion && cursorDot && cursorRing && window.gsap) {
    const pos = {
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
      ringX: window.innerWidth / 2,
      ringY: window.innerHeight / 2,
    };

    const state = {
      filled: false,
      view: false,
    };

    function renderCursor() {
      pos.ringX += (pos.x - pos.ringX) * 0.08;
      pos.ringY += (pos.y - pos.ringY) * 0.08;
      cursorDot.style.transform = "translate3d(" + pos.x + "px," + pos.y + "px,0) translate(-50%, -50%)";
      cursorRing.style.transform = "translate3d(" + pos.ringX + "px," + pos.ringY + "px,0) translate(-50%, -50%)";
      requestAnimationFrame(renderCursor);
    }

    requestAnimationFrame(renderCursor);

    window.addEventListener("mousemove", function (event) {
      pos.x = event.clientX;
      pos.y = event.clientY;
      cursorDot.style.opacity = "1";
      cursorRing.style.opacity = "1";
    });

    function setCursorMode(mode) {
      state.filled = mode === "link" || mode === "button";
      state.view = mode === "card";

      cursorRing.style.background = state.filled ? "var(--color-green)" : "rgba(245, 240, 232, 0.6)";
      cursorDot.style.background = state.filled ? "var(--color-cream)" : "var(--color-green)";
      cursorRing.style.borderColor = "var(--color-green)";
      cursorRing.style.width = state.view ? "70px" : "40px";
      cursorRing.style.height = state.view ? "70px" : "40px";

      if (cursorRingLabel) {
        cursorRingLabel.textContent = state.view ? "View" : "";
        cursorRingLabel.style.opacity = state.view ? "1" : "0";
        cursorRingLabel.style.transform = state.view ? "scale(1)" : "scale(0.8)";
      }
    }

    document.querySelectorAll("a, button").forEach(function (node) {
      node.addEventListener("mouseenter", function () {
        setCursorMode("link");
      });
      node.addEventListener("mouseleave", function () {
        setCursorMode("default");
      });
    });

    document.querySelectorAll(".product-card").forEach(function (node) {
      node.addEventListener("mouseenter", function () {
        setCursorMode("card");
      });
      node.addEventListener("mouseleave", function () {
        setCursorMode("default");
      });
    });
  }

  if (pageTransition && window.gsap && !reduceMotion) {
    const leaf = pageTransition.querySelector(".page-transition__leaf");
    window.gsap.set(pageTransition, {
      yPercent: 100,
      autoAlpha: 0,
      pointerEvents: "none",
    });
    window.gsap.set(leaf, { opacity: 0, rotate: 0, scale: 0.6 });

    document.querySelectorAll("a[href]").forEach(function (link) {
      const href = link.getAttribute("href");
      const isInternalPage =
        href &&
        !href.startsWith("#") &&
        !href.startsWith("http") &&
        !href.startsWith("mailto:") &&
        !href.startsWith("tel:");

      if (!isInternalPage) return;

      link.addEventListener("click", function (event) {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();

        const destination = link.href;
        const tl = window.gsap.timeline({
          onComplete: function () {
            window.location.href = destination;
          },
        });

        tl.set(pageTransition, {
          autoAlpha: 1,
          pointerEvents: "auto",
        }).to(pageTransition, {
          yPercent: 0,
          duration: 0.5,
          ease: "power3.inOut",
        }).fromTo(
          leaf,
          { opacity: 0, rotate: 0, scale: 0.6 },
          { opacity: 1, rotate: 180, scale: 1, duration: 0.35, ease: "power2.out" },
          0.1
        );
      });
    });
  }

  const testimonialTrack = document.querySelector("[data-draggable-track]");
  if (testimonialTrack) {
    let isDown = false;
    let startX = 0;
    let scrollLeft = 0;

    testimonialTrack.addEventListener("pointerdown", function (event) {
      isDown = true;
      startX = event.pageX - testimonialTrack.offsetLeft;
      scrollLeft = testimonialTrack.scrollLeft;
      testimonialTrack.style.cursor = "grabbing";
    });

    window.addEventListener("pointerup", function () {
      isDown = false;
      testimonialTrack.style.cursor = "grab";
    });

    testimonialTrack.addEventListener("pointermove", function (event) {
      if (!isDown) return;
      event.preventDefault();
      const x = event.pageX - testimonialTrack.offsetLeft;
      const walk = (x - startX) * 1.1;
      testimonialTrack.scrollLeft = scrollLeft - walk;
    });
  }

  document.querySelectorAll(".newsletter-strip__form, .contact-form").forEach(function (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const button = form.querySelector("button");
      if (button) {
        button.textContent = "Submitted";
        button.disabled = true;
      }
    });
  });

  document.querySelectorAll(".ingredient-card").forEach(function (card) {
    card.addEventListener("click", function () {
      if (window.innerWidth <= 1024) {
        card.classList.toggle("is-flipped");
      }
    });
  });
})();

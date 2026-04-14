(function () {
  if (!window.gsap || !window.ScrollTrigger || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document
      .querySelectorAll(".fade-up, .fade-in, .reveal-card, .reveal-diagonal, .timeline-item, .journal-reveal, .story-reveal")
      .forEach(function (item) {
        item.style.opacity = "1";
      });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  const page = document.body.dataset.page;

  gsap.utils.toArray(".fade-up").forEach(function (item) {
    gsap.fromTo(
      item,
      { y: 36, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
          trigger: item,
          start: "top 86%",
        },
      }
    );
  });

  gsap.utils.toArray(".fade-in").forEach(function (item) {
    gsap.fromTo(
      item,
      { opacity: 0 },
      {
        opacity: 1,
        duration: 1,
        ease: "power2.out",
        scrollTrigger: {
          trigger: item,
          start: "top 90%",
        },
      }
    );
  });

  if (page === "home") {
    gsap.from(".hero__content > *", {
      y: 28,
      opacity: 0,
      duration: 0.9,
      stagger: 0.1,
      ease: "power3.out",
    });

    gsap.to(".hero__logo-wrap", {
      y: -12,
      duration: 3,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut",
    });

    gsap.from(".philosophy-card", {
      y: 42,
      opacity: 0,
      stagger: 0.08,
      duration: 0.75,
      ease: "power3.out",
      scrollTrigger: {
        trigger: ".philosophy-grid",
        start: "top 82%",
      },
    });

    gsap.from(".featured-grid .product-card", {
      y: 38,
      opacity: 0,
      stagger: 0.12,
      duration: 0.75,
      ease: "power3.out",
      scrollTrigger: {
        trigger: ".featured-grid",
        start: "top 82%",
      },
    });

    gsap.to(".promise__quote", {
      yPercent: -20,
      ease: "none",
      scrollTrigger: {
        trigger: ".promise",
        scrub: true,
      },
    });
  }

  if (page === "products") {
    const filterButtons = document.querySelectorAll("[data-filter]");
    const productCards = Array.from(document.querySelectorAll(".catalog-grid .product-card"));

    filterButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        const filter = button.dataset.filter;

        filterButtons.forEach(function (btn) {
          btn.classList.toggle("is-active", btn === button);
        });

        const visible = productCards.filter(function (card) {
          return filter === "all" || card.dataset.category === filter;
        });

        const hidden = productCards.filter(function (card) {
          return !visible.includes(card);
        });

        gsap.to(hidden, {
          opacity: 0,
          y: 20,
          duration: 0.2,
          stagger: 0.03,
          onComplete: function () {
            hidden.forEach(function (card) {
              card.style.display = "none";
            });

            visible.forEach(function (card) {
              card.style.display = "";
            });

            gsap.fromTo(
              visible,
              { opacity: 0, y: 28 },
              { opacity: 1, y: 0, duration: 0.45, stagger: 0.06, ease: "power2.out" }
            );
          },
        });
      });
    });

    gsap.from(".catalog-grid .product-card", {
      opacity: 0,
      y: 34,
      stagger: 0.08,
      duration: 0.6,
      ease: "power3.out",
      scrollTrigger: {
        trigger: ".catalog-grid",
        start: "top 84%",
      },
    });
  }

  if (page === "about") {
    gsap.from(".story-reveal", {
      opacity: 0,
      y: 42,
      duration: 0.8,
      stagger: 0.14,
      ease: "power3.out",
      scrollTrigger: {
        trigger: ".story-grid",
        start: "top 82%",
      },
    });

    const valuesTrack = document.querySelector(".values-track");
    const valuesSection = document.querySelector(".values-pin");
    if (valuesTrack && valuesSection && window.innerWidth > 768) {
      const distance = valuesTrack.scrollWidth - valuesSection.offsetWidth + 80;
      gsap.to(valuesTrack, {
        x: -distance,
        ease: "none",
        scrollTrigger: {
          trigger: valuesSection,
          pin: true,
          scrub: 1,
          start: "top top+=90",
          end: "+=" + distance,
        },
      });
    }

    const lineFill = document.querySelector(".timeline__line-fill");
    if (lineFill) {
      gsap.to(lineFill, {
        height: "100%",
        ease: "none",
        scrollTrigger: {
          trigger: ".timeline",
          start: "top 80%",
          end: "bottom 70%",
          scrub: true,
        },
      });
    }

    gsap.from(".timeline-item", {
      opacity: 0,
      x: 28,
      stagger: 0.12,
      duration: 0.65,
      ease: "power3.out",
      scrollTrigger: {
        trigger: ".timeline",
        start: "top 82%",
      },
    });
  }

  if (page === "ingredients") {
    gsap.from(".reveal-diagonal", {
      opacity: 0,
      y: 30,
      stagger: {
        each: 0.08,
        from: "start",
        grid: "auto",
      },
      duration: 0.72,
      ease: "power3.out",
      scrollTrigger: {
        trigger: ".ingredient-grid",
        start: "top 82%",
      },
    });
  }

  if (page === "journal") {
    gsap.from(".featured-article", {
      opacity: 0,
      y: 38,
      duration: 0.85,
      ease: "power3.out",
      scrollTrigger: {
        trigger: ".featured-article",
        start: "top 84%",
      },
    });

    gsap.from(".journal-reveal", {
      opacity: 0,
      y: 32,
      stagger: 0.08,
      duration: 0.68,
      ease: "power3.out",
      scrollTrigger: {
        trigger: ".journal-grid",
        start: "top 84%",
      },
    });
  }

  if (page === "contact") {
    gsap.from(".contact-panel", {
      opacity: 0,
      y: 34,
      duration: 0.8,
      stagger: 0.12,
      ease: "power3.out",
      scrollTrigger: {
        trigger: ".contact-grid",
        start: "top 84%",
      },
    });
  }
})();

/**
 * ЖОНОН ТӨМӨР ХХК - Main Interactive Application
 * Rebar Calculator, Catalog Filtering, Lightbox, Dynamic Quote
 */

document.addEventListener('DOMContentLoaded', () => {
  // Rebar Standard Data (MNS 0279:2018 / GB 1499.2)
  const REBAR_DATA = {
    6:  { weightPerMeter: 0.222, stdLength: 12, name: 'Катанги Ф6' },
    8:  { weightPerMeter: 0.395, stdLength: 12, name: 'Арматур / Катанги Ф8' },
    10: { weightPerMeter: 0.617, stdLength: 12, name: 'Арматур Ф10' },
    12: { weightPerMeter: 0.888, stdLength: 12, name: 'Арматур Ф12' },
    14: { weightPerMeter: 1.210, stdLength: 12, name: 'Арматур Ф14' },
    16: { weightPerMeter: 1.580, stdLength: 12, name: 'Арматур Ф16' },
    18: { weightPerMeter: 2.000, stdLength: 12, name: 'Арматур Ф18' },
    20: { weightPerMeter: 2.470, stdLength: 12, name: 'Арматур Ф20' },
    22: { weightPerMeter: 2.980, stdLength: 12, name: 'Арматур Ф22' },
    25: { weightPerMeter: 3.850, stdLength: 12, name: 'Арматур Ф25' },
    28: { weightPerMeter: 4.830, stdLength: 12, name: 'Арматур Ф28' },
    32: { weightPerMeter: 6.310, stdLength: 12, name: 'Арматур Ф32' }
  };

  // State
  let state = {
    diameter: 16,
    calcMode: 'meters', // 'meters' | 'bars' | 'tons'
    quantity: 1200,      // in meters, bars or tons
    pricePerTon: 2250000 // MNT per ton
  };

  /* ==========================================================================
     1. CALCULATOR LOGIC
     ========================================================================== */
  const diameterBtns = document.querySelectorAll('.diameter-btn');
  const modeBtns = document.querySelectorAll('.mode-btn');
  const calcQtyInput = document.getElementById('calcQtyInput');
  const inputSuffix = document.getElementById('inputSuffix');
  const priceSlider = document.getElementById('priceSlider');
  const priceDisplay = document.getElementById('priceDisplay');

  // Metric displays
  const resWeightPerMeter = document.getElementById('resWeightPerMeter');
  const resTotalWeight = document.getElementById('resTotalWeight');
  const resTotalMeters = document.getElementById('resTotalMeters');
  const resTotalBars = document.getElementById('resTotalBars');
  const resTotalPrice = document.getElementById('resTotalPrice');
  const btnTransferCalc = document.getElementById('btnTransferCalc');

  function updateCalculator() {
    const spec = REBAR_DATA[state.diameter] || REBAR_DATA[16];
    let totalMeters = 0;
    let totalBars = 0;
    let totalKg = 0;
    let totalTons = 0;

    const qty = parseFloat(state.quantity) || 0;

    if (state.calcMode === 'meters') {
      totalMeters = qty;
      totalKg = totalMeters * spec.weightPerMeter;
      totalTons = totalKg / 1000;
      totalBars = totalMeters / spec.stdLength;
    } else if (state.calcMode === 'bars') {
      totalBars = qty;
      totalMeters = totalBars * spec.stdLength;
      totalKg = totalMeters * spec.weightPerMeter;
      totalTons = totalKg / 1000;
    } else if (state.calcMode === 'tons') {
      totalTons = qty;
      totalKg = totalTons * 1000;
      totalMeters = spec.weightPerMeter > 0 ? (totalKg / spec.weightPerMeter) : 0;
      totalBars = totalMeters / spec.stdLength;
    }

    const estimatedTotal = totalTons * state.pricePerTon;

    // Render numbers
    if (resWeightPerMeter) resWeightPerMeter.textContent = spec.weightPerMeter.toFixed(3);
    if (resTotalWeight) resTotalWeight.textContent = totalTons >= 1 ? totalTons.toFixed(2) + ' тн' : totalKg.toFixed(1) + ' кг';
    if (resTotalMeters) resTotalMeters.textContent = Math.round(totalMeters).toLocaleString();
    if (resTotalBars) resTotalBars.textContent = Math.round(totalBars).toLocaleString();
    if (resTotalPrice) resTotalPrice.textContent = Math.round(estimatedTotal).toLocaleString();
    if (priceDisplay) priceDisplay.textContent = Math.round(state.pricePerTon).toLocaleString() + ' ₮';
  }

  // Diameter selector
  diameterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      diameterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.diameter = parseInt(btn.dataset.d, 10);
      updateCalculator();
    });
  });

  // Mode selector
  modeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      modeBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.calcMode = btn.dataset.mode;

      if (state.calcMode === 'meters') {
        inputSuffix.textContent = 'метр';
        calcQtyInput.value = '1200';
        state.quantity = 1200;
      } else if (state.calcMode === 'bars') {
        inputSuffix.textContent = 'ширхэг (12м)';
        calcQtyInput.value = '100';
        state.quantity = 100;
      } else if (state.calcMode === 'tons') {
        inputSuffix.textContent = 'тонн';
        calcQtyInput.value = '5';
        state.quantity = 5;
      }
      updateCalculator();
    });
  });

  // Input change
  if (calcQtyInput) {
    calcQtyInput.addEventListener('input', (e) => {
      state.quantity = parseFloat(e.target.value) || 0;
      updateCalculator();
    });
  }

  // Price slider
  if (priceSlider) {
    priceSlider.addEventListener('input', (e) => {
      state.pricePerTon = parseInt(e.target.value, 10);
      updateCalculator();
    });
  }

  // Action button in calculator
  if (btnTransferCalc) {
    btnTransferCalc.addEventListener('click', () => {
      showToast(`Борлуулалтын алба 8590-2277 руу залгаж байна...`);
    });
  }

  // Initial calculation run
  updateCalculator();

  /* ==========================================================================
     2. PRODUCTS CATALOG FILTERING
     ========================================================================== */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const productCards = document.querySelectorAll('.product-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const category = btn.dataset.filter;

      productCards.forEach(card => {
        if (category === 'all' || card.dataset.category === category) {
          card.style.display = 'flex';
          card.style.opacity = '1';
        } else {
          card.style.display = 'none';
          card.style.opacity = '0';
        }
      });
    });
  });

  /* ==========================================================================
     3. FAQ ACCORDION
     ========================================================================== */
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const q = item.querySelector('.faq-question');
    if (q) {
      q.addEventListener('click', () => {
        const isActive = item.classList.contains('active');
        faqItems.forEach(i => i.classList.remove('active'));
        if (!isActive) {
          item.classList.add('active');
        }
      });
    }
  });

  /* ==========================================================================
     4. MOBILE NAV TOGGLE & SCROLLSPY
     ========================================================================== */
  const mobileToggle = document.getElementById('mobileToggle');
  const navMenu = document.getElementById('navMenu');
  const header = document.querySelector('.header');
  const scrollTopBtn = document.getElementById('scrollTopBtn');
  const navLinks = document.querySelectorAll('.nav-menu .nav-link');
  const trackedSections = document.querySelectorAll('section[id]');

  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      navMenu.classList.toggle('active');
    });

    // Close menu when clicking links
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('active');
      });
    });
  }

  // Active section scrollspy
  function handleScrollSpy() {
    const scrollY = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
    const headerHeight = header ? header.offsetHeight : 80;
    const scrollPos = scrollY + headerHeight + 80;

    // Header blur/compact
    if (header) {
      if (scrollY > 30) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    }

    // Scroll to top button visibility
    if (scrollTopBtn) {
      if (scrollY > 400) {
        scrollTopBtn.classList.add('visible');
      } else {
        scrollTopBtn.classList.remove('visible');
      }
    }

    // Determine current section in view
    let currentId = '';
    const isAtBottom = (window.innerHeight + scrollY) >= (document.documentElement.scrollHeight - 60);

    if (isAtBottom && trackedSections.length > 0) {
      currentId = trackedSections[trackedSections.length - 1].getAttribute('id');
    } else {
      trackedSections.forEach(section => {
        const top = section.offsetTop;
        const height = section.offsetHeight;
        if (scrollPos >= top && scrollPos < top + height) {
          currentId = section.getAttribute('id');
        }
      });
    }

    // Fallback to first section if scrolled near top
    if (!currentId && scrollY < 200 && trackedSections.length > 0) {
      currentId = trackedSections[0].getAttribute('id');
    }

    const activeNavTarget = (currentId === 'hero') ? 'about' : currentId;

    if (activeNavTarget) {
      navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href === `#${activeNavTarget}`) {
          link.classList.add('active');
        } else {
          link.classList.remove('active');
        }
      });

      trackedSections.forEach(sec => {
        if (sec.getAttribute('id') === currentId) {
          sec.classList.add('active-section');
        } else {
          sec.classList.remove('active-section');
        }
      });
    }
  }

  window.addEventListener('scroll', handleScrollSpy, { passive: true });
  window.addEventListener('resize', handleScrollSpy, { passive: true });
  handleScrollSpy(); // Initialize on page load

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
    });
  }

  // Reveal each section's content once as it enters the viewport.
  if ('IntersectionObserver' in window && 'animate' in Element.prototype && !reducedMotion.matches) {
    const revealTargets = document.querySelectorAll([
      '.brand-link', '.hero-content > *', '.hero-card', '.section-title-wrap',
      '.about-metric-card', '.coop-card', '.calc-inputs-col > *', '.calc-results-col > *',
      '.products-filter-row', '.product-card', '.feature-card', '.contact-card-box', '.faq-item',
      '.footer-grid > *', '.footer-bottom'
    ].join(', '));

    const revealObserver = new IntersectionObserver((entries, observer) => {
      let delay = 0;
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        if (reducedMotion.matches || target.matches(':focus-within')) continue;
        target.animate(
          [{ opacity: 0.48, translate: '0 18px' }, { opacity: 1, translate: 'none' }],
          { duration: 680, delay, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' }
        );
        delay = Math.min(delay + 65, 195);
      }
    }, { threshold: 0.16 });

    revealTargets.forEach(target => revealObserver.observe(target));
  }

  const certModal = document.getElementById('certModal');
  document.getElementById('btnOpenCertModal').addEventListener('click', () => {
    certModal.classList.add('active');
  });
  document.getElementById('btnCloseCertModal').addEventListener('click', () => {
    certModal.classList.remove('active');
  });
  certModal.addEventListener('click', (event) => {
    if (event.target === certModal) certModal.classList.remove('active');
  });
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') certModal.classList.remove('active');
  });

  /* ==========================================================================
     6. TOAST NOTIFICATION UTILITY
     ========================================================================== */
  function showToast(message) {
    let toast = document.querySelector('.toast-msg');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'toast-msg';
      document.body.appendChild(toast);
    }
    toast.innerHTML = `
      <svg style="width: 20px; height: 20px; color: #EF4444;" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
      </svg>
      <span>${message}</span>
    `;
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
    }, 3800);
  }
  window.showToast = showToast;
});

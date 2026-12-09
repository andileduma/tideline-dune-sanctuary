(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Lenis Smooth Scroll & GSAP ScrollTrigger */
  let lenisInstance = null;

  function initMotionEngine() {
    if (prefersReducedMotion) {
      return;
    }

    if (typeof window.Lenis === 'function') {
      lenisInstance = new window.Lenis({
        lerp: 0.085,
        duration: 1.15,
        smoothWheel: true,
        easing: function (t) {
          return Math.min(1, 1.001 - Math.pow(2, -10 * t));
        }
      });

      if (window.ScrollTrigger) {
        lenisInstance.on('scroll', window.ScrollTrigger.update);
      }

      function raf(time) {
        lenisInstance.raf(time);
        window.requestAnimationFrame(raf);
      }
      window.requestAnimationFrame(raf);
    }

    if (window.gsap && window.ScrollTrigger) {
      window.gsap.registerPlugin(window.ScrollTrigger);

      window.gsap.utils.toArray('[data-gsap="reveal-text"]').forEach(function (elem) {
        window.gsap.from(elem, {
          scrollTrigger: {
            trigger: elem,
            start: 'top 88%',
            once: true
          },
          y: 40,
          opacity: 0,
          duration: 1.5,
          ease: 'power4.out',
          clearProps: 'transform,opacity'
        });
      });

      window.gsap.utils.toArray('[data-gsap="reveal-image"]').forEach(function (elem) {
        window.gsap.from(elem, {
          scrollTrigger: {
            trigger: elem,
            start: 'top 88%',
            once: true
          },
          scale: 1.05,
          opacity: 0,
          duration: 2.0,
          ease: 'expo.out',
          clearProps: 'transform,opacity'
        });
      });

      window.gsap.utils.toArray('[data-gsap="hero-parallax"]').forEach(function (elem) {
        window.gsap.to(elem, {
          yPercent: 10,
          ease: 'none',
          scrollTrigger: {
            trigger: elem.closest('.hero-stage') || elem,
            start: 'top top',
            end: 'bottom top',
            scrub: true
          }
        });
      });

      window.addEventListener('load', function () {
        window.ScrollTrigger.refresh();
      });
    }
  }

  /* 2. Floating Header & Mobile Drawer */
  function initHeaderAndDrawer() {
    const header = document.querySelector('[data-site-header]');
    const toggleBtn = document.querySelector('[data-drawer-open]');
    const closeBtn = document.querySelector('[data-drawer-close]');
    const drawer = document.querySelector('[data-mobile-drawer]');

    if (header) {
      function updateHeader() {
        if (window.scrollY > 36) {
          header.classList.add('is-scrolled');
        } else {
          header.classList.remove('is-scrolled');
        }
      }
      updateHeader();
      window.addEventListener('scroll', updateHeader, { passive: true });
    }

    if (!toggleBtn || !drawer) {
      return;
    }

    function openDrawer() {
      drawer.classList.add('is-open');
      drawer.setAttribute('aria-hidden', 'false');
      toggleBtn.setAttribute('aria-expanded', 'true');
      if (closeBtn) {
        closeBtn.focus();
      }
    }

    function closeDrawer() {
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      toggleBtn.setAttribute('aria-expanded', 'false');
      toggleBtn.focus();
    }

    toggleBtn.addEventListener('click', openDrawer);
    if (closeBtn) {
      closeBtn.addEventListener('click', closeDrawer);
    }

    drawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        drawer.classList.remove('is-open');
        drawer.setAttribute('aria-hidden', 'true');
        toggleBtn.setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && drawer.classList.contains('is-open')) {
        closeDrawer();
      }
    });
  }

  /* 3. Index 02 Identify: Expandable Elevation-to-Shoreline Chapters */
  function initElevationChapters() {
    const chapters = document.querySelectorAll('[data-chapter]');
    if (!chapters.length) {
      return;
    }

    chapters.forEach(function (band) {
      const trigger = band.querySelector('[data-chapter-trigger]');
      const indicator = band.querySelector('[data-chapter-indicator]');
      const panel = band.querySelector('.chapter-panel');
      if (!trigger) {
        return;
      }

      trigger.addEventListener('click', function () {
        const alreadyActive = band.classList.contains('is-active');

        chapters.forEach(function (other) {
          other.classList.remove('is-active');
          const otherBtn = other.querySelector('[data-chapter-trigger]');
          const otherInd = other.querySelector('[data-chapter-indicator]');
          if (otherBtn) {
            otherBtn.setAttribute('aria-expanded', 'false');
          }
          if (otherInd) {
            otherInd.textContent = 'Open';
          }
        });

        if (!alreadyActive) {
          band.classList.add('is-active');
          trigger.setAttribute('aria-expanded', 'true');
          if (indicator) {
            indicator.textContent = 'Close';
          }
          if (panel && window.gsap && !prefersReducedMotion) {
            window.gsap.fromTo(
              panel,
              { opacity: 0, y: 12 },
              { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out', clearProps: 'transform,opacity' }
            );
          }
        }
      });
    });
  }

  /* 4. Index 06 Consider: Interactive Terrace View-Corridor & Aspect Switcher */
  const ASPECT_DATA = {
    'sunrise-breaker': {
      label: 'Sunrise Breaker View',
      title: 'Dune Crest Villa',
      area: '410 m²',
      priceGuide: 'From R14.8M',
      sunNote: 'East facing oceanfront terraces catching first light over unbroken Indian Ocean rollers.',
      image: './images/dune-crest-villa.jpg',
      alt: 'Dune Crest Villa oceanfront veranda catching morning sunlight over the Indian Ocean',
      planHash: './coastal-homes.html#floor-plans'
    },
    'sheltered-canopy': {
      label: 'Sheltered Forest Canopy',
      title: 'Forest Canopy Family Home',
      area: '320 m²',
      priceGuide: 'From R8.9M',
      sunNote: 'Filtered morning sun through indigenous milkwood trees with wind sheltered courtyard living.',
      image: './images/forest-canopy-home.jpg',
      alt: 'Forest Canopy Family Home nestled inside indigenous coastal milkwood trees',
      planHash: './coastal-homes.html#floor-plans'
    },
    'elevated-ridge': {
      label: 'Elevated Tidal Ridge',
      title: 'Tidal Ridge Ocean Terrace',
      area: '265 m²',
      priceGuide: 'From R6.4M',
      sunNote: 'Step free single level living with wide coastal horizon views and effortless lock up and leave care.',
      image: './images/interior-ocean-living.jpg',
      alt: 'Tidal Ridge Ocean Terrace single level living room opening onto an ocean terrace',
      planHash: './coastal-homes.html#floor-plans'
    }
  };

  function initAspectSwitcher() {
    const switcher = document.querySelector('[data-aspect-switcher]');
    if (!switcher) {
      return;
    }

    const tabs = switcher.querySelectorAll('[data-aspect-tab]');
    const stage = switcher.querySelector('[data-aspect-stage]');
    const imgEl = switcher.querySelector('[data-aspect-image]');
    const titleEl = switcher.querySelector('[data-aspect-title]');
    const areaEl = switcher.querySelector('[data-aspect-area]');
    const priceEl = switcher.querySelector('[data-aspect-price]');
    const noteEl = switcher.querySelector('[data-aspect-note]');

    function selectAspect(aspectId, animate) {
      const data = ASPECT_DATA[aspectId];
      if (!data) {
        return;
      }

      tabs.forEach(function (tab) {
        const isCurrent = tab.getAttribute('data-aspect-tab') === aspectId;
        tab.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
      });

      function applyContent() {
        if (imgEl) {
          imgEl.src = data.image;
          imgEl.alt = data.alt;
        }
        if (titleEl) {
          titleEl.textContent = data.title;
        }
        if (areaEl) {
          areaEl.textContent = data.area;
        }
        if (priceEl) {
          priceEl.textContent = data.priceGuide;
        }
        if (noteEl) {
          noteEl.textContent = data.sunNote;
        }
      }

      if (animate && stage && window.gsap && !prefersReducedMotion) {
        window.gsap.to(stage, {
          opacity: 0,
          duration: 0.17,
          ease: 'power2.out',
          onComplete: function () {
            applyContent();
            window.gsap.to(stage, {
              opacity: 1,
              duration: 0.35,
              ease: 'power2.out',
              clearProps: 'opacity'
            });
          }
        });
      } else {
        applyContent();
      }
    }

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        selectAspect(tab.getAttribute('data-aspect-tab'), true);
      });
    });
  }

  /* 5. Index 09 Act: 4-Step One-Question-at-a-Time Coastal Viewing Flow */
  function readJourneyParam() {
    const searchParams = new URLSearchParams(window.location.search);
    if (searchParams.get('journey')) {
      return searchParams.get('journey');
    }
    const hash = window.location.hash || '';
    const qIndex = hash.indexOf('?');
    if (qIndex !== -1) {
      const hashParams = new URLSearchParams(hash.slice(qIndex + 1));
      return hashParams.get('journey');
    }
    return null;
  }

  function initEnquiryFlow() {
    const flow = document.querySelector('[data-enquiry-flow]');
    if (!flow) {
      return;
    }

    const panels = flow.querySelectorAll('[data-step]');
    const progressEl = flow.querySelector('[data-step-counter]');
    const selectedTagEl = flow.querySelector('[data-selected-journey]');
    const errorEl = flow.querySelector('[data-form-error]');
    const formEl = flow.querySelector('[data-contact-form]');
    const fullNameInput = flow.querySelector('#enquiryFullName');
    const contactInput = flow.querySelector('#enquiryContact');

    const state = {
      step: 1,
      lifestyle: '',
      aspect: '',
      timing: ''
    };

    function showStep(stepNumber, animate) {
      state.step = stepNumber;
      const targetPanel = flow.querySelector('[data-step="' + stepNumber + '"]');

      panels.forEach(function (panel) {
        panel.classList.remove('is-active');
      });

      if (targetPanel) {
        targetPanel.classList.add('is-active');
        if (animate && window.gsap && !prefersReducedMotion) {
          window.gsap.fromTo(
            targetPanel,
            { opacity: 0, y: 12 },
            { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out', clearProps: 'transform,opacity' }
          );
        }
      }

      if (progressEl) {
        if (stepNumber <= 4) {
          progressEl.textContent = '0' + stepNumber + ' / 04';
        } else {
          progressEl.textContent = 'Confirmed';
        }
      }

      if (selectedTagEl) {
        selectedTagEl.textContent = state.lifestyle ? state.lifestyle : '';
      }
    }

    flow.querySelectorAll('[data-choice-step]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const stepNum = parseInt(btn.getAttribute('data-choice-step'), 10);
        const value = btn.getAttribute('data-choice-value') || btn.textContent.trim();

        const siblings = btn.parentElement.querySelectorAll('.option-btn');
        siblings.forEach(function (sib) {
          sib.classList.remove('is-selected');
        });
        btn.classList.add('is-selected');

        if (stepNum === 1) {
          state.lifestyle = value;
          showStep(2, true);
        } else if (stepNum === 2) {
          state.aspect = value;
          showStep(3, true);
        } else if (stepNum === 3) {
          state.timing = value;
          showStep(4, true);
          if (fullNameInput) {
            fullNameInput.focus();
          }
        }
      });
    });

    flow.querySelectorAll('[data-step-back]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const target = parseInt(btn.getAttribute('data-step-back'), 10);
        if (errorEl) {
          errorEl.textContent = '';
        }
        showStep(target, true);
      });
    });

    if (formEl) {
      formEl.addEventListener('submit', function (event) {
        event.preventDefault();
        const nameVal = fullNameInput ? fullNameInput.value.trim() : '';
        const contactVal = contactInput ? contactInput.value.trim() : '';

        if (!nameVal || !contactVal) {
          if (errorEl) {
            errorEl.textContent = 'Please enter both your full name and preferred phone, WhatsApp or email.';
          }
          if (!nameVal && fullNameInput) {
            fullNameInput.focus();
          } else if (contactInput) {
            contactInput.focus();
          }
          return;
        }

        if (errorEl) {
          errorEl.textContent = '';
        }
        showStep(5, true);
      });
    }

    /* Prefill from ?journey= parameter if present */
    const journeyParam = readJourneyParam();
    if (journeyParam) {
      const matchedBtn = flow.querySelector('[data-journey-param="' + journeyParam + '"]');
      if (matchedBtn) {
        matchedBtn.classList.add('is-selected');
        state.lifestyle = matchedBtn.getAttribute('data-choice-value') || matchedBtn.textContent.trim();
        showStep(2, false);
        const enquireSection = document.getElementById('enquire');
        if (enquireSection) {
          enquireSection.scrollIntoView({ behavior: 'auto' });
        }
      }
    }
  }

  /* 6. Coastal Homes: R-32 Interactive 2D Architectural Floor Plan Switcher */
  const FLOOR_PLANS = {
    'dune-crest': {
      title: 'Dune Crest Villa',
      totalArea: '410 m²',
      image: './images/floorplan-dune-crest.jpg',
      alt: '2D architectural floor plan for the 410 square metre Dune Crest Villa',
      rooms: [
        { name: 'Arrival Court', area: '22 m²' },
        { name: 'Double Volume Ocean Living & Dining', area: '74 m²' },
        { name: 'Coastal Kitchen & Scullery', area: '44 m²' },
        { name: 'Leeward Covered Veranda & Plunge Pool', area: '62 m²' },
        { name: 'Primary Ocean Suite & Dressing', area: '48 m²' },
        { name: 'Three En Suite Guest Bedrooms', area: '86 m²' },
        { name: 'Surfboard Store & Double Garage', area: '54 m²' },
        { name: 'Study & Laundry', area: '20 m²' }
      ]
    },
    'forest-canopy': {
      title: 'Forest Canopy Family Home',
      totalArea: '320 m²',
      image: './images/floorplan-forest-canopy.jpg',
      alt: '2D architectural floor plan for the 320 square metre Forest Canopy Family Home',
      rooms: [
        { name: 'Sheltered Entry Veranda', area: '18 m²' },
        { name: 'Open Living & Timber Deck', area: '64 m²' },
        { name: 'Kitchen & Pantry', area: '38 m²' },
        { name: 'Primary Forest Suite', area: '42 m²' },
        { name: 'Three Family Bedrooms', area: '78 m²' },
        { name: 'Pyjama Lounge & Study', area: '28 m²' },
        { name: 'Double Garage & Mudroom', area: '52 m²' }
      ]
    },
    'tidal-ridge': {
      title: 'Tidal Ridge Ocean Terrace',
      totalArea: '265 m²',
      image: './images/floorplan-tidal-ridge.jpg',
      alt: '2D architectural floor plan for the 265 square metre Tidal Ridge Ocean Terrace',
      rooms: [
        { name: 'Level Step Free Entry', area: '14 m²' },
        { name: 'Panoramic Living & Dining', area: '56 m²' },
        { name: 'Open Kitchen & Scullery', area: '32 m²' },
        { name: 'Sheltered Ocean Terrace', area: '44 m²' },
        { name: 'Primary Suite', area: '38 m²' },
        { name: 'Two Guest Suites', area: '46 m²' },
        { name: 'Double Garage & Gear Store', area: '35 m²' }
      ]
    }
  };

  function initFloorPlanSwitcher() {
    const container = document.querySelector('[data-floorplan-switcher]');
    if (!container) {
      return;
    }

    const tabs = container.querySelectorAll('[data-plan-tab]');
    const stage = container.querySelector('[data-plan-stage]');
    const imgEl = container.querySelector('[data-plan-image]');
    const titleEl = container.querySelector('[data-plan-title]');
    const areaEl = container.querySelector('[data-plan-area]');
    const roomsList = container.querySelector('[data-plan-rooms]');

    function renderPlan(planId, animate) {
      const plan = FLOOR_PLANS[planId];
      if (!plan) {
        return;
      }

      tabs.forEach(function (tab) {
        const isActive = tab.getAttribute('data-plan-tab') === planId;
        tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
      });

      function applyPlan() {
        if (imgEl) {
          imgEl.src = plan.image;
          imgEl.alt = plan.alt;
        }
        if (titleEl) {
          titleEl.textContent = plan.title;
        }
        if (areaEl) {
          areaEl.textContent = plan.totalArea;
        }
        if (roomsList) {
          roomsList.innerHTML = '';
          plan.rooms.forEach(function (room) {
            const li = document.createElement('li');
            li.className = 'room-row';
            const nameSpan = document.createElement('span');
            nameSpan.className = 'room-name';
            nameSpan.textContent = room.name;
            const areaSpan = document.createElement('span');
            areaSpan.className = 'room-area';
            areaSpan.textContent = room.area;
            li.appendChild(nameSpan);
            li.appendChild(areaSpan);
            roomsList.appendChild(li);
          });
        }
      }

      if (animate && stage && window.gsap && !prefersReducedMotion) {
        window.gsap.to(stage, {
          opacity: 0,
          duration: 0.17,
          ease: 'power2.out',
          onComplete: function () {
            applyPlan();
            window.gsap.to(stage, {
              opacity: 1,
              duration: 0.35,
              ease: 'power2.out',
              clearProps: 'opacity'
            });
          }
        });
      } else {
        applyPlan();
      }
    }

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        renderPlan(tab.getAttribute('data-plan-tab'), true);
      });
    });
  }

  /* Boot */
  document.addEventListener('DOMContentLoaded', function () {
    initMotionEngine();
    initHeaderAndDrawer();
    initElevationChapters();
    initAspectSwitcher();
    initEnquiryFlow();
    initFloorPlanSwitcher();
  });
})();

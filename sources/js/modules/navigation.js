const SECTION_IDS = ['about', 'articles', 'podcast', 'speaking', 'mentorship', 'contact'];
const CONTRIB_IDS = new Set(['articles', 'podcast', 'speaking', 'mentorship']);

/**
 * Initializes smooth anchor scrolling (with focus transfer), dropdown light-dismiss,
 * ScrollSpy active states, and scroll-aware header visibility.
 */
export function initNavigation() {
  document.addEventListener('click', (e) => {
    const anchor = e.target.closest('a[href^="#"]');
    if (anchor) {
      const targetId = anchor.getAttribute('href');
      if (targetId && targetId.length > 1) {
        const targetEl = document.getElementById(targetId.slice(1));
        if (targetEl) {
          e.preventDefault();
          const prefersReducedMotion = window.matchMedia(
            '(prefers-reduced-motion: reduce)'
          ).matches;
          targetEl.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
          if (!targetEl.hasAttribute('tabindex')) {
            targetEl.setAttribute('tabindex', '-1');
          }
          targetEl.focus({ preventScroll: true });
          history.pushState(null, '', targetId);
        }
      }
    }

    if (!e.target.closest('details.nav-dropdown') || e.target.closest('.dropdown-link')) {
      document.querySelectorAll('details.nav-dropdown[open]').forEach((d) => {
        d.open = false;
      });
    }
  });

  const header = document.querySelector('.site-header');
  const navLinks = document.querySelectorAll('.nav-link, .dropdown-link');
  const contribTrigger = document.querySelector('.nav-dropdown-trigger');
  const sectionElements = SECTION_IDS.map((id) => document.getElementById(id)).filter(Boolean);

  let activeSectionId = 'about';
  const visibleSectionRatios = new Map();

  const setActiveNav = (activeId) => {
    if (!activeId || activeId === activeSectionId) return;
    activeSectionId = activeId;

    navLinks.forEach((link) => {
      const isActive = link.getAttribute('href') === `#${activeId}`;
      if (link.classList.contains('is-active') !== isActive) {
        link.classList.toggle('is-active', isActive);
        if (isActive) {
          link.setAttribute('aria-current', 'true');
        } else {
          link.removeAttribute('aria-current');
        }
      }
    });

    if (contribTrigger) {
      const inContrib = CONTRIB_IDS.has(activeId);
      if (contribTrigger.classList.contains('is-active') !== inContrib) {
        contribTrigger.classList.toggle('is-active', inContrib);
        if (inContrib) {
          contribTrigger.setAttribute('aria-current', 'true');
        } else {
          contribTrigger.removeAttribute('aria-current');
        }
      }
    }
  };

  if ('IntersectionObserver' in window && sectionElements.length > 0) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            visibleSectionRatios.set(entry.target.id, entry.intersectionRatio);
          } else {
            visibleSectionRatios.delete(entry.target.id);
          }
        });

        if (visibleSectionRatios.size > 0) {
          for (const el of sectionElements) {
            if (visibleSectionRatios.has(el.id)) {
              setActiveNav(el.id);
              break;
            }
          }
        }
      },
      {
        rootMargin: '-80px 0px -40% 0px',
        threshold: [0, 0.1, 0.25, 0.5, 0.75, 1.0]
      }
    );

    sectionElements.forEach((el) => sectionObserver.observe(el));
  }

  let lastY = 0;
  let accumulatedDelta = 0;
  let ticking = false;

  const updateHeader = () => {
    const y = Math.max(0, window.scrollY || 0);
    const delta = y - lastY;
    const isAtTop = y <= 20;

    if (header) {
      header.classList.toggle('is-scrolled', y > 20);

      if (isAtTop) {
        header.classList.remove('is-hidden');
        accumulatedDelta = 0;
      } else {
        if ((delta > 0 && accumulatedDelta < 0) || (delta < 0 && accumulatedDelta > 0)) {
          accumulatedDelta = 0;
        }
        accumulatedDelta += delta;

        if (accumulatedDelta > 25 && y > 80) {
          if (!header.classList.contains('is-hidden')) {
            header.classList.add('is-hidden');
            document.querySelectorAll('details.nav-dropdown[open]').forEach((d) => {
              d.open = false;
            });
          }
        } else if (accumulatedDelta < -15) {
          header.classList.remove('is-hidden');
        }
      }
    }

    lastY = y;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          updateHeader();
          ticking = false;
        });
        ticking = true;
      }
    },
    { passive: true }
  );

  updateHeader();
}

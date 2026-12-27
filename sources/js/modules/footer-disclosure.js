/**
 * Enhances footer metrics <details> disclosure by following CSS ::details-content
 * expansion so the opened footer content scrolls smoothly into the viewport.
 */
export function initFooterDisclosure() {
  const footerDisclosure = document.querySelector('.footer-metrics-disclosure');
  if (!footerDisclosure) return;

  const scrollTarget = footerDisclosure.closest('.site-footer') || footerDisclosure;
  let resizeObserver = null;
  let settleTimeout = null;

  const cleanup = () => {
    if (resizeObserver) {
      resizeObserver.disconnect();
      resizeObserver = null;
    }
    if (settleTimeout) {
      clearTimeout(settleTimeout);
      settleTimeout = null;
    }
  };

  footerDisclosure.addEventListener('toggle', () => {
    cleanup();
    if (!footerDisclosure.open) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      scrollTarget.scrollIntoView({ behavior: 'auto', block: 'end' });
      return;
    }

    if ('ResizeObserver' in window) {
      resizeObserver = new ResizeObserver(() => {
        if (footerDisclosure.open) {
          scrollTarget.scrollIntoView({ behavior: 'instant', block: 'end' });
        }
      });
      resizeObserver.observe(footerDisclosure);

      const finishScroll = () => {
        cleanup();
        if (footerDisclosure.open) {
          scrollTarget.scrollIntoView({ behavior: 'smooth', block: 'end' });
        }
      };

      footerDisclosure.addEventListener('transitionend', finishScroll, { once: true });
      settleTimeout = setTimeout(finishScroll, 550);
    } else {
      scrollTarget.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  });
}

/**
 * Enhances footer metrics <details> disclosure by scrolling opened content into view once.
 * Animation itself is handled progressively by CSS ::details-content + interpolate-size.
 */
export function initFooterDisclosure() {
  const footerDisclosure = document.querySelector('.footer-metrics-disclosure');
  if (!footerDisclosure) return;

  footerDisclosure.addEventListener('toggle', () => {
    if (!footerDisclosure.open) return;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    footerDisclosure.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'end'
    });
  });
}

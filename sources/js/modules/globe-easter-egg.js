const INSPECT_MESSAGE = 'Trying to inspect the world?';

/**
 * Initializes the interactive 3D Earth globe follower & inspect easter egg.
 */
export function initGlobeEasterEgg() {
  const countriesStat = document.querySelector('.podcast-stat-item--countries');
  const globeFollower = countriesStat?.querySelector('.globe-easter-egg');
  const tooltipEl = globeFollower?.querySelector('.globe-inspect-tooltip');

  if (!countriesStat || !globeFollower) return;

  let statRect = null;
  let tooltipTimeout = null;

  const invalidateRect = () => {
    statRect = null;
  };

  const getRect = () => {
    if (!statRect) statRect = countriesStat.getBoundingClientRect();
    return statRect;
  };

  const updatePosition = (e) => {
    const rect = getRect();
    globeFollower.style.setProperty('--cursor-x', `${e.clientX - rect.left}px`);
    globeFollower.style.setProperty('--cursor-y', `${e.clientY - rect.top}px`);
  };

  const clearInspection = () => {
    clearTimeout(tooltipTimeout);
    globeFollower.classList.remove('is-inspecting');
    if (tooltipEl) tooltipEl.textContent = '';
  };

  window.addEventListener('scroll', invalidateRect, { passive: true });
  window.addEventListener('resize', invalidateRect, { passive: true });

  countriesStat.addEventListener(
    'pointerenter',
    (e) => {
      statRect = countriesStat.getBoundingClientRect();
      updatePosition(e);
    },
    { passive: true }
  );

  countriesStat.addEventListener('pointermove', updatePosition, { passive: true });

  countriesStat.addEventListener('contextmenu', (e) => {
    if (e.button !== 2) return;
    e.preventDefault();
    updatePosition(e);

    globeFollower.classList.remove('is-inspecting');
    globeFollower.getAnimations().forEach((anim) => anim.cancel());
    if (tooltipEl) tooltipEl.textContent = INSPECT_MESSAGE;

    requestAnimationFrame(() => {
      globeFollower.classList.add('is-inspecting');
    });

    clearTimeout(tooltipTimeout);
    tooltipTimeout = setTimeout(clearInspection, 2400);
  });

  countriesStat.addEventListener('pointerleave', () => {
    invalidateRect();
    clearInspection();
  });
}

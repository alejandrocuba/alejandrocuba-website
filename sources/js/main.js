/**
 * Main application orchestrator for alejandrocuba.com
 */

import { initCwvMonitor } from './modules/cwv-monitor.js';
import { initFooterDisclosure } from './modules/footer-disclosure.js';
import { initGlobeEasterEgg } from './modules/globe-easter-egg.js';
import { initNavigation } from './modules/navigation.js';
import { initVideoFacade } from './modules/video-facade.js';

const fontsLink = document.getElementById('google-fonts-css');
if (fontsLink) {
  if (fontsLink.sheet) {
    fontsLink.media = 'all';
  } else {
    fontsLink.addEventListener(
      'load',
      () => {
        fontsLink.media = 'all';
      },
      { once: true }
    );
  }
}

const clearLoadingState = () => {
  document.body?.classList.remove('is-loading');
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', clearLoadingState, { once: true });
} else {
  clearLoadingState();
}
setTimeout(clearLoadingState, 1500);

initVideoFacade();
initNavigation();
initFooterDisclosure();
initGlobeEasterEgg();
initCwvMonitor();

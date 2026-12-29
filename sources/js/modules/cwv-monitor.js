/**
 * Initializes live Core Web Vitals (LCP, CLS, INP) telemetry in the footer.
 */
export function initCwvMonitor() {
  const lcpEl = document.getElementById('cwv-lcp');
  const clsEl = document.getElementById('cwv-cls');
  const inpEl = document.getElementById('cwv-inp');

  if (!lcpEl && !clsEl && !inpEl) return;
  if (!('PerformanceObserver' in window)) return;

  const updateLCP = (val) => {
    if (lcpEl) lcpEl.textContent = `${(val / 1000).toFixed(2)}s`;
  };

  let maxCls = 0;
  let sessionValue = 0;
  let sessionEntries = [];
  const updateCLS = (val) => {
    if (clsEl) clsEl.textContent = val.toFixed(2);
  };

  let maxInp = 0;
  const updateINP = (val) => {
    if (inpEl) inpEl.textContent = `${Math.max(1, Math.round(val))}ms`;
  };

  const supportedTypes = PerformanceObserver.supportedEntryTypes || [];
  const observePerf = (type, opts, cb) => {
    if (!supportedTypes.includes(type)) return;
    try {
      new PerformanceObserver((list) => cb(list.getEntries())).observe({
        type,
        buffered: true,
        ...opts
      });
    } catch {
      // Observer unsupported with given options
    }
  };

  observePerf('largest-contentful-paint', {}, (entries) => {
    if (entries.length > 0) {
      updateLCP(entries[entries.length - 1].startTime);
    }
  });

  observePerf('layout-shift', {}, (entries) => {
    for (const entry of entries) {
      if (entry.hadRecentInput || typeof entry.value !== 'number') continue;
      const first = sessionEntries[0];
      const last = sessionEntries[sessionEntries.length - 1];
      if (
        sessionValue &&
        first &&
        last &&
        entry.startTime - last.startTime < 1000 &&
        entry.startTime - first.startTime < 5000
      ) {
        sessionValue += entry.value;
        sessionEntries.push(entry);
      } else {
        sessionValue = entry.value;
        sessionEntries = [entry];
      }
      if (sessionValue > maxCls) {
        maxCls = sessionValue;
        updateCLS(maxCls);
      }
    }
  });

  const handleEventEntries = (entries) => {
    for (const entry of entries) {
      if (entry.interactionId > 0 && entry.duration > maxInp) {
        maxInp = entry.duration;
        updateINP(maxInp);
      }
    }
  };

  if (supportedTypes.includes('event')) {
    try {
      new PerformanceObserver((list) => handleEventEntries(list.getEntries())).observe({
        type: 'event',
        durationThreshold: 0,
        buffered: true
      });
    } catch {
      observePerf('event', { durationThreshold: 16 }, handleEventEntries);
    }
  }
}

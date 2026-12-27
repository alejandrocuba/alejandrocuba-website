const YOUTUBE_ID_RE = /^[a-zA-Z0-9_-]{11}$/;

/**
 * Initializes delegated YouTube video facade click handling.
 */
export function initVideoFacade() {
  document.addEventListener('click', (e) => {
    const videoBtn = e.target.closest('.video-facade-btn');
    const videoId = videoBtn?.dataset.videoId;
    if (!videoId || !YOUTUBE_ID_RE.test(videoId)) return;

    const iframe = document.createElement('iframe');
    Object.assign(iframe, {
      src: `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`,
      title: videoBtn.getAttribute('aria-label') || 'YouTube Video',
      allow:
        'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture',
      allowFullscreen: true,
      style: 'width:100%;height:100%;position:absolute;inset:0;border:0;'
    });
    videoBtn.parentElement?.replaceChildren(iframe);
  });
}

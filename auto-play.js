(() => {
  const videos = Array.from(document.querySelectorAll('video[data-autoplay]'));
  const state = new Map(videos.map(video => [video, {
    visible: false,
    manuallyPaused: false,
    automaticPause: false,
  }]));

  const start = video => {
    const status = state.get(video);
    if (!status.visible || status.manuallyPaused || document.hidden) return;
    const result = video.play();
    if (result && typeof result.catch === 'function') result.catch(() => {});
  };

  const pause = video => {
    if (video.paused) return;
    state.get(video).automaticPause = true;
    video.pause();
  };

  videos.forEach(video => {
    video.addEventListener('pause', () => {
      const status = state.get(video);
      if (status.automaticPause) {
        status.automaticPause = false;
      } else if (status.visible && !document.hidden) {
        status.manuallyPaused = true;
      }
    });
    video.addEventListener('play', () => {
      state.get(video).manuallyPaused = false;
    });
  });

  const showPoster = video => {
    if (!video.dataset.poster) return;
    video.poster = video.dataset.poster;
    delete video.dataset.poster;
  };

  if (!('IntersectionObserver' in window)) {
    videos.forEach(video => {
      showPoster(video);
      state.get(video).visible = true;
      start(video);
    });
  } else {
    const posterObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        showPoster(entry.target);
        posterObserver.unobserve(entry.target);
      });
    }, { rootMargin: '200px 0px' });
    videos.filter(video => video.dataset.poster).forEach(video => posterObserver.observe(video));

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        const video = entry.target;
        const visible = entry.isIntersecting && entry.intersectionRatio >= 0.05;
        state.get(video).visible = visible;
        if (visible) start(video);
        else pause(video);
      });
    }, { threshold: [0, 0.05] });
    videos.forEach(video => observer.observe(video));
  }

  document.addEventListener('visibilitychange', () => {
    videos.forEach(video => {
      if (document.hidden) pause(video);
      else start(video);
    });
  });
})();

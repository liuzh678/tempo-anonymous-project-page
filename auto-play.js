(() => {
  const videos = document.querySelectorAll('video[data-autoplay]');
  const start = video => {
    const result = video.play();
    if (result && typeof result.catch === 'function') result.catch(() => {});
  };
  if (!('IntersectionObserver' in window)) {
    videos.forEach(start);
    return;
  }
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);
      start(entry.target);
    });
  }, {rootMargin: '120px 0px'});
  videos.forEach(video => observer.observe(video));
})();

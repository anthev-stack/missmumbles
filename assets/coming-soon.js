(function () {
  const world = document.querySelector('[data-coming-soon-world]');
  if (!world) return;

  const bg = world.querySelector('[data-coming-soon-bg]');
  const layers = world.querySelector('[data-coming-soon-layers]');
  const floats = world.querySelectorAll('[data-depth]');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let mouseX = 0;
  let mouseY = 0;
  let ticking = false;

  if (layers) {
    document.body.appendChild(layers);
  }

  function sizeLayers() {
    if (!layers) return;
    layers.style.height = document.documentElement.scrollHeight + 'px';
  }

  function progress() {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    return Math.min(1, Math.max(0, window.scrollY / max));
  }

  function paint() {
    ticking = false;
    const p = progress();

    if (bg) {
      const extra = Math.max(0, bg.scrollHeight - window.innerHeight);
      const scale = parseFloat(bg.getAttribute('data-bg-scale') || '1');
      bg.style.transform = 'translate3d(0,' + (-extra * p) + 'px,0) scale(' + scale + ')';
    }

    floats.forEach(function (el) {
      const depth = parseFloat(el.getAttribute('data-depth') || '0.2');
      const scrollShift = (p - 0.5) * 80 * depth;
      const mx = reduce ? 0 : mouseX * 28 * depth;
      const my = reduce ? 0 : mouseY * 18 * depth;
      el.style.transform =
        'translate3d(' + mx + 'px,' + (scrollShift + my) + 'px,0) rotate(' + mouseX * 4 * depth + 'deg)';
    });
  }

  function requestPaint() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(paint);
    }
  }

  if (!reduce) {
    window.addEventListener(
      'mousemove',
      function (event) {
        mouseX = event.clientX / window.innerWidth - 0.5;
        mouseY = event.clientY / window.innerHeight - 0.5;
        requestPaint();
      },
      { passive: true }
    );
  }

  window.addEventListener('scroll', requestPaint, { passive: true });
  window.addEventListener('resize', function () {
    sizeLayers();
    requestPaint();
  });
  if (bg && bg.complete) {
    sizeLayers();
    requestPaint();
  } else if (bg) {
    bg.addEventListener('load', function () {
      sizeLayers();
      requestPaint();
    });
  }
  sizeLayers();
  requestPaint();
})();

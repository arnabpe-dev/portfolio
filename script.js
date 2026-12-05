(() => {
  const all = (s) => [...document.querySelectorAll(s)];
  const items = all('[data-r],[data-wipe]');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Stagger children of any group marked data-stagger
  all('[data-stagger]').forEach((group) =>
    [...group.children].forEach((child, i) => child.style.setProperty('--d', `${i * 0.09}s`))
  );

  // Reveal on scroll, once per element
  if (calm || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('in'));
  } else {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add('in');
          io.unobserve(e.target);
        }),
      { threshold: 0.15, rootMargin: '0px 0px -6% 0px' }
    );
    items.forEach((el) => io.observe(el));
  }

  // Nav is transparent over the hero, then stays put with a glass background once the hero is behind it
  const nav = document.querySelector('.nav');
  const hero = document.querySelector('.hero');
  const setGlass = (on) => nav.classList.toggle('glass', on);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => setGlass(!e.isIntersecting), {
      rootMargin: `-${nav.offsetHeight}px 0px 0px 0px`,
    }).observe(hero);
  } else {
    addEventListener('scroll', () => setGlass(scrollY > hero.offsetHeight - nav.offsetHeight), { passive: true });
  }

  // Show "Read more" only on testimonials that are actually cut off
  const checkClamp = () =>
    all('.q .clamp').forEach((el) => {
      const link = el.parentElement.querySelector('.read');
      link.classList.toggle('short', el.scrollHeight <= el.clientHeight + 1);
    });
  addEventListener('load', checkClamp);
  addEventListener('resize', checkClamp);

  // Each certificate opens its own file: the data-file path if set, otherwise the image itself
  all('.cert-img').forEach((a) => {
    a.href = a.dataset.file || a.querySelector('img').src;
  });
})();

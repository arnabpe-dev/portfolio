(() => {
  const all = (s) => [...document.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Stagger children of any group marked data-stagger
  all("[data-stagger]").forEach((g) =>
    [...g.children].forEach((c, i) =>
      c.style.setProperty("--d", `${i * 0.08}s`),
    ),
  );

  // Reveal on scroll, once per element
  const items = all("[data-r]");
  if (calm || !("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("in"));
  } else {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add("in");
          io.unobserve(e.target);
        }),
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    items.forEach((el) => io.observe(el));
  }

  // Nav: transparent at the top, glass on the first screen, then tinted glass that follows the section behind it
  const nav = document.querySelector(".nav");
  const first = document.querySelector(".first");
  const secs = all(".sec");
  const paintNav = () => {
    const y = nav.offsetHeight / 2;
    let theme = scrollY > 12 ? "glass" : "top";
    if (first.getBoundingClientRect().bottom <= y) {
      const hit = secs.find((s) => {
        const r = s.getBoundingClientRect();
        return r.top <= y && r.bottom > y;
      });
      theme = !hit
        ? "white"
        : hit.classList.contains("navy")
          ? "navy"
          : hit.classList.contains("alt")
            ? "alt"
            : "white";
    }
    if (nav.dataset.theme !== theme) nav.dataset.theme = theme;
  };
  paintNav();
  addEventListener("scroll", paintNav, { passive: true });
  addEventListener("resize", paintNav);

  // Mobile menu
  const menu = document.querySelector(".menu");
  const setOpen = (open) => {
    nav.classList.toggle("open", open);
    menu.setAttribute("aria-expanded", String(open));
  };
  menu.addEventListener("click", () =>
    setOpen(!nav.classList.contains("open")),
  );
  all(".links a").forEach((a) =>
    a.addEventListener("click", () => setOpen(false)),
  );

  // Show "Read more" only on testimonials that are actually cut off
  const checkClamp = () =>
    all(".q .clamp").forEach((el) => {
      const link = el.parentElement.querySelector(".read");
      link.classList.toggle("short", el.scrollHeight <= el.clientHeight + 1);
    });
  addEventListener("load", checkClamp);
  addEventListener("resize", checkClamp);

  // Each certificate opens its own file: data-file if set, otherwise the image itself
  all(".cert-img").forEach((a) => {
    a.href = a.dataset.file || a.querySelector("img").src;
  });
})();

/*! Deep UI v0.1.0 | GPL-2.0-or-later | See LICENSE */

// src/js/components/scroll-slider.js
function initScrollSliders(root = document) {
  const cleanups = [];
  root.querySelectorAll("[data-du-scroll-slider]").forEach((slider) => {
    if (slider.dataset.duSliderReady) return;
    const track = slider.querySelector("[data-du-slide-track]");
    const slides = track ? [...track.querySelectorAll("[data-du-slide]")] : [];
    const controls = slider.querySelector("[data-du-slider-controls]");
    if (!track || slides.length < 2 || !controls) return;
    const previous = controls.querySelector("[data-du-previous]");
    const next = controls.querySelector("[data-du-next]");
    const dots = [...controls.querySelectorAll("[data-du-slide-to]")];
    const status = controls.querySelector("[data-du-slide-status]");
    const win = slider.ownerDocument.defaultView;
    const reduced = win.matchMedia("(prefers-reduced-motion: reduce)");
    let active = 0;
    let frame;
    const distance = (slide) => {
      const a = slide.getBoundingClientRect();
      const b = track.getBoundingClientRect();
      return win.getComputedStyle(track).direction === "rtl" ? a.right - b.right : a.left - b.left;
    };
    const sync = () => {
      const offsets = slides.map((slide) => Math.abs(distance(slide)));
      active = offsets.indexOf(Math.min(...offsets));
      if (previous) previous.disabled = active === 0;
      if (next) next.disabled = active === slides.length - 1;
      dots.forEach((dot, index) => {
        if (index === active) dot.setAttribute("aria-current", "true");
        else dot.removeAttribute("aria-current");
      });
      if (status) status.textContent = `${active + 1} / ${slides.length}`;
    };
    const go = (index) => {
      const slide = slides[Math.max(0, Math.min(index, slides.length - 1))];
      track.scrollTo({ left: track.scrollLeft + distance(slide), behavior: reduced.matches ? "auto" : "smooth" });
    };
    const click = (event) => {
      const button = event.target.closest("button");
      if (!button || !controls.contains(button)) return;
      if (button === previous) go(active - 1);
      else if (button === next) go(active + 1);
      else if (dots.includes(button)) go(dots.indexOf(button));
    };
    const scroll = () => {
      win.cancelAnimationFrame(frame);
      frame = win.requestAnimationFrame(sync);
    };
    const observer = typeof win.ResizeObserver === "function" ? new win.ResizeObserver(scroll) : null;
    observer?.observe(track);
    track.addEventListener("scroll", scroll, { passive: true });
    win.addEventListener("resize", scroll);
    controls.addEventListener("click", click);
    slider.dataset.duSliderReady = "true";
    controls.hidden = false;
    sync();
    cleanups.push(() => {
      observer?.disconnect();
      win.cancelAnimationFrame(frame);
      track.removeEventListener("scroll", scroll);
      win.removeEventListener("resize", scroll);
      controls.removeEventListener("click", click);
      controls.hidden = true;
      delete slider.dataset.duSliderReady;
    });
  });
  return () => cleanups.forEach((cleanup) => cleanup());
}
export {
  initScrollSliders
};

/*! Deep UI v0.1.0 | GPL-2.0-or-later | See LICENSE */
var DeepUI = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/js/index.js
  var index_exports = {};
  __export(index_exports, {
    createDisclosure: () => createDisclosure,
    initDisclosures: () => initDisclosures,
    initDrawers: () => initDrawers,
    initDropdowns: () => initDropdowns,
    initScrollSliders: () => initScrollSliders
  });

  // src/js/components/disclosure.js
  function createDisclosure(button, panel) {
    const wasHidden = panel.hidden;
    const expanded = button.getAttribute("aria-expanded");
    const setOpen = (open) => {
      if (button.getAttribute("aria-expanded") === String(open) && panel.hidden === !open) return;
      button.setAttribute("aria-expanded", String(open));
      panel.hidden = !open;
      button.dispatchEvent(new CustomEvent("du:disclosure", { bubbles: true, detail: { open } }));
    };
    const toggle = () => setOpen(panel.hidden);
    setOpen(expanded === "true");
    button.addEventListener("click", toggle);
    return { button, panel, setOpen, destroy() {
      button.removeEventListener("click", toggle);
      panel.hidden = wasHidden;
      if (expanded === null) button.removeAttribute("aria-expanded");
      else button.setAttribute("aria-expanded", expanded);
    } };
  }
  function initDisclosures(root = document) {
    const cleanups = [];
    root.querySelectorAll("button[data-du-disclosure]").forEach((button) => {
      const id = button.getAttribute("aria-controls");
      const panel = id && button.ownerDocument.getElementById(id);
      if (!panel || !root.contains(panel)) return;
      const disclosure = createDisclosure(button, panel);
      cleanups.push(() => disclosure.destroy());
    });
    return () => cleanups.forEach((cleanup) => cleanup());
  }

  // src/js/components/dropdown.js
  function initDropdowns(root = document) {
    const controllers = [];
    const hoverCleanups = [];
    const cancelHover = [];
    root.querySelectorAll("button[data-du-dropdown]").forEach((button) => {
      const panel = button.ownerDocument.getElementById(button.getAttribute("aria-controls"));
      if (panel && root.contains(panel)) {
        const control = createDisclosure(button, panel);
        controllers.push(control);
        if (button.hasAttribute("data-du-dropdown-hover")) {
          const host = button.parentElement;
          let timer;
          cancelHover.push(() => clearTimeout(timer));
          const enter = (event) => {
            if (event.pointerType !== "mouse") return;
            clearTimeout(timer);
            timer = setTimeout(() => {
              if (!controllers.some((other) => other !== control && other.panel.contains(button.ownerDocument.activeElement))) control.setOpen(true);
            }, 150);
          };
          const leave = (event) => {
            if (event.pointerType !== "mouse") return;
            clearTimeout(timer);
            timer = setTimeout(() => {
              if (!host.contains(button.ownerDocument.activeElement)) control.setOpen(false);
            }, 150);
          };
          host.addEventListener("pointerenter", enter);
          host.addEventListener("pointerleave", leave);
          hoverCleanups.push(() => {
            clearTimeout(timer);
            host.removeEventListener("pointerenter", enter);
            host.removeEventListener("pointerleave", leave);
          });
        }
      }
    });
    const doc = root.ownerDocument || root;
    const close = (except) => {
      cancelHover.forEach((cancel) => cancel());
      controllers.forEach((c) => {
        if (c !== except) c.setOpen(false);
      });
    };
    const click = (event) => {
      cancelHover.forEach((cancel) => cancel());
      controllers.forEach((c) => {
        if (!c.button.parentElement.contains(event.target)) c.setOpen(false);
      });
    };
    const change = (event) => {
      const current = controllers.find((c) => c.button === event.target);
      if (current && event.detail.open) close(current);
    };
    const key = (event) => {
      const c = controllers.find((item) => item.button.parentElement.contains(event.target));
      if (!c) return;
      if (event.key === "Escape") cancelHover.forEach((cancel) => cancel());
      if (event.key === "Escape" && !c.panel.hidden) {
        event.preventDefault();
        event.stopPropagation();
        close();
        c.button.focus();
      }
      if (event.target === c.button && event.key === "ArrowDown") {
        event.preventDefault();
        c.setOpen(true);
        c.panel.querySelector("a[href], button")?.focus();
      }
    };
    const focus = (event) => {
      cancelHover.forEach((cancel) => cancel());
      controllers.forEach((c) => {
        if (!c.button.parentElement.contains(event.relatedTarget)) c.setOpen(false);
      });
    };
    root.addEventListener("du:disclosure", change);
    root.addEventListener("keydown", key);
    root.addEventListener("focusout", focus);
    doc.addEventListener("click", click);
    return { close: () => close(), destroy() {
      root.removeEventListener("du:disclosure", change);
      root.removeEventListener("keydown", key);
      root.removeEventListener("focusout", focus);
      doc.removeEventListener("click", click);
      hoverCleanups.forEach((cleanup) => cleanup());
      controllers.forEach((c) => c.destroy());
    } };
  }

  // src/js/components/drawer.js
  function initDrawers(root = document) {
    const cleanups = [];
    const doc = root.ownerDocument || root;
    let closeActive;
    root.querySelectorAll("dialog[data-du-drawer]").forEach((dialog) => {
      if (typeof dialog.showModal !== "function") return;
      const triggers = [...root.querySelectorAll("[data-du-drawer-open]")].filter((b) => b.getAttribute("aria-controls") === dialog.id);
      let opener;
      let previousOverflow;
      let locked = false;
      const setState = (open2) => triggers.forEach((b) => b.setAttribute("aria-expanded", String(open2)));
      const open = (event) => {
        event.preventDefault();
        if (dialog.open) return;
        closeActive?.();
        opener = event.currentTarget;
        previousOverflow = doc.documentElement.style.overflow;
        dialog.showModal();
        locked = true;
        closeActive = close;
        doc.documentElement.style.overflow = "hidden";
        setState(true);
        (dialog.querySelector("[data-du-autofocus]") || dialog.querySelector("button, a[href], input"))?.focus();
      };
      const close = () => {
        dialog.close();
        restore();
      };
      const restore = () => {
        if (!locked || dialog.open) return;
        locked = false;
        if (closeActive === close) closeActive = void 0;
        doc.documentElement.style.overflow = previousOverflow || "";
        setState(false);
        if (opener?.isConnected && opener.getClientRects().length) opener.focus();
      };
      const backdrop = (event) => {
        if (event.target === dialog) {
          const box = dialog.getBoundingClientRect();
          if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) close();
        }
      };
      const closeButtons = [...dialog.querySelectorAll("[data-du-drawer-close]")];
      triggers.forEach((b) => b.addEventListener("click", open));
      closeButtons.forEach((b) => b.addEventListener("click", close));
      dialog.addEventListener("close", restore);
      dialog.addEventListener("click", backdrop);
      setState(false);
      dialog.dataset.duReady = "true";
      cleanups.push(() => {
        if (dialog.open) {
          close();
          restore();
        }
        triggers.forEach((b) => b.removeEventListener("click", open));
        closeButtons.forEach((b) => b.removeEventListener("click", close));
        dialog.removeEventListener("close", restore);
        dialog.removeEventListener("click", backdrop);
        delete dialog.dataset.duReady;
      });
    });
    return () => cleanups.forEach((cleanup) => cleanup());
  }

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
  return __toCommonJS(index_exports);
})();

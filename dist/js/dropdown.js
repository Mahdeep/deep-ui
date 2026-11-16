/*! Deep UI v0.1.0 | GPL-2.0-or-later | See LICENSE */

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
export {
  initDropdowns
};

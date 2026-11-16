/*! Deep UI v0.1.0 | GPL-2.0-or-later | See LICENSE */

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
export {
  initDrawers
};

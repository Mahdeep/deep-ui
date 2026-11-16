/** Optional enhancement. Use a native button with aria-controls and aria-expanded.
 * Keep its panel visible in source HTML. Returns cleanup for client-side consumers.
 * No module initializes itself. Call the initializer once, then destroy before reinitializing.
 */
export function createDisclosure(button, panel) {
  const wasHidden = panel.hidden;
  const expanded = button.getAttribute('aria-expanded');
  const setOpen = (open) => {
    if (button.getAttribute('aria-expanded') === String(open) && panel.hidden === !open) return;
    button.setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
    button.dispatchEvent(new CustomEvent('du:disclosure', { bubbles: true, detail: { open } }));
  };
  const toggle = () => setOpen(panel.hidden);
  setOpen(expanded === 'true');
  button.addEventListener('click', toggle);
  return { button, panel, setOpen, destroy() {
    button.removeEventListener('click', toggle);
    panel.hidden = wasHidden;
    if (expanded === null) button.removeAttribute('aria-expanded');
    else button.setAttribute('aria-expanded', expanded);
  } };
}

export function initDisclosures(root = document) {
  const cleanups = [];
  root.querySelectorAll('button[data-du-disclosure]').forEach((button) => {
    const id = button.getAttribute('aria-controls');
    const panel = id && button.ownerDocument.getElementById(id);
    if (!panel || !root.contains(panel)) return;
    const disclosure = createDisclosure(button, panel);
    cleanups.push(() => disclosure.destroy());
  });
  return () => cleanups.forEach((cleanup) => cleanup());
}

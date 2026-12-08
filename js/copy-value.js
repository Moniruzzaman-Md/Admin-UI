/* Copy a value from a table cell: a small copy icon after the value. Clicking it copies the value, shows
   "‹value› copied" and makes the value blink once (1s). Used on All Booking (HCN, supplier ref., client code) and Markup (client code).
   CopyValue.button(value, what)  → the button's HTML (put it inside the element that holds the value: that element blinks)
   CopyValue.wire(container, toast) → handles the clicks inside container */
(() => {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ICON = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><g stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M11.67 4.66H5.83c-.64 0-1.17.53-1.17 1.17v5.83c0 .65.53 1.17 1.17 1.17h5.84c.64 0 1.16-.52 1.16-1.17V5.83c0-.64-.52-1.17-1.16-1.17z"/><path d="M2.33 9.33c-.64 0-1.17-.52-1.17-1.17V2.33c0-.64.53-1.17 1.17-1.17h5.83c.64 0 1.17.53 1.17 1.17"/></g></svg>';
  window.CopyValue = {
    button: (v, what) => `<button type="button" class="tbl-copy" data-copy="${esc(v)}" data-tooltip="Copy ${what}" aria-label="Copy ${what} ${esc(v)}">${ICON}</button>`,
    wire(container, toast) {
      container.addEventListener('click', e => {
        const b = e.target.closest('[data-copy]'); if (!b) return;
        navigator.clipboard?.writeText(b.dataset.copy); toast(`${b.dataset.copy} copied`);
        const v = b.parentElement; v.classList.remove('tbl-copied'); void v.offsetWidth; v.classList.add('tbl-copied');
        v.addEventListener('animationend', () => v.classList.remove('tbl-copied'), { once: true });
      });
    },
  };
})();

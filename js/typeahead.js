/* Shared type-ahead search (city, hotel …): a search, not a dropdown — the real lists are far too long to show.
   Look: the B2C destination search — icon · name with the typed part bold · "- place" in blue. Styles: css/components.css (.ta …).
   Markup:  <div class="ta"><input …><ul class="ta-list" id="…" role="listbox" hidden></ul></div>
   Typeahead.init(root, { min = 2, find(q) -> items, row(item, q) -> html, pick(item), onBlur(input) }) -> the input
     - nothing shows on click / focus; from `min` typed letters the matches from find(q) (q is lower case) show
     - arrows move, Enter / click picks, Escape closes; focus selects the text so typing replaces it
   Typeahead.row(icon, text, q, place) -> the standard row (FA icon name, e.g. 'bed', 'map-marker-alt'; place optional)
   Typeahead.rank(text, q) -> 0 when text starts with q, 1 otherwise (sort helper: best matches first) */
(function () {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const mark = (text, q) => { const i = q ? text.toLowerCase().indexOf(q) : -1; return i < 0 ? esc(text) : `${esc(text.slice(0, i))}<b>${esc(text.slice(i, i + q.length))}</b>${esc(text.slice(i + q.length))}`; };
  const row = (icon, text, q, place) => `<i class="fas fa-${icon} ta-ico" aria-hidden="true"></i><span class="ta-name">${mark(text, q)}${place ? `<span class="ta-loc"> - ${esc(place)}</span>` : ''}</span>`;
  const rank = (text, q) => (text.toLowerCase().startsWith(q) ? 0 : 1);

  function init(root, opts) {
    const input = root.querySelector('input'), list = root.querySelector('.ta-list'), pre = list.id || ('ta' + Math.random().toString(36).slice(2, 7));
    input.setAttribute('role', 'combobox'); input.setAttribute('aria-autocomplete', 'list'); input.setAttribute('aria-expanded', 'false'); input.setAttribute('aria-controls', pre);
    input.autocomplete = 'off'; list.id = pre;
    let items = [], hi = -1;
    const close = () => { list.hidden = true; input.setAttribute('aria-expanded', 'false'); hi = -1; };
    function draw() {
      const q = input.value.trim().toLowerCase();
      items = q.length < (opts.min ?? 2) ? [] : opts.find(q);
      if (!items.length) return close();
      hi = Math.min(Math.max(hi, 0), items.length - 1);
      list.innerHTML = items.map((it, i) => `<li role="option" id="${pre}-${i}" data-i="${i}" class="${i === hi ? 'hi' : ''}" aria-selected="${i === hi}">${opts.row(it, q)}</li>`).join('');
      list.hidden = false; input.setAttribute('aria-expanded', 'true');
      list.style.left = list.style.right = '';   // wider than the field: grows right, or left when it would run off the screen
      if (list.getBoundingClientRect().right > document.documentElement.clientWidth - 8) { list.style.left = 'auto'; list.style.right = '0'; }
      input.setAttribute('aria-activedescendant', `${pre}-${hi}`);
    }
    const pick = it => { close(); input.blur(); opts.pick(it); };
    input.addEventListener('input', () => { hi = 0; draw(); });
    input.addEventListener('focus', () => input.select());
    input.addEventListener('keydown', e => {
      if (list.hidden) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); hi = (hi + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length; draw(); list.querySelector('.hi')?.scrollIntoView({ block: 'nearest' }); }
      else if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); pick(items[hi]); }
      else if (e.key === 'Escape') { e.stopPropagation(); close(); }
    });
    list.addEventListener('mousedown', e => { e.preventDefault(); const li = e.target.closest('li[data-i]'); if (li) pick(items[+li.dataset.i]); });
    list.addEventListener('mousemove', e => { const li = e.target.closest('li[data-i]'); if (li && +li.dataset.i !== hi) { hi = +li.dataset.i; list.querySelectorAll('li').forEach((x, i) => x.classList.toggle('hi', i === hi)); } });
    input.addEventListener('blur', () => setTimeout(() => { close(); opts.onBlur && opts.onBlur(input); }, 100));
    return input;
  }
  window.Typeahead = { init, row, rank, mark };
})();

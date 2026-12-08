/* Hotel All Booking page prototype (hotel-bookings.html). Dummy data only.
   Lists the manual bookings saved by the booking form (js/data.js Bookings). In the live portal API bookings share this
   list (booking_type online / offline); the prototype can't make API bookings, so the online ones are fixed samples.
   Columns = the live list's columns, in its order. */
(function () {
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const toast = msg => { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2600); };

  /* ---------- cell formats ---------- */
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  // "2027-02-20" / "2027-02-16T11:59(:ss)" → 20-Feb-2027 (+ 11:59 AM)
  const parts = v => { const m = String(v || '').match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/); return m && { y: m[1], mo: MONTHS[+m[2] - 1], d: m[3], h: m[4], mi: m[5] }; };
  const dateText = v => { const p = parts(v); return p ? `${p.d}-${p.mo}-${p.y}` : ''; };
  const timeText = v => { const p = parts(v); if (!p || p.h == null) return ''; const h = +p.h; return `${String(h % 12 || 12).padStart(2, '0')}:${p.mi} ${h >= 12 ? 'PM' : 'AM'}`; };
  const copyBtn = CopyValue.button;   // js/copy-value.js
  const dateCell = v => parts(v) ? `<span class="tbl-stack"><span>${dateText(v)}</span>${timeText(v) ? `<small>${timeText(v)}</small>` : ''}</span>` : '<span class="tbl-muted">—</span>';
  const money = (cur, v) => v === '' || v == null ? '<span class="tbl-muted">—</span>'
    : `<span class="bk-cur">${esc(cur)}</span> ${Number(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  // booking status as stored → as listed (live labels)
  // live labels and colours (css/table.css .st-*); several stored statuses share a label, as live
  const STATUS = { CONFIRMED: ['Confirmed', 'st-confirmed'], 'RE CONFIRMED': ['Reconfirmed', 'st-reconfirmed'],
    'BOOKING IN PROGRESS': ['Booking in progress', 'st-booking'], PENDING: ['Booking in progress', 'st-requested'],
    'REQUESTED FOR CANCEL': ['Cancellation in progress', 'st-requested'],
    'FORCE CANCEL': ['Cancellation in progress', 'st-requested'], CANCELLED: ['Cancelled', 'st-cancelled'], FAILED: ['Failed', 'st-failed'] };
  // payment status icon after the amount — live's icons: green paid, amber partially paid, red unpaid, indigo refunded.
  // A refunded booking shows two: the paid icon on the payment line (it was paid in full) and the refund icon on the refund line.
  // refund amount: saved on the record; a refunded booking without one got everything back; none otherwise
  // amount paid: Fully Paid (and refunded, which were paid in full) = the total; Partially Paid = saved on the record
  const paidOf = b => b.paid != null ? b.paid : ['Fully Paid', 'Refunded'].includes(b.payment) ? b.state.ps.finalPrice : 0;
  const refundOf = b => b.refund != null ? b.refund : b.payment === 'Refunded' ? b.state.ps.finalPrice : null;
  const PAY = { 'Fully Paid': ['check-circle', 'paid'], 'Partially Paid': ['adjust', 'partial'], Unpaid: ['times-circle', 'unpaid'] };
  // the icon's meaning is in the cell's tooltip (Payment: …), so the icon has no tooltip of its own (it would re-anchor the cell's)
  const payIcon = (ico, cls, label) => `<i class="fas fa-${ico} bk-pay-ico ${cls}" role="img" aria-label="${label}"></i>`;
  /* Cost / Sell Price / Payment / Refund hover (plain text, "MYR 1,602.70"): how each amount was reached */
  const amt = (cur, v) => v === '' || v == null ? '—' : `${cur} ${Number(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  // a cost in another currency adds the rate and the converted cost (the Sell Price is built on that)
  const costTip = ps => [`Supplier cost: ${amt(ps.supplierCurrency, ps.supplierPrice)}`,
    ...(ps.supplierCurrency !== ps.portalCurrency ? [`Rate: 1 ${ps.supplierCurrency} = ${ps.conversionRate === '' ? '—' : +ps.conversionRate} ${ps.portalCurrency}`,
      `Converted: ${amt(ps.portalCurrency, ps.convertedPrice)}`] : [])].join('&#10;');
  const sellTip = ps => [`Cost: ${amt(ps.portalCurrency, ps.convertedPrice)}`,
    `Markup: ${ps.markupType === 'Percent' && ps.markupRule !== '' ? `${+ps.markupRule}% = ` : ''}${amt(ps.portalCurrency, ps.markupAmount)}`,
    `Sell price: ${amt(ps.portalCurrency, ps.finalPrice)}`].join('&#10;');
  const payTip = (b, paidAs, refund) => { const ps = b.state.ps;
    return [`Payment: ${paidAs}`, `Paid: ${amt(ps.portalCurrency, paidOf(b))} of ${amt(ps.portalCurrency, ps.finalPrice)}`,
      refund != null ? `Refunded: ${amt(ps.portalCurrency, refund)}` : ''].filter(Boolean).join('&#10;'); };

  const client = id => RefData.partners.find(p => p.id === id);
  const supplier = id => HotelApis.list.find(a => a.id === id);
  const leadGuest = s => {
    const g = s.rooms.flatMap(r => r.guests).find(x => x.is_lead);
    return g ? [g.title, g.first_name, g.last_name].filter(Boolean).join(' ') : s.lead_pax_name || '';
  };

  /* ---------- filters (shared filter bar, js/filters.js) ----------
     Booking ID is the main search box; supplier reference, hotel name and guest name are their own fields in the panel
     (the API takes each one as a separate parameter, as live does).
     Live's status switcher stays outside, next to Download (applies at once); live's Date Filters drawer → the panel's Dates:
     4 From / To pairs like live, each pair in one field's width; either end may be left empty. */
  // live status list
  const STATUSES = [['CONFIRMED', 'Confirmed'], ['RE CONFIRMED', 'Reconfirmed'], ['CANCELLATION IN PROGRESS', 'Cancellation in progress'],
    ['CANCELLED', 'Cancelled'], ['BOOKING IN PROGRESS', 'Booking in progress'], ['FAILED', 'Failed']];
  // live's hidden switcher values: a status view also takes the stored statuses listed under the same label
  // CANCELLATION IN PROGRESS is a temporary status that always has a previous_status (user, 2026-12-08): the list shows that
  // status (Confirmed / Reconfirmed) with its colour; the filter and the count still find it as a cancellation in progress
  const shownStatus = s => s.status === 'CANCELLATION IN PROGRESS' && s.previous_status ? s.previous_status : s.status;
  const VIEW_ALSO = { 'CANCELLATION IN PROGRESS': ['REQUESTED FOR CANCEL', 'FORCE CANCEL'], 'BOOKING IN PROGRESS': ['PENDING'] };
  const inView = (status, v) => status === v || (VIEW_ALSO[v] || []).includes(status);
  const DATES = [   // [key, input, value of a booking, future dates allowed]
    ['booking', '#f-d-booking', b => b.state.booking_date, false],
    ['statusDate', '#f-d-status', b => b.updatedAt || b.createdAt, false],   // status date = last save (no separate status history in the prototype)
    ['checkin', '#f-d-checkin', b => b.state.check_in, true],
    ['deadline', '#f-d-deadline', b => b.state.cancellation_deadline_date, true],
  ];
  // panel text fields (each its own API parameter; contains, any case)
  const TEXTS = { ref: '#f-ref', hotel: '#f-hotel', guest: '#f-guest' };
  const SELECTS = { type: '#f-type', platform: '#f-platform', supplier: '#f-supplier', client: '#f-client', country: '#f-country', staff: '#f-staff', hcn: '#f-hcn', special: '#f-special' };
  const fill = (sel, items) => items.forEach(([v, t]) => $(sel).add(new Option(t, v)));
  // fixed short choices (Booking type, Has HCN, Has special request): a hidden <select data-seg> stays the value
  // (so draft, chips and Reset work as for any select) and an Any / … segmented control drawn from its options sets it
  document.querySelectorAll('select[data-seg]').forEach(sel => {
    const seg = document.createElement('div');
    seg.className = 'seg seg-radio';
    seg.setAttribute('role', 'radiogroup');
    seg.setAttribute('aria-labelledby', sel.id + '-l');
    seg.innerHTML = '<span class="seg-thumb" aria-hidden="true"></span>'
      + [...sel.options].map(o => `<label><input type="radio" name="${sel.id}-seg" value="${esc(o.value)}"${o.value === sel.value ? ' checked' : ''}>${o.value ? esc(o.text) : 'Any'}</label>`).join('');
    seg.style.setProperty('--n', sel.options.length);
    // the highlight slides to the chosen option; "Any" (no filter) has none
    const mark = () => { seg.style.setProperty('--i', sel.selectedIndex); seg.classList.toggle('is-any', !sel.value); };
    mark();
    sel.after(seg);
    seg.addEventListener('change', e => { e.stopPropagation(); sel.value = e.target.value; mark(); sel.dispatchEvent(new Event('change', { bubbles: true })); });
    sel.addEventListener('change', () => { seg.querySelector(`input[value="${CSS.escape(sel.value)}"]`).checked = true; mark(); });
  });
  fill('#f-view', STATUSES);
  let view = '';   // status view (header switcher): '' = all
  fill('#f-platform', RefData.portals.map(p => [p, p]));
  // every supplier: API and offline (manual bookings are made with both)
  fill('#f-supplier', HotelApis.list.map(a => [a.id, HotelApis.label(a)]));
  HotelApis.list.forEach(a => { if (a.offline) $(`#f-supplier option[value="${a.id}"]`).dataset.tag = 'Offline'; });   // every supplier (API + offline, active or not), offline ones marked
  // Client lists the chosen platform's clients (B2B = Partners, disabled ones too: their old bookings stay findable);
  // no platform = locked. The prototype has a client list for B2B only.
  const CLIENTS = { B2B: RefData.partners.map(p => [p.id, p.name]) };
  function loadClients() {
    const sel = $('#f-client'), list = CLIENTS[$('#f-platform').value] || [], keep = list.some(([id]) => String(id) === sel.value);
    [...sel.options].slice(1).forEach(o => o.remove());
    fill('#f-client', list);
    sel.options[0].text = !$('#f-platform').value ? 'Select platform first' : list.length ? 'Client' : 'No clients for this platform';
    sel.disabled = !list.length;
    if (!keep) { sel.value = ''; draft.client = ''; }
    sel._searchableRefresh?.();
  }
  fill('#f-country', RefData.countries.filter(c => c.cities).map(c => [c.name, RefData.countryLabel(c)]));   // hotel countries, "Bangladesh (BD)"
  // Hotel city lists the chosen country's cities; no country = locked (like Client before a platform)
  fill('#f-staff', RefData.users.map(u => [u.name, u.name]));

  // default: today's bookings (live: Booking date From = To = today); every other date pair empty.
  // Reset clears every date (Any date) and makes that the default from then on, so no "Any date" chip is left (user, 2026-12-08)
  const today = new Date(); today.setHours(0, 0, 0, 0);
  let todayDefault = true;
  const DATE_DEFAULT = k => (k === 'booking' && todayDefault ? [new Date(today), new Date(today)] : [null, null]);
  const blank = () => ({ txn: '', ref: '', hotel: '', guest: '', city: '', ...Object.fromEntries(Object.keys(SELECTS).map(k => [k, ''])), ...Object.fromEntries(DATES.map(d => [d[0], DATE_DEFAULT(d[0])])) });
  const draft = blank();          // what the fields show
  let applied = blank();          // what the list is filtered by (Search / Enter applies the draft)
  // each pair: From can't be after To, To can't be before From
  const pickers = Object.fromEntries(DATES.map(([k, sel, , future]) => {
    const pk = {}, [f0, t0] = draft[k];
    pk.from = DateField.init($(sel + '-from'), { date: f0, max: t0, optional: true, future, onChange(d) { draft[k][0] = d; pk.to.setMin(d); bar.update(); } });
    pk.to = DateField.init($(sel + '-to'), { date: t0, min: f0, optional: true, future, onChange(d) { draft[k][1] = d; pk.from.setMax(d); bar.update(); } });
    // put a pair to the given dates (default = its default)
    pk.set = ([f, t] = DATE_DEFAULT(k)) => { draft[k] = [f, t]; pk.from.set(f); pk.to.set(t); pk.from.setMax(t); pk.to.setMin(f); };
    return [k, pk];
  }));
  const day = v => { const p = parts(v); return p ? new Date(+p.y, MONTHS.indexOf(p.mo), +p.d) : null; };
  const sameDay = (a, b) => (a ? +a : 0) === (b ? +b : 0);
  const isDefault = k => { const [f, t] = draft[k], [df, dt] = DATE_DEFAULT(k); return sameDay(f, df) && sameDay(t, dt); };
  const inRange = (v, [f, t]) => { if (!f && !t) return true; const d = day(v); return !!d && (!f || d >= f) && (!t || d <= t); };
  const yesNo = (want, has) => !want || (want === 'yes') === has;
  function matches(b) {
    const s = b.state, f = applied, has = (v, q) => !q || String(v || '').toLowerCase().includes(q.toLowerCase());
    return has(b.txn, f.txn) && has(s.reference_no, f.ref) && has(s.hotel_name, f.hotel) && has(leadGuest(s), f.guest)
      && (!view || inView(s.status, view))
      && (!f.type || (Bookings.isManual(b) ? 'offline' : 'online') === f.type)
      && (!f.platform || s.platform === f.platform)
      && (!f.supplier || s.supplier_id === +f.supplier)
      && (!f.client || s.customer_id === +f.client)
      && (!f.country || s.country_name === f.country)
      && (!f.city || s.city === f.city)
      && (!f.staff || b.createdBy === f.staff || b.updatedBy === f.staff)
      && yesNo(f.hcn, !!s.hcn) && yesNo(f.special, !!String(s.special_request || '').trim())
      && DATES.every(([k, , val]) => inRange(val(b), f[k]));
  }

  /* ---------- table ---------- */
  const state = { page: 1, size: 20 };
  let marked = null;   // the booking just created / saved: its row stays highlighted
  // newest first: booking date, then the order they were added
  const rows = () => Bookings.list.filter(matches).sort((a, b) => String(b.state.booking_date).localeCompare(String(a.state.booking_date)) || b.id - a.id);

  function pageList(page, pages) {
    if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
    const set = new Set([1, pages, page - 1, page, page + 1].filter(n => n >= 1 && n <= pages));
    const out = []; let prev = 0;
    [...set].sort((a, b) => a - b).forEach(n => { if (n - prev > 1) out.push('…'); out.push(n); prev = n; });
    return out;
  }

  function row(b) {
    const s = b.state, ps = s.ps, sup = supplier(s.supplier_id), cl = client(s.customer_id);
    const [stLabel, stCls] = STATUS[shownStatus(s)] || [shownStatus(s) || '—', 'off'];
    const paidAs = b.payment === 'Refunded' ? 'Fully Paid' : PAY[b.payment] ? b.payment : 'Unpaid';
    const [payIco, payCls] = PAY[paidAs];
    const refund = refundOf(b);
    // a booking with a special request: grey bar on the row's left edge (as live)
    // Supplier / Ref. hover (user, 2026-12-08): name, short code (when the supplier has one), supplier type, booking type, ref
    const supTip = [`Supplier Name: ${sup ? esc(sup.name) : '—'}`, sup?.short ? `Supplier Code: ${esc(sup.short)}` : '',
      `Supplier Type: ${sup ? (sup.offline ? 'Offline' : 'Online') : '—'}`, `Booking Type: ${Bookings.isManual(b) ? 'Manual' : 'Online'}`,
      `Supplier Ref: ${esc(s.reference_no) || '—'}`].filter(Boolean).join('&#10;');
    const cls = [b.id === marked && 'is-last-opened', String(s.special_request || '').trim() && 'bk-special', Bookings.isManual(b) && 'bk-manual'].filter(Boolean).join(' ');
    // platform + client in one cell: grey line "B2B › partner code", the client name under it
    const who = `<span class="tbl-who">${esc(s.platform || '—')}${cl ? `<span class="sep" aria-hidden="true">›</span><span class="tbl-who-code">${esc(cl.code)}${copyBtn(cl.code, 'client code')}</span>` : ''}</span>${cl
      ? `<span class="tbl-who-name bk-fit" tabindex="0">${esc(cl.name)}</span>`
      : '<span class="tbl-who-name tbl-muted">—</span>'}`;
    return `<tr${cls ? ` class="${cls}"` : ''}>
      <td><a class="bk-id" href="#" data-details="${esc(b.txn)}">${esc(b.txn)}</a>${Bookings.isManual(b) ? '<span class="visually-hidden"> (manual booking)</span>' : ''}${s.hcn ? `<span class="cell-sub bk-ref" data-tooltip="HCN: ${esc(s.hcn)}">${copyBtn(s.hcn, 'HCN')}<span class="bk-ref-val">${esc(s.hcn)}</span></span>` : ''}</td>
      <td class="bk-client-cell" data-tooltip="Platform: ${esc(s.platform) || '—'}&#10;Client Code: ${esc(cl?.code) || '—'}&#10;Client Name: ${esc(cl?.name) || '—'}">${who}</td>
      <td class="bk-hotel-cell" data-tooltip="Hotel: ${esc(s.hotel_name) || '—'}&#10;Lead Guest: ${esc(leadGuest(s)) || '—'}">${s.hotel_name ? `<span class="bk-fit" tabindex="0">${esc(s.hotel_name)}</span>` : '<span class="tbl-muted">—</span>'}<span class="cell-sub bk-fit">${esc(leadGuest(s)) || '—'}</span></td>
      <td>${dateCell(s.booking_date)}</td>
      <td>${dateCell(s.cancellation_deadline_date)}</td>
      <td><span class="tbl-stack bk-stay"><span><i class="fas fa-sign-in-alt bk-stay-ico in" data-tooltip="Check-in" aria-label="Check-in"></i>${parts(s.check_in) ? dateText(s.check_in) : '—'}</span><span>${parts(s.check_out) ? dateText(s.check_out) : '—'}<i class="fas fa-sign-out-alt bk-stay-ico" data-tooltip="Check-out" aria-label="Check-out"></i></span></span></td>
      <td class="bk-sup-cell" data-tooltip="${supTip}">${sup ? `<span class="bk-sup ${sup.offline ? 'offline' : 'online'}" tabindex="0">${esc(sup.name)}</span>` : '<span class="tbl-muted">—</span>'}${s.reference_no ? `<span class="cell-sub bk-ref">${copyBtn(s.reference_no, 'supplier reference')}<span class="bk-ref-val">${esc(s.reference_no)}</span></span>` : '<span class="cell-sub">—</span>'}</td>
      <td class="text-end bk-money" data-tooltip="${costTip(ps)}"><span tabindex="0">${money(ps.supplierCurrency, ps.supplierPrice)}</span></td>
      <td class="text-end bk-money" data-tooltip="${sellTip(ps)}"><span tabindex="0">${money(ps.portalCurrency, ps.finalPrice)}</span></td>
      <td class="text-end bk-money" data-tooltip="${payTip(b, paidAs, refund)}"><span class="bk-pay" tabindex="0">${money(ps.portalCurrency, paidOf(b))}${payIcon(payIco, payCls, paidAs)}</span>${refund == null
        ? '<span class="cell-sub bk-refund">—</span>'
        : `<span class="cell-sub bk-refund has"><span class="bk-pay">${money(ps.portalCurrency, refund)}${payIcon('undo', 'refunded', 'Refunded')}</span></span>`}</td>
      <td><span class="tbl-status ${stCls}">${esc(stLabel)}</span></td>
      <td class="text-center"><div class="tbl-actions">
        <button type="button" class="tbl-action" data-details="${esc(b.txn)}" data-tip="View details" aria-label="View details of booking ${esc(b.txn)}"><i class="fas fa-eye" aria-hidden="true"></i></button>
        ${Bookings.canEdit(b) ? `<a class="tbl-action" href="booking-form.html?id=${b.id}&amp;returnUrl=hotel-bookings.html" data-tip="Edit booking" aria-label="Edit booking ${esc(b.txn)}"><i class="fas fa-pen" aria-hidden="true"></i></a>` : ''}
      </div></td>
    </tr>`;
  }

  function render() {
    const list = rows();
    const pages = Math.max(1, Math.ceil(list.length / state.size));
    state.page = Math.min(state.page, pages);
    const start = (state.page - 1) * state.size;
    const slice = list.slice(start, start + state.size);
    $('#rows').innerHTML = slice.length ? slice.map(row).join('') : EmptyState.row(12);

    $('#pg-range').textContent = list.length ? `${start + 1}–${start + slice.length}` : '0';
    $('#pg-total').textContent = list.length.toLocaleString('en-US');
    $('#pg-mobile').textContent = `Page ${state.page} of ${pages}`;
    $('#pg-prev').disabled = state.page === 1;
    $('#pg-next').disabled = state.page === pages;
    $('#pg-pages').innerHTML = pageList(state.page, pages).map(n => n === '…'
      ? '<span class="pagination__ellipsis">…</span>'
      : `<button type="button" class="pagination__page${n === state.page ? ' pagination__page--active' : ''}" data-pg="${n}"${n === state.page ? ' aria-current="page"' : ''} aria-label="Page ${n}${n === state.page ? ', current page' : ''}">${n}</button>`).join('');
  }

  // pinned Booking ID / Action columns: show each one's edge shadow only while rows are scrolled under it
  const scroller = $('.table-responsive');
  const edges = () => {
    const max = scroller.scrollWidth - scroller.clientWidth;
    scroller.classList.toggle('bk-scroll-l', scroller.scrollLeft > 0);
    scroller.classList.toggle('bk-scroll-r', scroller.scrollLeft < max - 1);
  };
  scroller.addEventListener('scroll', edges, { passive: true });

  /* client name, hotel name, guest name, supplier ref: a value too long for its column fades out on the right. Hover shows
     it in full through its cell's tooltip (HCN: "HCN: …" on its line; client: "Platform / Client Code / Client Name"; Hotel / Guest: "Hotel: … / Lead Guest: …"; Supplier: "Ref. …") */
  const fadeRefs = () => $('#rows').querySelectorAll('.bk-ref-val, .bk-fit').forEach(v => v.classList.toggle('is-cut', v.scrollWidth > v.clientWidth + 1));
  new MutationObserver(() => { edges(); fadeRefs(); }).observe($('#rows'), { childList: true });
  const ro = new ResizeObserver(() => { edges(); fadeRefs(); }); ro.observe(scroller); ro.observe($('.bk-table'));

  const load = () => TableLoading.run($('.tbl-area'), render);
  $('#pg-pages').addEventListener('click', e => { const b = e.target.closest('[data-pg]'); if (b) { state.page = +b.dataset.pg; load(); } });
  $('#pg-prev').addEventListener('click', () => { state.page--; load(); });
  $('#pg-next').addEventListener('click', () => { state.page++; load(); });
  $('#pg-size').addEventListener('change', e => { state.size = +e.target.value; state.page = 1; load(); });

  // the panel's fields: count + chips (Search applies; Reset puts every field back to its default — Booking date = today — and reloads)
  Object.entries(SELECTS).forEach(([k, sel]) => $(sel).addEventListener('change', e => { draft[k] = e.target.value; }));
  $('#f-platform').addEventListener('change', () => { loadClients(); bar.update(); });
  loadClients();
  /* Hotel country → Hotel city → Hotel name, each needs the one before (disabled until then).
     City and Hotel name are type-ahead searches (the real lists are far too long for a dropdown): nothing on click,
     from 2 letters the best matches, max 8. City: the chosen country's cities, only a listed city is accepted.
     Hotel name: the chosen city's hotels (RefData.hotels = the hotel DB); any typed text still filters as "name contains". */
  const cityOf = () => (RefData.countries.find(c => c.name === draft.country)?.cities || []);
  const cityInput = $('#f-city'), hotelInput = $('#f-hotel');
  function chain() {
    if (!cityOf().includes(draft.city)) { draft.city = ''; cityInput.value = ''; }
    const h = RefData.hotels.find(x => x.name === draft.hotel);
    if (!draft.city || (h && (h.city !== draft.city || h.country !== draft.country))) { draft.hotel = ''; hotelInput.value = ''; }
    cityInput.disabled = !draft.country; cityInput.placeholder = draft.country ? 'Search city' : 'Select country first';
    hotelInput.disabled = !draft.city; hotelInput.placeholder = draft.city ? 'Search hotel name' : 'Select city first';
  }
  Typeahead.init($('#f-city-ta'), {
    find: q => cityOf().filter(c => c.toLowerCase().includes(q)).sort((a, b) => Typeahead.rank(a, q) - Typeahead.rank(b, q) || a.localeCompare(b)).slice(0, 8),
    row: (c, q) => Typeahead.row('map-marker-alt', c, q),
    pick: c => { draft.city = c; cityInput.value = c; chain(); bar.update(); },
    onBlur: inp => { if (!inp.value.trim() && draft.city) { draft.city = ''; chain(); bar.update(); } else inp.value = draft.city; },
  });
  Typeahead.init($('#f-hotel-ta'), {
    find: q => RefData.hotels.filter(h => h.country === draft.country && h.city === draft.city && h.name.toLowerCase().includes(q))
      .sort((a, b) => Typeahead.rank(a.name, q) - Typeahead.rank(b.name, q) || a.name.localeCompare(b.name)).slice(0, 8),
    row: (h, q) => Typeahead.row('bed', h.name, q, h.address),
    pick: h => { draft.hotel = h.name; hotelInput.value = h.name; bar.update(); },
  });
  $('#f-country').addEventListener('change', () => { chain(); bar.update(); });
  chain();
  $('#f-q').addEventListener('input', e => { draft.txn = e.target.value.trim(); });
  Object.entries(TEXTS).forEach(([k, sel]) => $(sel).addEventListener('input', e => { draft[k] = e.target.value.trim(); }));
  const optText = sel => { const s = $(sel); return s.options[s.selectedIndex]?.text || ''; };
  const LABELS = { ref: 'Supplier reference', hotel: 'Hotel name', guest: 'Guest name', type: 'Booking type', platform: 'Platform type', supplier: 'Supplier', client: 'Client', country: 'Hotel country', city: 'Hotel city', staff: 'Staff', hcn: 'Has HCN', special: 'Has special request' };
  const DATE_LABELS = { booking: 'Booking date', statusDate: 'Status date', checkin: 'Check-in date', deadline: 'Deadline date' };
  const fmt = d => `${String(d.getDate()).padStart(2, '0')}-${MONTHS[d.getMonth()]}-${d.getFullYear()}`;
  const setSelect = (sel, v) => { const s = $(sel); s.value = v; s.dispatchEvent(new Event('change', { bubbles: true })); };
  const bar = FilterBar.init($('#filter-bar'), {
    fields: [
      ...Object.entries(TEXTS).map(([k, sel]) => ({ label: LABELS[k], isSet: () => !!draft[k], text: () => draft[k], clear: () => { $(sel).value = ''; draft[k] = ''; } })),
      ...Object.entries(SELECTS).map(([k, sel]) => ({ label: LABELS[k], isSet: () => !!draft[k], text: () => optText(sel), clear: () => setSelect(sel, '') })),
      { label: LABELS.city, isSet: () => !!draft.city, text: () => draft.city, clear: () => { draft.city = ''; cityInput.value = ''; chain(); } },
      ...DATES.map(([k]) => ({
        // counts (and shows a chip) only when it differs from its default — today for Booking date (Any date after a Reset), empty
        // for the rest; its × puts the default back
        label: DATE_LABELS[k], isSet: () => !isDefault(k),
        text: () => { const [f, t] = draft[k]; return !f && !t ? 'Any date' : !t ? `from ${fmt(f)}` : !f ? `until ${fmt(t)}` : +f === +t ? fmt(f) : `${fmt(f)} – ${fmt(t)}`; },
        clear: () => pickers[k].set(),
      })),
    ],
    onSearch: () => { applied = structuredClone(draft); state.page = 1; marked = null; load(); },
    // every filter off, dates included, and the status switcher back to All booking (user, 2026-12-08); switching the status reloads the list itself
    // every date to Any date, which is then the default (no chip); the status switcher back to All booking (switching it reloads the list)
    onReset: () => { todayDefault = false; clearFilters(); applied = structuredClone(draft); state.page = 1; if (view) setSelect('#f-view', ''); else load(); },
  });
  function clearFilters() {
    $('#f-q').value = ''; draft.txn = '';
    Object.entries(TEXTS).forEach(([k, sel]) => { $(sel).value = ''; draft[k] = ''; });
    Object.values(SELECTS).forEach(sel => setSelect(sel, ''));
    draft.city = ''; cityInput.value = ''; chain();
    DATES.forEach(([k]) => pickers[k].set([null, null]));
  }

  /* back from the booking form after Create booking / Save changes (?saved=id&how=new|edit): say so, mark the row */
  const qs = new URLSearchParams(location.search);
  const saved = Bookings.get(qs.get('saved'));
  if (saved) {
    marked = saved.id;
    // a booking made on an earlier day isn't in today's list: widen Booking date back to its day so the saved row shows;
    // one without a booking date (saved before it was required) matches no date range: clear the Booking date filter
    const bd = day(saved.state.booking_date);
    if (!bd) { pickers.booking.set([null, null]); applied = structuredClone(draft); bar.update(); }
    else if (bd < today) { pickers.booking.set([bd, new Date(today)]); applied = structuredClone(draft); bar.update(); }
    // its page, so the marked row is in view
    state.page = Math.floor(rows().findIndex(b => b.id === saved.id) / state.size) + 1;
    setTimeout(() => toast(qs.get('how') === 'edit' ? `Booking ${saved.txn} updated` : `Booking ${saved.txn} created`), 300);
    history.replaceState(null, '', location.pathname);
  }
  // sent back from the booking form: that booking can't be edited (Cancelled / cancellation in progress)
  const locked = Bookings.get(qs.get('locked'));
  if (locked) {
    setTimeout(() => toast(`Booking ${locked.txn} can't be edited: ${!Bookings.isManual(locked) ? 'only manual bookings can be'
      : locked.state.status === 'CANCELLED' ? "it's cancelled" : "it's being cancelled"}`), 300);
    history.replaceState(null, '', location.pathname);
  }
  // status view: a switch of what the list shows, applied at once (Reset puts it back to All booking)
  $('#f-view').addEventListener('change', e => { view = e.target.value; state.page = 1; marked = null; syncCounts(); load(); });

  /* Booking in progress / Cancellation in progress (filter bar, right end): counts over every booking, no filter applies.
     A click shows exactly those: every filter cleared (Booking date too: Any date) and the status switcher set to that status.
     The one whose status is chosen shows as selected; clicking it again goes back to All booking. */
  const countBtns = [...document.querySelectorAll('.bk-count')];
  function syncCounts() {
    countBtns.forEach(b => {
      const n = Bookings.list.filter(x => inView(x.state.status, b.dataset.status)).length;
      b.querySelector('.bk-count-n').textContent = n;
      b.classList.toggle('zero', !n);
      b.setAttribute('aria-pressed', String(view === b.dataset.status));
      b.setAttribute('aria-label', `${b.querySelector('.bk-count-full').textContent}: ${n}`);
    });
  }
  countBtns.forEach(b => b.addEventListener('click', () => {
    if (view === b.dataset.status) return setSelect('#f-view', '');
    clearFilters();
    applied = structuredClone(draft); bar.update();
    setSelect('#f-view', b.dataset.status);
  }));
  syncCounts();

  /* HCN under the booking ID: the copy icon copies it */
  // Booking ID / eye open live's booking details page, which this prototype doesn't have yet
  $('#rows').addEventListener('click', e => { const d = e.target.closest('[data-details]'); if (d) { e.preventDefault(); toast('The booking details page isn’t in this prototype yet'); } });
  CopyValue.wire($('#rows'), toast);   // HCN, supplier reference, client code

  /* Download: the list as it is filtered now (every page), one row per booking, the list's columns; CSV */
  $('#btn-download').addEventListener('click', () => {
    const csv = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const num = v => (v === '' || v == null ? '' : Number(v).toFixed(2));
    const head = ['Booking ID', 'Booking type', 'Client name', 'Guest name', 'Hotel name', 'Booking date', 'Deadline date', 'Check-in', 'Check-out',
      'Supplier code', 'Supplier ref.', 'Cost currency', 'Cost', 'Currency', 'Sell price', 'Paid', 'Payment status', 'Refund', 'Platform type', 'Status'];
    const dt = v => [dateText(v), timeText(v)].filter(Boolean).join(' ');
    const lines = rows().map(b => {
      const s = b.state, ps = s.ps, sup = supplier(s.supplier_id), cl = client(s.customer_id);
      return [b.txn, Bookings.isManual(b) ? 'Manual' : 'Online', cl ? cl.name : '', leadGuest(s), s.hotel_name, dt(s.booking_date), dt(s.cancellation_deadline_date), dateText(s.check_in), dateText(s.check_out),
        sup ? sup.short || sup.code : '', s.reference_no, ps.supplierCurrency, num(ps.supplierPrice), ps.portalCurrency, num(ps.finalPrice), num(paidOf(b)), b.payment || 'Unpaid', num(refundOf(b)),
        s.platform, (STATUS[shownStatus(s)] || [shownStatus(s)])[0]].map(csv).join(',');
    });
    // BOM first so Excel reads it as UTF-8
    const blob = new Blob(['﻿' + [head.map(csv).join(','), ...lines].join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = `hotel-bookings-${fmt(new Date())}.csv`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast(lines.length ? `${lines.length} booking${lines.length > 1 ? 's' : ''} downloaded` : 'No bookings to download');
  });

  SearchableSelect.init();
  load();
  // another tab saved a booking
  window.addEventListener('storage', e => { if (e.key === 'admin-redesign:hotelBookings') location.reload(); });
})();

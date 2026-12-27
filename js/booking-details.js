/* Hotel Booking Details (booking-details.html) — prototype of live's app-hotel-details, in the LIVE page's own format,
   colours and font (user, 2026-12-10): the markup below repeats live's elements and classes; css/booking-details.css
   holds live's styles. Opened from All Booking: Booking ID = new tab, eye = same tab; ?id=<booking ID>&returnUrl=<list>.
   Header buttons follow the RAW status (CANCELLATION IN PROGRESS gets Show Quotation although its Booking Status shows
   the previous status). No button works yet (user, 2026-12-10): a click says so; the two menus open.
   Data: the shared Bookings / HotelApis / RefData (js/data.js). Page-only dummy data here: transactions, cancellation
   figures, failure reasons. */
(() => {
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const toast = msg => { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2600); };
  const qs = new URLSearchParams(location.search);

  /* ---------- live's formats ---------- */
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  // a Date (saved demo data comes back with Date objects, e.g. a remark's time) is read in local time
  const parts = v => { if (v instanceof Date) v = isNaN(v) ? '' : new Date(v - v.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    const m = String(v || '').match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/); return m && { y: m[1], mo: MONTHS[+m[2] - 1], d: m[3], h: m[4] ?? '00', mi: m[5] ?? '00' }; };
  const t12 = p => `${String(+p.h % 12 || 12).padStart(2, '0')}:${p.mi} ${+p.h < 12 ? 'AM' : 'PM'}`;
  const dMY = v => { const p = parts(v); return p ? `${p.d} ${p.mo}, ${p.y}` : ''; };                 // 07 Dec, 2026
  const time = v => { const p = parts(v); return p ? t12(p) : ''; };                                  // 12:00 AM
  const time24 = v => { const p = parts(v); return p ? `${p.h}:${p.mi}` : ''; };                     // 23:59 (Cancellation Policies, Deadline; user 2026-12-12)
  const osDate = v => { const p = parts(v); return p ? `${p.d} ${p.mo}, ${p.y} ${p.h}:${p.mi}` : ''; };   // 08 Dec, 2026 13:59 (no dot, 24-hour; user, 2026-12-12)
  const num2 = v => Number(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const raw = v => String(Number(v));                                   // live prints these numbers as they come (300, 0.3, 120)
  // every price on the page (HTML): soft grey currency, then the amount (user, 2026-12-16)
  const price = (cur, v) => `<span class="hd-sum-cur">${esc(cur)}</span> ${num2(v)}`;
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  const NA_TEXT = 'Not Available';
  const NA = `<span class="hd-na">${NA_TEXT}</span>`;   // empty value
  const orNA = v => (String(v ?? '').trim() ? esc(v) : NA);
  const fa = (name, cls = '') => `<i class="fas fa-${name}${cls ? ' ' + cls : ''}" aria-hidden="true"></i>`;
  const GREY = ' style="filter: brightness(0) saturate(100%) invert(68%) sepia(0%) saturate(0%) hue-rotate(0deg) brightness(95%) contrast(90%);"';
  const COPY = (what, val, grey) => `<span class="icon-copy" role="button" tabindex="0" data-copy="${esc(val)}" data-tooltip="Copy ${what}" aria-label="Copy ${what}"><img src="assets/icon/copy.svg" alt="copy"${grey ? GREY : ''}></span>`;
  const row = (label, value, opts = {}) => `<p class="info-row"><span class="label">${label}</span><span class="value${opts.fit ? ' cursor-pointer blur-overflow' : ''}${opts.cls ? ` ${opts.cls}` : ''}"${opts.style ? ` style="${opts.style}"` : ''}${opts.fit ? ` data-tooltip="${esc(opts.fit)}"` : ''}> ${value} </span></p>`;
  const card = (id, title, body, first) => `<div class="custom-card${first ? '' : ' mt-4'}" id="${id}"><div class="card-header m-2" data-toggle><span>${title}</span><span class="arrow-btn" role="button" tabindex="0" aria-label="Collapse or expand" aria-expanded="true">${fa('chevron-down', 'arrow rotate')}</span></div><div class="card-body">${body}</div></div>`;

  /* ---------- the booking ---------- */
  const id = qs.get('id') || '';
  const b = Bookings.getByTxn(id) || Bookings.get(id);
  const back = /^[\w-]+\.html$/.test(qs.get('returnUrl') || '') ? qs.get('returnUrl') : 'hotel-bookings.html';   // live: returnUrl, else dashboard

  /* prototype only: one sample of each kind (raw status × manual / online × visa) */
  (() => {
    const RAW = { CONFIRMED: 'Confirmed', 'RE CONFIRMED': 'Reconfirmed', 'CANCELLATION IN PROGRESS': 'Cancellation in progress', 'REQUESTED FOR CANCEL': 'Requested for cancel',
      'FORCE CANCEL': 'Force cancel', CANCELLED: 'Cancelled', 'BOOKING IN PROGRESS': 'Booking in progress', PENDING: 'Pending', FAILED: 'Failed' };
    const order = Object.keys(RAW), seen = new Map();
    Bookings.list.forEach(x => {
      const flatN = x.state.ps?.markupType === 'Fixed' && (Number(x.state.ps.noOfRooms) || 1) > 1;   // flat markup on several rooms gets its own entry
      // a visa booking gets its own entry in every status (e.g. a failed visa booking: its part-payment is refunded)
      // every sample is its own kind since the 2026-12-12 trim (status × payment × manual/online): all are listed
      const key = [x.state.status, x.payment, Bookings.isManual(x), Bookings.isVisa(x), flatN, !!x.state.ps?.auto, x.state.platform, Bookings.isInHouse(x)].join('|');   // auto markup gets its own entry too
      if (!seen.has(key) || (b && x.txn === b.txn)) seen.set(key, x);
    });
    const opts = [...seen.values()].sort((p, q) => order.indexOf(p.state.status) - order.indexOf(q.state.status) || Bookings.isManual(q) - Bookings.isManual(p)).map(x => {
      const s = x.state, shown = s.status === 'CANCELLATION IN PROGRESS' ? ` (shown as ${Bookings.statusOf(s)[0]})` : '';
      const tags = [s.platform !== 'B2B' ? s.platform : Bookings.isInHouse(x) ? 'in-house' : '', Bookings.isManual(x) ? 'manual' : 'online', Bookings.isVisa(x) ? 'visa' : String(x.payment || '').toLowerCase(), s.ps?.markupType === 'Fixed' && (Number(s.ps.noOfRooms) || 1) > 1 ? 'flat markup × rooms' : '', s.ps?.auto ? 'auto markup' : '', x.policyNote ? `policy: ${x.policyNote}` : ''].filter(Boolean).join(', ');
      return `<option value="${esc(x.txn)}"${b && x.txn === b.txn ? ' selected' : ''}>${esc(RAW[s.status] || s.status)}${shown} · ${tags}</option>`;
    });
    const sel = $('#protoSample');
    sel.innerHTML = (b && !seen.has(b) ? '' : '') + opts.join('');
    if (b && sel.value !== b.txn) sel.insertAdjacentHTML('afterbegin', `<option value="${esc(b.txn)}" selected>${esc(b.txn)}</option>`);
    if (!b) sel.insertAdjacentHTML('afterbegin', '<option value="" selected>Pick a sample</option>');
    sel.addEventListener('change', () => { if (sel.value) location.href = `booking-details.html?id=${encodeURIComponent(sel.value)}&returnUrl=${encodeURIComponent(back)}`; });
    window.SearchableSelect?.init();
  })();

  if (!b) {
    $('#hdPage').innerHTML = `<section class="bg-custom-color"><div class="m-3 p-3 bg-white rounded-3 hd-missing"><p>Booking <b>${esc(id) || '—'}</b> wasn't found.</p><a class="btn btn-primary nz-button" href="hotel-bookings.html">Back to All Booking</a></div></section>`;
    return;
  }
  const s = b.state, ps = s.ps, st = s.status, manual = Bookings.isManual(b), visa = Bookings.isVisa(b);
  const sup = HotelApis.list.find(a => a.id === s.supplier_id);
  const rooms = s.rooms || [];
  document.title = `${b.txn} · Hotel Booking Details · Admin Redesign`;

  /* ---------- header buttons, by RAW status (live order and classes) ----------
     Refresh always · Download ▾ Reconfirmed · Invoice Reconfirmed, or Confirmed visa · Modify manual and Confirmed /
     Reconfirmed · Reconfirm Confirmed, not visa · History ▾ always · Cancel Booking (Confirmed,
     Reconfirmed) / Show Quotation (Cancellation in progress) · Force Cancel (Requested for cancel, Force cancel) ·
     Add HCN / Update HCN Confirmed, Reconfirmed (user, 2026-12-16; live: every status but Cancelled) */
  const b2bAgent = s.platform === 'B2B';   // live: platform B2B and agent_type ≠ 1 (every B2B client in the prototype is an agent)
  const cancelIcon = `<span class="bookmark-remove-btn">${fa('bookmark')}${fa('times', 'overlay-x')}</span>`;
  /* Only two buttons outside (user, 2026-12-16): Refresh · Actions. Actions holds the portal's own buttons for the status, with
     their names, icons and colours, in the portal's order but the cancelling one last. Download and History open their
     choices under themselves, one at a time. The popup is under the button, or (phones) the portal's side drawer */
  const btn = (label, icon, look) => `<button type="button" class="hd-mb is-${look}" data-act="${label}"><span class="hd-mb-ico" aria-hidden="true">${icon}</span><span>${label}</span></button>`;
  const more = (label, icon, look, choices) => `<div class="hd-mg"><button type="button" class="hd-mb is-${look}" aria-expanded="false" aria-controls="hdSub-${label}" data-sub><span class="hd-mb-ico" aria-hidden="true">${icon}</span><span>${label}</span><i class="fas fa-chevron-down hd-caret" aria-hidden="true"></i></button>
      <div class="hd-sub" id="hdSub-${label}" role="group" aria-label="${label}" inert><div><div class="hd-sub-in">${choices.map(t => `<button type="button" class="hd-sb" data-act="${label}: ${esc(t)}">${esc(t)}</button>`).join('')}</div></div></div></div>`;
  const when = (...list) => list.includes(st);
  const MENU = [
    [when('RE CONFIRMED'), () => more('Download', fa('download'), 'green', b2bAgent ? ['Agent (No Price)', 'Agent (With Price)', 'In-House (No Price)', 'In-House (With Price)'] : ['No Price', 'With Price'])],
    [Bookings.hasInvoice(b), () => btn('Invoice', fa('download'), 'light')],
    [manual && when('CONFIRMED', 'RE CONFIRMED'), () => btn('Modify', fa('pen'), 'light')],
    [when('CONFIRMED') && !visa, () => btn('Reconfirm', fa('check'), 'navy')],
    [true, () => more('History', fa('undo'), 'light', ['Status History', ...(s.hcn ? ['HCN History'] : []), 'Booking History'])],
    [when('CONFIRMED', 'RE CONFIRMED'), () => btn(s.hcn ? 'Update HCN' : 'Add HCN', fa('plus-circle'), 'navy')],
    [when('CANCELLATION IN PROGRESS'), () => btn('Show Quotation', cancelIcon, 'red')],
    [when('CONFIRMED', 'RE CONFIRMED'), () => btn('Cancel Booking', cancelIcon, 'red')],
    [when('REQUESTED FOR CANCEL', 'FORCE CANCEL'), () => btn('Force Cancel', cancelIcon, 'red')],
  ];
  const ACTIONS = `<button type="button" class="hd-refresh" data-refresh data-tooltip="Refresh" data-tooltip-if-icon aria-label="Refresh">${fa('redo-alt')}<span>Refresh</span></button>
    <button type="button" class="btn btn-primary nz-button" aria-haspopup="dialog" aria-expanded="false" aria-controls="hdPop" data-pop><span>Actions</span><i class="fas fa-chevron-down hd-caret" aria-hidden="true"></i></button>
    <dialog class="hd-pop" id="hdPop" aria-label="Actions"><div class="hd-pop-in"><div class="drawer-head"><h2>Actions</h2><button type="button" class="icon-btn" data-pop-close aria-label="Close"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12"/></svg></button></div>
    <div class="hd-pop-b">${MENU.filter(([show]) => show).map(([, html]) => html()).join('')}</div></div></dialog>`;

  /* ---------- Hotel Details ---------- */
  // Booking Status: live's label + colour of the SHOWN status (CANCELLATION IN PROGRESS shows its previous status)
  const STATUS_LOOK = { CONFIRMED: ['CONFIRMED', '#10B981'], 'RE CONFIRMED': ['RECONFIRMED', '#8B5CF6'], 'CANCELLATION IN PROGRESS': ['CANCELLATION IN PROGRESS', '#F97316'],
    'REQUESTED FOR CANCEL': ['CANCELLATION IN PROGRESS', '#EF4444'], 'FORCE CANCEL': ['CANCELLATION IN PROGRESS', '#EF4444'], CANCELLED: ['CANCELLED', '#B91C1C'],
    'BOOKING IN PROGRESS': ['BOOKING IN PROGRESS', '#4F46E5'], PENDING: ['BOOKING IN PROGRESS', '#EF4444'], FAILED: ['FAILED', '#BE123C'] };
  const shown = Bookings.shownStatus(s), [stLabel, stColor] = STATUS_LOOK[shown] || [shown || '—', '#6B7280'];
  const dl = s.cancellation_deadline_date;

  /* ---------- Hotel Details, redesigned (replaced the old card; user 2026-12-11) ----------
     Same data as Hotel Details (+ hotel Email): hotel name with the stars at the body's top right (user, 2026-12-11); over "address · city, country"; a Telephone
     row and an Email row (icons); then HCN, Booking Date and Deadline (date · time) in one boxed row. Long values fade out at whatever width they get. */
  /* shared by the redesigned cards: fading value, contact value(s) with copy / copy menu, icon contact row */
  const fit = (v, cls) => String(v ?? '').trim() ? `<span class="${cls} blur-overflow cursor-pointer" data-tooltip="${esc(v)}">${esc(v)}</span>` : NA;
  const list = v => String(v || '').split(/\s*[,;]\s*/).filter(Boolean);
  // (user, 2026-12-12) no hover on the values: one value = its copy icon; several = an info button opening the card's popup
  // (infoAttr: data-hotel-info / data-guest-contact), which lists every value with its own copy (replaced the copy menu)
  const contact = (one, many, raw, infoAttr) => { const vals = list(raw); return !vals.length ? NA
    : `<span class="hd2-fill blur-overflow">${vals.map(v => `<span class="hd2-part">${esc(v)}</span>`).join(', ')}</span>${vals.length === 1 ? COPY(one, vals[0], true)
      : `<button type="button" class="hd-info hd2-cinfo" ${infoAttr} aria-label="Show all ${vals.length} ${many}" data-tooltip="All ${many}">${fa('info-circle')}</button>`}`; };
  const crow = (ico, label, value) => `<div class="hd2-crow hd2-contact"><i class="fas fa-${ico} hd2-cico" aria-hidden="true" data-tooltip="${label}"></i><span class="visually-hidden">${label}: </span><div class="sp-v">${value}</div></div>`;
  const hd2Card = (() => {
    const kv = (k, v, cls = '') => `<div class="hd2-kv-item${cls}"><div class="sp-k">${k}</div><div class="sp-v">${v}</div></div>`;
    const stars = Number(s.star_rating) > 0 ? `<span class="hd2-stars" role="img" aria-label="${Number(s.star_rating)}-star">${'<i class="fas fa-star" aria-hidden="true"></i>'.repeat(Number(s.star_rating))}</span>` : '';
    // no hover tooltips in this card (user, 2026-12-12): the full values are in the info popup after the hotel name
    const plain = (v, cls) => String(v ?? '').trim() ? `<span class="${cls} blur-overflow">${esc(v)}</span>` : NA;
    // HCN highlighted (user, 2026-12-16: reservation staff copy it all the time): a click on it copies it. A span, so the text can still be selected
    const hcn = s.hcn ? `<span class="hd-hcn" role="button" tabindex="0" data-copy="${esc(s.hcn)}" data-tooltip="Copy HCN" aria-label="Copy HCN ${esc(s.hcn)}">${plain(s.hcn, 'hd2-fill')}<i class="hd-hcn-ico" aria-hidden="true"></i></span>` : '<span class="hd-na">Not Added Yet</span>';   // staff add it later
    /* Telephone + Email (user, 2026-12-11): none to a couple of values in one field each, shown on one line separated by
       ", " (fades when too long). Copy: one value = the copy icon copies it; several = an info button opening the Hotel
       Details popup, where each value has its copy (user, 2026-12-12; was a copy menu). */
    const deadline = parts(dl) ? `${esc(dMY(dl))} ${esc(time24(dl))}` : '-';
    // "Compact identity" (user, 2026-12-11): city + country fold into the address line ("address · city, country"; hover
    // names each part); Telephone and Email are icon rows, each one line with its copy
    const place = [s.city, s.country_name].map(v => String(v ?? '').trim()).filter(Boolean).join(', ');
    const where = [String(s.address ?? '').trim(), place].filter(Boolean);
    const info = `<button type="button" class="hd-info" data-hotel-info aria-label="Show the hotel's full details" data-tooltip="Hotel details">${fa('info-circle')}</button>`;
    // Booking ID on the hotel name's line, at its size, the stars below it; its copy button before it (user, 2026-12-21)
    const bid = `<div class="hd2-bidl">${COPY('booking ID', b.txn, true)} <span class="hd2-bid">${esc(b.txn)}</span></div>`;
    const body = `<div class="hd2-hotel"><div class="hd2-hl"><div class="hd2-top"><div class="hd2-name">${plain(s.hotel_name, 'hd2-fill')}</div>${info}</div><div class="hd2-addr">${where.length ? `<span class="hd2-fill blur-overflow">${where.map(esc).join(' <span class="hd2-dot">·</span> ')}</span>` : NA}</div></div><div class="hd2-hr">${bid}${stars}</div></div>
      <div class="sp-flow hd2-band">${bandHtml()}</div>`;
    /* the summary merged in (user, 2026-12-21): HCN · phone and email | Stay · Booking Date · Deadline · Booking Status */
    function bandHtml() { return `<div class="hf">${kv('HCN', hcn, ` sp-cell hd2-hcn${s.hcn ? ' has-hcn' : ''}`)}<div class="sp-cell hd2-contacts">${crow('phone-alt', 'Telephone', contact('telephone number', 'telephone numbers', s.hotel_phone_number, 'data-hotel-info'))}${crow('envelope', 'Email', contact('email', 'emails', s.hotel_email, 'data-hotel-info'))}</div></div><div class="hf">${stayItem()}${kv('Booking Date', esc(dMY(s.booking_date)) || NA, ' sp-cell')}${kv('Deadline', deadline, ' sp-cell hd2-dl')}${kv('Booking Status', `<span style="color: ${stColor};">${esc(stLabel)}</span>`, ' sp-cell hd2-st')}</div>`; }
    return `<section class="sp-card hd2-card" id="hotelCardNew"><div class="sp-h" data-toggle><h2>Hotel Details</h2><span class="arrow-btn" role="button" tabindex="0" aria-label="Collapse or expand" aria-expanded="true">${fa('chevron-down', 'arrow rotate')}</span></div><div class="sp-b hd2-b">${body}</div></section>`;
  })();

  function amt(cur, v) { return v === '' || v == null ? '—' : price(cur, v); }
  // payment + refund icons after Supplier and Price's Client Price (user, 2026-12-12; were beside the Summary's client
  // price): the All Booking list's icons: paid green ✓, partial amber ◐, unpaid red ✕ (Refunded counts as Fully Paid),
  // then the refund icon when the booking has a refund
  function payIcons() {
    const PAY = { 'Fully Paid': ['check-circle', 'paid'], 'Partially Paid': ['adjust', 'partial'], Unpaid: ['times-circle', 'unpaid'] };
    const paidAs = b.payment === 'Refunded' ? 'Fully Paid' : PAY[b.payment] ? b.payment : 'Unpaid';
    const [ico, cls] = PAY[paidAs];
    return `<i class="fas fa-${ico} hd-pay-ico ${cls}" role="img" aria-label="${paidAs}" data-tooltip="${paidAs}"></i>`
      + (Bookings.refundOf(b) != null ? '<i class="fas fa-undo hd-pay-ico refunded" role="img" aria-label="Refunded" data-tooltip="Refunded"></i>' : '');
  }
  // Hotel Details info popup (user, 2026-12-12): what the card's hover tooltips showed, in full — hotel name, address,
  // city, country, HCN, every telephone number and email
  function hotelInfo() {
    // ", true" = copy button (user, 2026-12-12): hotel name, address, HCN, each telephone number and email.
    // The modal shows "Not Available" for an empty value, without a copy button.
    const t = v => esc(String(v ?? '').trim());
    const details = [['Hotel name', t(s.hotel_name), true],
      ['Star rating', Number(s.star_rating) > 0 ? `${Number(s.star_rating)} star` : ''],
      ['Address', t(s.address), true], ['City', t(s.city)], ['Country', t(s.country_name)],
      null,
      ['HCN', s.hcn ? t(s.hcn) : '<span class="muted">Not Added Yet</span>', !!s.hcn],   // staff add it later
      ['Telephone', list(s.hotel_phone_number), true], ['Email', list(s.hotel_email), true]];
    Modal.open({ tone: 'info', title: 'Hotel Details', details, width: 560, confirm: 'Got it', cancel: null });
  }
  // Client price breakdown (user, 2026-12-12): the booking form's "Client Total Price Calculation Breakdown" popup (shared
  // modal), same rows: supplier price, rate, converted, markup, client total price; then the payment rows the hover
  // tooltip had (payment, paid of total, refunded)
  function priceBreakdown() {
    const PAYS = ['Fully Paid', 'Partially Paid', 'Unpaid'];
    const paidAs = b.payment === 'Refunded' ? 'Fully Paid' : PAYS.includes(b.payment) ? b.payment : 'Unpaid';
    const sc = ps.supplierCurrency, cc = ps.portalCurrency, refund = Bookings.refundOf(b);
    const n = Number(ps.noOfRooms) || rooms.length || 1, mt = ps.markupType;
    const same = !sc || sc === cc;
    const how = mt === 'Percent' && ps.markupRule !== '' ? `${+ps.markupRule}%` : mt === 'Fixed' ? `${raw(ps.markupRule)} × ${n}` : '';
    const details = [[n === 1 ? 'Supplier price' : `Supplier price (${n} rooms)`, amt(sc || cc, ps.supplierPrice)],
      ['Rate', same ? 'Same currency' : `${esc(sc)} 1 = ${esc(cc)} ${ps.conversionRate === '' ? '—' : +ps.conversionRate}`],
      ...(same ? [] : [['Reverse rate', `${esc(cc)} 1 = ${esc(sc)} ${ps.reverseRate === '' || ps.reverseRate == null ? '—' : +ps.reverseRate}`]]),
      ['Converted', amt(cc, ps.convertedPrice)],
      ['Markup', Number(ps.markupAmount) ? `+ ${amt(cc, ps.markupAmount)}${how ? ` <span class="muted">(${esc(how)})</span>` : ''}` : `${amt(cc, 0)} <span class="muted">(no markup)</span>`],
      ['Client total price', `<b>${amt(cc, ps.finalPrice)}</b>`],
      null,
      ['Payment', esc(paidAs)],
      // Paid only for a Partially Paid booking (user, 2026-12-12: not for Fully Paid or Unpaid, where it says nothing new)
      ...(paidAs === 'Partially Paid' ? [['Paid', `${amt(cc, Bookings.paidOf(b))} of ${amt(cc, ps.finalPrice)}`]] : [])];
    // Due (user, 2026-12-12): what is still to pay, for a Partially Paid or Unpaid booking
    // not for a Cancelled booking (user, 2026-12-12): nothing is due on it
    if (paidAs !== 'Fully Paid' && st !== 'CANCELLED' && ps.finalPrice !== '' && ps.finalPrice != null) details.push(['Due', `<b>${amt(cc, Math.round((Number(ps.finalPrice) - Number(Bookings.paidOf(b) || 0)) * 100) / 100)}</b>`]);
    if (refund != null) details.push(['Refunded', amt(cc, refund)]);
    // auto calculated markup (user, 2026-12-12): how the rule came from the quoted prices, worded as the booking form's popup
    // (cost = quoted supplier total × rate; difference = quoted client price − cost; Percent: ÷ cost, Fixed: ÷ rooms)
    const S = Number(ps.autoSupplier), C = Number(ps.autoClient), N = Number(ps.autoRooms);
    let auto = '';
    if (ps.auto && S > 0 && ps.autoClient !== '' && ps.autoClient != null) {
      const cost = Math.round(S * (same ? 1 : Number(ps.conversionRate)) * 100) / 100, diff = Math.round((C - cost) * 100) / 100;
      auto = mt === 'Percent' ? `Auto calculated: ${num2(diff)} ÷ ${num2(cost)} = ${+Number(ps.markupRule).toFixed(2)}%.`
        : N >= 1 ? `Auto calculated: ${num2(diff)} ÷ ${N} rooms = ${num2(ps.markupRule)} per room.` : '';
    }
    const note = [auto, mt === 'Fixed' ? 'Flat markup is applied per room.' : ''].filter(Boolean).join(' ');   // flat note was Supplier and Price's fine print
    Modal.open({ tone: 'info', title: 'Client Price', message: 'Client Total Price Calculation Breakdown', details, note, noteIcon: 'info', confirm: 'Got it', cancel: null });
  }
  // Stay (user, 2026-12-10): check-in → check-out (were the Check-in / Check-out Date rows of Hotel Details) with the night
  // count on the arrow; the grey label line carries rooms + guests, so the item stays two lines like the others.
  // Hover: guests per room.
  function stayItem() {
    const pl = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
    const ci = parts(s.check_in), co = parts(s.check_out);
    const nights = ci && co ? Math.round((Date.UTC(+ci.y, MONTHS.indexOf(ci.mo), +ci.d) - Date.UTC(+co.y, MONTHS.indexOf(co.mo), +co.d)) / -864e5) : null;
    const count = gs => { const ch = gs.filter(g => g.type === 'Child').length; return [pl(gs.length - ch, 'adult'), ch ? pl(ch, 'child').replace('childs', 'children') : ''].filter(Boolean).join(', '); };
    const all = rooms.flatMap(r => r.guests || []);
    // "3 rooms · 4 adults, 1 child [3 nights]"
    const counts = [rooms.length ? pl(rooms.length, 'room') : '', all.length ? count(all) : ''].filter(Boolean).join(' · ');
    // the night pill sits at the end of this upper line (user, 2026-12-10); the dates line keeps a plain →
    // no "Stay ›" prefix (user, 2026-12-10: keep it compact); nothing to count = "Stay" so the line is never empty
    const label = `${counts || 'Stay'}${nights > 0 ? `<span class="hd-sum-nights">${pl(nights, 'night')}</span>` : ''}`;
    const arrow = '<span class="hd-sum-arrow" aria-label="to">→</span>';
    // the guests-per-room hover moved to a popup behind an info button after the dates (user, 2026-12-12)
    const info = !rooms.length ? '' : `<button type="button" class="hd-info" data-stay-info aria-label="Show the stay details" data-tooltip="Stay details">${fa('info-circle')}</button>`;
    return `<div class="hd2-kv-item sp-cell hd2-stay"><div class="sp-k">${label}</div><div class="sp-v">${esc(dMY(s.check_in)) || NA} ${arrow} ${esc(dMY(s.check_out)) || NA}${info}</div></div>`;
  }
  // Stay popup (user, 2026-12-12; was the Stay hover): each room's guests (child ages)
  function stayInfo() {
    const pl = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
    const count = gs => { const ch = gs.filter(g => g.type === 'Child'); return [pl(gs.length - ch.length, 'adult'), ch.length ? pl(ch.length, 'child').replace('childs', 'children') : ''].filter(Boolean).join(', ')
      + (ages => ages.length ? ` <span class="muted">(child age${ages.length > 1 ? 's' : ''} ${ages.map(g => esc(g.child_age)).join(', ')})</span>` : '')(ch.filter(g => g.child_age !== '' && g.child_age != null)); };
    // the hover's content only: the dates and nights are already on the Stay box
    const details = rooms.map((r, i) => [`Room ${i + 1}`, (r.guests || []).length ? count(r.guests) : '']);
    Modal.open({ tone: 'info', title: 'Stay', details, confirm: 'Got it', cancel: null });
  }
  // Client, as the All Booking list's Client column (user, 2026-12-10): grey "‹platform› › ‹client code›" (copy) over the
  // client name; the Platform / Client Code / Client Name hover moved to a popup behind an info button after the name (user, 2026-12-12)
  // Client (was in the Summary; moved to the Client Price card, user 2026-12-21): platform › code (copy) over the name + info button
  function clientCell() {
    const cl = RefData.clientOf(s.customer_id);
    const info = `<button type="button" class="hd-info" data-client-info aria-label="Show the client details" data-tooltip="Client details">${fa('info-circle')}</button>`;
    return `<div class="sp-cell sp-client"><div class="sp-k">${esc(s.platform || '—')}${cl ? `<span class="hd-sum-sep" aria-hidden="true">›</span><span>${esc(cl.code)}</span> ${COPY('client code', cl.code, true)}` : ''}</div><div class="sp-v"><span class="sp-cname blur-overflow">${cl ? esc(cl.name) : '—'}</span>${info}</div></div>`;
  }
  // Guest and Room Details contact popup (user, 2026-12-12; was the copy menu): every email and contact number, each with its copy
  const guestPhone = s.contact_mobile ? `${s.contact_dial || ''} ${s.contact_mobile}`.trim() : '';
  function guestContact() {
    Modal.open({ tone: 'info', title: 'Contact', details: [['Email', list(s.guest_email), true], ['Contact no', list(guestPhone), true]], confirm: 'Got it', cancel: null });
  }
  function clientInfo() {
    const cl = RefData.clientOf(s.customer_id);
    const t = v => esc(String(v ?? '').trim());
    // Type: B2B clients only; 'Agent Type' stands in where the client's type isn't known yet (user, 2026-12-27)
    const details = [['Platform', t(s.platform)], ...(s.platform === 'B2B' ? [['Type', t(cl?.type) || 'Agent Type']] : []), ['Client code', t(cl?.code), !!cl?.code], ['Client name', t(cl?.name), !!cl?.name]];
    Modal.open({ tone: 'info', title: 'Client', details, confirm: 'Got it', cancel: null });
  }

  /* ---------- Guest and Room Details (replaced the old Guest Details and Room Details cards; user 2026-12-11) ----------
     (No at-a-glance counts: the Summary covers that; user 2026-12-11): each room
     with its type, meal, price and guests (lead marked, nationality, adult or child with age); the booking's email and contact no last. */
  const grCard = (() => {
    const age = g => g.child_age !== '' && g.child_age != null ? `${esc(g.child_age)} yrs` : NA;
    // every value in the table is shown in full (it wraps)
    const full = v => String(v ?? '').trim() ? esc(v) : NA;
    const guest = g => {
      const n = [g.first_name, g.last_name].filter(Boolean).join(' '), kid = g.type === 'Child';
      return `<li class="gr-g"><i class="fas fa-${kid ? 'child' : 'user'} gr-gico" aria-hidden="true"></i><div class="gr-gname"><span class="gr-gn">${full(n)}</span>${g.is_lead ? '<span class="gr-lead">Lead</span>' : ''}</div>`
        + `<div class="gr-gmeta"><span class="gr-nat">${full(g.nationality)}</span><span class="gr-type">${kid ? `${age(g)} <span class="hd2-dot">·</span> Child` : orNA(g.type)}</span></div></li>`;
    };
    const room = (r, i) => `<div class="gr-room"><div class="gr-rh"><span class="gr-rno">Room ${i + 1}</span><div class="gr-rtype">${full(r.room_type)}</div><div class="gr-meal"><i class="fas fa-utensils" aria-hidden="true" data-tooltip="Meal"></i><span class="visually-hidden">Meal: </span><span>${full(r.meal || s.meal)}</span></div></div>`
      + `<ul class="gr-gl">${(r.guests || []).length ? r.guests.map(guest).join('') : `<li class="gr-g gr-none">${NA}</li>`}</ul><span class="gr-price" data-tooltip="Room price">${price(ps.portalCurrency, r._cust)}</span></div>`;
    // column names; with less width the meal shares the room type's column and the guest's type the nationality's, then both go under the guest's name
    const head = '<div class="gr-room gr-th"><div class="gr-rh"><span class="gr-rno">Room</span><span class="gr-rtype">Room Type<span class="gr-mid">, Meal</span></span><span class="gr-meal gr-wide">Meal</span></div><div class="gr-gl"><div class="gr-g"><span class="gr-gname">Guest</span><div class="gr-gmeta"><span class="gr-nat">Nationality<span class="gr-mid">, Type</span></span><span class="gr-type gr-wide">Type</span></div></div></div><span class="gr-price">Price</span></div>';
    const body = `<div class="gr-rooms">${rooms.length ? head + rooms.map(room).join('') : NA}</div>
      <div class="gr-room gr-contact"><div class="gr-rh"><span class="gr-rno">Contact</span></div><div class="gr-cbody">${crow('phone-alt', 'Contact No', contact('contact number', 'contact numbers', guestPhone, 'data-guest-contact'))}${crow('envelope', 'Email', contact('email', 'emails', s.guest_email, 'data-guest-contact'))}</div></div>`;
    return `<section class="sp-card gr-card" id="grCard"><div class="sp-h" data-toggle><h2>Guest and Room Details</h2><span class="arrow-btn" role="button" tabindex="0" aria-label="Collapse or expand" aria-expanded="true">${fa('chevron-down', 'arrow rotate')}</span></div><div class="sp-b">${body}</div></section>`;
  })();

  /* Supplier Details: removed (user, 2026-12-11); supplier name, reference and price are in Supplier and Price */

  /* ---------- Supplier and Price (new card, throwaway-concept style; user 2026-12-11) ----------
     Same data as Agent Rate & Financial Details (fixed by management), restyled. The two prices as every other
     amount on the page (1,837.44; user, 2026-12-16; live prints them raw); conversion rate and markup rule stay as they come. */
  const spBody = (() => {
    const same = ps.supplierCurrency === ps.portalCurrency, n = Number(ps.noOfRooms) || rooms.length || 1, flat = ps.markupType === 'Fixed';
    const rate = same ? 1 : Number(ps.conversionRate), rev = same ? 1 : Number(ps.reverseRate);
    const cell = (k, v, extra = '') => `<div class="sp-cell${extra}"><div class="sp-k">${k}</div><div class="sp-v">${v}</div></div>`;
    const mk = ps.markupRule === '' || ps.markupRule == null ? '-' : flat ? `${raw(ps.markupRule)} (F)${n > 1 ? ` × ${n}` : ''}` : `${raw(ps.markupRule)} %`;
    const ref = s.reference_no ? `<span class="blur-overflow cursor-pointer" data-tooltip="${esc(s.reference_no)}">${esc(s.reference_no)}</span>${COPY('supplier reference', s.reference_no, true)}` : NA;
    // fine print (rate lines, calculation line, flat-markup note) moved into the Client Price breakdown popup, opened from
    // the info button after "Client Price" (user, 2026-12-12)
    const info = ps.finalPrice === '' || ps.finalPrice == null ? '' : `<button type="button" class="hd-info" data-price-calc aria-label="Show how the client price is calculated" data-tooltip="Calculation breakdown">${fa('info-circle')}</button>`;
    /* split into two cards (user, 2026-12-21): Supplier Price = Supplier, Supplier Reference | Supplier Price;
       Client Price = Client | Supplier Price, Conversion Rate, Markup, Client Price */
    const supPrice = cell('Supplier Price', price(ps.supplierCurrency, ps.supplierPrice), ' sp-sprice');
    return {
      sup: `<div class="sp-flow sp-flow-sup"><div class="hf">${cell('Supplier', `<span class="sp-name blur-overflow cursor-pointer" data-tooltip="${esc(sup ? sup.name : ps.supplier || '')}">${sup ? esc(sup.name) : orNA(ps.supplier)}</span>`, ' sp-sup')}${cell('Supplier Reference', ref, ' sp-ref')}</div><div class="hf">${supPrice}</div></div>`,
      cli: `<div class="sp-flow sp-flow-6"><div class="hf">${clientCell()}</div><div class="hf">${supPrice}${cell('Conversion Rate', raw(rate))}${cell('Markup', mk, ' sp-mk')}${cell(`<span class="sp-klink">Client Price${info}</span>`, `${price(ps.portalCurrency, ps.finalPrice)}${payIcons()}`, ' sp-final')}</div></div>`,
    };
  })();
  const priceCard = (id, title, body) => `<section class="sp-card" id="${id}"><div class="sp-h" data-toggle><h2>${title}</h2><span class="arrow-btn" role="button" tabindex="0" aria-label="Collapse or expand" aria-expanded="true">${fa('chevron-down', 'arrow rotate')}</span></div><div class="sp-b">${body}</div></section>`;
  // side by side (user, 2026-12-21), as Remarks | Commission Remarks
  const spCard = `<div class="pr-pair"><div class="pr-pair-in">${priceCard('spCard', 'Supplier Price', spBody.sup)}${priceCard('cpriceCard', 'Client Price', spBody.cli)}</div></div>`;

  /* Agent Rate & Financial Details: removed (user, 2026-12-11); its data now lives in Supplier and Price */

  /* ---------- Contracting Comment & Special Requests, redesigned (user, 2026-12-12) ----------
     Same two values as the live card. The comment is the booking form's rich text (bold, italic, underline, lists) and
     keeps its formatting; a long one is cut by height (not by characters, which lost the formatting) with Show More /
     Show Less. Special Requests is plain text, its line breaks kept. Both always show, an empty one as Not Available */
  const tmp = document.createElement('div'); tmp.innerHTML = s.contracting_comment || '';
  tmp.querySelectorAll('script, style, iframe, object, embed, link, meta').forEach(x => x.remove());
  tmp.querySelectorAll('*').forEach(x => [...x.attributes].forEach(a => { if (/^on/i.test(a.name) || /^\s*javascript:/i.test(a.value)) x.removeAttribute(a.name); }));
  const cText = tmp.textContent.trim(), sText = String(s.special_request || '').trim();
  const ccCard = `<section class="sp-card cc-card" id="ccCard"><div class="sp-h" data-toggle><h2>Contracting Comment &amp; Special Requests</h2><span class="arrow-btn" role="button" tabindex="0" aria-label="Collapse or expand" aria-expanded="true">${fa('chevron-down', 'arrow rotate')}</span></div><div class="sp-b">
    <div class="cc-pair"><div class="cc-item"><div class="sp-k">Contracting Comment</div>${cText
      ? `<div class="cc-text cc-rich" id="hdComment">${tmp.innerHTML}</div><button type="button" class="cc-more" data-more aria-controls="hdComment" aria-expanded="false" hidden>Show More</button>`
      : `<div class="cc-text">${NA}</div>`}</div>
    <div class="cc-item"><div class="sp-k">Special Requests</div><div class="cc-text cc-plain">${sText ? esc(sText) : NA}</div></div></div>
  </div></section>`;

  /* old Cancellation Policies card (live look): removed (user, 2026-12-12); the redesigned card above replaces it */

  /* ---------- Cancellation Policies, redesigned (new card above Contracting Comment; user 2026-12-12) ----------
     Same data as the live card, kept as it comes: per scope (all rooms, or each room) the client policies and the
     supplier policies in two separate tables, one row per policy (user, 2026-12-12: never merge them into one timeline
     — client and supplier policies are separate lists and stay so). Fee 0 = Free. Essential information under the scope's title. */
  const cpCard = (() => {
    const when = v => `<span class="cp-when">${esc(dMY(v))} ${esc(time24(v))}</span>`;   // a range wraps between its dates, never inside one
    const fee = (p, cur) => Number(p.cancellationPrice) > 0 ? price(cur, p.cancellationPrice) : '<span class="cp-free">Free</span>';
    const tz = s.tz?.mode === 'UTC' && s.tz.hours !== '' ? `UTC ${s.tz.sign}${s.tz.hours}:${s.tz.mins || '00'}` : 'Local';
    // the period, worded as the live card words it: first = Until ‹to›, last = From ‹from›, others ‹from› – ‹to›
    const period = (p, i, n) => !p.fromDate && !p.toDate ? '-' : !p.fromDate ? `Until ${when(p.toDate)}` : !p.toDate ? `From ${when(p.fromDate)}`
      : i === 0 ? `Until ${when(p.toDate)}` : i === n - 1 ? `From ${when(p.fromDate)}` : `${when(p.fromDate)} <span class="hd2-dot">–</span> ${when(p.toDate)}`;
    const table = (who, L, cur) => `<div class="cp-side"><div class="cp-tbl"><table><thead><tr><th><span class="cp-who">${who}</span> <span class="cp-col">Date and time <span class="cp-tz">(${tz})</span></span></th><th class="cp-r">Fee</th></tr></thead><tbody>${
      (L || []).length ? L.map((p, i) => `<tr><td>${period(p, i, L.length)}</td><td class="cp-r">${fee(p, cur)}</td></tr>`).join('') : `<tr><td colspan="2">${NA}</td></tr>`}</tbody></table></div></div>`;
    const sets = s.onePolicy !== false ? [['All rooms', '', s.cancellation_all || {}]] : rooms.map((r, i) => [`Room ${i + 1}`, r.room_type, r.cancellation || {}]);
    const body = sets.map(([label, type, pol]) => `<div class="cp-set"><div class="cp-sh"><span class="gr-rno">${label}</span>${type ? `<div class="cp-rtype">${fit(type, 'hd2-fill')}</div>` : ''}</div>`
      + `${String(pol.essentialInformation || '').trim() ? `<div class="cp-info">${esc(pol.essentialInformation)}</div>` : ''}`
      + `<div class="cp-sides">${table('Client', pol.agent, ps.portalCurrency)}${table('Supplier', pol.supplier, ps.supplierCurrency)}</div></div>`).join('');
    return `<section class="sp-card cp-card" id="cpCard"><div class="sp-h" data-toggle><h2>Cancellation Policies</h2><span class="arrow-btn" role="button" tabindex="0" aria-label="Collapse or expand" aria-expanded="true">${fa('chevron-down', 'arrow rotate')}</span></div><div class="sp-b">${body}</div></section>`;
  })();
  /* ---------- Remarks (Back office only), redesigned (user, 2026-12-12) ----------
     Same data as the live card: the remark log plus the booking form's remark (one remark by the booking's creator at
     its creation time), newest first. The box to add one is always there (Add enabled once something is typed); the
     list shows the latest 2, Show all (n) for the rest. Each remark: staff name, their email under it, the full text
     (line breaks kept, never cut) and the date "07-Dec-2026 19:40". Prototype: Add puts the remark on top of the list
     by Super Admin, now, and keeps it */
  const userEmail = name => RefData.users?.find(u => u.name === name)?.email || '';
  // the remarks list as the API returns it (prototype: read from the saved booking), newest first
  const fetchRemarks = () => [...(b.remarksLog || []), ...(String(s.remarks || '').trim() ? [{ staff: b.createdBy, at: b.createdAt, text: s.remarks }] : [])]
    .sort((p, q) => atKey(q.at).localeCompare(atKey(p.at)));
  // sortable "YYYY-MM-DDTHH:MM" from a string or a Date (saved data returns Dates)
  function atKey(v) { const p = parts(v); return p ? `${p.y}-${String(MONTHS.indexOf(p.mo) + 1).padStart(2, '0')}-${p.d}T${p.h}:${p.mi}` : ''; }
  const remarks = fetchRemarks();
  const RM_SHOWN = 2;
  // one remark (user, 2026-12-12): "name · email · date time" on one line, the remark below it at full width
  const rmItem = (r, i) => {
    // the "·" before each part is CSS (.rm-parts > ::before), hidden at a line's start when the line wraps
    const at = osDate(r.at);
    const meta = [`<span class="rm-name">${orNA(r.staff)}</span>`, userEmail(r.staff) ? `<span class="rm-mail">${esc(userEmail(r.staff))}</span>` : '', at ? `<span class="rm-at">${esc(at)}</span>` : ''].join('');
    // feed look (user, 2026-12-12: "make it look good"): the writer's initials in a circle, then the line and the remark
    const ini = String(r.staff || '').trim().split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('') || '?';
    return `<li class="rm-item"${i >= RM_SHOWN ? ' data-rm-extra hidden' : ''}><span class="rm-ava" aria-hidden="true">${esc(ini)}</span><div class="rm-body"><div class="rm-meta"><div class="rm-parts">${meta}</div></div><div class="rm-text">${esc(String(r.text).trim())}</div></div></li>`;
  };
  const rmCard = `<section class="sp-card rm-card" id="rmCard"><div class="sp-h" data-toggle><h2>Remarks (Back office only)</h2><span class="arrow-btn" role="button" tabindex="0" aria-label="Collapse or expand" aria-expanded="true">${fa('chevron-down', 'arrow rotate')}</span></div><div class="sp-b">
    <div class="rm-new"><textarea id="hdRemark" rows="1" placeholder="Add remark here..." aria-label="New remark" class="form-control edit-input edit-textarea"></textarea><button type="button" class="btn btn-primary nz-button" id="hdRemarkAdd" disabled> Add </button></div>
    <ol class="rm-list" id="hdRemarks"${remarks.length ? '' : ' hidden'}>${remarks.map(rmItem).join('')}</ol>
    <button type="button" class="cc-more" id="hdRemarksMore" aria-controls="hdRemarks" aria-expanded="false"${remarks.length > RM_SHOWN ? '' : ' hidden'}>Show all (${remarks.length})</button>
  </div></section>`;
  /* ---------- Commission Remarks (Back office only) (user, 2026-12-12) ----------
     One per booking, never more: the commission amount (client currency), as the booking form saves it. None yet: an
     Amount box with Add. Set: shown like a remark (who · email · when, then the amount) with Edit, which turns it back
     into the box with Save / Cancel. Can't be more than the total markup (client total − converted price). Add / Save:
     saved to the backend first, then fetched again from the API and shown as returned (as Remarks). */
  const PCUR = ps.portalCurrency;
  const markupMax = ps.finalPrice !== '' && ps.finalPrice != null && ps.convertedPrice !== '' && ps.convertedPrice != null
    ? Math.max(0, Math.round((Number(ps.finalPrice) - Number(ps.convertedPrice)) * 100) / 100) : null;
  // as the API returns it (prototype: an edit made here, else the amount the booking form saved, by its creator)
  const fetchCommission = () => b.commission ? { ...b.commission }
    : String(s.commission_amount ?? '').trim() !== '' ? { amount: s.commission_amount, staff: b.createdBy, at: b.createdAt } : null;
  const cmView = c => `<div class="rm-list cm-box"><div class="rm-item"><span class="rm-ava" aria-hidden="true">${esc(String(c.staff || '').trim().split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('') || '?')}</span><div class="rm-body"><div class="rm-meta"><div class="rm-parts"><span class="rm-name">${orNA(c.staff)}</span>${userEmail(c.staff) ? `<span class="rm-mail">${esc(userEmail(c.staff))}</span>` : ''}${osDate(c.at) ? `<span class="rm-at">${esc(osDate(c.at))}</span>` : ''}</div></div>`
    + `<div class="cm-line"><span class="cm-amt">${price(PCUR, c.amount)}</span><button type="button" class="cc-more cm-edit" data-cm-edit>${fa('pen')} Edit</button></div></div></div></div>`;
  // the amount box (user, 2026-12-12: "design properly"): a framed row like the Remarks box: "Commission amount" with the
  // limit under it on the left (the limit line turns into the error when too much), the amount and Add / Save (+ Cancel) on the right
  const cmLimit = markupMax != null ? `Up to ${esc(PCUR)} ${num2(markupMax)} (total markup)` : '';
  const cmForm = c => `<div class="cm-frame"><label class="cm-label" for="cmAmount"><span class="cm-title">Commission amount</span><span class="cm-msg" id="cmMsg" aria-live="polite">${cmLimit}</span></label>`
    + `<div class="cm-form"><div class="cm-ig"><span class="cm-pre">${esc(PCUR)}</span><input type="text" inputmode="decimal" id="cmAmount" placeholder="0.00" autocomplete="off" value="${c ? esc(num2(c.amount).replace(/,/g, '')) : ''}"></div>`
    + `${c ? '<button type="button" class="cm-cancel" id="cmCancel">Cancel</button>' : ''}<button type="button" class="btn btn-primary nz-button" id="cmSave" disabled>${c ? 'Save' : 'Add'}</button></div></div>`;
  const cmCard = `<section class="sp-card rm-card cm-card" id="cmCard"><div class="sp-h" data-toggle><h2>Commission Remarks (Back office only)</h2><span class="arrow-btn" role="button" tabindex="0" aria-label="Collapse or expand" aria-expanded="true">${fa('chevron-down', 'arrow rotate')}</span></div><div class="sp-b" id="cmBody">${(c => c ? cmView(c) : cmForm(null))(fetchCommission())}</div></section>`;
  /* ---------- Other Section: Booking Failure Reason (when set) · Booking Cancellation Details (Cancelled only) · Transactions ---------- */
  const paid = Bookings.paidOf(b), refund = Bookings.refundOf(b) ?? 0, final = Number(ps.finalPrice), cur = ps.portalCurrency;
  // when the booking was cancelled / failed: its last save, else a day after it was booked (never in the future)
  const endedAt = (() => {
    if (b.updatedAt) return b.updatedAt;
    const d = new Date(String(s.booking_date).slice(0, 16)); d.setDate(d.getDate() + 1); d.setHours(13, 59);
    return iso(d > new Date() ? new Date() : d);
  })();
  /* Other Section, redesigned (user, 2026-12-12): one card, its parts one below the other (no card inside the card); the
     card itself collapses. Each part collapses too and starts closed (user, 2026-12-13). Same values as before */
  const m = price;
  const part = (key, title, body) => `<div class="os2-part" data-os="${key}"><div class="os2-h" data-toggle><h3>${title}</h3><span class="arrow-btn" role="button" tabindex="0" aria-label="Collapse or expand" aria-expanded="false">${fa('chevron-down', 'arrow')}</span></div><div class="os2-b" hidden>${body}</div></div>`;
  const kv = (k, v, cls = '') => `<div class="hd2-kv-item${cls}"><div class="sp-k">${k}</div><div class="sp-v">${v}</div></div>`;

  // Booking Cancellation Details. Manual bookings are cancelled only through a cancellation request → force cancel
  // (user, 2026-12-10); online ones here through a quotation
  const cancelBlock = () => {
    const share = paid > 0 ? (paid - refund) / paid : 0, supCharge = Math.round(ps.supplierPrice * share * 100) / 100, supRefund = ps.supplierPrice - supCharge;
    const by = manual ? 'Cancellation Request (Admin)' : b.id % 2 ? 'Agent (Quotation)' : 'Admin (Quotation)';
    // a summary: its lines, then the result on a tinted last row
    // a null line is a blank row, shown only side by side: the Supplier table has nothing across from the Client's Total
    // Paid / Total Unpaid, so its charge and refund rows line up with the Client's and both tables end level (user, 2026-12-13)
    const sum = (title, lines, total) => `<div class="cp-tbl os2-sum"><table><thead><tr><th colspan="2">${title}</th></tr></thead><tbody>${
      lines.map(l => !l ? '<tr class="os2-gap" aria-hidden="true"><td colspan="2">&nbsp;</td></tr>' : `<tr><td>${l[0]}</td><td class="cp-r${l[2] ? ' ' + l[2] : ''}">${l[1]}</td></tr>`).join('')}<tr class="os2-total"><td>${total[0]}</td><td class="cp-r">${total[1]}</td></tr></tbody></table></div>`;
    // the facts in one framed box like Supplier and Price / Hotel Details (user, 2026-12-13: "redesign, they don't look
    // good"). Cancel and refund happen at the same time, so one time box for both. Each box is laid out by the length its
    // value is known to have (user, 2026-12-13): times, Markup Amount and Offset Time are short and fixed; Refund Processed
    // By is "System" online but an admin's name + email manual (own full row); Remarks is always the last full row
    const cell = (area, k, v) => `<div class="sp-cell os2-cell os2-${area}"><div class="sp-k">${k}</div><div class="sp-v">${v}</div></div>`;
    const procBy = manual ? `Admin (${userEmail(b.createdBy) || 'ops@mynztrip.com'}, ${b.createdBy || 'Ops Team'})` : 'System';
    return part('cancel', 'Booking Cancellation Details', `
      <div class="os2-facts${manual ? ' is-manual' : ''}">${cell('t', 'Cancellation &amp; Refund Time', osDate(endedAt))}${manual ? cell('mr', 'Manual Request Time', osDate(endedAt)) : ''}${cell('mk', 'Markup Amount', m(cur, ps.markupAmount))}${cell('of', 'Offset Time', '-24 H')}${cell('ib', 'Cancellation Initiated By', by)}${cell('pb', 'Refund Processed By', `<span class="hd2-fill blur-overflow cursor-pointer" data-tooltip="${esc(procBy)}">${esc(procBy)}</span>`)}${cell('rm', 'Remarks', manual ? 'Cancelled on the supplier portal (force cancel).' : 'Refund processed as per supplier cancellation quotation.')}</div>
      <div class="os2-sums">${sum('Supplier', [['Total Price', m(ps.supplierCurrency, ps.supplierPrice)], null, null, ['NRF / Cancellation Charge', `− ${m(ps.supplierCurrency, supCharge)}`, 'os-c-red']], ['Net Refund', m(ps.supplierCurrency, supRefund)])}
        ${sum('Client', [['Total Price', m(cur, final)], ['Total Paid', m(cur, paid)], ['Total Unpaid', m(cur, Math.max(0, final - paid)), 'os-c-amber'], ['NRF / Cancellation Charge', `− ${m(cur, paid - refund)}`, 'os-c-red']], ['Net Refund', m(cur, refund)])}</div>`);
  };

  // Transactions: the client's wallet postings for this booking. Live posts a refund as a full credit and a charge as its
  // own debit. Types: Hold (payment for a booking), Visa (part-payment), Reconfirm, Refund, Cancellation Charge.
  // Nothing refunded (non-refundable, e.g. a cancelled visa booking) → nothing posted: non-refundable is not a ledger
  // entry (user, 2026-12-13); the payment simply stays taken
  const txnBlock = () => {
    const rows = []; let bal = 20000 + (b.id * 3571) % 30000;
    const post = (pre, type, at, debit, credit) => { const before = bal; bal = Math.round((bal - debit + credit) * 100) / 100; rows.push({ id: `${pre}${String(6000 + b.id * 7 + rows.length).padStart(8, '0')}`, type, at, debit, credit, before, after: bal }); };
    if (paid > 0) post('INV', visa ? 'Visa' : st === 'RE CONFIRMED' ? 'Reconfirm' : 'Hold', s.booking_date, paid, 0);
    if (['CANCELLED', 'FAILED'].includes(st) && paid > 0 && refund > 0) {
      post('OR', 'Refund', endedAt, 0, paid);
      if (paid - refund > 0) post('INV', 'Cancellation Charge', endedAt, Math.round((paid - refund) * 100) / 100, 0);
    }
    const d = rows.reduce((t, r) => t + r.debit, 0), c = rows.reduce((t, r) => t + r.credit, 0), net = Math.round((c - d) * 100) / 100;
    const body = !rows.length ? '<p class="os2-empty">No transactions found</p>'
      : `<div class="cp-tbl os2-txn"><table><thead><tr><th>Transaction ID</th><th>Transaction Date</th><th>Type</th><th class="cp-r">Debit</th><th class="cp-r">Credit</th><th class="cp-r">Balance Before</th><th class="cp-r">Balance After</th></tr></thead><tbody>${
        rows.map(r => `<tr><td class="os2-id"><span>${r.id}</span>${COPY('transaction ID', r.id, true)}</td><td class="os2-nw os2-at">${dMY(r.at)} ${time24(r.at)}</td><td class="os2-type"><span class="os-type-pill">${r.type}</span></td><td class="cp-r" data-l="Debit">${r.debit ? m(cur, r.debit) : '—'}</td><td class="cp-r${r.credit ? ' os-c-green' : ''}" data-l="Credit">${r.credit ? m(cur, r.credit) : '—'}</td><td class="cp-r os2-bal" data-l="Balance Before">${m(cur, r.before)}</td><td class="cp-r os2-bal" data-l="Balance After">${m(cur, r.after)}</td></tr>`).join('')}</tbody>
        <tfoot><tr><td colspan="3" class="os2-ft">Total</td><td class="cp-r" data-l="Debit">${m(cur, d)}</td><td class="cp-r" data-l="Credit">${m(cur, c)}</td><td colspan="2"></td></tr><tr class="os2-total"><td colspan="3" class="os2-ft">Net Amount</td><td colspan="2" class="cp-r os2-net">${net < 0 ? '− ' : ''}${m(cur, Math.abs(net))}</td><td colspan="2"></td></tr></tfoot></table></div>`;
    return part('txn', 'Transactions', body);
  };

  // Booking Failure Reason: live shows it only when failed_reason is set — every failed sample has one (sample texts)
  const REASONS = ['Supplier returned: room no longer available at this rate.', 'Supplier timeout: no booking confirmation within 120 seconds.', 'Supplier returned: price changed (rate mismatch).'];
  const failReason = st === 'FAILED' ? (s.failed_reason || REASONS[b.id % REASONS.length]) : '';
  const failBlock = () => part('fail', 'Booking Failure Reason', `<p class="os2-fail">${fa('exclamation-circle')}<span>${esc(failReason)}</span></p>`);
  // Walk in Sales Amount: bookings of in-house B2B clients only, every status. A title row with the amount, nothing to open (user, 2026-12-27)
  const inHouse = Bookings.isInHouse(b);
  const walkInBlock = () => `<div class="os2-part" data-os="walkin"><div class="os2-h os2-flat"><h3>Walk in Sales Amount</h3><span class="os2-amt">${b.walkInSales != null ? m(cur, b.walkInSales) : NA}</span></div></div>`;
  const osCard = `<section class="sp-card os2-card" id="osCard"><div class="sp-h" data-toggle><h2>Other Section</h2><span class="arrow-btn" role="button" tabindex="0" aria-label="Collapse or expand" aria-expanded="true">${fa('chevron-down', 'arrow rotate')}</span></div><div class="sp-b">${failReason ? failBlock() : ''}${st === 'CANCELLED' ? cancelBlock() : ''}${inHouse ? walkInBlock() : ''}${txnBlock()}</div></section>`;
  /* ---------- the page (live structure) ---------- */
  $('#hdPage').innerHTML = `<section class="bg-custom-color"><div class="m-3 p-3 bg-white rounded-3">
    <div class="title-row">
      <h6><span class="cursor-pointer" role="button" tabindex="0" id="hdBack" aria-label="Back">${fa('arrow-left')}</span> Booking Details </h6>
      <div class="hd-actions" id="hdActions">${ACTIONS}</div>
    </div>
    <!-- layout (user, 2026-12-12): every card full width, one below the other -->
    <div class="content row"><div class="col-12 hd-stack">
      ${hd2Card}
      ${grCard}
      ${spCard}
      ${cpCard}
      ${ccCard}
      <div class="rm-pair"><div class="rm-pair-in">
      ${rmCard}
      ${cmCard}
      </div></div>
    </div></div>
    <div class="row"><div class="col-12">${osCard}</div></div>
  </div></section>`;

  /* ---------- behaviour (display only) ---------- */
  const page = $('#hdPage');
  // Show More only when the comment is taller than its cut (rechecked as the card's width changes)
  const ccText = $('#hdComment');
  if (ccText && window.ResizeObserver) new ResizeObserver(() => {
    if (ccText.classList.contains('open') || !ccText.offsetParent) return;
    ccText.nextElementSibling.hidden = ccText.scrollHeight <= ccText.clientHeight + 1;
    ccText.classList.toggle('cut', !ccText.nextElementSibling.hidden);
  }).observe(ccText);
  /* header popup (Actions): a native modal dialog, so focus stays inside, Escape closes it and focus goes
     back to its button; a click outside closes it. It opens and closes with a short animation; phones (DRAWER): the portal's side drawer, from the right */
  const toggleSub = (b, open) => { b.setAttribute('aria-expanded', String(open)); b.nextElementSibling.inert = !open; };
  const closeSubs = (d, but) => d.querySelectorAll('[data-sub][aria-expanded="true"]').forEach(b => { if (b !== but) toggleSub(b, false); });
  const DRAWER = matchMedia('(max-width: 639px)');
  const closeMenus = () => page.querySelectorAll('.hd-pop[open]:not(.is-closing)').forEach(d => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { d.close(); return; }
    d.classList.add('is-closing'); setTimeout(() => d.close(), DRAWER.matches ? 250 : 180);
  });
  const openPop = btn => {
    const d = btn.nextElementSibling;
    d.style.top = d.style.left = d.style.maxHeight = '';
    d.showModal(); btn.setAttribute('aria-expanded', 'true');
    if (!DRAWER.matches) { const r = btn.getBoundingClientRect(); d.style.top = `${r.bottom + 4}px`; d.style.maxHeight = `${innerHeight - r.bottom - 12}px`; d.style.left = `${Math.max(8, r.right - d.offsetWidth)}px`; }
    d.querySelector('.hd-mb').focus({ preventScroll: true });
  };
  const activate = e => {
    if (e.target.closest('#hdBack')) { location.href = back; return; }
    const cp = e.target.closest('[data-copy]');
    if (cp) {
      navigator.clipboard?.writeText(cp.dataset.copy)?.catch(() => {}); toast(cp.dataset.copied || `${cp.dataset.copy} copied`);
      // inline copy blink, as the All Booking list (user, 2026-12-11): the copied value blinks once (1s) — in the redesigned
      // sections only (Summary, Supplier and Price, Hotel Details redesign).
      if (cp.closest('#spCard, #cpriceCard, #hotelCardNew, #grCard, #cpCard, #osCard')) {
        const prev = cp.previousElementSibling, next = cp.nextElementSibling;   // Booking ID: the button comes first
        blink(cp.matches('.hd-hcn') ? cp : next && next.matches('.hd2-bid') ? next : prev && !prev.classList.contains('hd-sum-sep') ? prev : cp.parentElement);
      }
      return;
    }
    const pb = e.target.closest('[data-pop]');
    if (pb) { openPop(pb); return; }
    const sb = e.target.closest('[data-sub]');
    if (sb) { closeSubs(sb.closest('.hd-pop'), sb); toggleSub(sb, sb.getAttribute('aria-expanded') !== 'true'); return; }
    if (e.target.closest('[data-pop-close]') || e.target.matches('.hd-pop')) { closeMenus(); return; }   // × or outside (the backdrop is the dialog itself)
    const rf = e.target.closest('[data-refresh]');
    if (rf) {   // the icon turns while refreshing; clicks during that are ignored
      if (rf.getAttribute('aria-busy') === 'true') return;
      rf.setAttribute('aria-busy', 'true');
      setTimeout(() => { rf.removeAttribute('aria-busy'); toast('Refresh — not part of this prototype yet'); }, 900);
      return;
    }
    const a = e.target.closest('[data-act]');
    // live downloads the PDF; here it opens in a new tab (user, 2026-12-27)
    if (a?.dataset.act === 'Invoice') { closeMenus(); window.open(`booking-invoice.html?id=${encodeURIComponent(b.txn)}`, '_blank', 'noopener'); return; }
    if (a) { closeMenus(); toast(`${a.dataset.act} — not part of this prototype yet`); return; }
    if (e.target.closest('[data-price-calc]')) { priceBreakdown(); return; }
    if (e.target.closest('[data-client-info]')) { clientInfo(); return; }
    if (e.target.closest('[data-stay-info]')) { stayInfo(); return; }
    if (e.target.closest('[data-hotel-info]')) { hotelInfo(); return; }
    if (e.target.closest('[data-guest-contact]')) { guestContact(); return; }
    const more = e.target.closest('[data-more]');
    if (more) { const open = more.getAttribute('aria-expanded') !== 'true'; $('#hdComment').classList.toggle('open', open); more.setAttribute('aria-expanded', String(open)); more.textContent = open ? 'Show Less' : 'Show More'; return; }
    const os = e.target.closest('.os-block-title');
    if (os) {
      const open = os.getAttribute('aria-expanded') !== 'true';
      os.setAttribute('aria-expanded', String(open)); os.nextElementSibling.hidden = !open;
      os.querySelector('.os-chev').classList.toggle('rotate', open);
      const hint = os.querySelector('.os-collapsed-hint'); if (hint) hint.hidden = open;   // the summary shows only while closed
      return;
    }
    const h = e.target.closest('[data-toggle]');
    if (h) {
      const body = h.nextElementSibling, open = body.hidden;
      body.hidden = !open; h.querySelector('.arrow').classList.toggle('rotate', open); h.querySelector('.arrow-btn').setAttribute('aria-expanded', String(open));
    }
  };
  function blink(el) {
    if (!el) return;
    el.classList.remove('hd-copied'); void el.offsetWidth; el.classList.add('hd-copied');
    el.addEventListener('animationend', () => el.classList.remove('hd-copied'), { once: true });
  }
  page.addEventListener('click', activate);
  page.querySelectorAll('.hd-pop').forEach(d => {
    d.addEventListener('cancel', e => { e.preventDefault(); closeMenus(); });   // Escape
    d.addEventListener('close', () => { d.classList.remove('is-closing'); closeSubs(d); const t = d.previousElementSibling; t.setAttribute('aria-expanded', 'false'); t.focus({ preventScroll: true }); });
    d.addEventListener('keydown', e => {   // ↑ ↓ move between the actions
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      e.preventDefault();
      const L = [...d.querySelectorAll('.hd-mb, .hd-sb')].filter(x => !x.closest('[inert]')), i = L.indexOf(document.activeElement);
      L[(i + (e.key === 'ArrowDown' ? 1 : -1) + L.length) % L.length].focus();
    });
  });
  page.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role="button"]')) { e.preventDefault(); activate(e); }
  });
  let vw = innerWidth;
  window.addEventListener('resize', () => { if (innerWidth !== vw) { vw = innerWidth; closeMenus(); } });   // width only: a phone's address bar changes the height
  document.querySelector('.shell-main')?.addEventListener('scroll', () => { if (!DRAWER.matches) closeMenus(); }, { passive: true });
  /* Remarks: Add · Show all (n) / Show less. Add (user, 2026-12-12: as the backend works): the remark is first saved to
     the backend; once saved, the list is fetched again from the API and shown as it comes back (the new remark is on top
     because the list is newest first; its name and time are the server's). While saving: the box and Add are locked and
     Add shows "Adding…". While the list loads: the list is dimmed. Save fails: the text stays in the box, error toast.
     Fetch fails: the old list stays, error toast. Prototype: both calls are simulated with a short delay. */
  const ta = $('#hdRemark'), rmAdd = $('#hdRemarkAdd'), rmList = $('#hdRemarks'), rmMore = $('#hdRemarksMore');
  const rmBusy = on => { ta.disabled = on; rmAdd.disabled = on || !ta.value.trim(); rmAdd.innerHTML = on ? `${fa('circle-notch', 'fa-spin')} Adding…` : ' Add '; };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  // the box grows with the text: CSS field-sizing does it; browsers without it get the height set here
  const rmGrow = CSS.supports('field-sizing', 'content') ? () => {} : () => { ta.style.height = 'auto'; ta.style.height = `${ta.scrollHeight + 2}px`; };
  ta.addEventListener('input', () => { rmAdd.disabled = !ta.value.trim(); rmGrow(); });
  const rmMoreSync = () => {
    const extra = rmList.querySelectorAll('[data-rm-extra]'), open = rmMore.getAttribute('aria-expanded') === 'true';
    extra.forEach(li => { li.hidden = !open; });
    rmMore.hidden = !extra.length; rmMore.textContent = open ? 'Show less' : `Show all (${rmList.children.length})`;
  };
  rmMore.addEventListener('click', () => { rmMore.setAttribute('aria-expanded', String(rmMore.getAttribute('aria-expanded') !== 'true')); rmMoreSync(); });
  rmAdd.addEventListener('click', async () => {
    const text = ta.value.trim(); if (!text) return;
    // 1. save to the backend (prototype: the server stamps the writer and the time)
    rmBusy(true);
    await wait(700);
    const d = new Date(), r = { staff: 'Super Admin', at: new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16), text, added: true };
    b.remarksLog = [...(b.remarksLog || []), r]; Bookings.upsert(b);
    ta.value = ''; rmGrow(); rmBusy(false); toast('Remark added');
    // 2. fetch the list again and show it as returned
    rmList.setAttribute('aria-busy', 'true'); rmList.classList.add('rm-loading');
    await wait(500);
    const list = fetchRemarks();
    rmList.innerHTML = list.map(rmItem).join(''); rmList.hidden = !list.length;
    rmList.removeAttribute('aria-busy'); rmList.classList.remove('rm-loading');
    rmMoreSync(); blink(rmList.children[list.indexOf(list.find(x => x.added && x.text === r.text && atKey(x.at) === atKey(r.at)))] || null);   // the new remark blinks
  });
  // Commission Remarks: one amount; Add when none, Edit → Save / Cancel when set; save to the backend, then fetch again
  const cmBody = $('#cmBody');
  const cmWire = () => {
    const inp = $('#cmAmount'); if (!inp) return;
    const save = $('#cmSave'), msg = $('#cmMsg'), wrap = inp.closest('.cm-ig'), cur = fetchCommission();
    const check = () => {
      inp.value = inp.value.replace(/[^\d.]/g, '').replace(/(\..*)\./g, '$1').replace(/^(\d*\.\d{0,2}).*$/, '$1');   // numbers, one dot, 2 decimals
      const v = inp.value, over = v !== '' && markupMax != null && Math.round(Number(v) * 100) / 100 > markupMax;
      msg.innerHTML = over ? `Can't be more than the total markup: ${esc(PCUR)} ${num2(markupMax)}.` : cmLimit;
      wrap.classList.toggle('is-invalid', over); msg.classList.toggle('is-error', over);
      save.disabled = v === '' || v === '.' || over || (cur && Number(v) === Number(cur.amount));   // nothing typed, too much, or unchanged
    };
    inp.addEventListener('input', check);
    inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !save.disabled) save.click(); if (e.key === 'Escape') $('#cmCancel')?.click(); });
    save.addEventListener('click', async () => {
      const amount = (Math.round(Number(inp.value) * 100) / 100).toFixed(2), label = save.textContent;
      // 1. save to the backend (prototype: the server stamps who and when)
      inp.disabled = true; save.disabled = true; save.innerHTML = `${fa('circle-notch', 'fa-spin')} Saving…`; $('#cmCancel')?.setAttribute('disabled', '');
      await wait(700);
      const d = new Date();
      b.commission = { amount, staff: 'Super Admin', at: new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16) }; Bookings.upsert(b);
      toast(label.trim() === 'Add' ? 'Commission added' : 'Commission updated');
      // 2. fetch it again and show it as returned
      cmBody.classList.add('rm-loading'); cmBody.setAttribute('aria-busy', 'true');
      await wait(500);
      const c = fetchCommission();
      cmBody.innerHTML = c ? cmView(c) : cmForm(null); cmBody.classList.remove('rm-loading'); cmBody.removeAttribute('aria-busy');
      cmWire(); blink(cmBody.querySelector('.rm-item'));
    });
    $('#cmCancel')?.addEventListener('click', () => { cmBody.innerHTML = cmView(cur); cmBody.querySelector('[data-cm-edit]').focus(); });
    check();
  };
  cmBody.addEventListener('click', e => {
    if (!e.target.closest('[data-cm-edit]')) return;
    cmBody.innerHTML = cmForm(fetchCommission()); cmWire();
    const inp = $('#cmAmount'); inp.focus(); inp.select();
  });
  cmWire();
  // a long value (hotel name, address, summary client name) fades out on the right (live's blur-overflow), never "…"
  // (user, 2026-12-11); re-checked when its width changes, since the summary changes layout with the screen
  // the fade blends into whatever is behind the value (white cards, grey guest tables)
  const behind = e => { for (; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; if (c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent') return c; } return '#fff'; };
  const markCut = v => { const cut = v.scrollWidth > v.clientWidth + 1; v.classList.toggle('is-cut', cut); if (cut) v.style.setProperty('--fade-bg', behind(v)); };
  const cutRO = new ResizeObserver(es => es.forEach(e => markCut(e.target)));
  page.querySelectorAll('.blur-overflow, .overflow-text').forEach(v => { markCut(v); cutRO.observe(v); });
})();

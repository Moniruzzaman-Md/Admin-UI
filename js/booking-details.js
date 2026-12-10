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
  const parts = v => { const m = String(v || '').match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/); return m && { y: m[1], mo: MONTHS[+m[2] - 1], d: m[3], h: m[4] ?? '00', mi: m[5] ?? '00' }; };
  const t12 = p => `${String(+p.h % 12 || 12).padStart(2, '0')}:${p.mi} ${+p.h < 12 ? 'AM' : 'PM'}`;
  const dMY = v => { const p = parts(v); return p ? `${p.d} ${p.mo}, ${p.y}` : ''; };                 // 07 Dec, 2026
  const time = v => { const p = parts(v); return p ? t12(p) : ''; };                                  // 12:00 AM
  const polDate = v => { const p = parts(v); return p ? `${p.mo} ${p.d}, ${p.y}, ${p.h}:${p.mi}` : ''; };   // Dec 29, 2026, 23:59
  const remDate = v => { const p = parts(v); return p ? `${p.d}-${p.mo}-${p.y} ${t12(p)}` : ''; };          // 07-Dec-2026 07:40 PM
  const osDate = v => { const p = parts(v); return p ? `${p.d} ${p.mo}, ${p.y} · ${t12(p)}` : ''; };      // 08 Dec, 2026 · 01:59 PM
  const num2 = v => Number(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const raw = v => String(Number(v));                                   // live prints these numbers as they come (300, 0.3, 120)
  const osMoney = (cur, v) => `<span class="os-cur">${esc(cur)}</span>${num2(v)}`;
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  const NA = 'N/A';
  const orNA = v => (String(v ?? '').trim() ? esc(v) : NA);
  const fa = (name, cls = '') => `<i class="fas fa-${name}${cls ? ' ' + cls : ''}" aria-hidden="true"></i>`;
  const COPY = (what, val, grey) => `<span class="icon-copy" role="button" tabindex="0" data-copy="${esc(val)}" data-tooltip="Copy ${what}" aria-label="Copy ${what}"><img src="assets/icon/copy.svg" alt="copy"${grey ? ' style="filter: brightness(0) saturate(100%) invert(68%) sepia(0%) saturate(0%) hue-rotate(0deg) brightness(95%) contrast(90%);"' : ''}></span>`;
  const row = (label, value, opts = {}) => `<p class="info-row"><span class="label">${label}</span><span class="value${opts.fit ? ' cursor-pointer blur-overflow' : ''}"${opts.style ? ` style="${opts.style}"` : ''}${opts.fit ? ` data-tooltip="${esc(opts.fit)}"` : ''}> ${value} </span></p>`;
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
      const key = [x.state.status, Bookings.isManual(x), x.state.status === 'CONFIRMED' && Bookings.isVisa(x)].join('|');
      if (!seen.has(key) || (b && x.txn === b.txn)) seen.set(key, x);
    });
    const opts = [...seen.values()].sort((p, q) => order.indexOf(p.state.status) - order.indexOf(q.state.status) || Bookings.isManual(q) - Bookings.isManual(p)).map(x => {
      const s = x.state, shown = s.status === 'CANCELLATION IN PROGRESS' ? ` (shown as ${Bookings.statusOf(s)[0]})` : '';
      const tags = [Bookings.isManual(x) ? 'manual' : 'online', s.status === 'CONFIRMED' && Bookings.isVisa(x) ? 'visa' : ''].filter(Boolean).join(', ');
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
     Refresh always · Download ▾ Reconfirmed · Invoice Reconfirmed, or Confirmed visa · Modify manual and not failed /
     cancelled / being cancelled · Reconfirm Confirmed, not visa · History ▾ always · Cancel Booking (Confirmed,
     Reconfirmed) / Show Quotation (Cancellation in progress) · Force Cancel (Requested for cancel, Force cancel) ·
     Add HCN / Update HCN every status but Cancelled */
  const NO_MODIFY = ['FAILED', 'CANCELLED', 'REQUESTED FOR CANCEL', 'FORCE CANCEL', 'CANCELLATION IN PROGRESS'];
  const b2bAgent = s.platform === 'B2B';   // live: platform B2B and agent_type ≠ 1 (every prototype client is a B2B agent)
  const cancelIcon = `<span class="bookmark-remove-btn">${fa('bookmark')}${fa('times', 'overlay-x')}</span>`;
  const menu = (toggleCls, icon, label, items, itemCls) => `<div class="dropdown"><button type="button" class="dropdown-toggle ${toggleCls} d-flex align-items-center gap-2" aria-expanded="false" data-menu>${fa(icon)}<span>${label}</span></button>
    <div class="dropdown-menu${toggleCls === 'success-btn' ? ' shadow-sm' : ''}" role="menu">${items.map(t => `<button type="button" role="menuitem" class="dropdown-item ${itemCls} text-secondary dropdown-item-custom" data-act="${label}: ${esc(t)}">${fa(icon)}${itemCls ? `<span>${esc(t)}</span>` : ` ${esc(t)} `}</button>`).join('')}</div></div>`;
  const BUTTONS = [
    [true, `<button type="button" class="custom-btn" data-act="Refresh" data-tooltip="Refresh" aria-label="Refresh"><span>${fa('sync')}</span></button>`],
    [st === 'RE CONFIRMED', menu('success-btn', 'download', 'Download',
      b2bAgent ? ['Agent (No Price)', 'Agent (With Price)', 'In-House (No Price)', 'In-House (With Price)'] : ['No Price', 'With Price'], 'd-flex align-items-center gap-2')],
    [st === 'RE CONFIRMED' || (st === 'CONFIRMED' && visa), `<button type="button" class="custom-btn d-flex align-items-center gap-2" data-act="Invoice">${fa('download')}<span>Invoice</span></button>`],
    [manual && !NO_MODIFY.includes(st), `<button type="button" class="custom-btn" data-act="Modify"><span>${fa('pen')} Modify</span></button>`],
    [st === 'CONFIRMED' && !visa, '<button type="button" class="btn btn-primary nz-button" data-act="Reconfirm"> Reconfirm </button>'],
    [true, menu('custom-btn', 'undo', 'History', ['Status History', ...(s.hcn ? ['HCN History'] : []), 'Booking History'], '')],
    [['CONFIRMED', 'RE CONFIRMED', 'CANCELLATION IN PROGRESS'].includes(st), (l => `<button type="button" class="danger-btn" data-act="${l}">${cancelIcon} ${l} </button>`)(st === 'CANCELLATION IN PROGRESS' ? 'Show Quotation' : 'Cancel Booking')],
    [['REQUESTED FOR CANCEL', 'FORCE CANCEL'].includes(st), `<button type="button" class="danger-btn" data-act="Force Cancel">${cancelIcon} Force Cancel </button>`],
    [st !== 'CANCELLED', (l => `<button type="button" class="btn btn-primary nz-button" data-act="${l}"><span class="circle-add-btn">${fa('plus')}</span> ${l} </button>`)(s.hcn ? 'Update HCN' : 'Add HCN')],
  ];

  /* ---------- Hotel Details ---------- */
  // Booking Status: live's label + colour of the SHOWN status (CANCELLATION IN PROGRESS shows its previous status)
  const STATUS_LOOK = { CONFIRMED: ['CONFIRMED', '#10B981'], 'RE CONFIRMED': ['RECONFIRMED', '#8B5CF6'], 'CANCELLATION IN PROGRESS': ['CANCELLATION IN PROGRESS', '#F97316'],
    'REQUESTED FOR CANCEL': ['CANCELLATION IN PROGRESS', '#EF4444'], 'FORCE CANCEL': ['CANCELLATION IN PROGRESS', '#EF4444'], CANCELLED: ['CANCELLED', '#B91C1C'],
    'BOOKING IN PROGRESS': ['BOOKING IN PROGRESS', '#4F46E5'], PENDING: ['BOOKING IN PROGRESS', '#EF4444'], FAILED: ['FAILED', '#BE123C'] };
  const shown = Bookings.shownStatus(s), [stLabel, stColor] = STATUS_LOOK[shown] || [shown || '—', '#6B7280'];
  const dl = s.cancellation_deadline_date;
  const hotelBody = `<div class="row">
    <div class="col-12 col-lg-6">
      ${row('Hotel Name', orNA(s.hotel_name), { fit: s.hotel_name })}${row('Address', orNA(s.address), { fit: s.address })}
      ${row('Country', orNA(s.country_name))}${row('City', orNA(s.city))}${row('Telephone', orNA(s.hotel_phone_number))}
      ${row('HCN', s.hcn ? `${esc(s.hcn)} ${COPY('HCN', s.hcn, true)}` : NA)}
    </div>
    <div class="col-12 col-lg-6">
      ${row('Booking Date', esc(dMY(s.booking_date)) || NA)}${row('Check-in Date', esc(dMY(s.check_in)) || NA)}${row('Check-out Date', esc(dMY(s.check_out)) || NA)}
      ${row('Deadline Date', parts(dl) ? esc(dMY(dl)) : '-')}${row('Deadline Time', parts(dl) ? esc(time(dl)) : '-')}
      ${Number(s.star_rating) > 0 ? row('Category', Array.from({ length: Number(s.star_rating) }, () => '<i class="fas fa-star" style="color: #FF9500;" aria-hidden="true"></i>').join('')) : ''}
    </div>
    <div class="col-12">${row('Booking Status', esc(stLabel), { style: `color: ${stColor};` })}</div>
  </div>`;

  /* ---------- Guest Details ---------- */
  const guestBody = rooms.map((r, i) => `<div class="table-responsive mt-3"><p class="room-title">Room ${i + 1}</p><table class="custom-table"><thead><tr class="custom-table-head"><th style="width: 40%;">Name</th><th style="width: 30%;">Nationality</th><th style="width: 20%;">Type</th><th style="width: 10%;">Age</th></tr></thead><tbody>${
    (r.guests || []).map(g => { const n = [g.first_name, g.last_name].filter(Boolean).join(' '); return `<tr class="custom-table-body"><td><span class="overflow-text cursor-pointer" data-tooltip="${esc(n)}"> ${orNA(n)} </span></td><td>${orNA(g.nationality)}</td><td>${orNA(g.type)}</td><td>${g.type === 'Child' && g.child_age !== '' ? esc(g.child_age) : '-'}</td></tr>`; }).join('')}</tbody></table></div>`).join('')
    + `<div class="table-responsive mt-4"><table class="custom-table"><thead><tr class="custom-table-head"><th>Email</th><th>Contact No</th></tr></thead><tbody><tr class="custom-table-body"><td><span class="overflow-text cursor-pointer" data-tooltip="${esc(s.guest_email)}"> ${orNA(s.guest_email)} </span></td><td><span class="overflow-text cursor-pointer"> ${s.contact_mobile ? esc(`${s.contact_dial || ''}${s.contact_mobile}`) : NA} </span></td></tr></tbody></table></div>`;

  /* ---------- Room Details ---------- */
  const roomBody = `<div class="row"><div class="col-12">${row('Room Type', orNA(rooms[0]?.room_type))}</div>${s.meal ? `<div class="col-12">${row('Meal', esc(s.meal))}</div>` : ''}</div>
    <div class="table-responsive mt-2"><table class="custom-table last-col-end"><thead><tr class="custom-table-head"><th>Room</th><th>Guest</th><th>Price</th></tr></thead><tbody class="custom-table-body">${
    rooms.map((r, i) => `<tr><td>${i + 1}</td><td>${(r.guests || []).length}</td><td class="text-end">${esc(ps.portalCurrency)} ${num2(r._cust)}</td></tr>`).join('')}</tbody></table></div>`;

  /* ---------- Supplier Details ---------- */
  const supplierBody = `<div class="table-responsive"><table class="custom-table last-col-end"><thead><tr class="custom-table-head"><th>Supplier Name</th><th>Reference</th><th>Price</th></tr></thead><tbody class="custom-table-body"><tr><td>${sup ? esc(sup.name) : orNA(ps.supplier)}</td><td>${orNA(s.reference_no)}</td><td class="text-blue text-end">${esc(ps.supplierCurrency)} ${num2(ps.supplierPrice)}</td></tr></tbody></table></div>`;

  /* ---------- Agent Rate & Financial Details ---------- */
  const rateBody = (() => {
    const same = ps.supplierCurrency === ps.portalCurrency, n = Number(ps.noOfRooms) || rooms.length || 1, flat = ps.markupType === 'Fixed';
    const rate = same ? 1 : Number(ps.conversionRate), rev = same ? 1 : Number(ps.reverseRate), SC = esc(ps.supplierCurrency), PC = esc(ps.portalCurrency);
    const note = same ? 'Same currency' : `1 ${PC} = ${raw(rev)} ${SC}<br> 1 ${SC} ÷ ${raw(rev)} = ${raw(rate)} ${PC}`;
    const mk = ps.markupRule === '' || ps.markupRule == null ? '-' : flat ? `${raw(ps.markupRule)} <span class="price-secret-flat">(F)${n > 1 ? ` × ${n}` : ''}</span>` : `${raw(ps.markupRule)} %`;
    return `<div class="price-secret-rate-note"> ${note} </div>
      <div class="table-responsive"><table class="custom-table custom-table-bordered price-secret-table"><thead><tr class="custom-table-head"><th>Supplier</th><th>Supplier Price</th><th>Conversion Rate</th><th>Markup</th><th>Agent Price</th></tr></thead>
      <tbody class="custom-table-body"><tr><td>${sup ? esc(sup.name) : orNA(ps.supplier)}</td><td>${SC} ${raw(ps.supplierPrice)}</td><td>${raw(rate)}</td><td> ${mk} </td><td class="text-blue">${PC} ${raw(ps.finalPrice)}</td></tr></tbody></table></div>
      <div class="price-secret-footer"><span class="price-secret-calc">(${SC} ${raw(ps.supplierPrice)} ÷ ${raw(rev)}) = ${PC} ${raw(ps.convertedPrice)} + ${PC} ${raw(ps.markupAmount)}${flat && n > 1 ? ` (${raw(ps.markupRule)} × ${n} rooms)` : ''} = <b>${PC} ${raw(ps.finalPrice)}</b></span>${flat ? '<span class="price-secret-note-text">* Flat Markup Is Applied Per Room</span>' : ''}</div>`;
  })();

  /* ---------- Contracting Comment & Special Requests (comment cut at 300 characters, Show More / Show Less) ---------- */
  const tmp = document.createElement('div'); tmp.innerHTML = s.contracting_comment || '';
  tmp.querySelectorAll('script, style, iframe, object').forEach(x => x.remove());
  const cText = tmp.textContent.trim(), cLong = cText.length > 300;
  const commentBody = `<div class="row"><div class="col-12"><div class="info-row"><span class="agent-label">Contracting Comment:</span><div><span class="agent-value" id="hdComment">${!cText ? NA : cLong ? esc(cText.slice(0, 300)) + '…' : tmp.innerHTML}</span>${cLong ? '<span class="toggle-btn" role="button" tabindex="0" data-more>Show More</span>' : ''}</div></div>
    ${String(s.special_request || '').trim() ? `<p class="info-row"><span class="agent-label">Special Requests:</span><span class="agent-value"> ${esc(s.special_request)} </span></p>` : ''}</div></div>`;

  /* ---------- Cancellation Policies: Agent (client currency), Supplier (supplier currency); all rooms or per room ---------- */
  const policyBody = (() => {
    const rowsOf = (list, cur) => {
      const L = list || [];
      return L.map((p, i) => {
        const when = !p.fromDate && !p.toDate ? '-' : !p.fromDate ? `Until ${polDate(p.toDate)}` : !p.toDate ? `${polDate(p.fromDate)} Onwards`
          : i === 0 ? `Until ${polDate(p.toDate)}` : i === L.length - 1 ? `${polDate(p.fromDate)} Onwards` : `${polDate(p.fromDate)} - ${polDate(p.toDate)}`;
        return `<tr><td> ${esc(when)} </td><td>${esc(cur)} ${raw(p.cancellationPrice)}</td></tr>`;
      }).join('');
    };
    const block = (who, cur, key) => {
      const sets = s.onePolicy !== false ? [['For All Room', s.cancellation_all || {}]] : rooms.map((r, i) => [`Room ${i + 1}`, r.cancellation || {}]);
      return `<div><span class="table-title">Cancellation policies for (${who})</span><div class="bg-white rounded-2 p-2">${sets.map(([label, pol], i) => `<div class="card-body-custom${i < sets.length - 1 ? ' mb-4' : ''}"><h6 class="table-info">${label}</h6>${pol.essentialInformation ? `<div class="table-info mb-1"> ${esc(pol.essentialInformation)} </div>` : ''}
        <div class="table-responsive"><table class="custom-table custom-table-bordered"><thead><tr class="custom-table-head"><th> Date and Time (Local) </th><th>Cancellation Fee</th></tr></thead><tbody class="custom-table-body">${rowsOf(pol[key], cur) || '<tr><td colspan="2">N/A</td></tr>'}</tbody></table></div></div>`).join('')}</div></div>`;
    };
    return `<div class="row"><div class="col-12">${block('Agent', ps.portalCurrency, 'agent')}<hr style="color: gray;">${block('Supplier', ps.supplierCurrency, 'supplier')}</div></div>`;
  })();

  /* ---------- Remarks (Back office only): none → Description + Add (live: disabled until something is typed);
     some → the latest 2, Show More (n) when there are more, Add Remarks. The booking form's remark = one remark by the
     booking's creator at its creation time ---------- */
  const userEmail = name => RefData.users?.find(u => u.name === name)?.email || '';
  const remarks = [...(b.remarksLog || []), ...(String(s.remarks || '').trim() ? [{ staff: b.createdBy, at: b.createdAt, text: s.remarks }] : [])]
    .sort((p, q) => String(q.at).localeCompare(String(p.at)));
  const remarksBody = `<div class="remark-container"><div class="remark-input-group">${!remarks.length
    ? `<div><label class="remarks-label mb-2" for="hdRemark">Description</label><textarea id="hdRemark" rows="2" placeholder="Add remark here..." class="form-control edit-input edit-textarea"></textarea></div>
       <div class="d-flex gap-2 mt-4"><button type="button" class="btn btn-primary nz-button" id="hdRemarkAdd" data-act="Add remark" disabled> Add </button></div>`
    : `<div class="table-responsive"><table class="custom-table"><thead><tr class="custom-table-head"><th>Staff Name</th><th>Date &amp; Time</th><th>Remarks</th></tr></thead><tbody class="custom-table-body border-table">${
      remarks.slice(0, 2).map(r => `<tr><td> ${orNA(r.staff)} ${userEmail(r.staff) ? `<span class="text-muted small d-block cursor-pointer overflow-text" data-tooltip="${esc(userEmail(r.staff))}"> ${esc(userEmail(r.staff))} </span>` : ''}</td><td>${esc(remDate(r.at))}</td><td><span class="cursor-pointer overflow-text" data-tooltip="${esc(r.text)}"> ${esc(r.text)} </span></td></tr>`).join('')}</tbody></table></div>
      <div class="d-flex gap-2 mt-2">${remarks.length > 2 ? `<button type="button" class="btn btn-outline-secondary nz-button" data-act="Show More"> Show More (${remarks.length}) </button>` : ''}<button type="button" class="btn btn-primary nz-button" data-act="Add Remarks"> Add Remarks </button></div>`}</div></div>`;

  /* ---------- Other Section: Booking Cancellation Details (Cancelled only) · Transactions · Booking Failure Reason (when
     set). Each part starts closed; closed, it shows a short summary on its title bar ---------- */
  const paid = Bookings.paidOf(b), refund = Bookings.refundOf(b) ?? 0, final = Number(ps.finalPrice), cur = ps.portalCurrency;
  // when the booking was cancelled / failed: its last save, else a day after it was booked (never in the future)
  const endedAt = (() => {
    if (b.updatedAt) return b.updatedAt;
    const d = new Date(String(s.booking_date).slice(0, 16)); d.setDate(d.getDate() + 1); d.setHours(13, 59);
    return iso(d > new Date() ? new Date() : d);
  })();
  const ICONS = { cancel: '<path d="M6 2h12v20l-3-2-3 2-3-2-3 2z"></path><path d="M9 7h6M9 11h6M9 15h4"></path>',
    txn: '<path d="M7 4v16M7 20l-3-3M7 20l3-3M17 20V4M17 4l-3 3M17 4l3 3"></path>', fail: '<circle cx="12" cy="12" r="9"></circle><path d="M12 8v5M12 16h.01"></path>' };
  const block = (key, cls, title, hint, body) => `<div class="os-block${cls}" data-os="${key}"><div role="button" tabindex="0" class="os-block-title" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="os-sub-ico">${ICONS[key]}</svg><span>${title}</span>${hint}${fa('chevron-down', 'os-chev')}</div><div class="os-content" hidden>${body}</div></div>`;

  // Booking Cancellation Details. Manual bookings are cancelled only through a cancellation request → force cancel
  // (user, 2026-12-10); online ones here through a quotation
  const cancelBlock = () => {
    const share = paid > 0 ? (paid - refund) / paid : 0, supCharge = Math.round(ps.supplierPrice * share * 100) / 100, supRefund = ps.supplierPrice - supCharge;
    const by = manual ? 'Cancellation Request (Admin)' : b.id % 2 ? 'Agent (Quotation)' : 'Admin (Quotation)';
    const sum = rows => `<div class="os-sum os-num">${rows.map(([k, v]) => `<p><span>${k}</span>${v}</p>`).join('')}</div>`;
    const body = `<div class="os-body"><div class="row g-3">
      <div class="col-12 col-lg-6 order-1"><p class="os-subhead">Cancellation Info</p><p class="os-row"><span class="l">Cancellation Date</span><span class="v">${osDate(endedAt)}</span></p><p class="os-row"><span class="l">Cancellation Initiated By</span><span class="v">${by}</span></p></div>
      <div class="col-12 col-lg-6 order-2"><div class="os-panel"><p class="os-subhead">Supplier Refund Summary</p>${sum([['Supplier Total Price', `<b>${osMoney(ps.supplierCurrency, ps.supplierPrice)}</b>`], ['Supplier Charge', `<b class="os-c-red">− ${osMoney(ps.supplierCurrency, supCharge)}</b>`]])}<div class="os-hero os-num"><span>Supplier Refund</span><b>${osMoney(ps.supplierCurrency, supRefund)}</b></div></div>
        <div class="os-panel mt-3">${sum([['Markup Amount', `<b>${osMoney(cur, ps.markupAmount)}</b>`], ['Offset Time', '<b>-24 H</b>']])}</div></div>
      <div class="col-12 col-lg-6 order-4 order-lg-3"><p class="os-subhead">Refund Info</p>
        <p class="os-row"><span class="l">Remarks</span><span class="v">${manual ? 'Cancelled on the supplier portal (force cancel).' : 'Refund processed as per supplier cancellation quotation.'}</span></p>
        <p class="os-row"><span class="l">Refund Processed By</span><span class="v">${manual ? esc(`Admin (${userEmail(b.createdBy) || 'ops@mynztrip.com'}, ${b.createdBy || 'Ops Team'})`) : 'System'}</span></p>
        <p class="os-row"><span class="l">Refund Time</span><span class="v">${osDate(endedAt)}</span></p>
        ${manual ? `<p class="os-row"><span class="l">Manual Request Time</span><span class="v">${osDate(endedAt)}</span></p>` : ''}</div>
      <div class="col-12 col-lg-6 order-3 order-lg-4"><div class="os-panel"><p class="os-subhead">Agent Refund Summary</p>${sum([['Total Price', `<b>${osMoney(cur, final)}</b>`], ['Total Paid', `<b>${osMoney(cur, paid)}</b>`],
        ['Total Unpaid', `<b class="os-c-amber">${osMoney(cur, Math.max(0, final - paid))}</b>`], ['Non Refundable / Cancellation Charge', `<b class="os-c-red">− ${osMoney(cur, paid - refund)}</b>`]])}<div class="os-hero os-num"><span>Net Refund</span><b>${osMoney(cur, refund)}</b></div></div></div>
    </div></div>`;
    return block('cancel', ' mb-3', 'Booking Cancellation Details', `<span class="os-collapsed-hint os-num"> Supplier Refund ${osMoney(ps.supplierCurrency, supRefund)} · Net Refund ${osMoney(cur, refund)} </span>`, body);
  };

  // Transactions: the client's wallet postings for this booking. Live posts a refund as a full credit and a charge as its
  // own debit. Types: Hold (payment for a booking), Visa (part-payment), Reconfirm, Refund, Cancellation Charge, Non Refundable
  const txnBlock = () => {
    const rows = []; let bal = 20000 + (b.id * 3571) % 30000;
    const post = (pre, type, at, debit, credit) => { const before = bal; bal = Math.round((bal - debit + credit) * 100) / 100; rows.push({ id: `${pre}${String(6000 + b.id * 7 + rows.length).padStart(8, '0')}`, type, at, debit, credit, before, after: bal }); };
    if (paid > 0) post('INV', visa ? 'Visa' : st === 'RE CONFIRMED' ? 'Reconfirm' : 'Hold', s.booking_date, paid, 0);
    if (['CANCELLED', 'FAILED'].includes(st) && paid > 0) {
      post('OR', 'Refund', endedAt, 0, paid);
      if (paid - refund > 0) post('INV', visa && st === 'CANCELLED' ? 'Non Refundable' : 'Cancellation Charge', endedAt, Math.round((paid - refund) * 100) / 100, 0);
    }
    const copy = '<button type="button" class="os-copy-btn" data-tooltip="Copy Transaction ID" aria-label="Copy Transaction ID" data-copy="__ID__"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="9" y="9" width="12" height="12" rx="2"></rect><path d="M5 15V5a2 2 0 0 1 2-2h10"></path></svg></button>';
    const d = rows.reduce((t, r) => t + r.debit, 0), c = rows.reduce((t, r) => t + r.credit, 0), net = Math.round((c - d) * 100) / 100;
    const body = !rows.length ? '<div class="os-body"><p class="os-empty">No transactions found</p></div>'
      : `<div class="os-tablewrap"><table class="os-table os-num"><thead><tr><th>Transaction ID</th><th>Transaction Date</th><th>Type</th><th class="text-end">Debit</th><th class="text-end">Credit</th><th class="text-end">Balance Before</th><th class="text-end">Balance After</th></tr></thead><tbody>${
        rows.map(r => `<tr><td> ${r.id} ${copy.replace('__ID__', r.id)}</td><td>${dMY(r.at)}<span class="os-sub">${time(r.at)}</span></td><td class="os-wrap"><span class="os-type-pill">${r.type}</span></td><td class="text-end">${osMoney(cur, r.debit)} </td><td class="text-end os-c-green">${osMoney(cur, r.credit)} </td><td class="text-end">${osMoney(cur, r.before)}</td><td class="text-end">${osMoney(cur, r.after)}</td></tr>`).join('')}</tbody>
        <tfoot><tr><td colspan="3">Total</td><td class="text-end">${osMoney(cur, d)}</td><td class="text-end">${osMoney(cur, c)}</td><td colspan="2" rowspan="2"></td></tr><tr><td colspan="3">Net Amount</td><td colspan="2" class="text-end os-net">${net < 0 ? ' − ' : ''}${osMoney(cur, Math.abs(net))} </td></tr></tfoot></table></div>`;
    return block('txn', st === 'CANCELLED' ? '' : '', 'Transactions', rows.length ? `<span class="os-collapsed-hint">${rows.length} transaction${rows.length > 1 ? 's' : ''}</span>` : '', body);
  };

  // Booking Failure Reason: live shows it only when failed_reason is set — every failed sample has one (sample texts)
  const REASONS = ['Supplier returned: room no longer available at this rate.', 'Supplier timeout: no booking confirmation within 120 seconds.', 'Supplier returned: price changed (rate mismatch).'];
  const failReason = st === 'FAILED' ? (s.failed_reason || REASONS[b.id % REASONS.length]) : '';
  const failBlock = () => block('fail', ' mt-3', 'Booking Failure Reason', `<span class="os-collapsed-hint os-hint-ellipsis">${esc(failReason)}</span>`,
    `<div class="os-body"><p class="os-fail m-0"><span class="dot"></span>${esc(failReason)}</p></div>`);

  /* ---------- the page (live structure) ---------- */
  $('#hdPage').innerHTML = `<section class="bg-custom-color"><div class="m-3 p-3 bg-white rounded-3">
    <div class="row g-1 title-row">
      <div class="col-12 col-md-3"><h6><span class="cursor-pointer" role="button" tabindex="0" id="hdBack" aria-label="Back">${fa('arrow-left')}</span> Booking Details </h6><span class="subtitle">Manage and review complete hotel information</span></div>
      <div class="col-12 col-md-9 btn-scroll-wrapper"><div class="btn-row" id="hdActions">${BUTTONS.filter(([show]) => show).map(([, html]) => html).join('')}</div></div>
    </div>
    <div class="content row">
      <div class="col-12 col-lg-6">
        ${card('hotelCard', `Hotel Details: <span class="header-text">${esc(b.txn)} ${COPY('booking ID', b.txn)}</span>`, hotelBody, true)}
        ${card('guestCard', 'Guest Details', guestBody)}
        ${card('roomCard', 'Room Details', roomBody)}
        ${card('supplierCard', 'Supplier Details', supplierBody)}
      </div>
      <div class="col-12 col-lg-6">
        ${card('rateCard', 'Agent Rate &amp; Financial Details', rateBody, true)}
        ${card('commentCard', 'Contracting Comment &amp; Special Requests', commentBody)}
        ${card('policyCard', 'Cancellation Policies', policyBody)}
        ${card('remarksCard', 'Remarks (Back office only)', remarksBody)}
      </div>
    </div>
    <div class="row"><div class="col-12"><div class="custom-card mt-4"><div class="card-header m-2" data-toggle><span>Other Section</span><span class="arrow-btn" role="button" tabindex="0" aria-label="Collapse or expand" aria-expanded="true">${fa('chevron-down', 'arrow rotate')}</span></div>
      <div class="card-body other-section">${st === 'CANCELLED' ? cancelBlock() : ''}${txnBlock()}${failReason ? failBlock() : ''}</div></div></div></div>
  </div></section>`;

  /* ---------- behaviour (display only) ---------- */
  const page = $('#hdPage');
  const closeMenus = () => page.querySelectorAll('.dropdown-menu.show').forEach(m => { m.classList.remove('show'); m.previousElementSibling.setAttribute('aria-expanded', 'false'); });
  const activate = e => {
    if (e.target.closest('#hdBack')) { location.href = back; return; }
    const cp = e.target.closest('[data-copy]');
    if (cp) { navigator.clipboard?.writeText(cp.dataset.copy); toast(`${cp.dataset.copy} copied`); return; }
    const m = e.target.closest('[data-menu]');
    if (m) {   // live's menus open under the button, right-aligned, outside the scrolling button row (container="body")
      const list = m.nextElementSibling, open = !list.classList.contains('show');
      closeMenus();
      if (open) { list.classList.add('show'); m.setAttribute('aria-expanded', 'true'); const r = m.getBoundingClientRect(); list.style.top = `${r.bottom + 2}px`; list.style.left = `${Math.max(8, r.right - list.offsetWidth)}px`; list.querySelector('button').focus(); }
      return;
    }
    const a = e.target.closest('[data-act]');
    if (a) { closeMenus(); toast(`${a.dataset.act} — not part of this prototype yet`); return; }
    const more = e.target.closest('[data-more]');
    if (more) { const open = more.textContent === 'Show More'; $('#hdComment').innerHTML = open ? tmp.innerHTML : esc(cText.slice(0, 300)) + '…'; more.textContent = open ? 'Show Less' : 'Show More'; return; }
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
  page.addEventListener('click', e => { if (!e.target.closest('.dropdown')) closeMenus(); activate(e); });
  page.addEventListener('keydown', e => {
    if (e.key === 'Escape') { const open = page.querySelector('.dropdown-menu.show'); if (open) { closeMenus(); open.previousElementSibling.focus(); } return; }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role="button"]')) { e.preventDefault(); activate(e); }
  });
  document.addEventListener('click', e => { if (!e.target.closest('#hdPage')) closeMenus(); });
  page.querySelector('#hdActions').addEventListener('scroll', closeMenus, { passive: true });
  window.addEventListener('resize', closeMenus);
  document.querySelector('.shell-main')?.addEventListener('scroll', closeMenus, { passive: true });
  const ta = $('#hdRemark'); if (ta) ta.addEventListener('input', () => { $('#hdRemarkAdd').disabled = !ta.value.trim(); });
  // a long hotel name / address fades out on the right (live's blur-overflow)
  page.querySelectorAll('.blur-overflow').forEach(v => v.classList.toggle('is-cut', v.scrollWidth > v.clientWidth + 1));
})();

/* Hotel Booking Details (booking-details.html) — prototype of live's app-hotel-details.
   Opened from All Booking: Booking ID = new tab, eye = same tab; ?id=<transaction id>&returnUrl=<list page>.
   Which header buttons show follows the booking's RAW status (CANCELLATION IN PROGRESS gets its own buttons even though
   its Booking Status shows the previous status). The buttons don't do anything yet (user, 2026-12-10): a click says so.
   Reads the shared Bookings / HotelApis / RefData (js/data.js); only page-only dummy data lives here (failure reasons,
   wallet balances). */
(() => {
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const toast = msg => { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2600); };
  const qs = new URLSearchParams(location.search);

  /* ---------- formatting: dates 22-Nov-2026, times 02:15 PM, money "MYR 1,234.00" (code small + grey) ---------- */
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const parts = v => { const m = String(v || '').match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/); return m && { y: m[1], mo: MONTHS[+m[2] - 1], d: m[3], h: m[4], mi: m[5] }; };
  const dateText = v => { const p = parts(v); return p ? `${p.d}-${p.mo}-${p.y}` : ''; };
  const timeText = v => { const p = parts(v); if (!p || p.h == null) return ''; const h = +p.h; return `${String(h % 12 || 12).padStart(2, '0')}:${p.mi} ${h < 12 ? 'AM' : 'PM'}`; };
  const dateTime = v => [dateText(v), timeText(v)].filter(Boolean).join(' ');
  const NA = '<span class="na">N/A</span>';
  const orNA = v => (String(v ?? '').trim() ? esc(v) : NA);
  const num2 = v => Number(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const money = (cur, v, cls = '') => v === '' || v == null ? NA : `<span class="amt ${cls}"><span class="cur">${esc(cur)}</span> ${num2(v)}</span>`;
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  const ARROW = '<button type="button" class="arrow" aria-label="Collapse or expand this section"><svg viewBox="0 0 448 512" aria-hidden="true"><path fill="currentColor" d="M207.029 381.476L12.686 187.132c-9.373-9.373-9.373-24.569 0-33.941l22.667-22.667c9.357-9.357 24.522-9.375 33.901-.04L224 284.505l154.745-154.021c9.379-9.335 24.544-9.317 33.901.04l22.667 22.667c9.373 9.373 9.373 24.569 0 33.941L240.971 381.476c-9.373 9.372-24.569 9.372-33.942 0z"/></svg></button>';
  const card = (el, title, body) => { el.innerHTML = `<div class="card-header" data-toggle><span class="ttl">${title}</span>${ARROW}</div><div class="card-body">${body}</div>`; };
  const kv = items => `<dl class="bd-kv">${items.filter(Boolean).map(([k, v, wide]) => `<div${wide ? ' class="wide"' : ''}><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
  const table = (head, rows, foot = '') => `<div class="bd-table-wrap"><table class="bd-table"><thead><tr>${head.map(h => `<th${h.startsWith('>') ? ' class="num"' : ''}>${h.replace(/^>/, '')}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody>${foot}</table></div>`;

  /* ---------- the booking ---------- */
  const id = qs.get('id') || '';
  const b = Bookings.getByTxn(id) || Bookings.get(id);
  const back = /^[\w-]+\.html$/.test(qs.get('returnUrl') || '') ? qs.get('returnUrl') : 'hotel-bookings.html';   // live: returnUrl, else dashboard (no dashboard here)
  $('#bdBack').addEventListener('click', () => { location.href = back; });

  /* prototype only: a sample of each status kind (raw status × manual / online × visa) */
  (() => {
    const RAW = { CONFIRMED: 'Confirmed', 'RE CONFIRMED': 'Reconfirmed', 'CANCELLATION IN PROGRESS': 'Cancellation in progress', 'REQUESTED FOR CANCEL': 'Requested for cancel',
      'FORCE CANCEL': 'Force cancel', CANCELLED: 'Cancelled', 'BOOKING IN PROGRESS': 'Booking in progress', PENDING: 'Pending', FAILED: 'Failed' };
    const order = Object.keys(RAW), seen = new Map();
    Bookings.list.forEach(x => {
      const s = x.state, key = [s.status, Bookings.isManual(x), Bookings.isVisa(x) && ['CONFIRMED'].includes(s.status)].join('|');
      if (!seen.has(key) || x.txn === id) seen.set(key, x);
    });
    const opts = [...seen.values()].sort((p, q) => order.indexOf(p.state.status) - order.indexOf(q.state.status) || Bookings.isManual(q) - Bookings.isManual(p))
      .map(x => {
        const s = x.state, shown = s.status === 'CANCELLATION IN PROGRESS' ? ` (shown as ${Bookings.statusOf(s)[0]})` : '';
        const tags = [Bookings.isManual(x) ? 'manual' : 'online', s.status === 'CONFIRMED' && Bookings.isVisa(x) ? 'visa' : ''].filter(Boolean).join(', ');
        return `<option value="${esc(x.txn)}"${b && x.txn === b.txn ? ' selected' : ''} data-short="${esc(RAW[s.status] || s.status)} · ${tags}">${esc(RAW[s.status] || s.status)}${shown} · ${tags}</option>`;
      });
    const sel = $('#protoSample');
    sel.innerHTML = (b ? '' : '<option value="">Pick a sample</option>') + opts.join('');
    if (b && !sel.value) sel.insertAdjacentHTML('afterbegin', `<option value="${esc(b.txn)}" selected>${esc(b.txn)}</option>`);
    sel.addEventListener('change', () => { if (sel.value) location.href = `booking-details.html?id=${encodeURIComponent(sel.value)}&returnUrl=${encodeURIComponent(back)}`; });
    window.SearchableSelect?.init();
  })();

  if (!b) { $('#bdMissing').hidden = false; $('#bdMissingId').textContent = id || '—'; return; }
  const s = b.state, ps = s.ps, raw = s.status, manual = Bookings.isManual(b), visa = Bookings.isVisa(b);
  const sup = HotelApis.list.find(a => a.id === s.supplier_id);
  document.title = `${b.txn} · Hotel Booking Details · Admin Redesign`;

  /* ---------- header buttons, by RAW status (live app-hotel-details) ----------
     Refresh: always · Download ▾: Reconfirmed · Invoice: Reconfirmed, or Confirmed visa booking · Modify: manual and not
     failed / cancelled / being cancelled · Reconfirm: Confirmed, not visa · History ▾: always · Cancel booking (Confirmed,
     Reconfirmed) / Show quotation (Cancellation in progress) · Force cancel: Requested for cancel, Force cancel ·
     Add HCN / Update HCN (HCN set): every status but Cancelled */
  const NO_MODIFY = ['FAILED', 'CANCELLED', 'REQUESTED FOR CANCEL', 'FORCE CANCEL', 'CANCELLATION IN PROGRESS'];
  const b2bAgent = s.platform === 'B2B';   // live: platform B2B and agent_type ≠ 1 (every prototype client is a B2B agent)
  const BUTTONS = [
    { key: 'refresh', show: true, html: '<button type="button" class="btn btn-secondary btn-refresh" data-act="Refresh" aria-label="Refresh" data-tooltip="Refresh"><i class="fas fa-sync-alt" aria-hidden="true"></i></button>' },
    { key: 'download', show: raw === 'RE CONFIRMED', menu: 'Download', icon: 'download',
      items: (b2bAgent ? ['Agent (no price)', 'Agent (with price)', 'In-house (no price)', 'In-house (with price)'] : ['No price', 'With price']).map(t => ['file-pdf', t]) },
    { key: 'invoice', show: raw === 'RE CONFIRMED' || (raw === 'CONFIRMED' && visa), label: 'Invoice', icon: 'file-invoice' },
    { key: 'modify', show: manual && !NO_MODIFY.includes(raw), label: 'Modify', icon: 'pen' },
    { key: 'reconfirm', show: raw === 'CONFIRMED' && !visa, label: 'Reconfirm', icon: 'check-double' },
    { key: 'history', show: true, menu: 'History', icon: 'history',
      items: [['exchange-alt', 'Status history'], s.hcn ? ['hashtag', 'HCN history'] : null, ['list-alt', 'Booking history']].filter(Boolean) },
    { key: 'cancel', show: ['CONFIRMED', 'RE CONFIRMED', 'CANCELLATION IN PROGRESS'].includes(raw), cls: 'btn-cancel',
      label: raw === 'CANCELLATION IN PROGRESS' ? 'Show quotation' : 'Cancel booking', icon: raw === 'CANCELLATION IN PROGRESS' ? 'file-alt' : 'ban' },
    { key: 'force', show: ['REQUESTED FOR CANCEL', 'FORCE CANCEL'].includes(raw), cls: 'btn-cancel', label: 'Force cancel', icon: 'times-circle' },
    { key: 'hcn', show: raw !== 'CANCELLED', label: s.hcn ? 'Update HCN' : 'Add HCN', icon: 'hashtag' },
  ];
  $('#bdActions').innerHTML = BUTTONS.filter(x => x.show).map(x => x.html || (x.menu
    ? `<div class="bd-dd"><button type="button" class="btn btn-secondary" aria-haspopup="menu" aria-expanded="false" data-menu><i class="fas fa-${x.icon}" aria-hidden="true"></i>${x.menu}<i class="fas fa-chevron-down caret" aria-hidden="true"></i></button>
        <div class="bd-menu" role="menu" hidden>${x.items.map(([ic, t]) => `<button type="button" role="menuitem" data-act="${x.menu}: ${esc(t)}"><i class="fas fa-${ic}" aria-hidden="true"></i>${esc(t)}</button>`).join('')}</div></div>`
    : `<button type="button" class="btn btn-secondary ${x.cls || ''}" data-act="${esc(x.label)}"><i class="fas fa-${x.icon}" aria-hidden="true"></i>${esc(x.label)}</button>`)).join('');

  const closeMenus = except => document.querySelectorAll('.bd-dd.open').forEach(d => { if (d !== except) { d.classList.remove('open'); d.querySelector('.bd-menu').hidden = true; d.querySelector('[data-menu]').setAttribute('aria-expanded', 'false'); } });
  $('#bdActions').addEventListener('click', e => {
    const m = e.target.closest('[data-menu]');
    if (m) {
      const dd = m.parentElement, open = !dd.classList.contains('open');
      closeMenus(dd); dd.classList.toggle('open', open); dd.querySelector('.bd-menu').hidden = !open; m.setAttribute('aria-expanded', String(open));
      if (open) dd.querySelector('.bd-menu button').focus();
      return;
    }
    const a = e.target.closest('[data-act]'); if (!a) return;
    closeMenus();
    toast(`${a.dataset.act} — not part of this prototype yet`);
  });
  document.addEventListener('click', e => { if (!e.target.closest('.bd-dd')) closeMenus(); });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const open = document.querySelector('.bd-dd.open'); if (!open) return;
    closeMenus(); open.querySelector('[data-menu]').focus();
  });

  /* ---------- Hotel Details: <ID> ---------- */
  const [stLabel, stCls] = Bookings.statusOf(s);   // shown status: CANCELLATION IN PROGRESS shows the previous status
  const stars = Number(s.star_rating) > 0 ? `<span class="stars" aria-label="${s.star_rating} stars">${'<i class="fas fa-star" aria-hidden="true"></i>'.repeat(Number(s.star_rating))}</span>` : NA;
  const dl = s.cancellation_deadline_date;
  card($('#hotelCard'), `Hotel details:<span class="bd-txn" data-tooltip="Booking ID">${esc(b.txn)}${CopyValue.button(b.txn, 'booking ID')}</span>`,
    kv([['Hotel name', orNA(s.hotel_name), true], ['Address', orNA(s.address), true], ['Country', orNA(s.country_name)], ['City', orNA(s.city)],
      ['Telephone', orNA(s.hotel_phone_number)],
      ['HCN', s.hcn ? `<span class="bd-copy-line">${esc(s.hcn)}${CopyValue.button(s.hcn, 'HCN')}</span>` : NA]])
    + '<div class="bd-divider"></div>'
    + kv([['Booking date', esc(dateTime(s.booking_date)) || NA], ['Check-in date', esc(dateText(s.check_in)) || NA], ['Check-out date', esc(dateText(s.check_out)) || NA],
      ['Deadline date', parts(dl) ? esc(dateText(dl)) : '—'], ['Deadline time', parts(dl) && timeText(dl) ? esc(timeText(dl)) : '—'], ['Category', stars],
      ['Booking status', `<span class="tbl-status ${stCls}">${esc(stLabel)}</span>`]]));

  /* ---------- Guest Details: per room, then the contact ---------- */
  const rooms = s.rooms || [];
  const guestName = g => [g.title, g.first_name, g.last_name].filter(Boolean).join(' ');
  card($('#guestCard'), 'Guest details',
    rooms.map((r, i) => `<div class="bd-group"><p class="bd-group-title">Room ${i + 1}</p>${table(['Name', 'Nationality', 'Type', 'Age'],
      (r.guests || []).map(g => `<tr><td>${esc(guestName(g)) || NA}${g.is_lead ? '<span class="lead-tag">Lead</span>' : ''}</td><td>${orNA(g.nationality)}</td><td>${orNA(g.type)}</td><td>${g.type === 'Child' && g.child_age !== '' ? esc(g.child_age) : '—'}</td></tr>`))}</div>`).join('')
    + kv([['Email', orNA(s.guest_email)], ['Contact no.', s.contact_mobile ? esc(`${s.contact_dial || ''} ${s.contact_mobile}`.trim()) : NA]]));

  /* ---------- Room Details: room type (room 1's), meal, price per room (client currency) ---------- */
  const paxText = r => {
    const g = r.guests || [], a = g.filter(x => x.type !== 'Child').length, c = g.length - a;
    return [a && `${a} adult${a > 1 ? 's' : ''}`, c && `${c} child${c > 1 ? 'ren' : ''}`].filter(Boolean).join(', ') || '—';
  };
  card($('#roomCard'), 'Room details',
    kv([['Room type', orNA(rooms[0]?.room_type)], ['Meal', orNA(s.meal)]])
    + table(['Room', 'Guest', `>Price`], rooms.map((r, i) => `<tr><td>Room ${i + 1}${rooms.length > 1 && r.room_type !== rooms[0].room_type ? `<div class="na">${esc(r.room_type)}</div>` : ''}</td><td>${paxText(r)}</td><td class="num">${money(ps.portalCurrency, r._cust)}</td></tr>`),
      rooms.length > 1 ? `<tfoot><tr><td colspan="2">Total</td><td class="num">${money(ps.portalCurrency, ps.finalPrice)}</td></tr></tfoot>` : ''));

  /* ---------- Supplier Details ---------- */
  card($('#supplierCard'), 'Supplier details',
    kv([['Supplier name', sup ? esc(sup.name) : orNA(ps.supplier)],
      ['Supplier reference', s.reference_no ? `<span class="bd-copy-line">${esc(s.reference_no)}${CopyValue.button(s.reference_no, 'supplier reference')}</span>` : NA],
      ['Price', money(ps.supplierCurrency, ps.supplierPrice)]]));

  /* ---------- Agent Rate & Financial Details (live design: rate lines, one row, calculation line, flat-markup note) ---------- */
  (() => {
    const same = ps.supplierCurrency === ps.portalCurrency, n = Number(ps.noOfRooms) || rooms.length || 1, flat = ps.markupType === 'Fixed';
    const rate = same ? 1 : Number(ps.conversionRate), rev = same ? 1 : Number(ps.reverseRate);
    const rateLine = same ? '<div class="rate-line">Same currency</div>'
      : `<div class="rate-line"><span>1 ${esc(ps.portalCurrency)} = ${rev} ${esc(ps.supplierCurrency)}</span><span>1 ${esc(ps.supplierCurrency)} ÷ ${rev} = ${rate.toFixed(4)} ${esc(ps.portalCurrency)}</span></div>`;
    const mkCell = ps.markupRule === '' || ps.markupRule == null ? '—' : flat ? `${num2(ps.markupRule)} (F)${n > 1 ? ` × ${n}` : ''}` : `${ps.markupRule} %`;
    const c = t => `${esc(t)}`;
    const calc = `(${c(ps.supplierCurrency)} ${num2(ps.supplierPrice)} ÷ ${rev}) = ${c(ps.portalCurrency)} ${num2(ps.convertedPrice)} + ${c(ps.portalCurrency)} ${num2(ps.markupAmount)}${flat && n > 1 ? ` (${num2(ps.markupRule)} × ${n} rooms)` : ''} = ${c(ps.portalCurrency)} ${num2(ps.finalPrice)}`;
    card($('#rateCard'), 'Agent rate &amp; financial details', rateLine
      + table(['Supplier', '>Supplier price', '>Conversion rate', '>Markup', '>Agent price'],
        [`<tr><td>${esc(sup?.short || sup?.code || ps.supplier || '—')}</td><td class="num">${money(ps.supplierCurrency, ps.supplierPrice)}</td><td class="num">${rate.toFixed(4)}</td><td class="num">${mkCell}</td><td class="num">${money(ps.portalCurrency, ps.finalPrice, 'agent')}</td></tr>`])
      + `<div class="calc-line"><span>${calc}</span>${flat ? '<span class="note">* Flat markup is applied per room</span>' : ''}</div>`);
  })();

  /* ---------- Contracting Comment & Special Requests (comment cut at 300 characters, Show more) ---------- */
  (() => {
    const tmp = document.createElement('div'); tmp.innerHTML = s.contracting_comment || '';
    tmp.querySelectorAll('script, style, iframe, object').forEach(x => x.remove());
    const text = tmp.textContent.trim(), long = text.length > 300;
    const comment = !text ? NA : long
      ? `<div class="bd-comment" data-full="${esc(tmp.innerHTML)}" data-short="${esc(text.slice(0, 300).trim() + '…')}">${esc(text.slice(0, 300).trim())}…</div><button type="button" class="bd-more" data-more>Show more</button>`
      : `<div class="bd-comment">${tmp.innerHTML}</div>`;
    card($('#commentCard'), 'Contracting comment &amp; special requests',
      kv([['Contracting comment', comment, true], ['Special requests', orNA(s.special_request), true]]));
    $('#commentCard').addEventListener('click', e => {
      const m = e.target.closest('[data-more]'); if (!m) return;
      const box = m.previousElementSibling, open = m.textContent === 'Show more';
      if (open) box.innerHTML = box.dataset.full; else box.textContent = box.dataset.short;
      m.textContent = open ? 'Show less' : 'Show more';
    });
  })();

  /* ---------- Cancellation Policies: for the client (agent) and the supplier; one policy for all rooms, or per room ---------- */
  (() => {
    const rowsOf = (list, cur) => {
      const L = (list || []).filter(p => p.fromDate || p.toDate);
      return L.map((p, i) => {
        const when = !p.toDate ? `${esc(dateTime(p.fromDate))} onwards` : i === 0 ? `Until ${esc(dateTime(p.toDate))}` : `${esc(dateTime(p.fromDate))} – ${esc(dateTime(p.toDate))}`;
        return `<tr><td>${when}</td><td class="num">${money(cur, p.cancellationPrice)}</td></tr>`;
      });
    };
    const block = (who, cur, key) => {
      const sets = s.onePolicy !== false ? [['For all rooms', s.cancellation_all || {}]] : rooms.map((r, i) => [`Room ${i + 1}`, r.cancellation || {}]);
      const body = sets.map(([label, pol]) => {
        const rows = rowsOf(pol[key], cur);
        return `<p class="pol-sub">${label}</p>${pol.essentialInformation ? `<p class="pol-info">${esc(pol.essentialInformation)}</p>` : ''}${rows.length ? table(['Date and time (local)', '>Cancellation fee'], rows) : `<p class="pol-info">${NA}</p>`}`;
      }).join('');
      return `<div class="pol-block"><p class="pol-title">Cancellation policies for (${who})</p>${body}</div>`;
    };
    card($('#policyCard'), 'Cancellation policies', block('Agent', ps.portalCurrency, 'agent') + block('Supplier', ps.supplierCurrency, 'supplier'));
  })();

  /* ---------- Remarks (Back office only): none → Description + Add; some → the latest 2, View all when more, Add remarks.
     The booking form saves one remark when the booking is created (by its creator, at its creation time) ---------- */
  (() => {
    const list = [...(b.remarksLog || []), ...(String(s.remarks || '').trim() ? [{ staff: b.createdBy, at: b.createdAt, text: s.remarks }] : [])]
      .sort((p, q) => String(q.at).localeCompare(String(p.at)));
    const body = !list.length
      ? `<label class="visually-hidden" for="bdRemark">Description</label><textarea class="bd-textarea" id="bdRemark" placeholder="Description"></textarea>
         <div class="bd-row-end"><button type="button" class="btn btn-primary" data-act="Add remark">Add</button></div>`
      : table(['Staff name', 'Date &amp; time', 'Remarks'], list.slice(0, 2).map(r => `<tr><td>${orNA(r.staff)}</td><td style="white-space:nowrap">${esc(dateText(r.at))}<div class="na">${esc(timeText(r.at))}</div></td><td class="bd-remark">${esc(r.text)}</td></tr>`))
        + `<div class="bd-row-end">${list.length > 2 ? '<button type="button" class="btn btn-ghost" data-act="View all remarks">View all</button>' : ''}<button type="button" class="btn btn-secondary" data-act="Add remarks"><i class="fas fa-plus" aria-hidden="true"></i>Add remarks</button></div>`;
    card($('#remarksCard'), 'Remarks (back office only)', body);
    $('#remarksCard').addEventListener('click', e => { const a = e.target.closest('[data-act]'); if (a) toast(`${a.dataset.act} — not part of this prototype yet`); });
  })();

  /* ---------- Other section: Booking cancellation details (Cancelled only) · Transactions · Booking failure reason (when set).
     Sub-sections start closed (live loads each one when it is opened) ---------- */
  const paid = Bookings.paidOf(b), refund = Bookings.refundOf(b) ?? 0, final = Number(ps.finalPrice);
  const cur = ps.portalCurrency;
  // when the booking was cancelled / failed: its last save, else a day after it was booked (never in the future)
  const endedAt = (() => {
    if (b.updatedAt) return b.updatedAt;
    const d = new Date(String(s.booking_date).slice(0, 16)); d.setDate(d.getDate() + 1); d.setHours(10, 20);
    return iso(d > new Date() ? new Date() : d);
  })();
  const sub = (key, icon, title, body) => `<div class="bd-sub closed" data-sub="${key}"><div class="bd-sub-head" data-toggle><span class="ttl"><i class="fas fa-${icon}" aria-hidden="true"></i>${title}</span>${ARROW}</div><div class="bd-sub-body">${body}</div></div>`;
  const panel = (title, rows) => `<div class="bd-panel"><h4>${title}</h4><dl>${rows.filter(Boolean).map(([k, v, cls, total]) => `<div${total ? ' class="total"' : ''}><dt>${k}</dt><dd${cls ? ` class="${cls}"` : ''}>${v}</dd></div>`).join('')}</dl></div>`;

  // Booking cancellation details (CANCELLED only). Manual bookings are cancelled only through a cancellation request → force
  // cancel (user, 2026-12-10); online ones here through a quotation (admin or client)
  const cancelDetails = () => {
    const share = paid > 0 ? (paid - refund) / paid : 0;   // part of the payment kept as the cancellation charge
    const supCharge = Math.round(ps.supplierPrice * share * 100) / 100;
    const by = manual ? 'Cancellation Request (Admin)' : b.id % 2 ? 'Agent (Quotation)' : 'Admin (Quotation)';
    const forced = manual;
    return `<div class="bd-panels">
      ${panel('Cancellation info', [['Cancellation date', esc(dateTime(endedAt))], ['Cancellation initiated by', esc(by)]])}
      ${panel('Supplier refund summary', [['Supplier total price', money(ps.supplierCurrency, ps.supplierPrice)], ['Supplier charge', money(ps.supplierCurrency, supCharge), 'charge'],
        ['Supplier refund', money(ps.supplierCurrency, ps.supplierPrice - supCharge), '', true]])}
      ${panel('Agent refund summary', [['Total price', money(cur, final)], ['Total paid', money(cur, paid)], ['Total unpaid', money(cur, Math.max(0, final - paid)), 'unpaid'],
        ['Cancellation charge', money(cur, paid - refund), 'charge'], ['Net refund', money(cur, refund), '', true]])}
      ${panel('Refund info', [['Remarks', forced ? 'Cancelled on the supplier portal (force cancel).' : 'Cancelled through the quotation.'],
        ['Markup amount', money(cur, ps.markupAmount)], ['Offset time', '-24 H'],
        ['Refund processed by', forced ? esc(`Admin (${b.createdBy || 'Ops Team'})`) : 'System'], ['Refund time', esc(dateTime(endedAt))]])}
    </div>`;
  };

  // Transactions: the client's wallet postings for this booking (bank style: a refund is credited in full, the charge debited apart)
  const transactions = () => {
    const rows = []; let bal = 20000 + (b.id * 3571) % 30000;
    const post = (type, at, debit, credit) => { const before = bal; bal = Math.round((bal - debit + credit) * 100) / 100; rows.push({ id: `HT${String(b.id * 7919 + rows.length).padStart(8, '0')}`, type, at, debit, credit, before, after: bal }); };
    if (paid > 0) post(visa ? 'Visa' : 'Reconfirm', s.booking_date, paid, 0);
    if (['CANCELLED', 'FAILED'].includes(raw) && paid > 0) {
      post('Refund', endedAt, 0, paid);
      if (paid - refund > 0) post(visa && raw === 'CANCELLED' ? 'Non Refundable' : 'Cancellation Charge', endedAt, Math.round((paid - refund) * 100) / 100, 0);
    }
    if (!rows.length) return '<p class="bd-empty">No transactions found</p>';
    const d = rows.reduce((t, r) => t + r.debit, 0), c = rows.reduce((t, r) => t + r.credit, 0), m = v => v ? money(cur, v) : '';
    return table(['Transaction ID', 'Transaction date', 'Type', '>Debit', '>Credit', '>Balance before', '>Balance after'],
      rows.map(r => `<tr><td>${r.id}</td><td style="white-space:nowrap">${esc(dateTime(r.at))}</td><td><span class="txn-type">${r.type}</span></td><td class="num">${m(r.debit)}</td><td class="num">${m(r.credit)}</td><td class="num">${money(cur, r.before)}</td><td class="num">${money(cur, r.after)}</td></tr>`),
      `<tfoot><tr><td colspan="3">Total</td><td class="num">${money(cur, d)}</td><td class="num">${money(cur, c)}</td><td colspan="2"></td></tr></tfoot>`)
      + `<div class="bd-net"><span>Net amount</span>${money(cur, Math.round((c - d) * 100) / 100)}</div>`;
  };

  // Booking failure reason: live shows it only when failed_reason is set — every failed sample has one (dummy, page-only)
  const REASONS = ['Supplier returned: room no longer available at this rate.', 'Supplier timeout: no booking confirmation within 120 seconds.', 'Supplier returned: price changed (rate mismatch).'];
  const failReason = raw === 'FAILED' ? (s.failed_reason || REASONS[b.id % REASONS.length]) : '';

  $('#otherCard').innerHTML = `<div class="card-header" data-toggle><span class="ttl">Other section</span>${ARROW}</div><div class="card-body">
    ${raw === 'CANCELLED' ? sub('cancel', 'receipt', 'Booking cancellation details', cancelDetails()) : ''}
    ${sub('txn', 'exchange-alt', 'Transactions', transactions())}
    ${failReason ? sub('fail', 'exclamation-triangle', 'Booking failure reason', `<p class="fail-reason">${esc(failReason)}</p>`) : ''}
  </div>`;

  /* ---------- collapse / expand (cards open, Other section's parts closed) ---------- */
  document.querySelector('#bdBody').addEventListener('click', e => {
    const h = e.target.closest('[data-toggle]'); if (!h || e.target.closest('[data-copy], .bd-more')) return;
    const box = h.parentElement; box.classList.toggle('closed');
    h.querySelector('.arrow').setAttribute('aria-expanded', String(!box.classList.contains('closed')));
  });
  document.querySelectorAll('#bdBody [data-toggle] .arrow').forEach(a => a.setAttribute('aria-expanded', String(!a.closest('.closed'))));
  CopyValue.wire($('#bdBody'), toast);
  $('#bdBody').hidden = false;
})();

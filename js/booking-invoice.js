/* Hotel invoice (booking-invoice.html?id=<booking ID>): what the Invoice button on Booking Details downloads.
   Same content, wording and formats as the live PDF (2026-12-24). Rules: notes/booking-details.md › Invoice */
(function () {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const id = new URLSearchParams(location.search).get('id') || '', page = document.getElementById('invPage');
  const b = Bookings.getByTxn(id), save = document.getElementById('invSave');
  if (!b || !Bookings.hasInvoice(b)) {
    save.hidden = true;
    page.innerHTML = `<p class="none">${b ? `Booking <b>${esc(id)}</b> has no invoice.` : `Booking <b>${esc(id) || '—'}</b> wasn't found.`}</p>`;
    return;
  }
  const s = b.state, ps = s.ps, cl = RefData.clientOf(s.customer_id), issuer = RefData.issuer, office = RefData.officeFor(ps.portalCurrency);
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const issued = v => { const m = String(v || '').match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);   // 24 Dec 2026 2:54 PM
    return m ? `${m[3]} ${MONTHS[m[2] - 1]} ${m[1]} ${+m[4] % 12 || 12}:${m[5]} ${+m[4] < 12 ? 'AM' : 'PM'}` : ''; };
  const dots = v => String(v || '').slice(0, 10).split('-').reverse().join('.');                      // 29.12.2026
  const n = (c, w) => `${c} ${w}${c === 1 ? '' : 's'}`;
  const amount = `${esc(ps.portalCurrency)} ${Number(Bookings.invoiceAmount(b)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const guests = s.rooms.flatMap(r => r.guests || []), lead = guests.find(g => g.is_lead);
  const leadName = lead ? [lead.title, lead.first_name, lead.last_name].filter(Boolean).join(' ') : s.lead_pax_name;
  const nights = Math.round((new Date(`${s.check_out}T00:00:00Z`) - new Date(`${s.check_in}T00:00:00Z`)) / 864e5);
  // billed to: the lead guest with the booking's contact on an in-house booking (user, 2026-12-27), else the client
  const bill = Bookings.isInHouse(b) ? { name: leadName, email: s.guest_email, phone: { dial: s.contact_dial, number: s.contact_mobile } } : cl;
  const kv = (k, v) => String(v ?? '').trim() ? `<span>${k}:</span> ${esc(v)}<br>` : '';   // an empty value leaves its line out
  const phone = p => p?.number ? `${p.dial || ''} ${p.number}`.trim() : '';
  // hotel, address exactly as saved (the city is not added, as live), phone
  const where = [s.hotel_name, s.address, s.hotel_phone_number && `Phone: ${s.hotel_phone_number}`]
    .filter(v => String(v || '').trim()).map(esc).join(', ');

  document.title = `${b.txn}-Invoice`;   // the name "Save as PDF" suggests
  page.innerHTML = `<article class="sheet">
    <header class="header"><img src="assets/invoice-logo.svg" alt="mynztrip.com"><div class="meta"><span class="pill">Hotel Voucher</span><h1 class="bid"><span>Booking ID:</span> ${esc(b.txn)}</h1><p class="issued">Date of Issue: <b>${issued(s.booking_date)}</b></p></div></header>
    <section class="parties two">
      <div><p class="eyebrow">Issued By</p><p class="party">${esc(issuer.name)}</p><p class="kv">${kv('Email', issuer.email)}${kv('Phone', issuer.phone)}${kv('Address', issuer.address)}</p></div>
      <div><p class="eyebrow">Billed To</p><p class="party">${esc(bill?.name)}</p><p class="kv">${kv('Email', bill?.email)}${kv('Phone', phone(bill?.phone))}${kv('Address', bill?.address)}</p></div>
    </section>
    <section class="panel"><h2>Service Details <small>Booking ${esc(b.txn)}</small></h2>
      <div class="customer two"><div><p class="l">Customer details</p><p class="v">${esc(office.name)}</p></div><div><p class="l">Customer legal address</p><p class="v">${esc(office.address)}</p></div></div>
      <table><thead><tr><th>Name of the service</th><th>Amount</th></tr></thead><tbody>
        <tr><td><b>Hotel booking ID ${esc(b.txn)}</b>, guests: ${esc(leadName)}, ${dots(s.check_in)} – ${dots(s.check_out)}, ${where}<p class="stay">${n(nights, 'Night')} · ${n(s.rooms.length, 'Room')} · ${n(guests.length, 'Guest')}</p></td><td>${amount}</td></tr>
        <tr class="total"><td>Total</td><td>${amount}</td></tr></tbody></table></section>
    <section class="sales"><div class="by"><img src="assets/invoice-sales.png" alt=""><div><p class="eyebrow">Sales By</p><b>${esc(office.name)}</b></div></div><div class="thanks"><b>Thanks for your business!</b><span>We wish you a pleasant stay.</span></div></section>
    <footer class="foot"><span>mynztrip.com · ${esc(issuer.email)} · ${esc(issuer.phone)}</span><span>Page 1 of 1</span></footer>
  </article>`;
  save.addEventListener('click', () => window.print());
})();

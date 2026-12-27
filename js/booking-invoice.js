/* Hotel invoice (booking-invoice.html?id=<booking ID>): what the Invoice button on Booking Details downloads.
   Markup, wording and formats of the original design, voucher/output/voucher-v2.html (user, 2026-12-27). Rules: notes/booking-details.md › Invoice */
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
  const issued = v => { const m = String(v || '').match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);   // 24 Dec 2026, 2:54 PM
    return m ? `${m[3]} ${MONTHS[m[2] - 1]} ${m[1]}, ${+m[4] % 12 || 12}:${m[5]} ${+m[4] < 12 ? 'AM' : 'PM'}` : ''; };
  const dots = v => String(v || '').slice(0, 10).split('-').reverse().join('.');                      // 29.12.2026
  const n = (c, w) => `${c} ${w}${c === 1 ? '' : 's'}`;
  const amount = `${Number(Bookings.invoiceAmount(b)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${esc(ps.portalCurrency)}`;
  const guests = s.rooms.flatMap(r => r.guests || []), lead = guests.find(g => g.is_lead);
  const leadName = lead ? [lead.title, lead.first_name, lead.last_name].filter(Boolean).join(' ') : s.lead_pax_name;
  const nights = Math.round((new Date(`${s.check_out}T00:00:00Z`) - new Date(`${s.check_in}T00:00:00Z`)) / 864e5);
  // an agency booking: B2B and not in-house. Only it shows Customer details + legal address, and names the agency as Sales By
  // (user, 2026-12-27); in-house and B2C bookings leave the block out and Sales By is our own office
  const agency = s.platform === 'B2B' && !Bookings.isInHouse(b) ? cl : null;
  const kv = (k, v) => String(v ?? '').trim() ? `<span>${k}:</span> ${esc(v)}<br>` : '';   // an empty value leaves its line out
  const phone = s.contact_mobile ? `${s.contact_dial || ''} ${s.contact_mobile}`.trim() : '';
  // hotel, address exactly as saved (the city is not added), phone
  const where = [s.hotel_name, s.address, s.hotel_phone_number && `Phone: ${s.hotel_phone_number}`]
    .filter(v => String(v || '').trim()).map(esc).join(', ');

  document.title = `${b.txn}-Invoice`;   // the name "Save as PDF" suggests
  page.innerHTML = `<article class="sheet">
    <section class="card header">
      <img src="assets/invoice-logo.png" alt="mynztrip.com">
      <div class="header-meta"><div class="doc-type">Hotel Voucher</div><div class="booking-id"><span>Booking ID:</span> ${esc(b.txn)}</div><div class="issued">Date of Issue: <b>${issued(s.booking_date)}</b></div></div>
    </section>
    <section class="card parties grid-2 mt">
      <div><p class="eyebrow">Issued By</p><p class="party-name">${esc(issuer.name)}</p><p class="kv">${kv('Email', issuer.email)}${kv('Phone', issuer.phone)}${kv('Address', issuer.address)}</p></div>
      <div><p class="eyebrow">Billed To</p><p class="party-name" style="text-transform:none">${esc(leadName)}</p><p class="kv">${kv('Email', s.guest_email)}${kv('Phone', phone)}</p></div>
    </section>
    <section class="panel mt">
      <div class="panel-title">Service Details <small>Booking ${esc(b.txn)}</small></div>
      ${agency ? `<div class="customer"><div><div class="lbl">Customer details</div><div class="val">${esc(agency.name)}</div></div><div><div class="lbl">Customer legal address</div><div class="val">${esc(agency.address) || '—'}</div></div></div>` : ''}
      <table class="data service">
        <thead><tr><th>Name of the service</th><th class="r col-amt">Amount</th></tr></thead>
        <tbody>
          <tr><td class="desc"><b>Hotel booking ID ${esc(b.txn)}</b>, guests: ${esc(leadName)}, ${dots(s.check_in)} – ${dots(s.check_out)}, ${where}<div class="stay-meta">${n(nights, 'Night')} · ${n(s.rooms.length, 'Room')} · ${n(guests.length, 'Guest')}</div></td><td class="r num">${amount}</td></tr>
          <tr class="total"><td>Total</td><td class="r num amount">${amount}</td></tr>
        </tbody>
      </table>
    </section>
    <section class="sales mt">
      <div class="sales-agent">
        <div class="agent-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg></div>
        <div><p class="eyebrow">Sales By</p><div class="agent-name">${esc((agency || office).name)}</div></div>
      </div>
      <div class="sales-thanks"><div class="thanks-title">Thanks for your business!</div><div class="thanks-sub">We wish you a pleasant stay.</div></div>
    </section>
    <footer class="page-footer"><span>mynztrip.com · ${esc(issuer.email)} · ${esc(issuer.phone)}</span><span>Page 1 of 1</span></footer>
  </article>`;
  save.addEventListener('click', () => window.print());
})();

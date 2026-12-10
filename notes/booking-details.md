# Hotel Booking Details — dev notes

Page: `booking-details.html?id=<booking ID>&returnUrl=<list page>` · Live portal: `/admin/booking-management-hotel/hotel-details/<booking ID>?returnUrl=…`
Scope: the whole page (built 2026-12-10). The buttons show exactly as live, but they don't do anything yet (user, 2026-12-10): a click shows "‹button› — not part of this prototype yet".

## Opening it

- From All Booking: **Booking ID** opens it in a **new tab**; the **eye** (View details) opens it in the **same tab** (as live).
- **Back arrow**: goes to `returnUrl` (All Booking). Live falls back to the dashboard; the prototype falls back to All Booking.
- Unknown ID: "Booking ‹ID› wasn't found" + Back to All Booking.
- Prototype only: "open a sample" (dashed, under the head) jumps to one booking of each kind: raw status × manual / online × visa.

## Status

- **Booking status** (in Hotel details) shows the status the list shows: CANCELLATION IN PROGRESS shows its previous status (Confirmed / Reconfirmed); REQUESTED FOR CANCEL and FORCE CANCEL show Cancellation in progress; PENDING shows Booking in progress.
- **The header buttons follow the RAW status**, so a booking in CANCELLATION IN PROGRESS shows "Reconfirmed" but gets Show quotation.

## Header buttons (left → right)

| Button | Shows when |
|---|---|
| Refresh | always |
| Download ▾ | Reconfirmed. B2B agent: Agent (no price) / Agent (with price) / In-house (no price) / In-house (with price); anyone else: No price / With price |
| Invoice | Reconfirmed, or Confirmed visa booking |
| Modify | manual booking, and not Failed / Cancelled / Requested for cancel / Force cancel / Cancellation in progress |
| Reconfirm | Confirmed and not a visa booking |
| History ▾ | always: Status history · HCN history (only when an HCN is set) · Booking history |
| Cancel booking / Show quotation | Confirmed, Reconfirmed → Cancel booking; Cancellation in progress → Show quotation |
| Force cancel | Requested for cancel, Force cancel |
| Add HCN / Update HCN | every status except Cancelled; Update when an HCN is set |

Per raw status (after Refresh):

| Raw status | Buttons |
|---|---|
| Confirmed (not visa) | Modify (manual) · Reconfirm · History · Cancel booking · Add/Update HCN |
| Confirmed (visa) | Invoice · Modify (manual) · History · Cancel booking · Add/Update HCN |
| Reconfirmed | Download · Invoice · Modify (manual) · History · Cancel booking · Add/Update HCN |
| Cancellation in progress | History · Show quotation · Add/Update HCN |
| Requested for cancel / Force cancel | History · Force cancel · Add/Update HCN |
| Cancelled | History |
| Booking in progress / Pending | History · Add/Update HCN |
| Failed | History · Add/Update HCN |

- Visa booking = a Confirmed booking paid in part (Partially Paid).
- Manual bookings are cancelled only through Request for cancellation → Force cancel; they never reach Cancellation in progress.

## Sections

Every section is collapsible and open, the same for every status, except the Other section's parts.

Left column
- **Hotel details: ‹booking ID›** (copy): Hotel name, Address, Country, City, Telephone, HCN (copy) · Booking date (+ time), Check-in date, Check-out date, Deadline date, Deadline time (— when none), Category (stars) · Booking status.
- **Guest details**: per room, Name (Lead tag on the lead guest) / Nationality / Type / Age (children only); then Email, Contact no.
- **Room details**: Room type (room 1's), Meal; table Room / Guest (adults, children) / Price (client currency); a Total row when there's more than one room.
- **Supplier details**: Supplier name, Supplier reference (copy), Price (supplier currency).

Right column
- **Agent rate & financial details** (live design): rate lines `1 ‹client cur› = ‹reverse rate› ‹supplier cur›` and `1 ‹supplier cur› ÷ ‹reverse rate› = ‹conversion rate› ‹client cur›` ("Same currency" when they match); one row Supplier (short code) / Supplier price / Conversion rate (4 dp) / Markup (`10 %`, or `25.00 (F)` per room, `× n` for more than one room) / Agent price; calculation line `(supplier price ÷ reverse rate) = converted + markup = agent price`; "* Flat markup is applied per room" for a fixed markup.
- **Contracting comment & special requests**: the comment (cut at 300 characters with Show more / Show less), Special requests. N/A when empty.
- **Cancellation policies**: for (Agent) in the client currency, then (Supplier) in the supplier currency; "For all rooms" or per room; the essential information line; rows "Until ‹date time›", "‹from› – ‹to›", "‹date time› onwards" with the cancellation fee.
- **Remarks (back office only)**: no remarks → Description + Add; remarks → Staff name / Date & time / Remarks, the latest 2, View all when there are more, Add remarks. The booking form's remark shows as one remark by the booking's creator at its creation time.

Full width
- **Other section** (open); its parts start closed:
  - **Booking cancellation details**: Cancelled only. Cancellation info (date, initiated by) · Supplier refund summary (total price, charge, refund; supplier currency) · Agent refund summary (total price, total paid, total unpaid, cancellation charge, net refund) · Refund info (remarks, markup amount, offset time, refund processed by, refund time).
  - **Transactions**: always. Transaction ID / date / Type / Debit / Credit / Balance before / after, Total, Net amount; "No transactions found" when nothing was paid.
  - **Booking failure reason**: only when the booking has one (every Failed booking).

## Prototype data (assumptions — dummy, not live rules)

- Transactions are made up from the booking's payment: one payment (Visa for a visa booking, else Reconfirm); a cancelled or failed booking that was paid gets a full Refund credit and, when not everything comes back, a separate Cancellation Charge (Non Refundable for a cancelled visa booking) debit. Wallet balances are made up.
- Cancellation details: the charge is what was paid minus the refund; the supplier charge is the same share of the supplier price. Initiated by: manual → Cancellation Request (Admin); online → Admin or Agent (Quotation). Offset time is always -24 H.
- Failure reasons are sample texts.
- Every prototype client is a B2B agent, so Download always lists the 4 options.
- Not shown: the Commission Remarks amount the booking form saves (live has no place for it on this page).

## Changelog

- 2026-12-10: Page added: every section, header buttons and Booking status by status as live; buttons show a "not part of this prototype yet" message. Opened from All Booking (Booking ID = new tab, eye = same tab).

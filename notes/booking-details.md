# Hotel Booking Details — dev notes

Page: `booking-details.html?id=<booking ID>&returnUrl=<list page>` · Live portal: `/admin/booking-management-hotel/hotel-details/<booking ID>?returnUrl=…`
Scope: the whole page (built 2026-12-10), in the live page's own format, colours and font (live's layout, wording, date formats and styles copied as they are). The buttons show exactly as live, but they don't do anything yet (user, 2026-12-10): a click shows "‹button› — not part of this prototype yet".

## Opening it

- From All Booking: **Booking ID** opens it in a **new tab**; the **eye** (View details) opens it in the **same tab** (as live).
- **Back arrow**: goes to `returnUrl` (All Booking). Live falls back to the dashboard; the prototype falls back to All Booking.
- Unknown ID: "Booking ‹ID› wasn't found" + Back to All Booking.
- Prototype only: "open a sample" (above the page) (dashed, under the head) jumps to one booking of each kind: raw status × manual / online × visa.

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
| Cancel Booking / Show Quotation | Confirmed, Reconfirmed → Cancel Booking; Cancellation in progress → Show Quotation |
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

Every card is collapsible and open, the same for every status, except the Other Section's parts. Labels, wording and formats as live.

Left column
- **Hotel Details: ‹booking ID›** (copy): Hotel Name, Address (cut + fade when too long; hover shows it all), Country, City, Telephone, HCN (copy when set) · Booking Date, Check-in Date, Check-out Date, Deadline Date, Deadline Time ("-" when none), Category (stars; row hidden when none) · Booking Status (coloured: CONFIRMED green, RECONFIRMED purple, CANCELLATION IN PROGRESS red / orange, CANCELLED dark red, BOOKING IN PROGRESS indigo, FAILED rose). Empty values: N/A.
- **Guest Details**: per room a "Room n" table Name / Nationality / Type / Age ("-" for adults); then Email / Contact No.
- **Room Details**: Room Type (room 1's), Meal (when set); table Room / Guest (number of guests) / Price (client currency, 2 decimals).
- **Supplier Details**: table Supplier Name / Reference / Price (supplier currency, 2 decimals).

Right column
- **Agent Rate & Financial Details**: rate note `1 ‹client cur› = ‹reverse rate› ‹supplier cur›` / `1 ‹supplier cur› ÷ ‹reverse rate› = ‹conversion rate› ‹client cur›` ("Same currency" when they match); table Supplier / Supplier Price / Conversion Rate / Markup (`10 %`, fixed `500 (F)`, `× n` for more than one room) / Agent Price; calculation line `(supplier price ÷ reverse rate) = converted + markup = agent price`; "* Flat Markup Is Applied Per Room" for a fixed markup. Numbers as stored (no forced decimals), as live.
- **Contracting Comment & Special Requests**: Contracting Comment (N/A when empty; cut at 300 characters with Show More / Show Less); Special Requests row only when there is one.
- **Cancellation Policies**: "Cancellation policies for (Agent)" in the client currency, then "(Supplier)" in the supplier currency; "For All Room" or per room; the essential information line; rows "Until Dec 29, 2026, 23:59", "‹from› - ‹to›", "Dec 30, 2026, 00:00 Onwards" with the fee.
- **Remarks (Back office only)**: none → Description + "Add remark here..." + Add (enabled once something is typed); some → Staff Name (email under it) / Date & Time (07-Dec-2026 07:40 PM) / Remarks, the latest 2, Show More (n) when there are more than 2, Add Remarks. The booking form's remark shows as one remark by the booking's creator at its creation time.

Full width
- **Other Section** (open); its parts start closed and, while closed, show a summary on the title bar:
  - **Booking Cancellation Details** — Cancelled only. Summary "Supplier Refund ‹cur amount› · Net Refund ‹cur amount›". Cancellation Info (Cancellation Date, Cancellation Initiated By) · Supplier Refund Summary (Supplier Total Price, Supplier Charge, Supplier Refund) · Markup Amount, Offset Time · Refund Info (Remarks, Refund Processed By, Refund Time, Manual Request Time for a manual cancellation request) · Agent Refund Summary (Total Price, Total Paid, Total Unpaid, Non Refundable / Cancellation Charge, Net Refund). Dates "08 Dec, 2026 · 01:59 PM".
  - **Transactions** — always. Summary "n transaction(s)". Transaction ID (copy) / Transaction Date (+ time) / Type / Debit / Credit / Balance Before / Balance After; Total; Net Amount ("−" when negative). "No transactions found" when nothing was paid.
  - **Booking Failure Reason** — only when the booking has one (every Failed sample). Summary = the reason.

## Prototype data (assumptions — dummy, not live rules)

- Transactions are made up from the booking's payment: one payment (Visa for a visa booking, Reconfirm for a Reconfirmed one, else Hold); a cancelled or failed booking that was paid gets a full Refund credit and, when not everything comes back, a separate Cancellation Charge (Non Refundable for a cancelled visa booking) debit. Wallet balances are made up.
- Cancellation details: the charge is what was paid minus the refund; the supplier charge is the same share of the supplier price. Initiated by: manual → Cancellation Request (Admin); online → Admin or Agent (Quotation). Offset time is always -24 H.
- Failure reasons are sample texts.
- Every prototype client is a B2B agent, so Download always lists the 4 options.
- Not shown: the Commission Remarks amount the booking form saves (live has no place for it on this page).

## Changelog

- 2026-12-10: Page added: every section, header buttons and Booking status by status as live; buttons show a "not part of this prototype yet" message. Opened from All Booking (Booking ID = new tab, eye = same tab).
- 2026-12-10: Rebuilt in the live page's format, colours and font (user): grey page with one white panel, navy rounded card headers, "Label : value" rows, grey tables, live's buttons (light Refresh / Invoice / Modify / History, green Download, red Cancel Booking / Show Quotation / Force Cancel, navy Reconfirm and Add / Update HCN), live's wording and date formats (07 Dec, 2026; Dec 29, 2026, 23:59; 07-Dec-2026 07:40 PM). Room table shows the guest count; Supplier details is a table (Supplier Name / Reference / Price); Contact no. without a space; Remarks list shows the staff email under the name and Show More (n) when there are more than 2; Other section parts show a summary on their title bar while closed (Supplier refund · Net refund; n transactions; the failure reason).


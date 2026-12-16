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

## Header buttons

Only two buttons: **Refresh · Actions** (2026-12-16), on every status. Actions holds the portal's own buttons for the booking's status, in this order (which show when: tables below):

Download ▾ · Invoice · Modify · Reconfirm · History ▾ · Add/Update HCN · Show Quotation / Cancel Booking / Force Cancel

- Download and History open their choices under themselves inside the menu; opening one closes the other, and both are closed again the next time the menu opens.
- Refresh: icon and text; on phones (under 640px wide) the icon only, with its name as the tooltip. The icon turns until the refresh finishes; clicks during that do nothing.
- Actions opens a menu under the button; on phones (under 640px wide) it opens as the portal's side drawer, from the right. It closes on choosing an action, a click outside, Escape, or × (phones).

### When each action shows

| Button | Shows when |
|---|---|
| Refresh | always |
| Download ▾ | Reconfirmed. B2B agent: Agent (no price) / Agent (with price) / In-house (no price) / In-house (with price); anyone else: No price / With price |
| Invoice | Reconfirmed, or Confirmed visa booking |
| Modify | manual booking, and Confirmed (visa too) or Reconfirmed; never on an online booking |
| Reconfirm | Confirmed and not a visa booking |
| History ▾ | always: Status history · HCN history (only when an HCN is set) · Booking history |
| Cancel Booking / Show Quotation | Confirmed, Reconfirmed → Cancel Booking; Cancellation in progress → Show Quotation |
| Force cancel | Requested for cancel, Force cancel |
| Add HCN / Update HCN | Confirmed, Reconfirmed only (the live portal shows it on every status except Cancelled); Update when an HCN is set |

All actions per raw status (after Refresh):

| Raw status | Buttons |
|---|---|
| Confirmed (not visa) | Modify (manual) · Reconfirm · History · Cancel booking · Add/Update HCN |
| Confirmed (visa) | Invoice · Modify (manual) · History · Cancel booking · Add/Update HCN |
| Reconfirmed | Download · Invoice · Modify (manual) · History · Cancel booking · Add/Update HCN |
| Cancellation in progress | History · Show quotation |
| Requested for cancel / Force cancel | History · Force cancel |
| Cancelled | History |
| Booking in progress / Pending | History |
| Failed | History |

- Visa booking = a Confirmed booking paid in part (Partially Paid).
- Manual bookings are cancelled only through Request for cancellation → Force cancel; they never reach Cancellation in progress.

## Sections

Every card is collapsible and open, the same for every status, except the Other Section's parts. Labels, wording and formats as live. An empty value reads "Not Available" (marked apart from real values) everywhere on the page. Exception: an empty HCN reads "Not Added Yet" (staff add it after booking).

Summary (top, under the title and buttons; not collapsible). Order: Booking ID · Client · Stay · Booking Status (Client price removed 2026-12-12: it is shown in Supplier and Price)
- **Booking ID** (copy) · **Booking Status** (the shown status, coloured as below) · **Client** as the All Booking list shows it: "‹platform› › ‹client code›" (copy) above the client name; hover shows Platform / Client Code / Client Name; "—" when there is no client. · **Stay**: check-in → check-out ("20 Feb, 2027 → 23 Feb, 2027"; Not Available for a missing date). Its upper line adds the room count, guest count and a nights pill: "3 rooms · 4 adults, 1 child [3 nights]" (no "Stay" label; "Stay" only when there is nothing to count) (nights = days between the two dates, shown only when both dates are set and it is above 0) (singular for 1; children part only when there are children). Hover: guests per room, e.g. "Room 1: 1 adult, 1 child (child 8)". Filled step by step; more items move here later.

Left column
- **Guest and Room Details** (replaces the old Guest Details and Room Details; no room / guest counts, the Summary covers those): a table with the columns Room ("Room n"), Room Type, Meal (the booking's meal on every room), Guest (name; Lead marked on the lead guest), Nationality, Type ("Adult", or for a child the age first: "8 yrs · Child"; "Not Available · Child" when the age is not set), and last the room's Price (client currency, 2 decimals). One row per guest; the room's values show once, on its first guest's row. Less width: the meal goes under the room type and the type under the nationality (the column names say so); tablets: nationality and type under the guest's name. Phones: no table, each room with its guests under it. Last row, Contact: the booking's Contact No (dial code + number) and Email, each with copy (several emails: count + copy menu, as Hotel Details). Empty values: Not Available. Table values always show in full (they wrap); only a long contact email fades (full value on hover).
- **Hotel Details** (the redesigned card; the old one was removed): Hotel Name, with the stars (category) at the top right of the card body on the same line, hidden when none · one line "Address · City, Country" (empty parts left out; Not Available when all empty; hover names each part) · HCN (copy when set; "Not Added Yet" when none, as staff add it later), Booking Date, Deadline (deadline date and 24-hour time, e.g. "16 Feb, 2027 23:59"; "-" when none) · a Telephone row and an Email row (hotel contact; each none to a couple of values in one field, separated by ","; shown on one line as "a, b", Not Available when none; hover lists them all). Copy: one value = the copy icon copies it; several = the icon shows how many and opens a menu with each value in full (click one to copy it) and "Copy all" (copies "a, b"); the menu stays open after a copy (the copied row blinks there; Copy all: every value row) and closes on its icon again, a click elsewhere, Escape, scroll or resize. Order at every width: HCN, Telephone and Email, Booking Date, Deadline. · (Booking Status lives in the Summary: CONFIRMED green, RECONFIRMED purple, CANCELLATION IN PROGRESS red / orange, CANCELLED dark red, BOOKING IN PROGRESS indigo, FAILED rose). Empty values: Not Available. Any long value stays on one line and fades out on the right (full value on hover).
- **Supplier Details**: removed — its Supplier Name, Reference and Price are shown in Supplier and Price.

Right column
- **Supplier and Price** (replaces Agent Rate & Financial Details, same data): Supplier, Supplier Reference (copy; Not Available when none), Supplier Price, Conversion Rate, Markup (`10 %`, or `500 (F) × N` for a flat per-room markup on N rooms), Client Price with an info button. The info button opens the Client Total Price Calculation Breakdown popup (same as the Summary's): Supplier price, Rate, Reverse rate (when currencies differ), Converted, Markup, Client total price, Payment, Paid, Refunded; note "Flat markup is applied per room." when flat. (The rate lines, calculation line and flat-markup line that were printed in the card moved into this popup, 2026-12-12.)
- **Cancellation Policies** (above Contracting Comment, 2026-12-12; replaced the old Cancellation Policies card, same data): one table per scope, "All rooms" or "Room n" + its room type; the essential information line under it. Then two separate tables, exactly as the policies are stored (client and supplier policies are never merged): **Client** and **Supplier** (the name is in the table's head row, before "Date and time"; the currency shows only on the fees), each Date and time (Local, or UTC ±h:mm when the booking uses UTC) | Fee, one row per policy: first "Until ‹to›", last "From ‹from›", others "‹from› – ‹to›" (no From = Until ‹to›, no To = From ‹from›, neither = "-"); dates "16 Feb, 2027 23:59" (24-hour time, no dot between date and time). Fee 0 = Free; no policies on a side = Not Available. Wide card: Client | Supplier side by side; otherwise Client above Supplier. Prototype samples: every sample shows one policy variation, named in the picker ("policy: …"; data.js `PICK`): refundable 12345 / 12552 / 12564 · per room 12402 (non-refundable + refundable) / 12582 (refundable, stepped, non-refundable) · non-refundable 12513 / 12546 · stepped 12419 / 12531 / 12576 · fully free 12516 / 12558 / 12579 · missing dates 12525 / 12549 · UTC time 12534 / 12540 · no essential information 12528 / 12543 · no supplier policy 12519 / 12561 · no client policy 12537 / 12570.
- **Contracting Comment & Special Requests** (redesigned 2026-12-12; full width): two values, always both shown, Not Available when empty. Side by side on desktop, one below the other on tablets and phones. **Contracting Comment** = the booking form's rich text, shown with its formatting (bold, italic, underline, numbered and bulleted lists); scripts and event attributes are stripped. When taller than 6 lines it is cut at 6 lines with Show More / Show Less (cut by height, so formatting is kept; rechecked when the card width changes). **Special Requests** = plain text, line breaks kept. Sample with a long comment: 12582; short: 12345; none: most others.
- **Cancellation Policies** (old live-look card): removed 2026-12-12; the redesigned Cancellation Policies card above replaces it.
- **Remarks (Back office only)** (redesigned 2026-12-12, full width): the box to add a remark is always at the top ("Add remark here...", Add enabled once something is typed; it starts as one line and grows with the text, then scrolls; Enter starts a new line, only Add saves). Below it the remarks, newest first; each one: a line "staff name · email · date time" (date "07 Dec, 2026 19:40", 24-hour, as the page's other date-times; no email = left out), the full text below it at full width (line breaks kept, never cut). The latest 2 show; Show all (n) / Show less for the rest. No list when there are none. Same layout at every width; on a narrow card the first line wraps between its parts (no "·" at a line start). The booking form's remark shows as one remark by the booking's creator at its creation time. Add: the remark is first saved to the backend; once saved, the remarks list is fetched again from the API and shown as returned (newest first, so the new remark is on top; its writer and time come from the server). While saving, the box and Add are locked and Add reads "Adding…"; while the list loads, the list is dimmed. If saving fails, the typed text stays in the box and an error toast shows; if the list fetch fails, the previous list stays and an error toast shows. Prototype: both calls are simulated with a short delay; the remark is saved by Super Admin, now (marked `added`; survives the seed sync). Samples: 12582 = 4 remarks (Show all, a multi-line one); 12345 = 1; most others none.

Full width
- **Other Section** (redesigned 2026-12-12, full width: one card, its parts one below the other, the card itself collapses; each part (Booking Failure Reason, Booking Cancellation Details, Transactions) also collapses on its title and starts closed (2026-12-13); order Booking Failure Reason (failed, a red note) · Booking Cancellation Details (cancelled: one framed box (2026-12-13): in this order at every width: Cancellation &amp; Refund Time (cancel and refund happen at the same time, so one value), Manual Request Time (manual only), Markup Amount, Offset Time, Cancellation Initiated By, Refund Processed By ("System" online; an admin's name + email manual, on its own full row; fades only if still too long, full on hover), and Remarks always the last full row. Laid out by the values' known lengths: wide card one row of facts; medium 3 columns; phone one per row with Markup Amount and Offset Time side by side; then the "Supplier" table (Total Price, NRF / Cancellation Charge, Net Refund; renamed 2026-12-13) and the "Client" table (both charge lines read "NRF / Cancellation Charge"); side by side, the Supplier table leaves a blank space across from the Client's Total Paid / Total Unpaid so the charge and result rows line up and both tables end level (2026-12-13), side by side when wide, the result row tinted; Total Unpaid always amber, charges red) · Transactions (same columns, date and time on one line "12 Dec, 2026 10:21", Total and Net Amount rows; when the card is narrower than 900px each transaction is its own block: ID with the type right after it on top, date under them, then Debit / Credit and Balance Before / After as label-over-value pairs, Total with Debit / Credit, Net Amount on one line (2026-12-13); from 560px card width, ID · type ... date (at the right) on one line and the four amounts on one line in four columns, Total's Debit / Credit under them)). Before: (open); its parts start closed and, while closed, show a summary on the title bar:
  - **Booking Cancellation Details** — Cancelled only. Summary "Supplier Refund ‹cur amount› · Net Refund ‹cur amount›". Cancellation Info (Cancellation Date, Cancellation Initiated By) · Supplier Refund Summary (Supplier Total Price, Supplier Charge, Supplier Refund) · Markup Amount, Offset Time · Refund Info (Remarks, Refund Processed By, Refund Time, Manual Request Time for a manual cancellation request) · Agent Refund Summary (Total Price, Total Paid, Total Unpaid, Non Refundable / Cancellation Charge, Net Refund). Dates "08 Dec, 2026 13:59" (24-hour; Transactions: time under the date, 24-hour).
  - **Transactions** — always. Summary "n transaction(s)". Transaction ID (copy) / Transaction Date (+ time) / Type / Debit / Credit / Balance Before / Balance After; Total; Net Amount ("−" when negative). "No transactions found" when nothing was paid.
  - **Booking Failure Reason** — only when the booking has one (every Failed sample). Summary = the reason.

## Prototype data (assumptions — dummy, not live rules)

- Transactions are made up from the booking's payment: one payment (Visa for a visa booking, Reconfirm for a Reconfirmed one, else Hold); a cancelled or failed booking that was paid and gets something back gets a full Refund credit and, when not everything comes back, a separate Cancellation Charge debit. When nothing comes back (non-refundable, e.g. a cancelled visa booking) nothing is posted: non-refundable is not a ledger entry (user, 2026-12-13). Wallet balances are made up.
- Cancellation details: the charge is what was paid minus the refund; the supplier charge is the same share of the supplier price. Initiated by: manual → Cancellation Request (Admin); online → Admin or Agent (Quotation). Offset time is always -24 H.
- Failure reasons are sample texts.
- Every prototype client is a B2B agent, so Download always lists the 4 options.
- Commission Remarks (Back office only) is a new card on this page (2026-12-12), not on live.

## Changelog

- 2026-12-10: Page added: every section, header buttons and Booking status by status as live; buttons show a "not part of this prototype yet" message. Opened from All Booking (Booking ID = new tab, eye = same tab).
- 2026-12-10: Rebuilt in the live page's format, colours and font (user): grey page with one white panel, navy rounded card headers, "Label : value" rows, grey tables, live's buttons (light Refresh / Invoice / Modify / History, green Download, red Cancel Booking / Show Quotation / Force Cancel, navy Reconfirm and Add / Update HCN), live's wording and date formats (07 Dec, 2026; Dec 29, 2026, 23:59; 07-Dec-2026 07:40 PM). Room table shows the guest count; Supplier details is a table (Supplier Name / Reference / Price); Contact no. without a space; Remarks list shows the staff email under the name and Show More (n) when there are more than 2; Other section parts show a summary on their title bar while closed (Supplier refund · Net refund; n transactions; the failure reason).
- 2026-12-10: Redesign step 1 (user): new Summary section at the top. Booking ID (with copy) moved there from the Hotel Details title, Booking Status moved there from the last Hotel Details row.
- 2026-12-10: Summary: Client added (All Booking list format).
- 2026-12-10: Summary: Stay (check-in → check-out) added; Check-in Date / Check-out Date rows removed from Hotel Details.
- 2026-12-10: Summary Stay: night count between the dates; room + guest counts on its label line; per-room hover.
- 2026-12-10: Summary: Client price added with the payment icon (All Booking list amounts, icons and tooltips).
- 2026-12-10: Summary Stay: nights pill moved to the upper line; dates joined by a plain →.
- 2026-12-10: Summary Stay: "Stay ›" prefix removed to keep it compact.
- 2026-12-10: Summary Client price hover: conversion info added (supplier cost, rate, converted).
- 2026-12-10: Summary responsive: one row on wide screens, wraps on narrower ones (dividers follow), phones (≤640px) show two columns in the same order: Booking ID / Client price | Client / Booking Status / Stay.
- 2026-12-10: Summary order changed to Booking ID · Client price · Client · Booking Status · Stay (wraps better on tablets).
- 2026-12-10: Summary on phones follows the desktop order: Booking ID / Client price | Client / Booking Status / Stay.
- 2026-12-10: Summary layouts by its own width: one row (≥960px), 3 aligned columns (600–959px: Booking ID | Client price | Client / Booking Status | Stay), 2 aligned columns (<600px: Booking ID / Client price | Client / Booking Status / Stay).
- 2026-12-11: Summary grid columns sized to their content (Client takes the rest), so status / price / stay stay on one line at every width.
- 2026-12-11: Summary on the smallest phones (summary under 290px, e.g. 360px screens): one item per row.
- 2026-12-11: Summary order: Booking Status moved after Stay (all layouts).
- 2026-12-11: Subtitle "Manage and review complete hotel information" removed from the page title.
- 2026-12-11: New card "Supplier and Price" at the top of the right column, above Agent Rate & Financial Details. Shows: Supplier (name), Supplier reference (copy; N/A if none); price flow Supplier price → Converted (only when supplier and client currencies differ) → Markup (label "Markup 10%", or "Flat markup × N" when a flat per-room markup covers N rooms; value = markup amount) → Client price; rate line "Rate 1 {supplier cur} = {rate} {client cur}" and the reverse rate, or "Same currency, no conversion". Collapsible like the other cards. Agent Rate & Financial Details is unchanged for now (to be redesigned next).
- 2026-12-11: Supplier and Price card emptied (header only); its content will be added item by item.
- 2026-12-11: Supplier and Price card now holds the same data as Agent Rate & Financial Details (management's fixed set), values printed the same way: Supplier, Supplier Price, Conversion Rate (1 when same currency), Markup ("10 %", or "500 (F) × N" for a flat per-room markup on N rooms), Agent Price; rate lines "1 {supplier cur} ÷ {reverse} = {rate} {client cur}" and "1 {client cur} = {reverse} {supplier cur}" (or "Same currency"); calculation line "({supplier cur} {price} ÷ {reverse}) = {client cur} {converted} + {client cur} {markup} [(rule × N rooms) when flat and N > 1] = {final}"; "* Flat Markup Is Applied Per Room" only for flat markup.
- 2026-12-11: Supplier and Price: rate lines moved back above the price boxes, right-aligned, in the old card's order ("1 {client cur} = {reverse} {supplier cur}" then "1 {supplier cur} ÷ {reverse} = {rate} {client cur}").
- 2026-12-11: Summary client price: when the booking has a refund, a refund icon (as the All Booking list's refund line) follows the payment icon; the tooltip's "Refunded" line gives the amount. Not shown at Agent Price.
- 2026-12-11: Summary client name stays on one line; a name too long for the space fades out on the right, like a long hotel name (full name in the hover).
- 2026-12-11: Any long value kept on one line (hotel name, address, HCN, guest name / email, summary client name) fades out on the right — never "…" — with the full value on hover; the HCN copy button stays visible.
- 2026-12-11: Supplier and Price: Supplier Reference (copy; N/A when none) at the top left, on the same row as the rate lines (top right). A long reference fades out on the right; full value on hover.
- 2026-12-11: Summary one-row sizing: each item is as wide as its content but at least its minimum (Booking ID 194px, Client price 160px, Stay 234px, Booking Status 240px — each the longest normal content, so positions stay the same across bookings); Client takes the remaining width (at least 140px). Below 972px of summary width the grid layouts apply.
- 2026-12-11: Supplier and Price boxes (5 across): Supplier Price, Conversion Rate, Markup and Agent Price are as wide as their content but at least 100 / 115 / 95 / 130px (their longest normal content, so they stay put across bookings); Supplier takes the remaining width (at least 110px) and a long supplier name fades out on the right (full name on hover).
- 2026-12-11: Agent Rate & Financial Details card removed; all of its data (management's fixed set) is shown in Supplier and Price.
- 2026-12-11: Supplier Details card removed (left column); its data is in Supplier and Price.
- 2026-12-11: Hotel Details redesign added as a new card above the current Hotel Details (left untouched): stars by the title, name over address, City / Country / Telephone, then HCN / Booking Date / Deadline (date · time in one value). Dates are as wide as their content (at least their longest normal content); HCN takes the rest.
- 2026-12-11: Summary: the one-row layout now switches on only when the whole row fits (the switch point had missed the summary border by 2px, so at about 1356px Booking Status dropped to a second line beside an empty gap).
- 2026-12-11: Equal-height top cards tried and dropped (user): the two columns stack independently again, every card at its natural height.
- 2026-12-11: Hotel telephone samples: bookings now have none, one or two hotel numbers (several numbers = one field, separated by ","). Hotel Details (redesign) shows one number per line.
- 2026-12-11: Hotel Details (redesign): hotel Email added beside Telephone (new booking field hotel_email; samples have none, one or two, in every mix with phones). Several phones / emails show comma-separated on one line; their copy icon shows the count and opens a pick-one / Copy all menu.
- 2026-12-11: Inline copy blink (as the All Booking list): in the Summary, Supplier and Price and Hotel Details (redesign), the copied value blinks once (1s) after a copy. In a phone / email menu the menu stays open and the copied row blinks there (Copy all: every value row).
- 2026-12-11: Hotel Details (redesign) re-laid out ("Compact identity", user): City and Country join the address line ("Address · City, Country"); Telephone and Email are icon rows. HCN / Booking Date / Deadline box unchanged.
- 2026-12-11: Hotel Details (redesign): star rating moved from the title to the top right of the card body, on the hotel name's line.
- 2026-12-11: Responsive check of Summary, Hotel Details (redesign) and Supplier and Price: every booking, 320–2560px, live resizing both ways. Fixed: Hotel Details HCN / Booking Date / Deadline boxes now go one per row when the card is under 350px wide (Deadline was cut at about 1040–1150px screens).
- 2026-12-11: Hotel Email can now be entered in the manual booking form (Hotel details, after Telephone), so a manual booking shows it in Hotel Details (redesign).
- 2026-12-11: Hotel Details (redesign): Telephone and Email moved to the bottom of the card, after HCN / Booking Date / Deadline. They keep the same look as the other values (an earlier quieter grey look was dropped).
- 2026-12-11: Empty values now read "Not Available" instead of "N/A", marked apart from real values, on every card except the current Hotel Details card (kept unchanged).
- 2026-12-11: Hotel Details (redesign): an empty HCN reads "Not Added Yet" instead of "Not Available", as staff add it after booking.

- 2026-12-11: Old Hotel Details card removed (user); the redesigned card is now the only Hotel Details.
- 2026-12-11: New card "Guest and Room Details" above Guest Details (user: "smart Guest and room details"): rooms / guests / meal at a glance, each room with type, price and its guests (lead marked, nationality, adult / child with age), then Email and Contact No with copy. Guest Details and Room Details stay for now.
- 2026-12-11: Guest and Room Details: at-a-glance Rooms / Guests / Meal boxes removed (the Summary covers it; user); Meal now shows on every room.
- 2026-12-11: Guest and Room Details: a long meal name now fades out like a long room type (full name on hover); the room type keeps most of the line.
- 2026-12-11: Sample data: booking 12582 (the long-value sample) now has a long room type and a long meal, to show both fading together in Guest and Room Details.
- 2026-12-11: Sample data: booking NZH100000000012582 now holds every Guest / Room edge case: 3 rooms (long, short and mid room types; the long meal), 4 / 3 / 1 guests, adults and children, long names, a long nationality. Its prices are the rooms' sums. Guest and Room Details: a long nationality now fades so the guest's name keeps most of the row.
- 2026-12-11: Guest and Room Details: a child shows its age; a child with no age shows "Not Available". Sample: the Room 2 child now has an age (7).
- 2026-12-11: Old Guest Details and Room Details cards removed; Guest and Room Details covers all their data (user).

## Page layout (2026-12-12)
Top to bottom, every card full width unless noted: Summary · Supplier and Price · Hotel Details · Guest and Room Details · Cancellation Policies · Contracting Comment & Special Requests · Remarks | Commission Remarks (side by side on desktop, one below the other on tablets and phones) · Other Section.
- 2026-12-12: Supplier and Price: Supplier Reference moved from its own line into the row of values, right after Supplier.
- 2026-12-12: Hotel Details: the hotel's telephone and email are part of the HCN / Booking Date / Deadline table: its last column at desktop width, its last row on narrower screens.
- 2026-12-12: Guest and Room Details: one room per row at every width (one rule for every booking; two rooms side by side was tried and dropped). A guest's nationality · Adult / Child · age show together at the right of the name's line (second line on small screens).
- 2026-12-12: Guest and Room Details: the room's meal uses all the free space on its line and fades only when the line is full. A short room type never fades; when room type and meal are both long they share the line equally.
- 2026-12-12: Summary: Client price has an info button after its label. It opens the Client Total Price Calculation Breakdown popup (as in the booking form): Supplier price (N rooms), Rate (or Same currency), Converted, Markup (+ amount, rule), Client total price; then Payment, Paid ‹x› of ‹total›, Refunded (when there is a refund). It replaces the hover tooltip.
- 2026-12-12: Supplier and Price: the last box is now labelled "Client Price" (was "Agent Price").
- 2026-12-12: Summary: Client price removed (user: redundant with Supplier and Price's Client Price, which keeps the info button and breakdown popup; the popup shows Payment, Paid and Refunded).
- 2026-12-12: Supplier and Price: Client Price is followed by the payment icon (Fully Paid green ✓, Partially Paid amber ◐, Unpaid red ✕; Refunded counts as Fully Paid) and, when the booking has a refund, the refund icon (moved from the Summary). Hover names the status.
- 2026-12-12: Client price breakdown popup: a Due row (client total − paid) for a Partially Paid or Unpaid booking. When the markup was auto calculated (booking form's Auto calculate markup), a note says how: Percent "Auto calculated: ‹quoted client price − cost› ÷ ‹cost› = ‹rule›%.", Fixed "Auto calculated: ‹difference› ÷ ‹N› rooms = ‹rule› per room." (cost = quoted supplier total × rate). Sample: NZH100000000012419 (auto markup, Partially Paid; picker tag "auto markup").
- 2026-12-12: Client price breakdown popup: the Paid row shows only for a Partially Paid booking (not for Fully Paid or Unpaid).
- 2026-12-12: Client price breakdown popup: no Due row on a Cancelled booking.
- 2026-12-12: Hotel Details: an info button after the hotel name opens a Hotel Details popup with the full values: Hotel name, Star rating, Address, City, Country; then HCN, every Telephone number and every Email. The card's hover tooltips (hotel name, address, HCN, telephone, email) were removed; long values still fade, the copy buttons and copy menus are unchanged.
- 2026-12-12: Hotel Details popup: copy buttons on Hotel name, Address, HCN and on each Telephone number and Email (one line per value). The shared modal now supports a copy button per value (any page can use it).
- 2026-12-12: Shared modal rows: ['Label', value] or ['Label', [list]]; add true as a 3rd item for copy buttons (one per line of a list). An empty value shows Not Available, without copy. Hotel Details popup uses it.
- 2026-12-12: Hotel Details: several Telephone numbers or Emails show an info button (instead of the copy icon with a count and its copy menu); it opens the Hotel Details popup, where each value has its copy. One value keeps its copy icon.
- 2026-12-12: Summary: the Client and Stay hovers moved to popups. Client: an info button after the client name opens "Client" (Platform; Client code and Client name, each with copy). Stay: an info button after the dates (only when the booking has rooms) opens "Stay": one row per room with its guests, e.g. "2 adults, 2 children (child ages 12, 4)". The dates and nights are not repeated there.
- 2026-12-12: Guest and Room Details: the Email / Contact No copy menu was replaced the same way: several values show an info button opening a "Contact" popup (every Email and Contact no, each with copy); one value keeps its copy icon. The values have no hover. The copy menu is gone from the page.
- 2026-12-12: Guest and Room Details: the booking's Email and Contact No (were loose lines under the rooms) are now in a box styled like a room's: a header strip "Contact", then Email on the left and Contact No on the right of one line (a long email fades; copy stays visible). When the card is under 440px wide they stack.
- 2026-12-12: Guest and Room Details Contact box: Contact No on the left, Email on the right (right-aligned; a long email fades). Stacked under 440px: Contact No first, both left-aligned.
- 2026-12-12: Remarks: the time is shown like the page's other date-times, "12 Dec, 2026 12:08" (was "12-Dec-2026 12:08"). Fix: a saved remark's time showed blank after a reload (saved data returns it as a Date); it now shows in local time.
- 2026-12-12: Remarks: each remark is "name · email · date time" on one line with the remark below at full width (was staff + email | remark | date in columns).
- 2026-12-12: Remarks look (user: make it look good): each remark has the writer's initials in a circle on the left, then "name · email · date time" (name bold, the rest small grey) and the remark below. The add box is one framed box: the text area (no border, no resize grip; grows with the text up to 240px) with Add at its bottom right; the frame turns navy on focus.
- 2026-12-12: Remarks: each remark's date time sits at the right edge of its first line (no dot before it; on a narrow card it drops to its own line, still right-aligned). Show all (n) / Show less is at the right edge under the list.
- 2026-12-12: Remarks Add follows the backend flow: save the remark, then fetch the list again from the API and show it (states: Adding… while saving, list dimmed while loading; failures keep the text / the old list with an error toast).
- 2026-12-12: Commission Remarks (Back office only), a card under Remarks. One commission amount per booking (client currency), never more than one: the amount the booking form saves (`commission_amount`), shown with its writer and time like a remark (initials, "name · email · date time", then the amount) and an Edit button. None yet: a framed row: "Commission amount" with "Up to MYR 72.00 (total markup)" under it on the left (no limit line while the markup isn't known), the amount box (currency in front, numbers only, 2 decimals) and Add on the right; on a narrow card (under 480px) the amount and buttons go under the label. Edit turns it into the same row filled with the amount, with Cancel and Save (Escape cancels, Enter saves). Add / Save are off while the box is empty or unchanged. Can't be more than the total markup (client total price − converted price): red box, and the limit line becomes "Can't be more than the total markup: MYR 72.00." in red; not checked while the markup isn't known. 0 is allowed. Add / Save: saved to the backend first ("Saving…", box locked), then fetched again from the API and shown as returned (dimmed while loading); the shown writer and time are the last save's. Save fails: the box keeps the typed amount, error toast; fetch fails: the previous view stays, error toast. Prototype: simulated with a short delay; an edit here is kept on the booking (`commission`) and survives the seed sync.
- 2026-12-16: Section heads are light (white, navy title) instead of filled blue; kept for now, may change later (user).
- 2026-12-16: Guest and Room Details: no boxes inside the card; each room and Contact is a light strip across the full card with its rows under it, lined up with the section title (user: tried on this section first). Same data, order and stacking widths.
- 2026-12-16: The same in every other section (user): no boxes inside a card. Supplier and Price, Hotel Details, Cancellation Policies and Other Section (Cancellation Details, refund summaries, Transactions) run edge to edge with divider lines and light heads; Remarks has a line between remarks; only inputs keep a border. Same data, order and wording.
- 2026-12-16: Header buttons made compact (user: the row didn't fit phones): Refresh, one main button by status, and More for the rest; a popup sliding up from the bottom on phones. Same actions and conditions as before.
- 2026-12-16: Only Refresh and Actions outside (user); the main button, Download, History and More are now all in Actions.
- 2026-12-16: Refresh button redesigned (user); it now shows when a refresh is running.
- 2026-12-16: Actions menu redesigned (user): the portal's own buttons by status, Download and History opening in place, and an open/close animation.
- 2026-12-16: On phones Actions opens in the portal's side drawer instead of a sheet from the bottom (user).
- 2026-12-16: Add/Update HCN only on Confirmed and Reconfirmed (user); the HCN itself still shows in Hotel Details on every status.
- 2026-12-16: Modify rule written exactly (user): manual and Confirmed or Reconfirmed. Same result as before, since a manual booking never has another editable status.
- 2026-12-16: Hotel Details: the HCN is highlighted (user: reservation staff copy it all the time). One click on the number copies the full number. Only when there is an HCN; a missing one stays plain "Not Added Yet".
- 2026-12-16: Supplier and Price on medium widths (two rows): Supplier and Supplier Reference take half the row each, in line with the four figures below; Client Price always has room for its payment icons.
- 2026-12-16: Checked all samples from 320 to 1920px with every section open. Fixed: between phone and tablet widths a long HCN showed only half (it now has its own row there); the cancellation policy heading "Date and time (…)" wraps only when it doesn't fit.
- 2026-12-16: Guest and Room Details: nationality · Adult / Child · age start at the same spot for every guest, close to the names (were at the far right); on small screens under the name. Supplier and Price: Supplier Price and Client Price with thousands commas and 2 decimals (MYR 1,837.44), like every other amount; the API sends them unformatted. Conversion Rate and Markup print as they come.
- 2026-12-16: Hotel Details: Telephone and Email moved right after the HCN (were after Deadline); Booking Date and Deadline come last, at the right. Same order on tablet and phone.
- 2026-12-16: Guest and Room Details: each room on the left (number, price, type, meal) with its guests beside it; room type and meal no longer fade, they show in full. Contact is the last row. Phones: guests under their room. Not merged with Hotel Details (a guest list can be long, the hotel part stays short).
- 2026-12-16: Guest and Room Details: room and guests take half the card each, in line with Client | Supplier in Cancellation Policies; room number, type and price start on the first guest's line. Contact No and Email are two rows, as in Hotel Details.
- 2026-12-16: Guest and Room Details is now a full table: a row of column names, every value in its own column, one row per guest. Guest names and nationalities no longer fade, they wrap.
- 2026-12-16: Guest and Room Details: Price is the last column (was after Meal).
- 2026-12-16: Every price on the page (Supplier Price, Client Price, room prices, policy fees, commission, Other Section, the Client Price popup) prints the same way: currency code, a space, the amount with thousands separators and 2 decimals; the currency is its own element before the amount. Exchange rates are not prices and stay as they are.
- 2026-12-16: Guest and Room Details: a child's age comes before the type, "8 yrs · Child" (was "Child · 8 yrs").
- 2026-12-16: Remarks and Commission Remarks sit side by side on desktop (were one below the other). Each still collapses on its own.
- 2026-12-16: Cancellation Policies: Client / Supplier is in each table's head row, before "Date and time (Local)" (was a line above the table).
- 2026-12-16: Contracting Comment and Special Requests sit side by side on desktop, in the same card (were one below the other).
- 2026-12-16: Remarks: the new-remark field starts as one line with Add beside it and grows with the text (was a two-line box with Add inside). Adding works as before.
- 2026-12-16: All-widths check. When a guest's line or a remark's first line wraps, no "·" is left at a line's end or start. On phones, editing the commission shows the amount on its own row with Cancel and Save under it. Same data, order and wording.

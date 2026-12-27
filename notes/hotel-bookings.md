# Hotel All Booking — dev notes

Page: `hotel-bookings.html` · Live portal: Booking Management (Hotel) › All Booking (`/admin/booking-management-hotel/all`)
Scope: the **booking list** and its **filters** are redesigned.

## Page header

- **Status switcher** (live: "All Booking" next to Download): All booking (default), Confirmed, Reconfirmed, Cancellation in progress, Cancelled, Booking in progress, Failed. Applies at once (no Search needed); Reset puts it back to All booking. Combines with the filters.
- **Download**: the list as currently shown (status + applied filters, every page) as a CSV file `hotel-bookings-DD-Mon-YYYY.csv`, one row per booking: the list's columns, with currency and amount in separate columns, plus booking type and payment status. Message: "N bookings downloaded" / "No bookings to download". (Live's file format wasn't checked.)
- **New booking** opens the booking form.

## Booking list

- In the live portal the list holds API bookings (`booking_type: online`) and manual bookings (`booking_type: offline`, made with the booking form) together. API bookings come from the suppliers, so the prototype can't create them: its online bookings are fixed samples, mixed in with the manual ones (`js/data.js` › `Bookings`). Every Booking in progress and Failed booking is online, since a manual booking never has those statuses.
- Every manual row carries a **Manual** tag after the booking ID (live has no marker; the type is only visible through the Booking type filter).
- Order: newest booking date first (then the most recently added).
- Columns, in the live order (API field in brackets):
  - Booking ID (`unique_trans_id`) + Manual tag
  - Client name (`agent_name`)
  - Guest name: the lead guest, title + first + last name (`lead_pax_name`)
  - Hotel name (`hotel_name`)
  - Booking date: date + time (`booking_date`)
  - Deadline date: date + time, — when there is none (`deadline_date` / `cancellation_deadline_date`)
  - Check-in / out: one column — check-in date (`check_in`), check-out date (`check_out`) below it, both the same black text
  - Supplier code: the supplier's short code (`api_name`); an offline supplier has no short code, so its supplier code is shown. Hover = supplier name.
  - Supplier ref. (`reference_no`)
  - Cost: supplier price in the supplier currency (`total_price_buying` + `original_currency`)
  - Payment: client total in the client currency (`total_price_selling` + `currency`) + payment status icon (`payment_layer.status`: Fully Paid / Refunded / Unpaid; hover = status)
  - Platform type (`platform_type`)
  - Status (`status`): CONFIRMED → Confirmed, RE CONFIRMED → Reconfirmed, CANCELLED → Cancelled
  - Booking ID → the booking details page in a NEW tab; Action: **View details** (eye) → the details page in the SAME tab (as live); **Edit** → the booking form in edit mode (`booking-form.html?id=…`).
- Pagination: 20 / 50 / 100 rows per page.

## Filters

Shared filter bar (same as Hotel API Logs / Markup). Nothing filters until **Search** (or Enter in the search box); **Reset** puts every field back to its default and reloads the list. While the panel is closed, each set field shows as a chip; a chip's × clears that field (applies on the next Search). The Filters button counts the panel fields that differ from their default.

- **Default: today's bookings** (as live): Booking date From = To = today; every other field empty. The default doesn't count or show a chip; Booking date emptied (Clear in both) shows the chip "Any date" and lists every date; its chip × goes back to today.

- **Search box**: Booking ID (contains, any case).
- **Backend rule — a Booking ID search ignores dates**: when the request has a Booking ID, the backend must not apply any date constraint: Booking date (its default of today included), Status date, Check-in date and Deadline date are all ignored, even when the request carries them. The booking is found whatever its dates are. Every other filter and the status switcher still apply. With no Booking ID, the dates apply as usual.
- **Panel fields**
  - Supplier reference, Hotel name, Guest name (lead guest): separate text fields, each its own API parameter (contains, any case).
  - Booking type: Online / Manual (`booking_type` online / offline).
  - Panel sections, in order: Client (Platform type, Client) · Supplier (Supplier, Supplier reference) · Booking (Booking type, Hotel name, Hotel country, Guest name, Staff, Has HCN, Has special request) · Dates.
  - Client depends on Platform type: no platform = Client can't be picked ("Select platform first"); a platform = that platform's clients. Changing the platform empties Client if the chosen client isn't on the new platform's list. B2B clients = partners (disabled partners included, so their old bookings can still be found). Assumption: the prototype has client lists for B2B (partners) and B2C (customer accounts) only; other platforms show "No clients for this platform".
  - Supplier (every supplier: API and offline), Hotel country (countries that have hotels).
  - Staff: the admin user who created or last saved the booking (assumption: live's Staff list was empty, so its source isn't confirmed).
  - Has HCN: Yes = HCN filled. Has special request: Yes = special request filled.
- **Dates** (live: Date Filters drawer; last section of the panel): 4 From / To pairs, as live, each end its own field: Booking date, Status date, Check-in date, Deadline date. Either end may be empty: From only = on or after, To only = on or before, both = between (inclusive). To can't be before From. Booking and status dates can't be in the future; check-in and deadline can. A × in a filled date field clears it. Status date = the booking's last save (the prototype keeps no status history). Chip: "from 01-Jan-2027", "until 31-Oct-2026" or "01-Jan-2027 – 31-Jan-2027".
- All set filters must match (AND), except the dates when a Booking ID is searched (see the backend rule above).

## Coming back from the booking form

- **Create booking** (no errors) saves the booking to the list with a new transaction ID and returns here; **Save changes** updates the booking. The list then shows "Booking ‹ID› created / updated", opens on the page that holds the row, and highlights the row. If the booking's booking date is before today, Booking date From moves back to that day (To stays today) so the row is in the list.
- A booking created in the prototype starts as **Unpaid** (assumption: payment is recorded later, outside the form).

## Changelog

- 2026-11-22: Page added as a skeleton with the working + Add New entry to the booking form.
- 2026-11-22: Booking list redesigned: shows the saved manual bookings with the live list's columns; Edit opens the form; save in the form comes back here.
- 2026-11-22: Filters redesigned in the shared filter bar (Map-UI style); New booking moved to the page header.
- 2026-11-22: Search box is Booking ID only; Supplier reference, Hotel name and Guest name are separate panel fields (the API filters each one separately).
- 2026-11-22: Status switcher and Download kept outside the filter bar, in the page header (as live); Status removed from the Filters panel.
- 2026-11-22: Date filters are separate From / To fields (4 pairs, as live), each pair in one field's width.
- 2026-11-22: Date fields use the shared date field (calendar icon, "From" / "To" inside); From above To so each pair keeps one field's width. Calendar opens aligned to its field.
- 2026-11-22: List opens on today's bookings (Booking date = today by default, as live); fourth dummy booking dated today.
- 2026-11-22: Date picker = the booking form's calendar (now the shared one); × in the field clears a date (calendar footer removed).
- 2026-11-22: Dates moved to the top of the Filters panel; each From / To is its own field (as on Hotel API Logs), a pair always kept side by side.
- 2026-11-22: Filter fields resize with the page: as many columns as fit, stretched to the full width; From / To stay side by side until only one column fits.
- 2026-11-22: Date pairs always split evenly: 4 per row on wide screens, 2 per row on mid-size, 1 per row below that (never 3 + 1).
- 2026-11-23: On a narrow screen the filter bar is one line: search box + Search, Filters and Reset as icon buttons (count on the Filters icon; Reset always visible).
- 2026-11-25: Supplier filter now also lists offline suppliers (formerly temporary, which were excluded): manual bookings are made with them.

- 2026-12-08 — The list holds online (API) and manual bookings, as live does. **Edit** shows only on manual bookings that are Confirmed or Reconfirmed (a manual booking is created as one of those and can only go on to cancellation). Online bookings are never editable.
- 2026-12-08 — Booking ID (first column) and Action (last column) stay pinned while the table scrolls sideways. On narrow screens (list area under 600px wide) only Action stays pinned.
- 2026-12-08 — Check-in and Check-out are one column ("Check-in / out"): check-in date, check-out date below it.
- 2026-12-08 — Check-out date is black like check-in (not grey): both dates matter equally.
- 2026-12-08 — Supplier reference has a copy button (same as HCN): copies the reference and shows "‹ref› copied". No button when there's no reference.
- 2026-12-08 — A copied value (HCN, supplier reference) blinks once, 1 second, along with the copied message.
- 2026-12-08 — Price column renamed **Sell Price** (Download column: Sell price).
- 2026-12-08 — Platform type / Client: grey line "B2B › partner code" (no code chip), client name under it in regular black like Hotel name.
- 2026-12-08 — Client code has a copy button (same as HCN / supplier reference): copies the code, "‹code› copied", the code blinks once.
- 2026-12-08 — Check-in / out: small grey icons — sign-in arrow on the left of the check-in date, sign-out arrow on the right of the check-out date (hover names them). Dates stay black.
- 2026-12-08 — Manual bookings are colour-coded: their Supplier / Ref. cell has a 3px inside bar along its bottom edge in the offline-supplier blue (like the special-request bar on Booking ID). Online bookings stay white. No tag.
- 2026-12-08 — A booking with an offline supplier is always manual (user). Manual bookings can also use API suppliers; online bookings never use an offline supplier. The sample data follows this (some manual samples use Travco, offline).
- 2026-12-08 — Opening the form for a booking that can't be edited returns to the list with the reason: "only manual bookings can be" (online), "it's cancelled" or "it's being cancelled" (manual).
- 2026-12-08 — Manual bookings never go to Cancellation in progress (the temporary status that shows the previous one); they go to **Force cancel**, then Cancelled (user). Sample data follows this, so a manual booking being cancelled always shows the red Cancellation in progress pill, never a Confirmed-looking one.
- 2026-12-08 — A manual booking can be Requested for cancel (user confirmed); its cancellation statuses are Requested for cancel and Force cancel, then Cancelled.
- 2026-12-08 — Supplier / Ref. tooltip (hover anywhere in the cell, or focus the supplier name): two lines — Online / Offline supplier, then Manual / Online booking (manual = the blue bar). The copy button keeps its own tooltip.
- 2026-12-08: Supplier / Ref. — the copy button sits before the ref; the ref is capped at ~15 characters (15ch) and fades out on the right when cut; the cell tooltip adds a third line 'Ref. <full ref>'. Copy still copies the full ref.
- 2026-12-08: Supplier / Ref. column has a 140px minimum width (about 15 ref characters); the ref itself is not capped and never widens the column — it uses whatever width the column gets (wider on big screens) and fades out on the right only when cut.
- 2026-12-08: Platform type / Client (min 150px) and Hotel / Guest (min 180px) work like Supplier / Ref.: client name, hotel name and guest name never widen their column, fill whatever width it gets (wider on big screens) and fade out on the right when cut. Hover shows the full value: client name already has its "SL No - name" tooltip; hotel and guest names get a tooltip only while cut.
- 2026-12-08: Hotel / Guest cell tooltip (always): "Hotel: <hotel name>" / "Lead Guest: <guest name>" (replaces the cut-only tooltips).
- 2026-12-08: Platform type / Client cell tooltip (always): "Platform: <platform>" / "Client Code: <code>" / "Client Name: <name>" (replaces the "SL No - name" tooltip on the name).
- 2026-12-08: HCN (under the Booking ID) works like the supplier ref: copy button before it, it fills the width the booking ID sets and fades out on the right when cut (a long HCN never widens the pinned Booking ID column); hover on the HCN line shows "HCN: <full HCN>".
- 2026-12-08: long-value sample NZH100000000012582 — one booking with every value that can outgrow its column: client MYP112 "Golden Horizon International Travel & Tours Sdn Bhd", HCN "HCN-MKT-2026-1208-0099887766-ABCDEFG", hotel "The Grand Imperial Palace Hotel & Convention Centre Kuala Lumpur City Centre", guest "Mr Venkata Subramanian Ramakrishnan Iyengar", ref "RH-2026-1208-XYZ-99887766554433-ABCDEFGHIJ". Manual, Confirmed (editable), with a special request; booked today 5:30 PM, after every other sample, so it is the first row (newest first). The other samples are back to normal values.
- 2026-12-08: amount tooltips (always, on the whole cell):
  - Cost: "Supplier cost: <supplier currency + amount>"; when the supplier currency differs from the client's, also "Rate: 1 <supplier cur> = <rate> <client cur>" and "Converted: <client cur + converted cost>".
  - Sell Price: "Cost: <converted cost>", "Markup: <rule>% = <markup amount>" (just the amount when the markup is fixed), "Sell price: <final price>".
  - Payment / Refund: "Payment: <Fully Paid | Partially Paid | Unpaid>", "Paid: <paid> of <sell price>", and "Refunded: <refund>" when there is a refund. The payment icons no longer have their own tooltip (their meaning is the Payment line).
- 2026-12-08: Reset also puts the status switcher back to All booking (before, it kept the chosen status, as live does).
- 2026-12-08: Reset clears every date (Booking date: Any date, every booking listed) and no chip is left: after a Reset, Any date is Booking date's default until the page is opened again, so it doesn't count as a filter.
- 2026-12-08: phones (list narrower than 600px): the pinned Action column is narrower (30px buttons, 6px gap and side padding: 79px instead of 93px) so more of the row shows. Checked at 320, 375, 414, 768, 1024px: no page-level sideways scroll, table scrolls inside its card, filter panel fields fit, tooltips stay on screen.
- 2026-12-08: Supplier / Ref. tooltip is now: "Supplier Name: <name>", "Supplier Code: <short code>" (only when the supplier has one; offline suppliers have none), "Supplier Type: Online | Offline", "Booking Type: Manual | Online", "Supplier Ref: <ref>".
- 2026-12-10: Booking ID and the eye open the new Booking Details page (`booking-details.html?id=<booking ID>&returnUrl=hotel-bookings.html`): the ID in a new tab, the eye in the same tab, as live. Status labels and paid / refund amounts now come from the shared data file, so the list and the details page always agree.
- 2026-12-27: Rule added: a Booking ID search ignores every date filter (backend); the prototype's search does the same.

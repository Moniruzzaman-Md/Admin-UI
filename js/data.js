/* Shared prototype data for every redesigned page, kept in the browser (localStorage) so changes made on one
   page show on the others and survive a reload — same model as the Map-UI project (js/data.js + js/app.js there).
   Dummy data only. Needs js/history-legacy.js (the seed's old-system history) loaded before this file.

   RefData              read-only master lists: currencies, portals, users, partners, markets, countries, meals, hotels, roomTypes
   HotelApis.list       every supplier: API suppliers (Supplier List) + offline suppliers (offline: true, Offline Supplier
                        List); booking form › Supplier lists both
   HotelApis.label(api)  a supplier as dropdowns list it ("Name - SHORT")
   HotelApis.CURRENCIES currencies an API can have
   HotelApis.save()     write the list after any change (create, edit)
   HotelApis.nextId()   id for a new API
   Bookings.list        hotel bookings (All Booking list): manual ones (booking_type offline; the booking form creates +
                        edits them) and sample online (API) ones, which the prototype can't create.
   Bookings.get(id) / Bookings.upsert(rec)   read one / add or replace one (saves)
   AdminData.reset()    clear everything saved and go back to the seed data */
(function () {
  const PREFIX = 'admin-redesign:';
  const load = key => {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      // history timestamps are stored as strings: revive them into Dates
      return raw ? JSON.parse(raw, (k, v) => (k === 'at' && typeof v === 'string' ? new Date(v) : v)) : null;
    } catch (e) { console.warn('Could not load saved data:', e); return null; }
  };
  const save = (key, value) => {
    try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); } catch (e) { console.warn('Could not save data:', e); }
  };
  const reset = () => {
    try { Object.keys(localStorage).filter(k => k.startsWith(PREFIX)).forEach(k => localStorage.removeItem(k)); } catch (e) { /* storage blocked */ }
  };

  /* ---------- reference data (read-only master lists every page uses; never copy them into a page) ---------- */
  const RefData = {
    // the system's currencies (an API and a market each have one of these)
    currencies: ['AED', 'BDT', 'EUR', 'GBP', 'IDR', 'INR', 'MVR', 'MYR', 'NPR', 'SGD', 'THB', 'USD'],
    portals: ['B2B', 'B2C', 'B2C APP', 'API'],
    // admin users (history "by" + email)
    users: [
      { name: 'Super Admin', email: 'superadmin@mynztrip.com' },
      { name: 'Ops Team', email: 'ops@mynztrip.com' },
      { name: 'Rahim Uddin', email: 'rahim@mynztrip.com' },
    ],
    // B2B agents = the portal's Partners (Partner Management > Partner List): code = partner code, slNo = "Agent SL No." in the logs;
    // type = agent type: only In-House is known so far (user, 2026-12-27); the others have none yet
    // address = the client's address, on the invoice (sample addresses)
    // email + phone = the client profile's contact details (the booking form's Contact details come from these)
    partners: [
      { id: 1021, code: 'BDP118', slNo: '26040001', name: 'Skyline Travels', enabled: true, email: 'booking@skylinetravels.example.com', address: '12 Kemal Ataturk Avenue, Banani, Dhaka 1213, Bangladesh', phone: { dial: '+880', number: '1711000222' } },
      { id: 1034, code: 'MYP117', slNo: '26100506', name: 'Bluewave Holidays', enabled: true, email: 'reservations@bluewave.example.com', address: '8 Jalan Sultan Ismail, 50250 Kuala Lumpur, Malaysia', phone: { dial: '+60', number: '123456789' } },
      { id: 1047, code: 'BDP116', slNo: '25100137', name: 'Northstar Tours', enabled: true, email: 'ops@northstartours.example.com', address: '45 Agrabad Commercial Area, Chattogram 4100, Bangladesh', phone: { dial: '+880', number: '1819555333' } },
      { id: 1052, code: 'INP115', slNo: '26020044', name: 'Green Leaf Travel', enabled: true, email: 'hotels@greenleaf.example.com', address: '21 Linking Road, Bandra West, Mumbai 400050, India', phone: { dial: '+91', number: '9820012345' } },
      { id: 1068, code: 'SGP114', slNo: '26070199', name: 'Coral Bay Trips', type: 'In-House', enabled: true, email: 'book@coralbay.example.com', address: '101 Cecil Street, #10-02, Singapore 069533', phone: { dial: '+65', number: '81234567' } },
      { id: 1075, code: 'BDP113', slNo: '25090321', name: 'Sunrise Journeys', enabled: false, email: 'info@sunrisejourneys.example.com', address: '7 Zindabazar, Sylhet 3100, Bangladesh', phone: { dial: '+880', number: '1912444666' } },
      // a long partner name, to see how name columns cope (user, 2026-12-08)
      { id: 1089, code: 'MYP112', slNo: '26110723', name: 'Golden Horizon International Travel & Tours Sdn Bhd', type: 'In-House', enabled: true, email: 'reservations@goldenhorizon.example.com', address: 'Suite 18-05, Level 18, Menara Example, Jalan Tun Razak, 50400 Kuala Lumpur, Wilayah Persekutuan Kuala Lumpur, Malaysia', phone: { dial: '+60', number: '198765432' } },
    ],
    // B2C customers: everyone opens an account before booking (user, 2026-12-27); code = account ID (made-up format). Kept apart from
    // partners, so B2B client lists never offer them
    customers: [
      { id: 5001, code: 'INC1042', name: 'Vikram Iyer', email: 'vikram.iyer@example.com', phone: { dial: '+91', number: '9820054321' } },
    ],
    // invoice (as the live PDF): who issues it, and our office shown as Customer details / Sales by: the Bangladesh company for BDT
    // bookings, the Malaysian one for the rest (seen live for BDT and MYR; other currencies assumed)
    issuer: { name: 'NZ World Tours & Travels Sdn Bhd', email: 'hotel@mynztrip.com', phone: '+60 1-8222 7220', address: 'Kuala Lumpur, Malaysia' },
    officeFor: cur => cur === 'BDT' ? { name: 'NZ WORLD TOURS & TRAVELS', address: '13 Sonargaon Janapath, Dhaka 1230, Bangladesh' }
      : { name: 'NZ WORLD TOURS & TRAVELS SDN BHD', address: 'Lot No. G1, Ground Floor, Cosmo Hotel, Lebuh Ampang, City Centre, 50050 Kuala Lumpur, Wilayah Persekutuan Kuala Lumpur, Malaysia' },
    // a booking's client by customer_id: a B2B partner or a B2C customer
    clientOf: id => RefData.partners.find(p => p.id === id) || RefData.customers.find(c => c.id === id),
    // customer (source) markets, each with its currency; listed as "NAME (CUR)"
    markets: [
      { id: 11, name: 'Malaysia', currency: 'MYR' }, { id: 12, name: 'Malaysia Corporate', currency: 'MYR' },
      { id: 21, name: 'Bangladesh', currency: 'BDT' }, { id: 31, name: 'Indonesia', currency: 'IDR' },
      { id: 41, name: 'India', currency: 'INR' }, { id: 51, name: 'Global', currency: 'USD' },
      { id: 61, name: 'Maldives', currency: 'MVR' }, { id: 71, name: 'Europe', currency: 'EUR' },
      { id: 81, name: 'Nepal', currency: 'NPR' }, { id: 91, name: 'Portugal', currency: 'EUR' },
      { id: 101, name: 'Singapore', currency: 'SGD' }, { id: 111, name: 'Thailand', currency: 'THB' },
      { id: 121, name: 'United Arab Emirates', currency: 'AED' }, { id: 131, name: 'United States', currency: 'USD' },
    ],
    // countries: ISO code, dial code, and the cities we have for the ones hotels are in
    countries: [
      { name: 'Australia', code: 'AU', dial: '+61' },
      { name: 'Bangladesh', code: 'BD', dial: '+880', cities: ['Chattogram', "Cox's Bazar", 'Dhaka', 'Sylhet'] },
      { name: 'China', code: 'CN', dial: '+86' },
      { name: 'India', code: 'IN', dial: '+91' },
      { name: 'Indonesia', code: 'ID', dial: '+62', cities: ['Bali', 'Bandung', 'Jakarta', 'Yogyakarta'] },
      { name: 'Japan', code: 'JP', dial: '+81' },
      { name: 'Malaysia', code: 'MY', dial: '+60', cities: ['George Town', 'Johor Bahru', 'Kota Kinabalu', 'Kuala Lumpur', 'Langkawi', 'Melaka'] },
      { name: 'Pakistan', code: 'PK', dial: '+92' },
      { name: 'Philippines', code: 'PH', dial: '+63' },
      { name: 'Saudi Arabia', code: 'SA', dial: '+966', cities: ['Jeddah', 'Madinah', 'Makkah', 'Riyadh'] },
      { name: 'Singapore', code: 'SG', dial: '+65', cities: ['Singapore'] },
      { name: 'Sri Lanka', code: 'LK', dial: '+94' },
      { name: 'Thailand', code: 'TH', dial: '+66', cities: ['Bangkok', 'Chiang Mai', 'Pattaya', 'Phuket'] },
      { name: 'United Arab Emirates', code: 'AE', dial: '+971', cities: ['Abu Dhabi', 'Dubai', 'Sharjah'] },
      { name: 'United Kingdom', code: 'GB', dial: '+44', cities: ['Edinburgh', 'London', 'Manchester'] },
      { name: 'United States', code: 'US', dial: '+1' },
    ],
    // meals: [name, code]
    meals: [['Breakfast', 'BB'], ['Room Only', 'RO'], ['Half Board', 'HB'], ['Full Board', 'FB'], ['All Inclusive', 'AI'], ['Breakfast Lunch', 'BL'],
      ['Breakfast Dinner', 'BD'], ['Lunch Only', 'LO'], ['Dinner Only', 'DO'], ['Lunch Dinner', 'LD'], ['Lunch Or Dinner', 'LOD'], ['All Inclusive Soft', 'AI'],
      ['Ultra All Inclusive', 'AI'], ['Premium All Inclusive', 'AI'], ['Super All Inclusive', 'AI'], ['Half Board Plus', 'HB'], ['Full Board Plus', 'FB'],
      ['Self Catering', 'SC'], ['Iftar', 'IR'], ['Suhur', 'SR'], ['Iftar And Suhur', 'IS'], ['Iftar Or Suhur', 'IOS']],
    // hotel directory: the manual booking form's Hotel name suggestions (pick one = its address, phone, email when it has
    // one — several separated by ", " — and stars).
    // The first 8 also name the dummy hotels on the log pages.
    hotels: [
      { name: "Harbour View Hostel", city: "Singapore", country: "Singapore", address: "21 Keppel Road", phone: "+65 6271 4400", stars: 2, email: "reservations@harbourviewhostel.example.com, frontdesk@harbourviewhostel.example.com" },
      { name: "Lagoon Bay Resort", city: "Langkawi", country: "Malaysia", address: "Pantai Cenang", phone: "+60 4 955 1200", stars: 4, email: "reservations@lagoonbayresort.example.com" },
      { name: "Old Town Boutique Hotel", city: "Edinburgh", country: "United Kingdom", address: "5 Royal Mile", phone: "+44 131 555 0101", stars: 4 },
      { name: "Riverside Suites", city: "Bangkok", country: "Thailand", address: "88 Charoen Krung Road", phone: "+66 2 266 9000", stars: 4, email: "reservations@riversidesuites.example.com" },
      { name: "Palm Grove Inn", city: "Kuala Lumpur", country: "Malaysia", address: "12 Jalan Example, Bukit Bintang", phone: "+60 3 2141 7788", stars: 3, email: "reservations@palmgroveinn.example.com, frontdesk@palmgroveinn.example.com" },
      { name: "Skyline City Hotel", city: "Dubai", country: "United Arab Emirates", address: "Sheikh Zayed Road", phone: "+971 4 331 2000", stars: 5 },
      { name: "Garden Court Hotel", city: "London", country: "United Kingdom", address: "30 Kensington Gardens Square", phone: "+44 20 7229 2553", stars: 3, email: "reservations@gardencourthotel.example.com" },
      { name: "Seabreeze Residence", city: "Singapore", country: "Singapore", address: "88 Sentosa Gateway", phone: "+65 6275 0100", stars: 4, email: "reservations@seabreezeresidence.example.com" },
      { name: "Dhaka Regency Hotel", city: "Dhaka", country: "Bangladesh", address: "Airport Road, Nikunja 2", phone: "+880 2 8901 6000", stars: 5 },
      { name: "Amari Dhaka", city: "Dhaka", country: "Bangladesh", address: "47 Road 41, Gulshan 2", phone: "+880 2 9898 0100", stars: 5, email: "reservations@amaridhaka.example.com" },
      { name: "Emerald Dhaka", city: "Dhaka", country: "Bangladesh", address: "House 29, Road 11, Banani", phone: "+880 2 5504 1212", stars: 4, email: "reservations@emeralddhaka.example.com" },
      { name: "Hotel Agrabad", city: "Chattogram", country: "Bangladesh", address: "Agrabad C/A", phone: "+880 31 713 311", stars: 4 },
      { name: "Sea Pearl Beach Resort", city: "Cox's Bazar", country: "Bangladesh", address: "Inani Beach", phone: "+880 341 52 090", stars: 5, email: "reservations@seapearlbeachresort.example.com, frontdesk@seapearlbeachresort.example.com" },
      { name: "Kuala Lumpur Grand Tower", city: "Kuala Lumpur", country: "Malaysia", address: "168 Jalan Bukit Bintang", phone: "+60 3 2142 1000", stars: 5, email: "reservations@kualalumpurgrandtower.example.com" },
      { name: "Penang Heritage Hotel", city: "George Town", country: "Malaysia", address: "10 Lebuh Armenian", phone: "+60 4 263 1188", stars: 3 },
      { name: "Bali Sunset Villas", city: "Bali", country: "Indonesia", address: "Jalan Pantai Kuta", phone: "+62 361 751 999", stars: 4, email: "reservations@balisunsetvillas.example.com" },
      { name: "Jakarta City Lights", city: "Jakarta", country: "Indonesia", address: "Jalan M.H. Thamrin 28", phone: "+62 21 3983 8888", stars: 4, email: "reservations@jakartacitylights.example.com, frontdesk@jakartacitylights.example.com" },
      { name: "Phuket Ocean Resort", city: "Phuket", country: "Thailand", address: "Patong Beach Road", phone: "+66 76 340 400", stars: 4 },
      { name: "Bangkok Riverside Palace", city: "Bangkok", country: "Thailand", address: "257 Charoen Nakhon Road", phone: "+66 2 476 0022", stars: 5, email: "reservations@bangkokriversidepalace.example.com" },
      { name: "Makkah Clock View Hotel", city: "Makkah", country: "Saudi Arabia", address: "King Abdul Aziz Endowment", phone: "+966 12 571 7777", stars: 5, email: "reservations@makkahclockviewhotel.example.com" },
      { name: "Madinah Gate Hotel", city: "Madinah", country: "Saudi Arabia", address: "King Faisal Road", phone: "+966 14 818 1000", stars: 4 },
      { name: "Dubai Marina Suites", city: "Dubai", country: "United Arab Emirates", address: "Marina Walk", phone: "+971 4 399 9000", stars: 4, email: "reservations@dubaimarinasuites.example.com" },
      { name: "London Bridge Inn", city: "London", country: "United Kingdom", address: "8 Borough High Street", phone: "+44 20 7855 2200", stars: 3, email: "reservations@londonbridgeinn.example.com" },
    ],
    roomTypes: ['Dormitory - Female Only', 'Deluxe Double Room', 'Superior Twin Room', 'Family Suite'],
  };
  RefData.userEmail = name => (RefData.users.find(u => u.name === name) || {}).email || '';
  RefData.mealName = code => (RefData.meals.find(m => m[1] === code) || [code])[0];
  // a market as every dropdown lists it: "Malaysia (MYR)"
  RefData.marketLabel = m => `${m.name} (${m.currency})`;
  // a country as every country list shows it: "Bangladesh (BD)"
  RefData.countryLabel = c => `${c.name} (${c.code})`;
  window.RefData = RefData;

  /* ---------- hotel APIs: seed ---------- */
  function seedHotelApis() {
    // one currency per API (a supplier can't have "ALL")
    const CURRENCIES = RefData.currencies;

    // name, code, ref, short, currency, active, (unused: was Default), b2c, (unused: was Auto issue), hold
    const SEED = [
      ['TBO Holidays', 'TBOHOL', '4', 'TBO', 'USD', 1, 0, 0, 0, 1],
      ['Dida', 'DIDA', '3', 'DID', 'MYR', 1, 1, 1, 0, 0],
      ['RateHawk', 'RATEHAWK', '2', 'RH', 'MYR', 1, 1, 1, 1, 1],
      ['WhitinEarth', 'WIE', '1', 'WIE', 'USD', 0, 1, 0, 0, 0],
      ['Hotelbeds', 'HBEDS', '5', 'HB', 'EUR', 1, 0, 1, 1, 0],
      ['WebBeds', 'WEBBEDS', '6', 'WB', 'USD', 1, 0, 1, 0, 0],
      ['Expedia Rapid', 'EXPRAPID', '7', 'EXR', 'USD', 0, 0, 1, 0, 0],
      ['Agoda', 'AGODA', '8', 'AGD', 'THB', 0, 0, 0, 0, 0],
      ['Juniper', 'JUNIPER', '9', 'JNP', 'EUR', 0, 0, 0, 0, 1],
      ['Travco', 'TRAVCO', '10', 'TRV', 'GBP', 1, 0, 0, 0, 0],
      ['Manual Contracts', 'MANUAL', '11', 'MAN', 'MYR', 1, 0, 0, 0, 1],
      ['Bonotel', 'BONOTEL', '12', 'BNT', 'USD', 0, 0, 1, 0, 0],
    ];
    let seq = 1;
    const apis = SEED.map(r => ({
      id: seq++, name: r[0], code: r[1], ref: r[2], short: r[3], currency: r[4],
      active: !!r[5], b2c: !!r[7], hold: !!r[9], history: [],
    }));
    // offline suppliers (no API: booked by email / phone; own list, Offline Supplier List). They have only the fields
    // their form asks (js/api-drawer.js OFFLINE_SKIP stay empty) + their contacts
    const P = (dial, number) => ({ dial, number });   // a phone: country code + number
    const OFFLINE = {
      JUNIPER: [['reservations@juniper-dmc.example', 'ops@juniper-dmc.example'], [P('+971', '43123456')]],
      TRAVCO: [['bookings@travco.example'], [P('+44', '2079460123'), P('+44', '2079460456')]],
      BONOTEL: [['res@bonotel.example'], []],
    };
    // contacts of some online suppliers (optional for every supplier)
    const CONTACTS = {
      HBEDS: [['support@hotelbeds.example'], [P('+65', '62351800')]],
      DIDA: [['ops@dida.example', 'finance@dida.example'], []],
      RATEHAWK: [[], [P('+44', '2038082200')]],
    };
    apis.forEach(a => {
      a.offline = a.code in OFFLINE;
      if (a.code in CONTACTS) [a.emails, a.phones] = CONTACTS[a.code];
      if (a.offline) [a.emails, a.phones] = OFFLINE[a.code];
      a.emails = a.emails || []; a.phones = a.phones || [];
      if (a.offline) Object.assign(a, { ref: '', short: '', b2c: true });
    });

    // dummy history: a created entry + a couple of edits (changes: [field, old, new])
    const U = RefData.users.map(u => u.name), editors = [U[0], U[1], U[0]];
    apis.forEach((a, i) => {
      const d = new Date(2026, 9, 2 + i, 10, 15);
      // APIs created before the new history have old-system rows instead of a Create entry (added below)
      // (offline suppliers are newer: a Create entry and no old-system rows)
      a.legacy = !a.offline && i % 4 !== 3;
      if (!a.legacy) a.history.push({ by: 'Super Admin', at: d, created: true });
      // an offline supplier has no Allow B2C, so its edits never touch it
      if (i % 3 !== 2) a.history.unshift({ by: editors[i % 3], at: new Date(2026, 10, 3 + i, 14, 4), changes: [['currency', a.currency === 'USD' ? 'EUR' : 'USD', a.currency]].concat(a.offline ? [] : [['b2c', !a.b2c, a.b2c]]) });
      if (i % 2 === 0 && !a.offline) a.history.unshift({ by: 'Super Admin', at: new Date(2026, 10, 12, 14, 38), changes: [['active', !a.active, a.active]] });
    });

    /* dummy legacy history (old system): one row per save = the full record AFTER that save, newest first, no create row.
       It ends at the state before the API's first current entry; HistoryLegacy.toEntries (js/history-legacy.js) turns it
       into normal Edit / Status Change entries that continue the timeline. "def" stands for the removed Default field:
       a save that only changed it shows nothing. */
    const LEGACY_KEYS = ['name', 'code', 'ref', 'short', 'currency', 'active', 'b2c', 'hold'];
    const LEGACY_BY = U;
    apis.forEach(a => {
      if (!a.legacy) return;
      const v = { def: false }; LEGACY_KEYS.forEach(k => v[k] = a[k]);
      a.history.forEach(h => (h.changes || []).forEach(([f, o]) => { v[f] = o; })); // state before the current entries
      const steps = [ // each step = what the save before changed (walking back in time)
        s => { s.active = !s.active; },
        s => { s.def = !s.def; },                                       // only the removed Default field → no entry
        s => { s.currency = s.currency === 'USD' ? 'MYR' : 'USD'; },
        s => { s.code = s.code + 'TEST'; s.b2c = !s.b2c; },        // codes are capitals and digits only
        s => { s.active = !s.active; },
      ];
      const n = 3 + (a.id % 3), rows = [];
      let s = { ...v };
      for (let k = 0; k < n; k++) {
        const values = { ...s };
        rows.push({ by: LEGACY_BY[(a.id + k) % 3], at: new Date(2026, 8 - k, 26 - (a.id + k * 3) % 20, 9 + k, 10 + a.id * 3, 52 - k * 7), values });
        s = { ...s }; steps[(a.id + k) % steps.length](s);
      }
      a.history.push(...HistoryLegacy.toEntries(rows, LEGACY_KEYS));
    });
    return { CURRENCIES, apis };
  }
  // saved before temporary suppliers became offline suppliers: temporary → offline, contacts added, "Type" history rows dropped
  // a phone saved as one string ("+60 3 1234 5678") → { dial, number }: the longest known country code it starts with
  const DIALS = RefData.countries.map(c => c.dial).sort((x, y) => y.length - x.length);
  const splitPhone = p => {
    if (typeof p !== 'string') return p;
    const digits = '+' + p.replace(/\D/g, ''), dial = DIALS.find(d => digits.startsWith(d)) || '';
    return { dial, number: digits.slice(dial ? dial.length : 1) };
  };
  const migrate = list => list && list.map(a => {
    if ('temporary' in a) { a.offline = a.temporary; delete a.temporary; }
    a.emails = a.emails || []; a.phones = (a.phones || []).map(splitPhone);
    a.history.forEach(h => (h.changes || []).forEach(c => { if (c[0] === 'phones') { c[1] = (c[1] || []).map(splitPhone); c[2] = (c[2] || []).map(splitPhone); } }));
    a.history.forEach(h => { if (h.changes) h.changes = h.changes.filter(c => c[0] !== 'temporary'); });
    a.history = a.history.filter(h => !h.changes || h.changes.length);
    return a;
  });
  const seeded = seedHotelApis();
  const apis = migrate(load('hotelApis')) || seeded.apis;
  window.HotelApis = {
    CURRENCIES: seeded.CURRENCIES,
    list: apis,
    // a supplier as every dropdown lists it: "Name - SHORT" (name only when it has no short code: offline suppliers)
    label: a => a.short ? `${a.name} - ${a.short}` : a.name,
    // a phone as every page shows it: "+60 312345678"
    phoneText: p => `${p.dial} ${p.number}`.trim(),
    save: () => save('hotelApis', apis),
    nextId: () => apis.reduce((m, x) => Math.max(m, x.id), 0) + 1,
    // another tab changed the list: replace ours in place (same array, so pages keep their reference)
    onChange(fn) {
      window.addEventListener('storage', e => {
        if (e.key !== PREFIX + 'hotelApis') return;
        const fresh = migrate(load('hotelApis')) || seedHotelApis().apis;
        apis.splice(0, apis.length, ...fresh); fn();
      });
    },
  };
  /* ---------- manual hotel bookings ----------
     A record = { id, txn, createdAt, createdBy, updatedAt, updatedBy, payment, state }: state is the booking form's state as
     saved (incl. its calculated prices), so the form reopens it as-is and the list reads its columns from it. */
  function seedBookings() {
    const pol = (agentTo, agentFee, supTo, supFee) => ({
      essentialInformation: 'In Case Of Early Exit Or No Show 100% Of The Fee Shall Be Applicable',
      agent: [{ fromDate: '2026-10-12T11:59:59', toDate: agentTo, cancellationPrice: 0 }, { fromDate: agentTo.replace(/58$/, '59'), toDate: '', cancellationPrice: agentFee }],
      supplier: [{ fromDate: '2026-10-12T00:00:00', toDate: supTo, cancellationPrice: 0 }, { fromDate: supTo, toDate: '', cancellationPrice: supFee }],
    });
    const guest = (title, first, last, nat, extra) => ({ title, first_name: first, last_name: last, type: 'Adult', child_age: '', gender: title === 'Mr' ? 'Male' : 'Female', nationality: nat, is_lead: false, ...extra });
    const room = (type, price, conv, mk, guests) => ({ room_type: type, price, _conv: conv, _mk: mk, _cust: Math.round((conv + mk) * 100) / 100, guests, cancellation: { essentialInformation: '', agent: [], supplier: [] } });
    const base = { onePolicy: true, tz: { mode: 'Local', sign: '+', hours: '', mins: '00' }, special_request: '', contracting_comment: '', hotel_phone_number: '', hcn: '' };
    return [
      { id: 1, txn: 'NZH100000000012345', createdAt: '2026-10-12T11:30:00', createdBy: 'Ops Team', payment: 'Unpaid', state: { ...base,
        supplier_id: 1, supplier_currency: 'USD', platform: 'B2B', customer_id: 1034, customer_currency: 'MYR', market_id: 11,
        hotel_name: 'Palm Grove Inn', address: '12 Jalan Example, Bukit Bintang', country_name: 'Malaysia', city: 'Kuala Lumpur',
        hotel_phone_number: '+60 3 1234 5678', hcn: 'HCN-88213',
        booking_date: '2026-10-12T11:30', cancellation_deadline_date: '2027-02-16T11:59', check_in: '2027-02-20', check_out: '2027-02-23',
        star_rating: 4, status: 'CONFIRMED', lead_pax_name: 'Jane Sample',
        guest_email: 'reservations@bluewave.example.com', contact_dial: '+60', contact_mobile: '123456789', meal: 'Room Only',
        rooms: [
          room('Superior Twin Room', 138, 556.8, 55.68, [
            guest('Ms', 'Jane', 'Sample', 'United Kingdom', { is_lead: true }),
            guest('Mr', 'Tom', 'Sample', 'United Kingdom', { type: 'Child', child_age: 8 }),
          ]),
          room('Superior Twin Room', 138, 556.8, 55.68, [guest('Mr', 'David', 'Brown', 'United Kingdom'), guest('Mrs', 'Sarah', 'Brown', 'United Kingdom')]),
          room('Superior Twin Room', 138, 556.8, 55.68, [guest('Ms', 'Emma', 'Clarke', 'United Kingdom')]),
        ],
        reference_no: 'TBO-5521907',
        ps: { supplier: 'TBO Holidays', supplierCurrency: 'USD', supplierPrice: 414, portalCurrency: 'MYR', conversionRate: 4.034783, reverseRate: 0.247844, convertedPrice: 1670.4, markupType: 'Percent', markupRule: 10, markupAmount: 167.04, noOfRooms: 3, finalPrice: 1837.44, issue: '' },
        contracting_comment: '<p><strong>Breakfast not included.</strong></p><ul><li>Early check-in subject to availability.</li><li>Late check-out on request.</li></ul>', special_request: 'High floor, quiet room.',
        remarks: 'Paid by bank transfer (ref BT-2291).\nConfirm late check-out with the hotel 2 days before arrival.',
        cancellation_all: pol('2027-02-16T11:59:58', 1837.44, '2027-02-18T00:00:00', 414),
      } },
      { id: 3, txn: 'NZH100000000012402', createdAt: '2026-11-20T10:42:00', createdBy: 'Super Admin', updatedAt: '2026-11-21T09:15:00', updatedBy: 'Ops Team', payment: 'Fully Paid', refund: 31492.8, state: { ...base,
        supplier_id: 9, supplier_currency: 'EUR', platform: 'B2B', customer_id: 1052, customer_currency: 'INR', market_id: 41,
        hotel_name: 'Old Town Boutique Hotel', address: '5 Royal Mile', country_name: 'United Kingdom', city: 'Edinburgh',
        booking_date: '2026-11-20T10:40', cancellation_deadline_date: '2027-01-05T23:59', check_in: '2027-01-10', check_out: '2027-01-13',
        star_rating: 3, status: 'CANCELLED', lead_pax_name: 'Arjun Mehta',
        guest_email: 'hotels@greenleaf.example.com', contact_dial: '+91', contact_mobile: '9820012345', meal: 'Half Board',
        rooms: [
          room('Superior Twin Room', 150, 14580, 1166.4, [guest('Mr', 'Arjun', 'Mehta', 'India', { is_lead: true }), guest('Mr', 'Rohan', 'Mehta', 'India')]),
          room('Superior Twin Room', 150, 14580, 1166.4, [guest('Ms', 'Priya', 'Mehta', 'India'), guest('Ms', 'Anika', 'Mehta', 'India', { type: 'Child', child_age: 10 })]),
        ],
        reference_no: 'JNP-30071',
        ps: { supplier: 'Juniper', supplierCurrency: 'EUR', supplierPrice: 300, portalCurrency: 'INR', conversionRate: 97.2, reverseRate: 0.010288, convertedPrice: 29160, markupType: 'Fixed', markupRule: 1166.4, markupAmount: 2332.8, noOfRooms: 2, finalPrice: 31492.8, issue: '' },
        // 2026-12-12: flat markup on 2 rooms ("1166.4 (F) × 2"), the one sample of it (same totals as its old 8 %)
        cancellation_all: pol('2027-01-05T23:59:58', 31492.8, '2027-01-06T00:00:00', 300),
      } },
      // made today (dates relative to the day the demo data is first loaded), so All Booking's default "today" list has a row
      (() => {
        const d = n => { const x = new Date(); x.setDate(x.getDate() + n); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
        return { id: 4, txn: 'NZH100000000012419', createdAt: `${d(0)}T09:20:00`, createdBy: 'Ops Team', payment: 'Partially Paid', paid: 124.41, state: { ...base,
          supplier_id: 5, supplier_currency: 'EUR', platform: 'B2B', customer_id: 1068, customer_currency: 'SGD', market_id: 101,
          hotel_name: 'Seabreeze Residence', address: '88 Sentosa Gateway', country_name: 'Singapore', city: 'Singapore',
          booking_date: `${d(0)}T09:15`, cancellation_deadline_date: `${d(25)}T23:59`, check_in: d(30), check_out: d(33),
          star_rating: 4, status: 'CONFIRMED', lead_pax_name: 'Wei Ling Tan',
          guest_email: 'book@coralbay.example.com', contact_dial: '+65', contact_mobile: '81234567', meal: 'Breakfast', hcn: 'HCN-55120',
          rooms: [room('Family Suite', 260, 377, 37.7, [
            guest('Ms', 'Wei Ling', 'Tan', 'Singapore', { is_lead: true }), guest('Mr', 'Jun', 'Tan', 'Singapore'),
          ])],
          reference_no: 'HB-118204',
          // 2026-12-12: the one auto calculated markup sample (quoted EUR 260 → client SGD 414.70 on 1 room: 37.70 ÷ 377.00 = 10%)
          ps: { supplier: 'Hotelbeds', supplierCurrency: 'EUR', supplierPrice: 260, portalCurrency: 'SGD', conversionRate: 1.45, reverseRate: 0.689655, convertedPrice: 377, markupType: 'Percent', markupRule: 10, markupAmount: 37.7, noOfRooms: 1, finalPrice: 414.7, issue: '',
            auto: true, autoSupplier: 260, autoClient: 414.7, autoRooms: 1 },
          cancellation_all: pol(`${d(25)}T23:59:58`, 414.7, `${d(26)}T00:00:00`, 260),
        } };
      })(),
      ...statusSamples(),
    ].map(withVariant).map(withPhones);
  }
  /* 2026-12-11 (user): hotel contact samples, none to a couple of each: one field per kind, several values separated by
     ", " — hotel_phone_number (as the booking form's) and hotel_email. A sample that already has a value keeps it; the
     rest go none / one / two in turn (phones change every booking, emails every third, so every mix shows up). */
  function withPhones(b, i) {
    const st = { ...b.state };
    if (!String(st.hotel_phone_number || '').trim()) {
      const DIAL = { Malaysia: '+60 3', Singapore: '+65', Thailand: '+66 2', 'United Arab Emirates': '+971 4', 'United Kingdom': '+44 20',
        Netherlands: '+31 20', Bangladesh: '+880 2', India: '+91 22', Indonesia: '+62 21' };
      const dial = DIAL[st.country_name] || '+1', n = k => `${dial} ${String(2100 + (b.id * 37 + k * 911) % 7900)} ${String(1000 + (b.id * 53 + k * 271) % 9000)}`;
      const count = String(st.hotel_name).length > 60 ? 2 : i % 3;   // the long-value sample: two
      if (count) st.hotel_phone_number = Array.from({ length: count }, (_, k) => n(k)).join(', ');
    }
    if (!String(st.hotel_email || '').trim()) {
      const long = String(st.hotel_name).length > 60;
      const slug = String(st.hotel_name).toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, long ? 60 : 24);
      const count = long ? 2 : Math.floor(i / 3) % 3;   // phones cycle every booking, emails every 3rd: all 9 mixes
      st.hotel_email = ['reservations', 'frontdesk'].slice(0, count).map(u => `${u}@${slug}.example.com`).join(', ');
    }
    return { ...b, state: st };
  }
  /* 2026-12-07: at least 2 bookings of every status (incl. the hidden ones: PENDING, REQUESTED FOR CANCEL, FORCE CANCEL).
     Dates are relative to the day the data is first loaded: the first of each pair is booked today (shows in the default list). */
  function statusSamples() {
    const d = n => { const x = new Date(); x.setDate(x.getDate() + n); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
    const SUP = { 1: ['TBO Holidays', 'USD', 'TBO'], 2: ['Dida', 'MYR', 'DIDA'], 3: ['RateHawk', 'MYR', 'RH'], 5: ['Hotelbeds', 'EUR', 'HB'], 6: ['WebBeds', 'USD', 'WB'], 10: ['Travco', 'GBP', 'TRV'], 11: ['Manual Contracts', 'MYR', 'MAN'] };
    const CL = { 1021: ['BDT', 21, 'booking@skylinetravels.example.com', '+880', '1711000222'], 1034: ['MYR', 11, 'reservations@bluewave.example.com', '+60', '123456789'],
      1047: ['BDT', 21, 'ops@northstartours.example.com', '+880', '1819555333'], 1052: ['INR', 41, 'hotels@greenleaf.example.com', '+91', '9820012345'],
      1068: ['SGD', 101, 'book@coralbay.example.com', '+65', '81234567'], 1075: ['BDT', 21, 'info@sunrisejourneys.example.com', '+880', '1912444666'],
      1089: ['MYR', 11, 'reservations@goldenhorizon.example.com', '+60', '198765432'] };
    const RATE = { USD: { MYR: 4.7, BDT: 119.5, INR: 84.2, SGD: 1.34 }, MYR: { MYR: 1, BDT: 26.5, INR: 18.1, SGD: 0.29 }, EUR: { MYR: 5.1, BDT: 129.8, INR: 97.2, SGD: 1.45 }, GBP: { MYR: 5.95, BDT: 151.2, INR: 107.4, SGD: 1.7 } };
    /* payment follows the booking's path (user, 2026-12-07): Confirmed = Unpaid (pay later), Reconfirmed = Fully Paid,
       visa booking (a Confirmed kind) = Partially Paid and always cancelled before the deadline; Booking in progress is
       already paid as what it becomes; cancellations keep the original payment, Cancelled / Failed add the refund */
    const REFUND = { 14: 1, 18: 0.6, 20: 1 };   // 18: part refund (cancellation charge); a full refund is NZH100000000012402's
    const PREV = { 22: 'RE CONFIRMED' };
    // online (API) samples: every Booking in progress / Failed one (a manual booking never has those) plus a few others;
    // the rest are manual (offline). A booking with an offline supplier is always manual (user, 2026-12-08), so the
    // online ones all use API suppliers; manual ones use either. The list holds both
    const ONLINE = new Set([1, 7, 18, 19, 22]), onlineOnly = ['BOOKING IN PROGRESS', 'PENDING', 'FAILED'];
    // [status, payment, booked (days from today), check-in (days from today), nights, supplier, client, hotel, address, country, city, stars, lead first, last, title, nationality, room type, supplier price, hcn, special request, staff]
    const ROWS = [
      ['RE CONFIRMED', 'Fully Paid', 0, 21, 3, 10, 1034, 'Harbour View Hotel', '1 Marina Boulevard', 'Singapore', 'Singapore', 4, 'Aisyah', 'Rahman', 'Ms', 'Malaysia', 'Deluxe King Room', 310, 'HCN-60231', '', 'Ops Team'],
      ['RE CONFIRMED', 'Fully Paid', -6, 12, 2, 5, 1052, 'Canal House Amsterdam', '148 Keizersgracht', 'Netherlands', 'Amsterdam', 4, 'Vikram', 'Iyer', 'Mr', 'India', 'Classic Double Room', 280, 'HCN-59874', 'Ground floor room, please.', 'Rahim Uddin'],
      ['BOOKING IN PROGRESS', 'Fully Paid', 0, 40, 4, 3, 1021, 'Sunset Sands Resort', 'Jalan Pantai Tengah', 'Malaysia', 'Langkawi', 5, 'Tanvir', 'Hasan', 'Mr', 'Bangladesh', 'Sea View Villa', 980, '', 'Honeymoon couple — flowers if possible.', 'Super Admin'],
      ['BOOKING IN PROGRESS', 'Partially Paid', 0, 15, 2, 6, 1068, 'Riverside Grand', '22 Charoen Krung Road', 'Thailand', 'Bangkok', 4, 'Mei', 'Lim', 'Ms', 'Singapore', 'Superior Twin Room', 190, '', '', 'Ops Team'],
      ['PENDING', 'Fully Paid', 0, 9, 3, 2, 1047, 'Twin Towers Suites', '50 Jalan Ampang', 'Malaysia', 'Kuala Lumpur', 4, 'Farhan', 'Kabir', 'Mr', 'Bangladesh', 'Executive Suite', 650, '', '', 'Rahim Uddin'],
      ['PENDING', 'Fully Paid', 0, 28, 5, 11, 1034, 'Heritage Mansion Melaka', '8 Jalan Hang Jebat', 'Malaysia', 'Melaka', 3, 'Nurul', 'Izzah', 'Ms', 'Malaysia', 'Heritage Double Room', 360, '', 'Late arrival around 11 pm.', 'Ops Team'],
      ['REQUESTED FOR CANCEL', 'Fully Paid', 0, 18, 3, 1, 1052, 'Desert Pearl Hotel', 'Sheikh Zayed Road', 'United Arab Emirates', 'Dubai', 5, 'Sanjay', 'Kapoor', 'Mr', 'India', 'Premier King Room', 540, 'HCN-61002', '', 'Super Admin'],
      ['FORCE CANCEL', 'Fully Paid', -4, 7, 2, 5, 1021, 'Old Town Boutique Hotel', '5 Royal Mile', 'United Kingdom', 'Edinburgh', 3, 'Nabila', 'Chowdhury', 'Ms', 'Bangladesh', 'Superior Twin Room', 150, 'HCN-58720', '', 'Ops Team'],
      ['REQUESTED FOR CANCEL', 'Unpaid', 0, 25, 2, 6, 1068, 'Seabreeze Residence', '88 Sentosa Gateway', 'Singapore', 'Singapore', 4, 'Kenneth', 'Goh', 'Mr', 'Singapore', 'Family Suite', 260, 'HCN-61117', '', 'Rahim Uddin'],
      ['REQUESTED FOR CANCEL', 'Partially Paid', 0, 33, 4, 3, 1047, 'Lagoon Bay Resort', 'Pantai Cenang', 'Malaysia', 'Langkawi', 5, 'Imran', 'Hossain', 'Mr', 'Bangladesh', 'Deluxe Double Room', 420, '', 'Twin beds if available.', 'Ops Team'],
      ['FORCE CANCEL', 'Fully Paid', 0, 11, 3, 10, 1034, 'Thames Bridge Hotel', '17 Southwark Street', 'United Kingdom', 'London', 4, 'Hafiz', 'Osman', 'Mr', 'Malaysia', 'Standard Double Room', 330, 'HCN-60988', '', 'Super Admin'],
      ['FORCE CANCEL', 'Unpaid', 0, 5, 2, 2, 1075, 'Palm Grove Inn', '12 Jalan Example, Bukit Bintang', 'Malaysia', 'Kuala Lumpur', 4, 'Rina', 'Akter', 'Ms', 'Bangladesh', 'Superior Twin Room', 138, '', '', 'Rahim Uddin'],
      ['CANCELLED', 'Partially Paid', 0, 30, 2, 1, 1021, 'Harbour View Hotel', '1 Marina Boulevard', 'Singapore', 'Singapore', 4, 'Sabbir', 'Ahmed', 'Mr', 'Bangladesh', 'Deluxe King Room', 310, '', '', 'Ops Team'],
      ['FAILED', 'Unpaid', 0, 14, 3, 3, 1052, 'Riverside Grand', '22 Charoen Krung Road', 'Thailand', 'Bangkok', 4, 'Deepa', 'Nair', 'Ms', 'India', 'Superior Twin Room', 190, '', 'Non-smoking room.', 'Super Admin'],
      ['FAILED', 'Fully Paid', 0, 20, 2, 6, 1068, 'Desert Pearl Hotel', 'Sheikh Zayed Road', 'United Arab Emirates', 'Dubai', 5, 'Hui Min', 'Chua', 'Ms', 'Singapore', 'Premier King Room', 540, '', '', 'Ops Team'],
      // 2026-12-07: every possible status × payment is booked today, so the default list shows them all
      ['CONFIRMED', 'Unpaid', 0, 35, 3, 10, 1034, 'Twin Towers Suites', '50 Jalan Ampang', 'Malaysia', 'Kuala Lumpur', 4, 'Haziq', 'Rosli', 'Mr', 'Malaysia', 'Executive Suite', 650, '', '', 'Ops Team'],
      ['BOOKING IN PROGRESS', 'Unpaid', 0, 26, 2, 3, 1052, 'Harbour View Hotel', '1 Marina Boulevard', 'Singapore', 'Singapore', 4, 'Kavya', 'Reddy', 'Ms', 'India', 'Deluxe King Room', 310, '', '', 'Rahim Uddin'],
      ['CANCELLED', 'Unpaid', 0, 19, 2, 5, 1068, 'Canal House Amsterdam', '148 Keizersgracht', 'Netherlands', 'Amsterdam', 4, 'Ryan', 'Ong', 'Mr', 'Singapore', 'Classic Double Room', 280, '', '', 'Super Admin'],
      ['CANCELLED', 'Fully Paid', 0, 23, 3, 6, 1047, 'Riverside Grand', '22 Charoen Krung Road', 'Thailand', 'Bangkok', 4, 'Mahmud', 'Alam', 'Mr', 'Bangladesh', 'Superior Twin Room', 190, 'HCN-61205', '', 'Ops Team'],
      ['CANCELLED', 'Fully Paid', 0, 8, 2, 1, 1021, 'Desert Pearl Hotel', 'Sheikh Zayed Road', 'United Arab Emirates', 'Dubai', 5, 'Sadia', 'Islam', 'Ms', 'Bangladesh', 'Premier King Room', 540, 'HCN-61230', 'Airport pick-up requested.', 'Rahim Uddin'],
      ['FAILED', 'Partially Paid', 0, 16, 3, 2, 1034, 'Heritage Mansion Melaka', '8 Jalan Hang Jebat', 'Malaysia', 'Melaka', 3, 'Daniel', 'Lee', 'Mr', 'Malaysia', 'Heritage Double Room', 360, '', '', 'Super Admin'],
      // manual bookings never go to CANCELLATION IN PROGRESS, they go to FORCE CANCEL (user, 2026-12-08): the first and last
      // here are manual. The middle one (online) is stored as CANCELLATION IN PROGRESS with the status it came from: live shows that previous status (PREV)
      ['FORCE CANCEL', 'Unpaid', 0, 13, 2, 10, 1021, 'Sunset Sands Resort', 'Jalan Pantai Tengah', 'Malaysia', 'Langkawi', 5, 'Arif', 'Hossain', 'Mr', 'Bangladesh', 'Sea View Villa', 980, '', '', 'Ops Team'],
      ['CANCELLATION IN PROGRESS', 'Fully Paid', 0, 22, 3, 5, 1052, 'Thames Bridge Hotel', '17 Southwark Street', 'United Kingdom', 'London', 4, 'Neha', 'Sharma', 'Ms', 'India', 'Standard Double Room', 330, 'HCN-61244', '', 'Super Admin'],
      ['FORCE CANCEL', 'Partially Paid', 0, 17, 2, 6, 1068, 'Seabreeze Residence', '88 Sentosa Gateway', 'Singapore', 'Singapore', 4, 'Jia Hui', 'Tan', 'Ms', 'Singapore', 'Family Suite', 260, '', '', 'Rahim Uddin'],
      // long-value sample (keep it last): every value that can outgrow its column at once — client name, HCN, hotel name,
      // guest name, room type, meal and supplier ref (meal + ref set below). A manual Reconfirmed booking with a special request, so it is editable and shows both bars
      // (2026-12-12: Reconfirmed, so it is also the one manual Reconfirmed · Fully Paid sample)
      ['RE CONFIRMED', 'Fully Paid', 0, 30, 3, 3, 1089, 'The Grand Imperial Palace Hotel & Convention Centre Kuala Lumpur City Centre', '50 Jalan Ampang', 'Malaysia', 'Kuala Lumpur', 5, 'Venkata Subramanian', 'Ramakrishnan Iyengar', 'Mr', 'India', 'Premier Deluxe King Room with Panoramic Ocean View and Private Balcony', 720, 'HCN-MKT-2026-1208-0099887766-ABCDEFG', 'Late check-in around midnight.', 'Ops Team'],
    ];
    /* the last row is the long-value sample (user, 2026-12-08): booked today at 17:30, after every other sample (those are
       booked 09:00–16:59), so it is the newest booking and heads the list (newest first) */
    const LONG = ROWS.length - 1;
    const hhmm = i => i === LONG ? '17:30' : `${String(9 + (i % 8)).padStart(2, '0')}:${String((i * 7) % 60).padStart(2, '0')}`;
    return ROWS.map(([status, payment, booked, cin, nights, supId, clId, hotel, address, country, city, stars, first, last, title, nat, roomType, sp, hcn, special, staff], i) => {
      const [supName, sc, short] = SUP[supId], [cc, market, email, dial, mobile] = CL[clId];
      const rate = RATE[sc][cc], r2 = v => Math.round(v * 100) / 100;
      // per room: supplier price → converted → markup (10%) → client price; the booking's figures are the rooms' sums
      const priced = (type, p, guests) => { const c = r2(p * rate), m = r2(c * 0.1); return { room_type: type, price: p, _conv: c, _mk: m, _cust: r2(c + m), cancellation: { essentialInformation: '', agent: [], supplier: [] }, guests }; };
      const pax = (t, f, l, n, extra) => ({ title: t, first_name: f, last_name: l, type: 'Adult', child_age: '', gender: t === 'Mr' ? 'Male' : 'Female', nationality: n, is_lead: false, ...extra });
      /* the long-value sample holds every Guest / Room edge case (user, 2026-12-11): 3 rooms — a long room type, a short
         one, a mid one — with 1 to 4 guests each; adults and children (one child with no age given); long names; a long
         nationality; the lead in room 1 */
      const rooms = i === LONG ? [
        priced(roomType, 300, [
          pax(title, first, last, nat, { is_lead: true }),
          pax('Mrs', 'Lakshmi Padmavathi', 'Venkataraman Ramakrishnan Iyengar', 'India'),
          pax('Ms', 'Aadhya Sri Lakshmi', 'Ramakrishnan Iyengar', 'India', { type: 'Child', child_age: 12 }),
          pax('Mr', 'Vishnu Vardhan', 'Ramakrishnan Iyengar', 'India', { type: 'Child', child_age: 4 }),
        ]),
        priced('Twin Room', 240, [
          pax('Mr', 'Jean-Baptiste Alexandre', 'Delacroix-Montgomery', 'Saint Vincent and the Grenadines'),
          pax('Ms', 'Marie-Christine', 'Delacroix-Montgomery', 'Saint Vincent and the Grenadines'),
          pax('Ms', 'Élodie', 'Delacroix-Montgomery', 'Saint Vincent and the Grenadines', { type: 'Child', child_age: 7 }),
        ]),
        priced('Executive Club Suite', 180, [pax('Mr', 'Maximilian Alexander', 'von Hohenzollern-Sigmaringen', 'Germany')]),
      ] : [priced(roomType, sp, [pax(title, first, last, nat, { is_lead: true })])];
      const sum = k => r2(rooms.reduce((a, r) => a + r[k], 0));
      const conv = sum('_conv'), mk = sum('_mk'), final = sum('_cust');
      const dl = d(cin - 4);
      // amount paid: a visa (Partially Paid) booking pays 30% up front
      const paid = payment === 'Fully Paid' ? final : payment === 'Partially Paid' ? Math.round(final * 30) / 100 : 0;
      return { id: 5 + i, txn: 'NZH1000000000125' + String(10 + i * 3).padStart(2, '0'), createdAt: `${d(booked)}T${hhmm(i)}:00`, createdBy: staff, payment,
        booking_type: supId !== 10 && (ONLINE.has(i) || onlineOnly.includes(status)) ? 'online' : 'offline',
        // refund (Cancelled / Failed only). A cancelled visa booking gets nothing back (its part-payment is non-refundable); a failed one gets it back (user, 2026-12-08)
        // refund = a share of what was paid
        ...(payment === 'Partially Paid' ? { paid } : {}),
        ...(REFUND[i] ? { refund: Math.round(paid * REFUND[i] * 100) / 100 } : {}),
        // the long-values sample has a remark log (Remarks: Show all, a long multi-line remark; user 2026-12-12)
        ...(i === LONG ? { remarksLog: ((t0, at) => [
          { staff: staff, at: at(t0, 12), text: 'Guest asked for connecting rooms 1 and 2; requested with the hotel.' },
          { staff: 'Rahim Uddin', at: at(t0, 47), text: 'Hotel confirmed connecting rooms by email.\nRoom 3 moved to the 21st floor at no extra cost.\nHCN updated after the hotel re-issued it.' },
          { staff: 'Super Admin', at: at(t0, 95), text: 'Client called to confirm airport pickup; not included in this booking, sent the transfer quote separately.' },
          { staff: 'Ops Team', at: at(t0, 130), text: 'Reconfirmed with the hotel front desk.' },
        // timed in the past (the last one 10 minutes ago): a remark added now is the newest, on top (user, 2026-12-12)
        ])(new Date(Math.floor(Date.now() / 60000) * 60000 - 140 * 60000), (s0, m) => { const x = new Date(new Date(s0).getTime() + m * 60000); return new Date(x - x.getTimezoneOffset() * 60000).toISOString().slice(0, 16); }) } : {}),
        state: { onePolicy: true, tz: { mode: 'Local', sign: '+', hours: '', mins: '00' }, hotel_phone_number: '',
          // a long, formatted contracting comment on the long-values sample (Show More; user 2026-12-12)
          contracting_comment: i === LONG ? '<p><strong>Rates are non-commissionable.</strong> Contracted under the 2026–27 winter allotment; release 7 days before arrival.</p><ol><li>Breakfast for 2 adults per room; children under 6 eat free, 6–11 at 50%.</li><li>Extra bed MYR 180 per night, payable at the hotel.</li><li>Early check-in from 10:00 and late check-out until 16:00 <em>subject to availability</em>.</li></ol><p><u>Not included:</u> city tax (MYR 10 per room per night), minibar, laundry.</p><ul><li>Name changes free until 72 hours before arrival.</li><li>Group of 3 rooms or more: one free airport transfer each way.</li></ul><p>Contact the contracting desk before any amendment.</p>' : '',
          supplier_id: supId, supplier_currency: sc, platform: 'B2B', customer_id: clId, customer_currency: cc, market_id: market,
          hotel_name: hotel, address, country_name: country, city, hcn, special_request: special,
          booking_date: `${d(booked)}T${hhmm(i)}`, cancellation_deadline_date: `${dl}T23:59`, check_in: d(cin), check_out: d(cin + nights),
          star_rating: stars, status, ...(PREV[i] ? { previous_status: PREV[i] } : {}), lead_pax_name: `${first} ${last}`, guest_email: email, contact_dial: dial, contact_mobile: mobile, meal: i === LONG ? 'Breakfast, Lunch and Dinner Included with Free Minibar and Afternoon Tea' : i % 2 ? 'Breakfast' : 'Room Only',
          rooms,
          reference_no: i === LONG ? `${short}-2026-1208-XYZ-99887766554433-ABCDEFGHIJ` : `${short}-${400100 + i * 37}`,
          ps: { supplier: supName, supplierCurrency: sc, supplierPrice: sp, portalCurrency: cc, conversionRate: rate, reverseRate: Math.round(1 / rate * 1e6) / 1e6, convertedPrice: conv, markupType: 'Percent', markupRule: 10, markupAmount: mk, noOfRooms: rooms.length, finalPrice: final, issue: '' },
          remarks: '',
          cancellation_all: {
            essentialInformation: 'In Case Of Early Exit Or No Show 100% Of The Fee Shall Be Applicable',
            agent: [{ fromDate: `${d(booked)}T00:00:00`, toDate: `${dl}T23:59:58`, cancellationPrice: 0 }, { fromDate: `${dl}T23:59:59`, toDate: '', cancellationPrice: final }],
            supplier: [{ fromDate: `${d(booked)}T00:00:00`, toDate: `${d(cin - 3)}T00:00:00`, cancellationPrice: 0 }, { fromDate: `${d(cin - 3)}T00:00:00`, toDate: '', cancellationPrice: sp }],
          } } };
    }).filter(b => !RETIRED_SAMPLES.has(b.txn));
  }
  /* 2026-12-12 (user): the fewest samples that still show everything once. Every status × payment × manual/online kind
     has exactly one booking (duplicates retired, see RETIRED_SAMPLES), and the other cases ride on those:
     a cancellation policy variation on EVERY sample (PICK) and a flat markup on one room. */
  function withVariant(b) {
    const s = b.state, P = (from, to, fee) => ({ fromDate: from, toDate: to, cancellationPrice: fee });
    const day = v => String(v).slice(0, 10), booked = day(s.booking_date), cin = s.check_in, F = s.ps.finalPrice, S = s.ps.supplierPrice;
    const shift = (dt, n) => { const x = new Date(`${dt}T00:00:00`); x.setDate(x.getDate() + n); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
    const r2 = v => Math.round(v * 100) / 100;
    const nights = Math.round((new Date(`${s.check_out}T00:00:00`) - new Date(`${cin}T00:00:00`)) / 864e5) || 1;
    const EI = 'In Case Of Early Exit Or No Show 100% Of The Fee Shall Be Applicable';
    // shapes (client fee, supplier fee): refundable · stepped (free → 1 night → full) · non-refundable (fee from booking, both dates set)
    const refundable = (cf, sf) => ({ essentialInformation: EI, agent: [P(`${booked}T00:00:00`, `${shift(cin, -5)}T23:59:58`, 0), P(`${shift(cin, -5)}T23:59:59`, '', cf)], supplier: [P(`${booked}T00:00:00`, `${shift(cin, -4)}T00:00:00`, 0), P(`${shift(cin, -4)}T00:00:00`, '', sf)] });
    const stepped = (cf, sf) => ({ essentialInformation: EI,
      agent: [P(`${booked}T00:00:00`, `${shift(cin, -11)}T23:59:58`, 0), P(`${shift(cin, -11)}T23:59:59`, `${shift(cin, -4)}T23:59:58`, r2(cf / nights)), P(`${shift(cin, -4)}T23:59:59`, '', cf)],
      supplier: [P(`${booked}T00:00:00`, `${shift(cin, -10)}T00:00:00`, 0), P(`${shift(cin, -10)}T00:00:00`, `${shift(cin, -3)}T00:00:00`, r2(sf / nights)), P(`${shift(cin, -3)}T00:00:00`, '', sf)] });
    const nonRefundable = (cf, sf) => ({ essentialInformation: EI, agent: [P(`${booked}T00:00:00`, `${cin}T00:00:00`, cf)], supplier: [P(`${booked}T00:00:00`, `${cin}T00:00:00`, sf)] });
    // every variation; each sample shows one of them (user, 2026-12-12: every sample in the picker shows a variation)
    const VARIATION = {
      refundable: () => {},   // every sample is seeded with it (all rooms, free until a date then a fee, both sides, Local)
      // policies per room: one shape per room in turn (refundable, stepped, non-refundable); the deadline is the earliest paid From
      'per room': () => {
        s.onePolicy = false;
        const shapes = s.rooms.length === 2 ? [nonRefundable, refundable] : [refundable, stepped, nonRefundable];
        s.rooms.forEach((r, k) => { r.cancellation = shapes[k % shapes.length](r._cust, r.price); });
        s.cancellation_deadline_date = s.booking_date;   // a non-refundable room pays from booking
      },
      'non-refundable': () => { s.cancellation_all = nonRefundable(F, S); s.cancellation_deadline_date = s.booking_date; },
      stepped: () => { s.cancellation_all = stepped(F, S); s.cancellation_deadline_date = `${shift(cin, -11)}T23:59`; },
      'fully free': () => {
        s.cancellation_all = { essentialInformation: EI, agent: [P(`${booked}T00:00:00`, `${cin}T00:00:00`, 0)], supplier: [P(`${booked}T00:00:00`, `${cin}T00:00:00`, 0)] };
        s.cancellation_deadline_date = `${cin}T00:00`;
      },
      // client: no From on the first row, no To on the last; supplier: one row with neither date
      'missing dates': () => { s.cancellation_all = { essentialInformation: EI, agent: [P('', `${shift(cin, -5)}T23:59:58`, 0), P(`${shift(cin, -5)}T23:59:59`, '', F)], supplier: [P('', '', S)] }; },
      // UTC time format (a manual booking's setting)
      'UTC time': () => { s.tz = { mode: 'UTC', sign: '+', hours: '6', mins: '00' }; },
      'no essential information': () => { s.cancellation_all.essentialInformation = ''; },
      'no supplier policy': () => { s.cancellation_all.supplier = []; },
      'no client policy': () => { s.cancellation_all.agent = []; },
    };
    // which sample shows which: every variation 2–3 times; per room only on multi-room bookings; UTC only on manual ones
    const PICK = {
      NZH100000000012510: 'refundable', NZH100000000012345: 'refundable', NZH100000000012552: 'refundable', NZH100000000012564: 'refundable',
      NZH100000000012402: 'per room', NZH100000000012582: 'per room',
      NZH100000000012513: 'non-refundable', NZH100000000012546: 'non-refundable',
      NZH100000000012419: 'stepped', NZH100000000012531: 'stepped', NZH100000000012576: 'stepped',
      NZH100000000012516: 'fully free', NZH100000000012558: 'fully free', NZH100000000012579: 'fully free',
      NZH100000000012525: 'missing dates', NZH100000000012549: 'missing dates',
      NZH100000000012534: 'UTC time', NZH100000000012540: 'UTC time',
      NZH100000000012528: 'no essential information', NZH100000000012543: 'no essential information',
      NZH100000000012519: 'no supplier policy', NZH100000000012561: 'no supplier policy',
      NZH100000000012537: 'no client policy', NZH100000000012570: 'no client policy',
    };
    const pick = PICK[b.txn];
    if (pick) { VARIATION[pick](); b.policyNote = pick; }
    // a flat markup on one room ("‹rule› (F)"), the one sample of it
    if (b.txn === 'NZH100000000012534') { s.ps.markupType = 'Fixed'; s.ps.markupRule = s.rooms[0]._mk; }
    // the one B2C booking (user, 2026-12-27): online, Reconfirmed. Its client is a B2C customer account (RefData.customers)
    if (b.txn === 'NZH100000000012513') Object.assign(s, { platform: 'B2C', customer_id: 5001, guest_email: 'vikram.iyer@example.com', contact_dial: '+91', contact_mobile: '9820054321' });
    // an in-house client's bookings carry the walk in sales amount, in the client currency (made up here). It can be more or
    // less than the client price, but less only by up to the added markup: never under client price − markup (user, 2026-12-27).
    // WALKIN = the difference in markups: + above the client price, − below it, −1 = the lowest allowed
    const WALKIN = { NZH100000000012419: -0.4, NZH100000000012519: 0.5, NZH100000000012534: -1, NZH100000000012552: 1.2, NZH100000000012561: -0.7, NZH100000000012579: 0, NZH100000000012582: 0.8 };
    if (s.platform === 'B2B' && RefData.clientOf(s.customer_id)?.type === 'In-House') {
      b.walkInSales = r2(F + s.ps.markupAmount * (WALKIN[b.txn] ?? 0));
      // a walk in customer: the booking's contact is the lead guest's own (made up), not the client's; the invoice is billed to them
      const g = s.rooms.flatMap(r => r.guests).find(x => x.is_lead), w = v => String(v).toLowerCase().split(/\s+/);
      if (g) { s.guest_email = `${w(g.first_name)[0]}.${w(g.last_name).pop()}@example.com`; s.contact_mobile = String(100000000 + b.id * 7654321).slice(0, 9); }
    }
    return b;
  }
  /* duplicates retired 2026-12-12 (same status × payment × manual/online as another sample), and the 8 policy-only samples
     that were added for one day; a saved, never-edited copy is dropped from the stored list too */
  // (NZH100000000012510 is back since 2026-12-27: the ordinary B2B Reconfirmed one, next to the in-house and the B2C ones)
  const RETIRED_SAMPLES = new Set(['NZH100000000012388', 'NZH100000000012395', 'NZH100000000012522', 'NZH100000000012555',
    'NZH100000000012567', 'NZH100000000012573', ...['600', '603', '606', '609', '612', '615', '618', '621'].map(x => `NZH100000000012${x}`)]);
  const bookings = load('hotelBookings') || seedBookings();
  /* 2026-12-12: drop retired samples from a saved list (only copies never saved from the form) */
  (() => {
    const keep = bookings.filter(b => !(RETIRED_SAMPLES.has(b.txn) && !b.updatedAt));
    if (keep.length !== bookings.length) { bookings.splice(0, bookings.length, ...keep); save('hotelBookings', bookings); }
  })();
  /* 2026-11-25: the edit sample (NZH100000000012345) now has 3 rooms — update a saved copy that still has the old 1-room
     seed and was never edited (an edited one is the user's, left alone) */
  (() => {
    const fresh = seedBookings()[0], i = bookings.findIndex(b => b.txn === fresh.txn && !b.updatedAt && b.state.rooms.length === 1);
    if (i >= 0) { bookings[i] = fresh; save('hotelBookings', bookings); }
  })();
  /* 2026-11-26: the edit sample has a back-office remark — add it to a saved copy without one (remarks can't be typed on an edit) */
  (() => {
    const b = bookings.find(x => x.txn === 'NZH100000000012345');
    if (b && !String(b.state.remarks || '').trim()) { b.state.remarks = seedBookings()[0].state.remarks; save('hotelBookings', bookings); }
  })();
  /* 2026-12-07: add the status samples to a saved list that predates them (matched by transaction id; new ids after the highest) */
  (() => {
    const have = new Set(bookings.map(b => b.txn)), add = statusSamples().filter(s => !have.has(s.txn));
    if (!add.length) return;
    let id = bookings.reduce((m, b) => Math.max(m, b.id), 0);
    add.forEach(s => { s.id = ++id; bookings.push(s); });
    save('hotelBookings', bookings);
  })();
  /* 2026-12-11: add seed bookings missing from a saved list (e.g. the 2-room flat-markup sample); new ids after the highest */
  (() => {
    const have = new Set(bookings.map(b => b.txn)), add = seedBookings().filter(s => !have.has(s.txn));
    if (!add.length) return;
    let id = bookings.reduce((m, b) => Math.max(m, b.id), 0);
    add.forEach(s => { s.id = ++id; bookings.push(s); });
    save('hotelBookings', bookings);
  })();
  /* 2026-12-07: keep the saved sample bookings in step with the seed. One the user never saved from the form is replaced
     (keeps its id), so its "today" dates move with the day and the default list always shows every status × payment;
     an edited one only gets the seed's payment + refund (the form never changes those) */
  (() => {
    const fresh = Object.fromEntries(seedBookings().map(r => [r.txn, r]));
    let changed = false;
    bookings.forEach((b, i) => {
      const f = fresh[b.txn]; if (!f) return;
      // remarks added on Booking Details (prototype, `added`) stay on top of the fresh seed (2026-12-12)
      // and so does a commission set there (one per booking; 2026-12-12)
      const mine = (b.remarksLog || []).filter(r => r.added), g0 = mine.length ? { ...f, remarksLog: [...(f.remarksLog || []), ...mine] } : f;
      const g = b.commission ? { ...g0, commission: b.commission } : g0;
      if (b.updatedAt === f.updatedAt) { if (JSON.stringify({ ...b, id: 0 }) !== JSON.stringify({ ...g, id: 0 })) { bookings[i] = { ...g, id: b.id }; changed = true; } return; }
      if (f.booking_type && b.booking_type !== f.booking_type) { b.booking_type = f.booking_type; changed = true; }
      // so does the B2C sample: online, so the form never changed its platform or client (2026-12-27)
      if (f.state.platform !== 'B2B' && b.state.customer_id !== f.state.customer_id) { ['platform', 'customer_id', 'guest_email', 'contact_dial', 'contact_mobile'].forEach(k => { b.state[k] = f.state[k]; }); changed = true; }
      // an edited one (adding a remark saves it) still takes the seed's sample remarks, keeping its added ones (2026-12-12)
      if (JSON.stringify(b.remarksLog || []) !== JSON.stringify(g.remarksLog || [])) { if (g.remarksLog) b.remarksLog = g.remarksLog; else delete b.remarksLog; changed = true; }
      if (b.payment !== f.payment || b.refund !== f.refund || b.paid !== f.paid || b.walkInSales !== f.walkInSales) {
        b.payment = f.payment; changed = true;
        ['refund', 'paid', 'walkInSales'].forEach(k => { if (f[k] != null) b[k] = f[k]; else delete b[k]; });
      }
    });
    if (changed) save('hotelBookings', bookings);
  })();
  /* status as stored → [label, pill class] (live labels; css/table.css .st-*). Several stored statuses share a label, as live.
     CANCELLATION IN PROGRESS is temporary and always has previous_status: it is SHOWN as that status (user, 2026-12-08) */
  const STATUS = { CONFIRMED: ['Confirmed', 'st-confirmed'], 'RE CONFIRMED': ['Reconfirmed', 'st-reconfirmed'],
    'BOOKING IN PROGRESS': ['Booking in progress', 'st-booking'], PENDING: ['Booking in progress', 'st-requested'],
    'REQUESTED FOR CANCEL': ['Cancellation in progress', 'st-requested'],
    'FORCE CANCEL': ['Cancellation in progress', 'st-requested'], CANCELLED: ['Cancelled', 'st-cancelled'], FAILED: ['Failed', 'st-failed'] };
  const shownStatus = s => s.status === 'CANCELLATION IN PROGRESS' && s.previous_status ? s.previous_status : s.status;
  window.Bookings = {
    list: bookings,
    STATUS,
    // the status a booking is shown as (state → stored status) and its [label, pill class]
    shownStatus,
    statusOf: s => STATUS[shownStatus(s)] || [shownStatus(s) || '—', 'off'],
    getByTxn: txn => bookings.find(b => b.txn === txn) || null,
    // visa booking (live is_visa_booking): a Confirmed kind that pays part up front — Partially Paid (user, 2026-12-07)
    isVisa: b => b.payment === 'Partially Paid',
    // Invoice (live rule): Reconfirmed, or a Confirmed visa booking; by the stored status, so not while a cancellation is in progress
    hasInvoice: b => b.state.status === 'RE CONFIRMED' || (b.state.status === 'CONFIRMED' && Bookings.isVisa(b)),
    // in-house: a B2B client whose agent type is In-House
    isInHouse: b => b.state.platform === 'B2B' && RefData.clientOf(b.state.customer_id)?.type === 'In-House',
    // the invoice's amount: the walk in sales amount for an in-house booking (user, 2026-12-27), else the client price; an in-house one without an amount falls back to the client price
    invoiceAmount: b => Bookings.isInHouse(b) && b.walkInSales != null ? b.walkInSales : b.state.ps.finalPrice,
    // amount paid / refunded (client currency): Fully Paid = the total; Partially Paid = saved; refund saved (Cancelled / Failed)
    paidOf: b => b.paid != null ? b.paid : ['Fully Paid', 'Refunded'].includes(b.payment) ? b.state.ps.finalPrice : 0,
    refundOf: b => b.refund != null ? b.refund : b.payment === 'Refunded' ? b.state.ps.finalPrice : null,
    get: id => bookings.find(b => b.id === Number(id)) || null,
    // booking_type: 'online' (API) or 'offline' (manual; a record without one is manual — the form makes those)
    // a booking with an offline supplier is always manual (user, 2026-12-08)
    isManual: b => (b.booking_type || 'offline') === 'offline' || !!apis.find(a => a.id === b.state.supplier_id)?.offline,
    // editable (user, 2026-12-08): manual bookings only. A manual booking is only ever created Confirmed or Reconfirmed,
    // and its only way on is cancellation: Force cancel → Cancelled (never Cancellation in progress), so
    // only Confirmed and Reconfirmed are editable. The list's Edit button and the form both ask
    canEdit: b => Bookings.isManual(b) && ['CONFIRMED', 'RE CONFIRMED'].includes(b.state.status),
    // add a new booking (gets an id + transaction id, goes to the top) or replace the one with the same id; saves
    upsert(rec) {
      const i = bookings.findIndex(b => b.id === rec.id);
      if (i >= 0) bookings[i] = rec;
      else {
        rec.id = bookings.reduce((m, b) => Math.max(m, b.id), 0) + 1;
        const last = bookings.reduce((m, b) => Math.max(m, Number(b.txn.slice(3))), 0);
        rec.txn = 'NZH' + (last + 1 + Math.floor(Math.random() * 40));
        bookings.unshift(rec);
      }
      save('hotelBookings', bookings);
      return rec;
    },
  };
  window.AdminData = { reset, load, save };
})();

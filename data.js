/* Sample data for the Command Center prototype.
   Everything is generated from one seeded list of leads and jobs, so every tab reads the same records.
   Dates are stored as day offsets from today (0 = today, -1 = yesterday, 3 = three days out). */
const CC = (function () {
  'use strict';

  // ---------- clock ----------
  const NOW = new Date();
  let base = new Date(NOW.getFullYear(), NOW.getMonth(), NOW.getDate());
  let nowMin = NOW.getHours() * 60 + NOW.getMinutes();
  if (base.getDay() === 0) { base = new Date(base.getFullYear(), base.getMonth(), base.getDate() - 1); nowMin = 17 * 60 + 30; }
  const DOW0 = base.getDay();
  const dateOf = o => new Date(base.getFullYear(), base.getMonth(), base.getDate() + Math.floor(o));
  const dow = o => (((DOW0 + Math.floor(o)) % 7) + 7) % 7;
  const isOff = o => { if (dow(o) === 0) return true; const d = dateOf(o), k = d.getMonth() * 100 + d.getDate(); return k === 1 || k === 604 || k === 1125 || k === 1124; }; // Sundays, New Year's Day, July 4, Christmas Eve and Day
  const ns = o => { while (isOff(o)) o++; return o; }; // nothing is scheduled on a day off
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const r50 = x => Math.round(x / 50) * 50;
  const h = x => x != null && x <= 0; // "has happened"

  // ---------- seeded random ----------
  function RNG(seed) {
    let s = seed >>> 0;
    const rnd = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
    const ch = p => rnd() < p;
    const pick = a => a[Math.floor(rnd() * a.length)];
    const wp = ps => { let tot = 0; for (const p of ps) tot += p[1]; let u = rnd() * tot; for (const p of ps) { u -= p[1]; if (u < 0) return p[0]; } return ps[ps.length - 1][0]; };
    const gauss = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
    return { rnd, ri, ch, pick, wp, gauss };
  }
  const G = RNG(globalThis.__CC_SEED || 20841078);
  const sub = () => RNG(Math.floor(G.rnd() * 4294967296));

  // ---------- people ----------
  // name, close skill, response slowness, lead volume, follow-up diligence
  const REPS = [
    ['Tyler Brooks', 1.30, 0.6, 1.30, 0.92], ['Marcus Hale', 1.22, 0.8, 1.20, 0.80], ['Dylan Reyes', 1.15, 0.7, 1.25, 0.85],
    ['Cole Bennett', 1.10, 1.0, 1.10, 0.70], ['Jordan Pierce', 1.08, 0.9, 1.00, 0.90], ['Austin Kemp', 1.02, 1.1, 1.05, 0.60],
    ['Brandon Shaw', 1.00, 1.0, 1.00, 0.75], ['Ethan Wolfe', 0.98, 1.3, 0.95, 0.50], ['Caleb Doyle', 0.95, 0.9, 1.00, 0.80],
    ['Noah Vance', 0.92, 1.2, 0.90, 0.65], ['Luke Mercer', 0.90, 1.0, 0.95, 0.70], ['Hunter Lowe', 0.86, 1.6, 0.85, 0.45],
    ['Ryan Castillo', 0.84, 1.1, 0.90, 0.60], ['Sam Whitaker', 0.78, 1.4, 0.80, 0.50], ['Chase Holloway', 0.72, 2.2, 0.75, 0.35]
  ].map((r, i) => ({ id: 'r' + i, name: r[0], first: r[0].split(' ')[0], close: r[1], slow: r[2], vol: r[3], dil: r[4], doorsPer: 22 + ((i * 7) % 15) }));
  const FORMER = { id: 'rx', name: 'Former rep', first: 'Former rep', former: true };
  const CREWS = [
    { id: 'c1', name: "Mateo's crew", lead: 'Mateo', size: 7 },
    { id: 'c2', name: "Luis's crew", lead: 'Luis', size: 6 },
    { id: 'c3', name: "Victor's crew", lead: 'Victor', size: 6 },
    { id: 'sv', name: 'Service crew', lead: 'Andre', size: 3, svc: true }
  ];
  const ADMIN = [
    { name: 'Paige Linden', role: 'Office manager' }, { name: 'Derek Sloan', role: 'Production manager' },
    { name: 'Mia Torres', role: 'Production coordinator' }, { name: 'Hannah Cole', role: 'Accounts and warranty' }
  ];

  // ---------- reference lists ----------
  const SRC = [
    { k: 'Door knocking', w: .36, set: .72, close: 1.05, ins: .68, spend: 310, self: true },
    { k: 'Google', w: .26, set: .60, close: .95, ins: .22, spend: 385, form: .45 },
    { k: 'Referrals', w: .18, set: .82, close: 1.35, ins: .30, spend: 80, self: true },
    { k: 'Social', w: .12, set: .46, close: .75, ins: .25, spend: 125, form: .6 },
    { k: 'Yard signs', w: .08, set: .66, close: 1.10, ins: .20, spend: 30 }
  ];
  const CITIES = [['Alpharetta', 24], ['Cumming', 18], ['Suwanee', 12], ['Johns Creek', 12], ['Milton', 10], ['Roswell', 9], ['Duluth', 5], ['Buford', 4], ['Sugar Hill', 3], ['Canton', 3]];
  const PERMIT_CITIES = ['Milton', 'Alpharetta', 'Roswell', 'Johns Creek'];
  const STREETS = ['Stonebrook', 'Laurel Springs', 'Hawthorne', 'Willow Bend', 'Cedar Ridge', 'Foxglove', 'Summit View', 'Creekside', 'Meadow Glen', 'Harvest Moon', 'Bridle Path', 'Magnolia', 'Hickory Hollow', 'Timber Lake', 'Amber Leaf', 'Silver Maple', 'Kingsley', 'Preston Oaks', 'Ashford', 'Glen Abbey', 'Wexford', 'Oak Hollow', 'Sweetbriar', 'Heritage', 'Autumn Ridge', 'Quail Run', 'Rosewood', 'Fieldstone', 'Mill Pond', 'Briarcliff'];
  const SUFFIX = ['Ct', 'Dr', 'Ln', 'Way', 'Trl', 'Pl', 'Run', 'Cir'];
  const FIRST = ['James', 'Maria', 'David', 'Karen', 'Michael', 'Angela', 'Robert', 'Lisa', 'Kevin', 'Priya', 'Brian', 'Denise', 'Eric', 'Tamara', 'Scott', 'Nicole', 'Greg', 'Monica', 'Paul', 'Renee', 'Tom', 'Sharon', 'Andre', 'Julie', 'Victor', 'Dana', 'Chris', 'Elaine', 'Mark', 'Stacy', 'Raj', 'Holly', 'Darius', 'Megan', 'Phil', 'Carla', 'Wes', 'Tina', 'Omar', 'Beth', 'Naomi', 'Gabe', 'Irene', 'Curtis', 'Leah', 'Trevor', 'Yolanda', 'Miles', 'Fiona', 'Russ', 'Anita', 'Dwight', 'Sonia', 'Hank', 'Bianca', 'Louis', 'Kendra', 'Mitch', 'Simon', 'Gwen'];
  const LAST = ['Whitfield', 'Harmon', 'Delgado', 'Pruitt', 'Okafor', 'Lindqvist', 'Barlow', 'Nakamura', 'Sutter', 'Vasquez', 'Holt', 'Ferris', 'Abernathy', 'Kowalski', 'Mendez', 'Tran', 'Blackwood', 'Iyer', 'Sorenson', 'Calloway', 'Fitch', 'Guerrero', 'Hale', 'Ibarra', 'Jansen', 'Keller', 'Lombardi', 'McRae', 'Novak', 'Osei', 'Pemberton', 'Quinlan', 'Rhodes', 'Stanton', 'Thibodeaux', 'Underhill', 'Voss', 'Winslow', 'Yates', 'Zeller', 'Ashby', 'Brandt', 'Corbin', 'Dunmore', 'Easley', 'Farrow', 'Gentry', 'Hadley', 'Ingram', 'Joyner', 'Kessler', 'Larkin', 'Maddox', 'Norwood', 'Oakes', 'Prather', 'Redmond', 'Sinclair', 'Talbot', 'Upton', 'Vickers', 'Whitlock', 'Yarbrough', 'Zamora'];
  const BIZ = ['Ridgeline Dental Office', 'Cornerstone Storage', 'Maple Grove Church', 'Summit Auto Care', 'Greenfield Retail Center', 'Harbor Pediatrics', 'Brightway Daycare', 'Ironwood Fitness', 'Orchard Veterinary', 'Parkview Office Suites', 'Lantern Square Shops', 'Northfield Tire and Lube'];
  const CARRIERS = ['State Farm', 'Allstate', 'USAA', 'Travelers', 'Liberty Mutual', 'Farmers', 'Nationwide', 'Progressive'];
  const LINES = [['GAF Timberline HDZ', 7], ['GAF Timberline UHDZ', 2], ['GAF Timberline AS II', 1]];
  const COLORS = ['Charcoal', 'Weathered Wood', 'Pewter Gray', 'Barkwood', 'Slate', 'Shakewood'];
  const SUPPLIERS = ['ABC Supply', 'Beacon', 'SRS Distribution'];
  const WARRANTY = [['GAF System Plus', 5], ['GAF Silver Pledge', 3], ['GAF Golden Pledge', 1]];
  const ISSUES = [['Leak at pipe boot', 20], ['Flashing at chimney', 14], ['Lifted shingles after wind', 16], ['Nail pops', 10], ['Gutter or downspout', 12], ['Ridge vent', 8], ['Skylight seal', 7], ['Ceiling stain, leak check', 13]];
  const LOST = ['Went with another bid', 'Price', 'Not ready yet', 'No response', 'Financing fell through'];
  const STALLS = [
    { k: 'permit', why: 'Permit', detail: c => 'The City of ' + c + ' has not issued the re-roof permit', owner: 2, next: 'Call the permit desk for a status' },
    { k: 'hoa', why: 'HOA approval', detail: () => 'The HOA has not approved the shingle color yet', owner: 0, next: 'Send the HOA board the color sample sheet again' },
    { k: 'color', why: 'Color choice', detail: () => 'The homeowner has not picked a shingle color', owner: -1, next: 'Drop off sample boards and get a decision' },
    { k: 'backorder', why: 'Materials', detail: () => 'Shingles are backordered at the supplier', owner: 1, next: 'Check the second supplier for stock' },
    { k: 'supp', why: 'Supplement', detail: () => 'The carrier has not approved the supplement', owner: 3, next: 'Call the desk adjuster with photos of the decking' },
    { k: 'deposit', why: 'Deposit', detail: () => 'The deposit has not been received', owner: 3, next: 'Send a deposit reminder' },
    { k: 'mortgage', why: 'Insurance check', detail: () => 'The mortgage company needs to endorse the insurance check', owner: 3, next: 'Send the homeowner the endorsement packet checklist' }
  ];
  const REVIEW_TXT = ['Crew showed up on time and the yard was spotless when they left.', 'Handled everything with our insurance company. Painless.', 'New roof in one day. Communication was great the whole way.', 'Our rep walked us through every step of the claim.', 'Fair price, no pressure, and the roof looks fantastic.', 'They found damage two other companies missed.', 'Fast, professional and friendly. Highly recommend.', 'Texted us updates the whole build day.', 'Great job on the tear-off and cleanup.', 'Took a little longer to schedule than we hoped, but the work was solid.'];

  // ---------- generation ----------
  const START = -790;            // about 26 months of history for the live pipeline
  const GOAL = 850000;           // sample monthly sales goal
  const ALL = [], LEADS = [];
  let seq = 0;
  const used = new Set(), recent = new Map();
  function newAddr(q, city) { for (;;) { const a = q.ri(105, 9890) + ' ' + q.pick(STREETS) + ' ' + q.pick(SUFFIX); if (!used.has(a + city)) { used.add(a + city); return a; } } }
  const tdur = q => (q.ch(.5) ? q.ri(2, 5) : q.ch(.6) ? q.ri(6, 12) : q.ri(14, 35));
  function person(q, kind, city) {
    let first, last, tries = 0; // avoid repeating a name among recent customers
    do { first = q.pick(FIRST); last = q.pick(LAST); } while (recent.has(first + ' ' + last) && seq - recent.get(first + ' ' + last) < 2600 && ++tries < 12);
    recent.set(first + ' ' + last, seq);
    const biz = kind === 'Commercial' ? q.pick(BIZ) : null;
    return { first, last, name: biz || first + ' ' + last, contact: first + ' ' + last, addr: newAddr(q, city), city, phone: '(470) 555-01' + String(q.ri(0, 99)).padStart(2, '0') };
  }
  function sizeAndPrice(q, kind, ins) {
    const squares = kind === 'Re-roof' ? q.ri(21, 44) : kind === 'Commercial' ? q.ri(60, 170) : q.ri(1, 4);
    const value = r50(kind === 'Re-roof' ? squares * (ins ? q.ri(530, 690) : q.ri(490, 650)) : kind === 'Commercial' ? squares * q.ri(500, 660) : q.ri(650, 3900));
    let m = kind === 'Re-roof' ? .30 + q.rnd() * .13 : kind === 'Commercial' ? .22 + q.rnd() * .09 : .46 + q.rnd() * .15;
    if (q.ch(.07)) m = .13 + q.rnd() * .10;
    return { squares, value, m };
  }

  // Older finished jobs (2019 to about two years ago). They power the address history search and service calls.
  const legacy = [];
  for (let i = 0; i < 1400; i++) {
    const q = sub();
    const kind = q.wp([['Re-roof', 85], ['Repair', 10], ['Commercial', 5]]);
    const city = q.wp(CITIES), ins = kind === 'Re-roof' && q.ch(.45);
    const sold = -q.ri(810, 2900), bs = sold + q.ri(8, 24), paid = bs + q.ri(4, 40);
    const L = Object.assign({ legacy: true, kind, ins, src: q.pick(SRC).k, rep: q.ch(.45) ? q.pick(REPS) : FORMER }, person(q, kind, city), sizeAndPrice(q, kind, ins), {
      created: sold - q.ri(5, 30), sold, bs, be: bs, done: bs + .7, fi: bs + 2, inv: bs + 3, paid, crew: q.pick(['c1', 'c2', 'c3']),
      shingle: kind === 'Commercial' ? 'TPO 60 mil, white' : kind === 'Repair' ? 'Repair, matched existing' : q.wp(LINES) + ', ' + q.pick(COLORS),
      warName: q.wp(WARRANTY), notes: [], cb: q.ch(.085) ? { opened: -q.ri(0, 400), u: q.rnd(), dur: tdur(q), lag: q.ri(1, 4), again: q.ch(.12) ? { gap: q.ri(20, 120), dur: tdur(q), same: q.ch(.7), u: q.rnd(), lag: q.ri(1, 4) } : null } : null
    });
    L.war = kind !== 'Repair' && q.ch(.9) ? paid + q.ri(1, 7) : null;
    L.pays = [{ d: paid, a: L.value, k: 'Paid in full' }];
    legacy.push(L);
  }
  legacy.sort((a, b) => a.sold - b.sold).forEach(L => { L.n = ++seq; L.id = 'J-' + (3000 + L.n); L.st = ['Closed', L.war != null ? 'Warranty registered' : 'Paid in full']; ALL.push(L); });

  // Monthly video and social content (about one piece a week for the last year).
  const POSTS = [];
  {
    const q = sub();
    const T = [['Build day time-lapse', 'Instagram Reel'], ['Drone flyover of a finished roof', 'Facebook'], ['What hail damage really looks like', 'TikTok'], ['Meet the crew', 'Instagram Reel'], ['Before and after: architectural shingles', 'Facebook'], ['Monthly recap video', 'YouTube'], ['Insurance claim, step by step', 'TikTok'], ['Three signs your roof needs a look', 'Instagram Reel']];
    for (let w = 0; w < 52; w++) { const t = T[w % T.length]; POSTS.push({ id: 'p' + w, d: -(w * 7 + q.ri(1, 5)), title: t[0] + (t[0].includes('Build') || t[0].includes('Drone') ? ' in ' + q.wp(CITIES) : ''), plat: t[1], views: q.ri(2400, 31000), eng: 2.1 + q.rnd() * 6.3, leads: [] }); }
  }

  function mk(off, o) {
    o = o || {};
    const q = sub();
    const src = o.src || q.wp(SRC.map(x => [x, x.w]));
    const door = src.k === 'Door knocking';
    const rep = q.wp(REPS.map(r => [r, door ? r.vol * r.vol : r.vol]));
    const kind = door ? q.wp([['Re-roof', 92], ['Repair', 8]]) : q.wp([['Re-roof', 73], ['Repair', 18], ['Commercial', 9]]);
    const ins = kind === 'Re-roof' && q.ch(o.ins != null ? o.ins : src.ins);
    const city = o.city || q.wp(CITIES);
    const L = Object.assign({ n: ++seq, kind, ins, src: src.k, rep, storm: !!o.storm, notes: [] }, person(q, kind, city), sizeAndPrice(q, kind, ins));
    L.id = 'J-' + (3000 + L.n);
    L.form = !!(src.form && q.ch(src.form));
    L.created = off;
    L.cmin = door ? q.ri(600, 1110) : q.ri(450, 1140);
    L.slot = q.pick([510, 570, 630, 690, 780, 840, 900, 960, 1020]);
    L.slot2 = q.pick([540, 600, 660, 780, 840, 900]);
    if (off === 0 && L.cmin > nowMin) L.cmin = Math.max(6, nowMin - 10 - (L.cmin % 120));
    const age = -off;
    const un = q.ch(door ? 0 : age === 0 ? .25 : age === 1 ? .10 : age <= 6 ? .21 : 0);
    const rm = Math.max(1, Math.round(11 * rep.slow * (L.form ? 1.25 : 1) * Math.exp(q.gauss() * .95)));
    L.resp = door ? 0 : (un || (off === 0 && L.cmin + rm > nowMin)) ? null : rm;
    const gap = q.ri(0, Math.round(2 + 16 * (1 - rep.dil)));
    let dead = null, reason = null;

    if (L.resp != null) {
      L.touch0 = off + (L.resp > 720 ? 1 : 0);
      if (q.ch(clamp(src.set * (.88 + .12 * rep.close) * (kind === 'Repair' ? .92 : 1), .2, .93))) {
        L.apptSet = L.touch0 + q.ri(0, 2);
        let ad = ns(L.apptSet + q.ri(1, 5));
        if (q.ch(.86)) { L.apptDate = ad; L.apptRun = ad; }
        else if (q.ch(.55)) { L.noShow = ad; ad = ns(ad + q.ri(2, 6)); L.apptDate = ad; if (q.ch(.82)) L.apptRun = ad; else { dead = ad + q.ri(3, 9); reason = 'No-show'; } }
        else { L.noShow = ad; L.apptDate = ad; dead = ad + q.ri(4, 12); reason = 'No-show'; }
      } else { dead = L.touch0 + q.ri(9, 24); reason = q.pick(['No response', 'Just getting prices', 'Not ready yet']); }
    }

    if (L.apptRun != null) {
      const ad = L.apptRun;
      L.insp = q.ch(.93) ? ad : ns(ad + q.ri(2, 6));
      const cm = rep.close * src.close * (kind === 'Commercial' ? .6 : kind === 'Repair' ? 1.25 : 1);
      if (ins) {
        const c = L.claim = { carrier: q.pick(CARRIERS), no: 'CLM-' + q.ri(100000, 999999), ded: q.pick([1000, 1500, 2000, 2500]) };
        c.dep = r50(L.value * (.2 + q.rnd() * .14)); c.acv = L.value - c.dep - c.ded;
        c.filed = L.insp + q.ri(0, 3); c.adjSet = c.filed + q.ri(1, 3); c.adj = ns(c.adjSet + q.ri(3, 9));
        const dec = c.adj + q.ri(3, 9);
        if (q.ch(clamp(.52 * (.9 + .1 * rep.close), 0, .9))) {
          c.approved = dec;
          if (q.ch(clamp(.82 * Math.sqrt(cm), .5, .97))) { L.sold = ns(dec + q.ri(0, 4)); L.payIns = true; }
          else { dead = dec + q.ri(5, 16); reason = 'Went with another contractor'; }
        } else {
          c.denied = dec;
          if (q.ch(.22)) L.sold = ns(dec + q.ri(3, 12)); else { dead = dec + q.ri(1, 6); reason = 'Claim denied'; }
        }
      } else {
        L.est = L.insp + q.ri(0, 2);
        if (q.ch(clamp(.30 * cm, .08, .8))) L.sold = ns(L.est + (q.ch(.6) ? q.ri(0, 4) : q.ri(5, 16)));
        else { dead = L.est + q.ri(8, 40); reason = q.pick(LOST); }
      }
      // an appointment later today has not happened yet
      if (ad === 0 && L.slot > nowMin) {
        L.apptRun = .5; if (L.insp === 0) L.insp = .5;
        if (L.est === 0) L.est = 1; if (L.claim && L.claim.filed === 0) L.claim.filed = 1;
      }
    }
    L.dead = L.sold != null ? null : dead; L.reason = reason;

    if (L.sold != null) {
      const S = L.sold, c = L.claim;
      L.shingle = kind === 'Commercial' ? 'TPO 60 mil, white' : kind === 'Repair' ? 'Repair, match existing' : q.wp(LINES) + ', ' + q.pick(COLORS);
      L.supplier = q.pick(SUPPLIERS); L.warName = q.wp(WARRANTY); L.delOk = q.ch(.8);
      L.mat = S + (kind === 'Repair' ? q.ri(0, 1) : q.ri(1, 3));
      if (kind === 'Commercial' || (kind === 'Re-roof' && PERMIT_CITIES.includes(city) && q.ch(.5))) { L.permit = { applied: S + q.ri(1, 2) }; L.permit.issued = L.permit.applied + q.ri(3, 9); }
      const lead = kind === 'Repair' ? q.ri(2, 7) : kind === 'Commercial' ? q.ri(18, 32) : q.ri(9, 21);
      if (L.payIns) c.acvPaid = c.approved + q.ri(4, 16);
      else if (kind !== 'Repair') { L.depAmt = r50(L.value * .3); L.depPaid = S + (q.ch(.88) ? q.ri(0, 4) : q.ri(7, 20)); }
      if (L.payIns && q.ch(.36)) { c.supp = { amt: r50(L.value * (.05 + q.rnd() * .10)), start: S + q.ri(0, 8) }; c.supp.end = c.supp.start + q.ri(8, 34); }
      let target = S + lead;
      const wantStall = kind !== 'Repair' && q.ch(.26), pickStall = q.rnd(), delay = q.ri(8, 24), s0 = q.ri(2, 4), s1 = q.ri(4, 7), s2 = q.ri(3, 6);
      if (wantStall) {
        const ok = STALLS.filter(x => (x.k === 'permit' ? !!L.permit : x.k === 'supp' ? !!(c && c.supp) : x.k === 'deposit' ? !!L.depAmt : x.k === 'mortgage' ? !!L.payIns : true));
        const sd = ok[Math.floor(pickStall * ok.length)];
        const until = S + s1 + delay;
        L.stall = { k: sd.k, why: sd.why, detail: sd.detail(city), next: sd.next, owner: sd.owner < 0 ? rep.name : ADMIN[sd.owner].name, since: S + s0, until };
        target = Math.max(target, until + s2);
        if (sd.k === 'permit') L.permit.issued = until;
        if (sd.k === 'color' || sd.k === 'hoa') L.mat = until;
        if (sd.k === 'supp') c.supp.end = until;
        if (sd.k === 'deposit') L.depPaid = until;
        if (sd.k === 'mortgage') c.acvPaid = until;
      }
      L.sched = Math.max(L.mat + q.ri(0, 2), L.stall ? L.stall.until : -1e9);
      L.target = Math.max(target, L.sched + 1);
      L.dur = kind === 'Commercial' ? Math.ceil(L.squares / 45) : kind === 'Re-roof' && L.squares > 40 ? 2 : 1;
      L.rFi = q.ri(1, 4); L.rInv = q.ri(0, 2) + 2;
      L.rPay = q.ch(.68) ? q.ri(1, 9) : q.ch(.66) ? q.ri(10, 30) : q.ri(31, 80);
      L.rIns = q.ch(.68) ? q.ri(8, 28) : q.ch(.66) ? q.ri(29, 48) : q.ri(49, 95);
      L.rDed = q.ri(0, 9); L.rComm = q.ri(4, 16);
      L.rWar = q.ch(.87) ? q.ri(1, 7) : null;
      L.rRev = q.ch(.17) ? { lag: q.ri(2, 20), stars: q.wp([[5, 93], [4, 5], [3, 1.5], [1, .5]]), txt: q.ri(0, 8) } : null;
      L.cb = kind !== 'Repair' && q.ch(.075) ? { after: q.ri(5, 300), u: q.rnd(), dur: tdur(q), lag: q.ri(1, 4), again: q.ch(.12) ? { gap: q.ri(20, 120), dur: tdur(q), same: q.ch(.7), u: q.rnd(), lag: q.ri(1, 4) } : null } : null;
      L.comRate = src.self ? .10 : .07;
    }
    L.gap = gap;
    return L;
  }

  for (let off = START; off <= 0; off++) {
    const day = [];
    const n = G.ri(4, 8);
    for (let i = 0; i < n; i++) day.push(mk(off));
    if (off >= -23 && off <= -17) { const k = G.ri(3, 6); for (let i = 0; i < k; i++) day.push(mk(off, { src: SRC[0], ins: .9, city: 'Cumming', storm: true })); }
    const keep = off === 0 ? Math.max(1, Math.ceil(day.length * clamp((nowMin - 400) / 700, .15, 1))) : day.length;
    day.slice(0, keep).forEach(L => { LEADS.push(L); ALL.push(L); });
  }

  // ---------- crew calendar ----------
  const INSTALL = ['c1', 'c2', 'c3'];
  const busy = { c1: new Map(), c2: new Map(), c3: new Map() }, svcLoad = new Map();
  const workDays = (start, dur) => { const out = []; let d = start; while (out.length < dur) { if (!isOff(d)) out.push(d); d++; } return out; };
  const crewFree = (c, start, dur, self) => workDays(start, dur).every(d => !busy[c].has(d) || busy[c].get(d) === self);
  function unplace(L) { if (L.crew === 'sv') svcLoad.set(L.bs, (svcLoad.get(L.bs) || 1) - 1); else if (busy[L.crew]) workDays(L.bs, L.dur).forEach(d => { if (busy[L.crew].get(d) === L) busy[L.crew].delete(d); }); }
  function placeAt(L, crew, start) {
    if (L.crew) unplace(L);
    if (crew === 'sv') { svcLoad.set(start, (svcLoad.get(start) || 0) + 1); L.crew = 'sv'; L.bs = L.be = start; return; }
    const ds = workDays(start, L.dur); ds.forEach(d => busy[crew].set(d, L)); L.crew = crew; L.bs = ds[0]; L.be = ds[ds.length - 1];
  }
  function place(L) {
    let t = Math.ceil(L.target); while (isOff(t)) t++;
    if (L.kind === 'Repair') { let d = t; while (isOff(d) || (svcLoad.get(d) || 0) >= 3) d++; return placeAt(L, 'sv', d); }
    let best = null;
    for (let k = 0; k < 3; k++) { const c = INSTALL[(L.n + k) % 3]; let d = t; while (isOff(d) || !crewFree(c, d, L.dur)) d++; if (!best || d < best.d) best = { c, d }; }
    placeAt(L, best.c, best.d);
  }

  // ---------- everything that follows from the build date ----------
  const collected = L => (L.pays || []).reduce((s, p) => s + (p.d <= 0 ? p.a : 0), 0);
  function stage(L) {
    if (L.legacy) return L.st;
    const c = L.claim;
    if (h(L.paid)) return ['Closed', h(L.war) ? 'Warranty registered' : 'Paid in full'];
    if (h(L.inv)) return ['Invoiced', -L.inv > 30 ? 'Past due' : L.payIns && c.depPaid > 0 ? 'Awaiting insurance check' : 'Invoice sent'];
    if (h(L.done)) return ['Completed', h(L.fi) ? 'Ready to invoice' : 'Final inspection'];
    if (h(L.sold)) return ['Approved', h(L.bs) ? 'In progress' : h(L.sched) ? 'Build scheduled' : h(L.mat) ? 'Materials ordered' : 'Contract signed'];
    if (h(L.dead)) return ['Dead', L.reason];
    if (h(L.apptRun)) {
      if (!h(L.insp)) return ['Prospect', 'Inspection rescheduled'];
      if (c) return ['Prospect', h(c.approved) ? 'Claim approved, contract pending' : h(c.denied) ? 'Claim denied, retail option' : h(c.adjSet) ? 'Adjuster meeting' : h(c.filed) ? 'Claim filed' : 'Inspection completed'];
      return ['Prospect', h(L.est) ? 'Estimate sent' : 'Inspection completed'];
    }
    if (h(L.apptSet)) return ['Lead', L.apptDate >= 0 ? 'Inspection scheduled' : 'No-show, reschedule'];
    return ['Lead', L.resp != null ? 'Contacted' : 'New, not contacted'];
  }
  function derive(L) {
    const c = L.claim;
    L.del = L.bs - 1; while (isOff(L.del)) L.del--;
    L.done = L.be + .7;
    L.fi = L.fiFix != null ? L.fiFix : L.be + L.rFi; L.inv = L.invFix != null ? L.invFix : L.fi + L.rInv;
    const p = [];
    if (L.payIns) { c.depPaid = L.inv + L.rIns; p.push({ d: c.acvPaid, a: c.acv, k: 'Insurance check (ACV)' }, { d: L.inv + L.rDed, a: c.ded, k: 'Deductible' }, { d: c.depPaid, a: c.dep, k: 'Insurance check (depreciation)' }); }
    else if (L.depAmt) p.push({ d: L.depPaid, a: L.depAmt, k: 'Deposit' }, { d: L.inv + L.rPay, a: L.value - L.depAmt, k: 'Final payment' });
    else p.push({ d: L.inv + L.rPay, a: L.value, k: 'Payment' });
    L.pays = p; L.paid = Math.max.apply(null, p.map(x => x.d));
    L.comPaid = L.paid + L.rComm;
    L.war = L.rWar != null && L.kind !== 'Repair' ? L.paid + L.rWar : null;
    L.st = stage(L);
  }
  function touch(L) {
    const c = L.claim || {};
    const ev = [L.touch0, L.apptSet, L.apptRun, L.insp, L.est, c.filed, c.adj, c.approved, c.denied].filter(h);
    L.lastTouch = ev.length ? Math.min(0, Math.max(Math.floor(Math.max.apply(null, ev)), -L.gap)) : null;
  }

  LEADS.filter(L => h(L.sold)).sort((a, b) => a.target - b.target || a.n - b.n).forEach(L => { place(L); derive(L); });
  // Invoices are never sent automatically, so a couple of finished jobs are always waiting on a person to send one.
  {
    const waiting = () => LEADS.filter(L => L.st && L.st[1] === 'Ready to invoice').length;
    const pool = LEADS.filter(L => L.st && (L.st[1] === 'Final inspection' || (L.st[0] === 'Invoiced' && L.inv >= -2))).sort((a, b) => b.be - a.be);
    while (waiting() < 2 && pool.length) { const L = pool.shift(); L.fiFix = Math.min(L.fi, 0); L.invFix = 1; derive(L); }
  }
  LEADS.forEach(L => { if (!L.st) L.st = stage(L); touch(L); });

  // ---------- callbacks and service requests ----------
  const TIX = [];
  function issueFor(L, u) { const w = ISSUES.map(x => [x[0], x[1] * (L.crew === 'c3' && x[0] === 'Leak at pipe boot' ? 3.2 : 1)]); let tot = 0; w.forEach(x => tot += x[1]); let v = u * tot; for (const x of w) { v -= x[1]; if (v < 0) return x[0]; } return w[0][0]; }
  function addTix(L, opened, o, prev) {
    if (opened > 0) return;
    const t = { L, opened, dur: o.dur, issue: prev && o.same ? prev.issue : issueFor(L, o.u), visit: opened + o.lag, repeat: !!prev };
    t.kind = opened - Math.floor(L.done) < 730 || L.war != null ? 'Warranty callback' : 'Service request';
    TIX.push(t);
    if (o.again) addTix(L, opened + o.dur + o.again.gap, o.again, t);
  }
  ALL.forEach(L => { if (!L.cb) return; if (L.legacy) addTix(L, L.cb.opened, L.cb); else if (h(L.done)) addTix(L, Math.floor(L.done) + L.cb.after, L.cb); });
  TIX.sort((a, b) => a.opened - b.opened).forEach((t, i) => { t.id = 'S-' + (2100 + i); });

  // ---------- reviews ----------
  const REV = [];
  LEADS.forEach(L => { if (L.rRev && h(L.paid) && L.paid + L.rRev.lag <= 0) REV.push({ L, d: L.paid + L.rRev.lag, stars: L.rRev.stars, txt: REVIEW_TXT[L.rRev.stars >= 4 ? L.rRev.txt : 9] }); });
  REV.sort((a, b) => a.d - b.d);
  const REV_BASE = { n: 58, sum: 58 * 4.9 }; // reviews from before this window

  // ---------- social leads tied back to the post that brought them in ----------
  LEADS.forEach(L => { if (L.src !== 'Social') return; let best = null; for (const p of POSTS) if (p.d <= L.created && L.created - p.d <= 10 && (!best || p.d > best.d)) best = p; if (best && (L.n % 3) !== 0) { L.post = best; best.leads.push(L); } });

  // ---------- weather (sample forecast) ----------
  const HI = [52, 57, 65, 73, 80, 86, 89, 88, 82, 73, 63, 54];
  const WX = [];
  {
    const buildsOn = d => LEADS.filter(L => h(L.sold) && L.bs != null && L.bs <= d && L.be >= d && L.st[0] === 'Approved');
    let wet = 2, bestN = -1;
    for (const d of [2, 3, 4, 1]) { if (isOff(d)) continue; const n = buildsOn(d).filter(L => L.kind !== 'Repair').length; if (n > bestN) { bestN = n; wet = d; } } // rain lands on a day with builds, ideally not tomorrow
    const pat = [10, 15, 20, 5, 10, 30, 15, 5, 20, 45, 10, 5, 15, 10];
    for (let d = 0; d < 14; d++) {
      const hi = HI[dateOf(d).getMonth()] + [2, -1, -6, -4, 1, 3, 0, -2, 2, -3, 1, 4, 0, -1][d];
      const rain = d === wet ? 70 : d === wet + 1 ? 45 : pat[d];
      WX.push({ d, rain, hi, lo: hi - 19 + (d % 3), wind: d === wet ? 24 : d === wet + 1 ? 31 : 6 + ((d * 5) % 9), risk: rain >= 60 ? 'High' : rain >= 40 ? 'Watch' : null });
    }
  }

  return { NOW, nowMin, dateOf, dow, isOff, ns, h, LEADS, ALL, TIX, REV, REV_BASE, POSTS, REPS, CREWS, ADMIN, SRC, WX, GOAL, ISSUES, collected, stage, derive, touch, place, placeAt, crewFree, workDays, busy, svcLoad };
})();
if (typeof module !== 'undefined') module.exports = CC;

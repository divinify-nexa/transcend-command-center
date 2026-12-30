'use strict';
/* Command Center prototype, part 1 of 3 */
  const { NOW, nowMin, dateOf, dow, isOff, h, LEADS, ALL, TIX, REV, REV_BASE, POSTS, REPS, CREWS, ADMIN, SRC, WX, GOAL, collected } = CC;

  // ---------- small helpers ----------
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const sum = (a, f) => a.reduce((s, x) => s + f(x), 0);
  const med = a => { if (!a.length) return 0; const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  const $$ = n => '$' + Math.round(n).toLocaleString('en-US');
  const $k = n => (n >= 999500 ? '$' + (n / 1e6).toFixed(2) + 'M' : n >= 10000 ? '$' + Math.round(n / 1000) + 'K' : $$(n));
  const pc = (a, b) => (b ? Math.round((a / b) * 100) + '%' : '0%');
  const pl = (n, w, ws) => n + ' ' + (n === 1 ? w : ws || w + 's');
  const isAre = n => (n === 1 ? 'is' : 'are');
  const fD = o => dateOf(o).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const fW = o => dateOf(o).toLocaleDateString('en-US', { weekday: 'short' });
  const fWL = o => dateOf(o).toLocaleDateString('en-US', { weekday: 'long' });
  const fDay = o => { o = Math.floor(o); return o === 0 ? 'Today' : o === 1 ? 'Tomorrow' : o === -1 ? 'Yesterday' : fW(o) + ', ' + fD(o); };
  const fT = m => { const hh = Math.floor(m / 60), mm = m % 60; return (((hh + 11) % 12) + 1) + ':' + String(mm).padStart(2, '0') + (hh < 12 ? ' AM' : ' PM'); };
  const fMin = m => (m < 60 ? Math.round(m) + ' min' : m < 1440 ? Math.floor(m / 60) + ' hr ' + Math.round(m % 60) + ' min' : Math.round(m / 1440) + ' days');
  const dAgo = o => { const n = -Math.floor(o); return n <= 0 ? 'today' : n === 1 ? '1 day' : n + ' days'; };
  const ago = o => { const n = -Math.floor(o); return n <= 0 ? 'today' : n === 1 ? 'yesterday' : n + ' days ago'; };
  const fDayL = o => { o = Math.floor(o); return o === 0 ? 'today' : o === 1 ? 'tomorrow' : o === -1 ? 'yesterday' : fW(o) + ', ' + fD(o); };
  const crewOf = id => CREWS.find(c => c.id === id) || { name: 'Unassigned' };
  const bal = L => L.value - collected(L);
  const first = L => (L.contact || L.name).split(' ')[0];
  const uniq = a => Array.from(new Set(a));
  const hoursWaiting = L => Math.max(1, Math.round((-L.created * 1440 + nowMin - L.cmin) / 60));
  const waitTxt = L => { const x = hoursWaiting(L); return x < 72 ? x + ' hours' : Math.round(x / 24) + ' days'; };
  const srcL = k => (k === 'Google' || k === 'Social' ? k : k.toLowerCase());
  const insPend = L => { const c = L.claim; if (!L.payIns || !h(L.sold) || L.st[0] === 'Closed') return 0; return (h(c.approved) && c.acvPaid > 0 ? c.acv : 0) + (h(L.inv) && c.depPaid > 0 ? c.dep : 0); };
  const insWait = L => { const c = L.claim; return Math.max(h(c.approved) && c.acvPaid > 0 ? -c.approved : 0, h(L.inv) && c.depPaid > 0 ? -L.inv : 0); };
  function insBucket(L) {
    const c = L.claim; if (!c || L.st[0] === 'Dead' || !h(c.filed)) return null;
    if (c.supp && h(L.sold) && h(c.supp.start) && c.supp.end > 0 && L.st[0] !== 'Closed') return 'Supplement pending';
    if (h(c.denied)) return null;
    if (h(c.approved)) return L.st[0] === 'Prospect' || L.st[0] === 'Approved' ? 'Approved' : null;
    return h(c.adjSet) ? 'Adjuster meeting' : 'Claim filed';
  }

  // ---------- state ----------
  const TABS = [['today', 'Today', 'M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4M12 8a4 4 0 100 8 4 4 0 000-8z'], ['sales', 'Sales', 'M3 17l6-6 4 4 8-8M15 7h6v6'], ['production', 'Production', 'M3 11l9-7 9 7M5 10v10h14V10M9 20v-6h6v6'], ['money', 'Money', 'M12 2v20M17 6.5C17 4.6 14.8 4 12 4S7 5 7 7.5 9.5 11 12 11.5s5 1.5 5 4-2.2 3.5-5 3.5-5-.9-5-2.5'], ['marketing', 'Marketing', 'M4 10v4h3l6 4V6L7 10H4zM16.5 9a4 4 0 010 6M19 6.5a8 8 0 010 11'], ['service', 'Service and warranty', 'M12 3l8 3v6c0 4.5-3.2 8-8 9-4.800-1-8-4.500-8-9V6l8-3zM9 12l2 2 4-4'], ['team', 'Team', 'M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM2.5 20c.5-3.500 3-5.500 6.500-5.500s6 2 6.500 5.500M16 4.500a3.500 3.500 0 010 6.500M18 14.800c2 .7 3.200 2.400 3.500 5.200']];
  const dom = dateOf(0).getDate();
  const RANGES = [{ k: 'd7', label: 'Last 7 days', a: -6 }, { k: 'd30', label: 'Last 30 days', a: -29 }, { k: 'mo', label: 'This month', a: -(dom - 1) }, { k: 'd90', label: 'Last 90 days', a: -89 }, { k: 'y1', label: 'Last 12 months', a: -364 }];
  const S = { theme: 'dark', tab: 'today', range: 'd30', ask: null, team: 'reps', sort: 'soldV', menu: null, sheet: null, job: null, qa: null, appr: false, apprDone: false };
  const rng = () => RANGES.find(r => r.k === S.range);
  const goalFor = r => (r.k === 'mo' ? GOAL : (GOAL * (-r.a + 1)) / 30);
  const low = () => rng().label.toLowerCase();

  // ---------- metrics (one place, used by every tab) ----------
  let _met = {}, _snap = null;
  const bump = () => { _met = {}; _snap = null; };
  function met(a, b) {
    const key = a + '|' + b; if (_met[key]) return _met[key];
    const inr = x => x != null && x >= a && x <= b;
    const m = { a, b };
    m.leads = LEADS.filter(L => inr(L.created));
    m.set = LEADS.filter(L => inr(L.apptSet));
    m.run = LEADS.filter(L => inr(L.apptRun));
    m.insp = LEADS.filter(L => inr(L.insp));
    m.sold = LEADS.filter(L => inr(L.sold)); m.soldV = sum(m.sold, L => L.value);
    m.close = m.run.length ? m.sold.length / m.run.length : 0;
    m.avgC = m.sold.length ? m.soldV / m.sold.length : 0;
    const jobs = LEADS.filter(L => h(L.sold));
    m.built = jobs.filter(L => inr(L.bs));
    m.c2b = m.built.length ? sum(m.built, L => L.bs - Math.floor(L.sold)) / m.built.length : 0;
    m.done = jobs.filter(L => h(L.done) && inr(Math.floor(L.done)));
    m.inv = jobs.filter(L => inr(L.inv)); m.invV = sum(m.inv, L => L.value);
    m.colOf = L => sum(L.pays, p => (inr(p.d) ? p.a : 0));
    m.col = jobs.filter(L => L.pays.some(p => inr(p.d))); m.colV = sum(m.col, m.colOf);
    m.closed = jobs.filter(L => inr(L.paid));
    m.resp = m.leads.filter(L => L.resp > 0); m.respMed = med(m.resp.map(L => L.resp));
    m.forms = m.leads.filter(L => L.form);
    m.margin = sum(m.done, L => L.value) ? sum(m.done, L => L.m * L.value) / sum(m.done, L => L.value) : 0;
    m.tixNew = TIX.filter(t => inr(t.opened)); m.tixFixed = TIX.filter(t => inr(t.opened + t.dur));
    m.fixDays = m.tixFixed.length ? sum(m.tixFixed, t => t.dur) / m.tixFixed.length : 0;
    m.revs = REV.filter(r => inr(r.d));
    m.spend = sum(SRC, s => s.spend) * (b - a + 1);
    return (_met[key] = m);
  }
  const cur = () => met(rng().a, 0);
  const closeWin = () => met(Math.min(rng().a, -89), 0); // close rates need at least 90 days to be fair to each rep
  const prev = () => { const r = rng(), len = -r.a + 1; return met(r.a - len, r.a - 1); };
  function snap() {
    if (_snap) return _snap;
    const s = { stage: { Lead: [], Prospect: [], Approved: [], Completed: [], Invoiced: [], Closed: [], Dead: [] } };
    LEADS.forEach(L => s.stage[L.st[0]].push(L));
    s.open = [].concat(s.stage.Lead, s.stage.Prospect, s.stage.Approved, s.stage.Completed, s.stage.Invoiced);
    s.untouched = s.stage.Lead.filter(L => L.resp == null && L.created <= -2).sort((x, y) => x.created - y.created);
    s.fu = s.stage.Lead.concat(s.stage.Prospect).filter(L => L.resp != null && L.lastTouch != null && L.lastTouch <= -7 && !(L.apptDate > 0 && !h(L.apptRun))).sort((x, y) => x.lastTouch - y.lastTouch);
    s.stalled = s.stage.Approved.filter(L => L.stall && L.stall.since <= -3 && L.stall.until > 0).sort((x, y) => x.stall.since - y.stall.since);
    s.prod = s.stage.Approved.concat(s.stage.Completed);
    s.out = sum(s.stage.Invoiced, bal);
    s.aging = [[0, 30, '0 to 30 days'], [31, 60, '31 to 60 days'], [61, 90, '61 to 90 days'], [91, 1e9, 'Over 90 days']].map(x => ({ label: x[2], items: s.stage.Invoiced.filter(L => -L.inv >= x[0] && -L.inv <= x[1]) }));
    s.pastDue = s.stage.Invoiced.filter(L => -L.inv > 30).sort((x, y) => x.inv - y.inv);
    s.depDue = s.stage.Approved.filter(L => L.depAmt && L.depPaid > 0).sort((x, y) => x.sold - y.sold);
    s.insPend = LEADS.filter(L => insPend(L) > 0).sort((x, y) => insWait(y) - insWait(x));
    s.insOver = s.insPend.filter(L => insWait(L) > 30);
    s.comm = LEADS.filter(L => h(L.paid) && L.comPaid > 0);
    s.tixOpen = TIX.filter(t => t.opened + t.dur > 0).sort((x, y) => x.opened - y.opened);
    s.builds0 = isOff(0) ? [] : s.stage.Approved.filter(L => L.bs <= 0 && L.be >= 0);
    s.appts0 = [];
    LEADS.forEach(L => {
      if (L.st[0] === 'Dead') return;
      if (L.apptDate === 0 && h(L.apptSet)) s.appts0.push({ L, t: L.slot, what: L.kind === 'Commercial' ? 'Commercial roof inspection' : 'Roof inspection', who: L.rep.name, done: h(L.apptRun), miss: L.apptRun == null && L.slot <= nowMin });
      if (L.claim && L.claim.adj === 0 && h(L.insp) && !h(L.sold)) s.appts0.push({ L, t: L.slot2, what: 'Adjuster meeting, ' + L.claim.carrier, who: L.rep.name, done: L.slot2 <= nowMin });
      if (h(L.sold) && L.fi === 0) s.appts0.push({ L, t: 900 + (L.n % 3) * 30, what: 'Final walkthrough', who: ADMIN[1].name, done: 900 <= nowMin });
    });
    s.appts0.sort((x, y) => x.t - y.t);
    s.wet = WX.filter(w => w.risk === 'High' && w.d <= 6);
    s.atRisk = s.stage.Approved.filter(L => L.kind !== 'Repair' && s.wet.some(w => L.bs <= w.d && L.be >= w.d));
    s.permits = s.stage.Approved.filter(L => L.permit && h(L.permit.applied) && L.permit.issued > 0);
    s.deliv = s.stage.Approved.filter(L => L.kind !== 'Repair' && L.del >= 0 && L.del <= 5).sort((x, y) => x.del - y.del);
    s.noWar = LEADS.filter(L => h(L.paid) && L.kind !== 'Repair' && L.paid <= -8 && L.paid >= -120 && !h(L.war));
    return (_snap = s);
  }

  // ---------- clickable numbers: every number opens the records behind it ----------
  let LISTS = [];
  const reg = (title, items, col) => { LISTS.push({ title, items, col }); return LISTS.length - 1; };
  const num = (text, items, title, col) => `<button class="n" data-list="${reg(title, items, col)}">${text}</button>`;
  const jl = L => `<button class="jl" data-job="${L.id}">${esc(L.name)}</button>`;
  const names = (a, n) => a.slice(0, n || 3).map(jl).join(', ') + (a.length > (n || 3) ? ' and ' + (a.length - (n || 3)) + ' more' : '');
  const COL = {
    wait: { h: 'Waiting', f: waitTxt },
    touch: { h: 'Last contact', f: L => ago(L.lastTouch) },
    stall: { h: 'Waiting on', f: L => L.stall.why + ', ' + dAgo(L.stall.since) },
    bal: { h: 'Balance', f: L => $$(bal(L)) + ', ' + dAgo(L.inv) },
    dep: { h: 'Deposit due', f: L => $$(L.depAmt) },
    ins: { h: 'Check pending', f: L => $$(insPend(L)) + ', ' + insWait(L) + ' days' },
    margin: { h: 'Margin', f: L => Math.round(L.m * 100) + '%' },
    comm: { h: 'Commission', f: L => $$(L.value * L.comRate) },
    resp: { h: 'First response', f: L => (L.resp == null ? 'Not yet' : L.resp === 0 ? 'In person' : fMin(L.resp)) },
    build: { h: 'Build', f: L => fDay(L.bs) + ', ' + crewOf(L.crew).name },
    c2b: { h: 'Contract to build', f: L => L.bs - Math.floor(L.sold) + ' days' },
    sold: { h: 'Signed', f: L => fD(L.sold) },
    src: { h: 'Source', f: L => L.src },
    came: { h: 'Came in', f: L => fD(L.created) },
    appt: { h: 'Appointment', f: L => fDay(L.apptRun != null ? L.apptRun : L.apptDate) },
    insS: { h: 'Claim', f: L => L.claim.carrier + ', ' + (insBucket(L) || '').toLowerCase() },
    done: { h: 'Completed', f: L => fD(L.done) + ', ' + L.squares + ' sq' },
    paid: { h: 'Paid in full', f: L => fD(L.paid) },
    del: { h: 'Delivery', f: L => fDay(L.del) + (L.delOk ? '' : ', not confirmed') },
    permit: { h: 'Permit', f: L => 'Applied ' + ago(L.permit.applied) },
    col: () => ({ h: 'Collected', f: L => $$(cur().colOf(L)) }),
    tix: { h: 'Callback', f: L => { const t = TIX.filter(x => x.L === L).pop(); return t ? t.issue : ''; } },
    rev: { h: 'Review', f: L => { const r = REV.find(x => x.L === L); return r ? r.stars + ' stars, ' + fD(r.d) : ''; } }
  };

  // ---------- approvals queue ----------
  let APPR = [], apId = 0;
  const KIND = { text: 'Follow-up text', remind: 'Build reminder', task: 'Task', review: 'Review request', invoice: 'Invoice', move: 'Schedule change', email: 'Email', deposit: 'Deposit reminder' };
  function draftFor(L) {
    const f = first(L), r = L.rep.first || 'the team', st = L.st;
    if (st[0] === 'Lead' && L.resp == null) return `Hi ${f}, this is ${r} with Transcend Roofing. Thanks for reaching out about your roof. I have a couple of openings tomorrow for a free inspection. What time works best for you?`;
    if (st[0] === 'Lead') return `Hi ${f}, ${r} with Transcend Roofing here. I would still love to get eyes on your roof at ${L.addr}. It takes about 20 minutes and costs nothing. Does later this week work?`;
    if (st[0] === 'Prospect' && L.claim) return `Hi ${f}, ${r} with Transcend Roofing. Checking in on your claim with ${L.claim.carrier}. I will be at the adjuster meeting to walk the roof with them. Anything you need from me before then?`;
    if (st[0] === 'Prospect') return `Hi ${f}, it's ${r} with Transcend Roofing. Just checking in on the estimate I sent for your roof at ${L.addr}. Happy to walk through it or answer any questions. Want me to give you a quick call this afternoon?`;
    if (st[0] === 'Approved') return `Hi ${f}, quick update from Transcend Roofing. Your project is at: ${st[1].toLowerCase()}.${L.bs > 0 ? ' Your build is planned for ' + fDay(L.bs) + '.' : ''} I will text you the day before with arrival details. Questions? Just reply here.`;
    if (st[0] === 'Completed' || st[0] === 'Invoiced') return `Hi ${f}, thank you again for choosing Transcend Roofing. Your final paperwork is on its way. If anything on the roof or around the yard needs attention, reply here and we will take care of it.`;
    return `Hi ${f}, ${r} with Transcend Roofing. Just checking that everything with your roof is still looking great. If you ever need us, we are a text away.`;
  }
  function addAp(o) { o.id = 'a' + ++apId; o.state = 'pending'; APPR.push(o); return o; }
  function seedApprovals() {
    const s = snap();
    // reminders go out the day before the build
    s.stage.Approved.filter(L => L.bs >= 1 && L.bs <= 3 && h(L.sched) && L.kind !== 'Repair' && !s.atRisk.includes(L)).sort((x, y) => x.bs - y.bs).slice(0, 2).forEach(L => {
      const send = isOff(L.bs - 1) ? L.bs - 2 : L.bs - 1;
      addAp({ kind: 'remind', L, to: L.name, why: `Build is ${fDayL(L.bs)} with ${crewOf(L.crew).name}. Reminders go out the day before.`, when: `Sends ${send <= 0 ? 'today' : fWL(send)} at 5:00 PM, the day before the build`, body: `Hi ${first(L)}, this is Transcend Roofing. Your roof build is set for ${fWL(L.bs)}, ${fD(L.bs)}. The crew will arrive between 7:00 and 7:30 AM. Please move cars out of the driveway and bring in anything fragile from the patio. Your contact is ${L.rep.name}.` });
    });
    // rain: suggest a new day and draft the homeowner notice
    const held = []; // days already offered to another job, so two drafts never ask for the same crew and day
    const isHeld = (id, d, dur) => CC.workDays(d, dur).some(x => held.includes(id + ':' + x));
    s.atRisk.slice(0, 2).forEach(L => {
      const w = s.wet.find(x => L.bs <= x.d && L.be >= x.d);
      const crews = [L.crew].concat(CREWS.filter(c => !c.svc && c.id !== L.crew).map(c => c.id));
      let d = w.d + 1, crew = L.crew; // first dry day when any install crew is open, keeping the same crew when possible
      for (let i = 0; i < 21; i++, d++) { const x = WX[d]; if (isOff(d) || (x && x.risk)) continue; const c = crews.find(id => CC.crewFree(id, d, L.dur, L) && !isHeld(id, d, L.dur)); if (c) { crew = c; break; } }
      CC.workDays(d, L.dur).forEach(x => held.push(crew + ':' + x));
      addAp({ kind: 'move', L, to: L.name, move: d, crew, why: `Rain is ${w.rain}% likely ${fWL(w.d)}${L.dur > 1 ? ', in the middle of this ' + L.dur + ' day build' : ''}. ${crewOf(crew).name} is open ${fWL(d)}, ${fD(d)}.`, when: 'Moves the build and texts the homeowner once approved', body: `Hi ${first(L)}, this is Transcend Roofing. Rain is expected ${fWL(w.d)}, so to protect your home we would like to move your roof build to ${fWL(d)}, ${fD(d)}. Same arrival window, between 7:00 and 7:30 AM. Reply YES to confirm.` });
    });
    // new leads nobody has called
    const fast = REPS.slice().sort((x, y) => x.slow - y.slow);
    s.untouched.slice(0, 2).forEach((L, i) => addAp({ kind: 'task', L, to: fast[i].name, assign: fast[i], why: `${L.src} lead in ${L.city}, waiting ${waitTxt(L)} with no call.`, when: 'Notifies the rep once approved', body: `Assign ${L.name} to ${fast[i].name} and ask for a call within the hour. ${fast[i].first} has one of the fastest response times on the team.` }));
    // estimates that have gone quiet
    s.fu.filter(L => L.st[0] === 'Prospect').sort((x, y) => y.value - x.value).slice(0, 3).forEach(L => addAp({ kind: 'text', L, to: L.name, why: `${L.st[1]} for ${$$(L.value)}. No contact in ${dAgo(L.lastTouch)}.`, when: 'Sends from ' + L.rep.first + "'s number once approved", body: draftFor(L) }));
    // finished jobs that have not been invoiced
    s.stage.Completed.filter(L => L.st[1] === 'Ready to invoice').slice(0, 2).forEach(L => addAp({ kind: 'invoice', L, to: L.name, why: 'Final inspection passed. Invoices are never sent automatically.', when: 'Goes out only after you approve', body: `Final invoice for ${L.addr}\nContract total: ${$$(L.value)}\nReceived so far: ${$$(collected(L))}\nBalance due: ${$$(bal(L))}` }));
    // happy customers who have not been asked for a review
    LEADS.filter(L => h(L.paid) && L.paid >= -10 && L.paid <= -2 && L.kind !== 'Repair' && !REV.some(r => r.L === L)).slice(0, 2).forEach(L => addAp({ kind: 'review', L, to: L.name, why: `Paid in full ${ago(L.paid)}. Review requests are never sent automatically.`, when: 'Sends once approved', body: `Hi ${first(L)}, thank you for trusting Transcend Roofing with your home. If you have 30 seconds, a quick Google review would mean a lot to ${crewOf(L.crew).name} and the whole team. [review link]` }));
    // money that is late
    s.depDue.filter(L => L.sold <= -5).slice(0, 1).forEach(L => addAp({ kind: 'deposit', L, to: L.name, why: `Contract signed ${ago(L.sold)}. Deposit of ${$$(L.depAmt)} not received.`, when: 'Sends once approved', body: `Hi ${first(L)}, this is Transcend Roofing. We are getting your materials lined up. The last thing we need to lock in your build date is the deposit of ${$$(L.depAmt)}. You can pay by check or card, whichever is easier.` }));
    s.insOver.slice(0, 1).forEach(L => addAp({ kind: 'email', L, to: L.claim.carrier + ' claims desk', why: `${$$(insPend(L))} check outstanding for ${insWait(L)} days.`, when: 'Sends from Gmail once approved', body: `Subject: Payment status, claim ${L.claim.no}\n\nHello,\n\nWork at ${L.addr}, ${L.city} is complete and the final invoice and completion photos were submitted. Could you confirm when the remaining payment of ${$$(insPend(L))} will be released?\n\nThank you,\nTranscend Roofing` }));
  }
  const pending = () => APPR.filter(a => a.state === 'pending');
  function approve(a) {
    const L = a.L; a.state = 'approved';
    let msg = 'Approved.';
    if (a.kind === 'task') { L.rep = a.assign; L.notes.unshift({ t: `Assigned to ${a.assign.name}. Call requested within the hour.` }); msg = `Approved. ${L.name} is now assigned to ${a.assign.name}.`; }
    else if (a.kind === 'invoice') { L.invFix = 0; CC.derive(L); L.notes.unshift({ t: 'Invoice approved and sent.' }); msg = `Approved. Invoice for ${$$(L.value)} is on its way to ${L.name}.`; }
    else if (a.kind === 'move') { if (!CC.crewFree(a.crew, a.move, L.dur, L)) { a.state = 'pending'; return toast(crewOf(a.crew).name + ' was booked on that day a moment ago. Open the job to pick another day.'); } CC.placeAt(L, a.crew, a.move); L.sched = Math.min(L.sched, 0); CC.derive(L); L.notes.unshift({ t: `Build moved to ${fDay(L.bs)} with ${crewOf(L.crew).name} because of rain. Homeowner notified by text.` }); msg = `Approved. Build moved to ${fWL(L.bs)} and ${first(L)} has been texted.`; }
    else if (a.kind === 'remind') { L.notes.unshift({ t: 'Build reminder approved. It goes out the day before the build.' }); msg = `Approved. ${first(L)} gets the reminder the day before the build.`; }
    else { L.lastTouch = 0; L.notes.unshift({ t: `${KIND[a.kind]} approved and sent: "${a.body.split('\n')[0].slice(0, 110)}..."` }); msg = `Approved. ${KIND[a.kind]} sent to ${a.to}.`; }
    bump(); toast(msg);
  }

  // ---------- Ask bar ----------
  const byRep = (items, f) => REPS.map(r => ({ r, items: items.filter(L => L.rep === r) })).map(x => Object.assign(x, { v: f ? f(x.items) : x.items.length }));
  function QS() {
    const s = snap(), m = cur(), r = rng(), y = met(-1, -1), cw = closeWin(), cwl = r.a > -89 ? 'the last 90 days' : low();
    return {
      today: [
        ['What needs my attention first?', () => {
          const o = s.untouched[0], st = s.stalled[0];
          return `Three things, in this order.<ul>
          <li>${num(pl(s.untouched.length, 'new lead'), s.untouched, 'Leads untouched for 48+ hours', COL.wait)} ${s.untouched.length === 1 ? 'has' : 'have'} waited more than 48 hours for a first call.${o ? ` The oldest is ${jl(o)}, a ${srcL(o.src)} lead in ${o.city}.` : ''}</li>
          <li>${num(pl(s.stalled.length, 'job'), s.stalled, 'Stalled jobs', COL.stall)} worth ${$k(sum(s.stalled, L => L.value))} ${isAre(s.stalled.length)} stalled.${st ? ` ${jl(st)} has waited longest, ${dAgo(st.stall.since)}. ${st.stall.detail}.` : ''}</li>
          <li>${num($k(sum(s.insOver, insPend)), s.insOver, 'Insurance checks more than 30 days out', COL.ins)} in insurance checks is more than 30 days out across ${pl(s.insOver.length, 'job')}.</li></ul>`;
        }],
        ['Who haven\'t we followed up with this week?', () => {
          const g = byRep(s.fu).filter(x => x.v).sort((a, b) => b.v - a.v);
          return `${num(pl(s.fu.length, 'open lead'), s.fu, 'No contact in 7+ days', COL.touch)} and prospects have had no contact in 7 days or more, worth ${$k(sum(s.fu, L => L.value))} in estimates.<ul>${g.slice(0, 5).map(x => `<li>${x.r.name}: ${num(x.v, x.items, x.r.name + ', no contact in 7+ days', COL.touch)} (${names(x.items, 2)})</li>`).join('')}</ul>Follow-up texts for the largest ones are drafted and waiting in Approvals.`;
        }],
        ['Which builds are at risk from weather?', () => {
          if (!s.atRisk.length) return 'No builds fall on a high-rain day in the next week.';
          const w = s.wet[0];
          return `Rain is ${w.rain}% likely on ${fWL(w.d)}, ${fD(w.d)}. ${num(pl(s.atRisk.length, 'build'), s.atRisk, 'Builds on a high-rain day', COL.build)} ${isAre(s.atRisk.length)} scheduled that day.<ul>${s.atRisk.map(L => `<li>${jl(L)}, ${L.squares} squares in ${L.city}, ${crewOf(L.crew).name}</li>`).join('')}</ul>A move to the next open day is drafted for each one in Approvals, along with the text to the homeowner.`;
        }],
        ['What needs my approval?', () => {
          const p = pending(), g = {}; p.forEach(a => (g[KIND[a.kind]] = (g[KIND[a.kind]] || 0) + 1));
          return `${pl(p.length, 'item')} ${isAre(p.length)} waiting.<ul>${Object.keys(g).map(k => `<li>${g[k]} × ${k.toLowerCase()}</li>`).join('')}</ul>Nothing reaches a customer until someone approves it. <button class="jl" data-act="appr">Open Approvals</button>`;
        }],
        ['How did yesterday go?', () => `Yesterday ${num(pl(y.leads.length, 'lead'), y.leads, 'Leads that came in yesterday', COL.src)} came in, the team ran ${num(pl(y.run.length, 'appointment'), y.run, 'Appointments run yesterday', COL.appt)} and signed ${num(pl(y.sold.length, 'contract'), y.sold, 'Contracts signed yesterday', COL.sold)} worth ${$$(y.soldV)}. Crews finished ${num(pl(y.done.length, 'build'), y.done, 'Builds completed yesterday', COL.done)} and ${num($$(y.colV), y.col, 'Payments received yesterday')} was collected.`]
      ],
      sales: [
        ['Are we on pace to hit goal?', () => {
          const g = goalFor(r), p = m.soldV / g;
          const mo = met(-(dom - 1), 0), dim = new Date(dateOf(0).getFullYear(), dateOf(0).getMonth() + 1, 0).getDate(), proj = (mo.soldV / dom) * dim;
          return `${rng().label}: ${num($k(m.soldV), m.sold, 'Contracts signed, ' + low(), COL.sold)} sold against a goal of ${$k(g)}, which is ${Math.round(p * 100)}%. This month so far the team has signed ${num($k(mo.soldV), mo.sold, 'Contracts signed this month', COL.sold)}. At that pace the month finishes near ${$k(proj)}, ${Math.abs(proj - GOAL) < GOAL * .015 ? 'right at' : proj > GOAL ? $k(proj - GOAL) + ' above' : $k(GOAL - proj) + ' short of'} the ${$k(GOAL)} goal. ${num(pl(s.stage.Prospect.filter(L => L.st[1].startsWith('Claim approved')).length, 'approved claim'), s.stage.Prospect.filter(L => L.st[1].startsWith('Claim approved')), 'Claim approved, contract pending')} still ${s.stage.Prospect.filter(L => L.st[1].startsWith('Claim approved')).length === 1 ? 'needs' : 'need'} a signature.`;
        }],
        ['Who has the best close rate?', () => {
          const g = REPS.map(rp => ({ rp, run: cw.run.filter(L => L.rep === rp), sold: cw.sold.filter(L => L.rep === rp) })).filter(x => x.run.length >= 5).map(x => Object.assign(x, { c: x.sold.length / x.run.length })).sort((a, b) => b.c - a.c);
          const t = g[0], l = g[g.length - 1];
          return `Over ${cwl}, ${t.rp.name} leads at ${Math.round(t.c * 100)}%, with ${num(t.sold.length, t.sold, t.rp.name + ', contracts signed', COL.sold)} signed from ${num(t.run.length, t.run, t.rp.name + ', appointments run', COL.appt)} appointments run. Team average is ${Math.round(cw.close * 100)}%. ${l.rp.name} is lowest at ${Math.round(l.c * 100)}% on ${num(l.run.length, l.run, l.rp.name + ', appointments run', COL.appt)} appointments. Close rates are measured over at least 90 days so one good or bad week does not skew them.`;
        }],
        ['Where are deals getting stuck?', () => {
          const est = s.stage.Prospect.filter(L => L.st[1] === 'Estimate sent' && L.est <= -14), adj = s.stage.Prospect.filter(L => L.st[1] === 'Adjuster meeting');
          return `The biggest pile is estimates with no answer. ${num(pl(est.length, 'estimate'), est, 'Estimates out 14+ days', COL.touch)} worth ${$k(sum(est, L => L.value))} ${est.length === 1 ? 'has' : 'have'} been out for two weeks or more. Another ${num(pl(adj.length, 'claim'), adj, 'Waiting on an adjuster meeting or decision', COL.insS)} worth ${$k(sum(adj, L => L.value))} ${isAre(adj.length)} waiting on an adjuster meeting or a decision from the carrier. ${num(pl(s.stage.Lead.filter(L => L.st[1].startsWith('No-show')).length, 'no-show'), s.stage.Lead.filter(L => L.st[1].startsWith('No-show')), 'No-shows to reschedule', COL.appt)} still need a new appointment.`;
        }],
        ['Which claims need a push?', () => {
          const sp = LEADS.filter(L => insBucket(L) === 'Supplement pending' && L.claim.supp.start <= -14), mt = LEADS.filter(L => L.claim && L.claim.adj >= 0 && L.claim.adj <= 3 && h(L.insp) && L.st[0] === 'Prospect');
          return `${num(pl(sp.length, 'supplement'), sp, 'Supplements pending 14+ days', COL.insS)} worth ${$k(sum(sp, L => L.claim.supp.amt))} ${sp.length === 1 ? 'has' : 'have'} been with the carrier for two weeks or more. ${num(pl(mt.length, 'adjuster meeting'), mt, 'Adjuster meetings in the next 3 days', COL.insS)} ${isAre(mt.length)} coming up in the next three days${mt.length ? ': ' + names(mt, 3) : ''}. ${num(pl(s.insOver.length, 'check'), s.insOver, 'Insurance checks more than 30 days out', COL.ins)} ${isAre(s.insOver.length)} more than 30 days out.`;
        }],
        ['Which lead source closes best?', () => {
          const g = SRC.map(x => ({ k: x.k, run: cw.run.filter(L => L.src === x.k), sold: cw.sold.filter(L => L.src === x.k) })).filter(x => x.run.length).map(x => Object.assign(x, { c: x.sold.length / x.run.length })).sort((a, b) => b.c - a.c);
          return `Over ${cwl}, by close rate on appointments run:<ul>${g.map(x => `<li>${x.k}: ${Math.round(x.c * 100)}%, ${num(x.sold.length, x.sold, x.k + ', contracts signed', COL.sold)} signed, average contract ${$$(x.sold.length ? sum(x.sold, L => L.value) / x.sold.length : 0)}</li>`).join('')}</ul>`;
        }]
      ],
      production: [
        ['What is building this week?', () => {
          const days = []; for (let d = 0; d <= 6; d++) { const j = s.stage.Approved.filter(L => L.bs <= d && L.be >= d && L.kind !== 'Repair'); if (j.length) days.push(`<li>${fDay(d)}: ${j.map(L => `${jl(L)} (${L.squares} sq, ${crewOf(L.crew).name})`).join(', ')}</li>`); }
          const all = s.stage.Approved.filter(L => L.bs <= 6 && L.be >= 0 && L.kind !== 'Repair');
          return `${num(pl(all.length, 'build'), all, 'Builds in the next 7 days', COL.build)} and ${sum(all, L => L.squares)} squares over the next seven days.<ul>${days.join('')}</ul>`;
        }],
        ['Which jobs are stalled and why?', () => (s.stalled.length ? `${num(pl(s.stalled.length, 'job'), s.stalled, 'Stalled jobs', COL.stall)} worth ${$k(sum(s.stalled, L => L.value))}.<ul>${s.stalled.map(L => `<li>${jl(L)}, ${dAgo(L.stall.since)}. ${L.stall.detail}. Next step: ${L.stall.next} (${L.stall.owner}).</li>`).join('')}</ul>` : 'Nothing is stalled right now.')],
        ['Is any crew overbooked or open?', () => {
          const days = []; for (let d = 1; days.length < 10; d++) if (!isOff(d)) days.push(d);
          return `Next 10 working days:<ul>${CREWS.filter(c => !c.svc).map(c => { const b = days.filter(d => CC.busy[c.id].has(d)), open = days.filter(d => !CC.busy[c.id].has(d)); return `<li>${c.name}: ${b.length} days booked, ${open.length} open${open.length ? ' (first open day is ' + fDayL(open[0]) + ')' : ''}</li>`; }).join('')}</ul>${num(pl(s.stage.Approved.filter(L => L.st[1] === 'Contract signed' || L.st[1] === 'Materials ordered').length, 'signed job'), s.stage.Approved.filter(L => L.st[1] === 'Contract signed' || L.st[1] === 'Materials ordered'), 'Signed, build not scheduled yet', COL.sold)} ${isAre(s.stage.Approved.filter(L => L.st[1] === 'Contract signed' || L.st[1] === 'Materials ordered').length)} not on the calendar yet.`;
        }],
        ['Are any deliveries not confirmed?', () => {
          const no = s.deliv.filter(L => !L.delOk);
          return `${num(pl(s.deliv.length, 'delivery', 'deliveries'), s.deliv, 'Material deliveries, next 5 days', COL.del)} ${isAre(s.deliv.length)} due in the next five days. ${no.length ? `${num(pl(no.length, 'delivery', 'deliveries'), no, 'Deliveries not confirmed', COL.del)} ${no.length === 1 ? 'has' : 'have'} not been confirmed by the supplier: ${names(no, 3)}.` : 'All of them are confirmed by the supplier.'}`;
        }],
        ['How long from contract to build?', () => {
          const p = prev(), rr = m.built.filter(L => L.kind === 'Re-roof'), st = m.built.filter(L => L.stall);
          return `${rng().label}: ${m.c2b.toFixed(1)} days on average across ${num(pl(m.built.length, 'build'), m.built, 'Builds started, ' + low(), COL.c2b)}, compared with ${p.c2b.toFixed(1)} days in the period before. Re-roofs alone average ${(rr.length ? sum(rr, L => L.bs - Math.floor(L.sold)) / rr.length : 0).toFixed(1)} days. The ${num(pl(st.length, 'job'), st, 'Builds that were stalled first', COL.c2b)} that stalled first averaged ${(st.length ? sum(st, L => L.bs - Math.floor(L.sold)) / st.length : 0).toFixed(1)} days.`;
        }]
      ],
      money: [
        ['Who owes us money?', () => {
          const top = s.stage.Invoiced.slice().sort((a, b) => bal(b) - bal(a));
          return `${num($k(s.out), s.stage.Invoiced, 'Outstanding balances', COL.bal)} is outstanding across ${pl(s.stage.Invoiced.length, 'invoiced job')}. ${num($k(sum(s.pastDue, bal)), s.pastDue, 'Balances more than 30 days old', COL.bal)} of that is more than 30 days old. Largest balances:<ul>${top.slice(0, 5).map(L => `<li>${jl(L)}: ${$$(bal(L))}, invoiced ${ago(L.inv)}${L.payIns ? ' (insurance)' : ''}</li>`).join('')}</ul>`;
        }],
        ['Which insurance checks are late?', () => (s.insOver.length ? `${num(pl(s.insOver.length, 'check'), s.insOver, 'Insurance checks more than 30 days out', COL.ins)} totaling ${$k(sum(s.insOver, insPend))} ${isAre(s.insOver.length)} more than 30 days out.<ul>${s.insOver.slice(0, 6).map(L => `<li>${jl(L)}: ${$$(insPend(L))} from ${L.claim.carrier}, ${insWait(L)} days</li>`).join('')}</ul>In total ${num($k(sum(s.insPend, insPend)), s.insPend, 'Insurance checks pending', COL.ins)} in insurance checks is pending.` : 'No insurance checks are more than 30 days out.')],
        ['Which jobs had thin margins?', () => {
          const lo = m.done.filter(L => L.m < .25).sort((a, b) => a.m - b.m);
          return `Average margin on ${num(pl(m.done.length, 'job'), m.done, 'Jobs completed, ' + low(), COL.margin)} completed ${low()} was ${Math.round(m.margin * 100)}%. ${lo.length ? `${num(pl(lo.length, 'job'), lo, 'Jobs under 25% margin', COL.margin)} came in under 25%:<ul>${lo.slice(0, 5).map(L => `<li>${jl(L)}: ${Math.round(L.m * 100)}% on ${$$(L.value)}, ${crewOf(L.crew).name}</li>`).join('')}</ul>` : 'None came in under 25%.'}`;
        }],
        ['What do we owe in commissions?', () => {
          const g = byRep(s.comm, it => sum(it, L => L.value * L.comRate)).filter(x => x.v).sort((a, b) => b.v - a.v);
          return `${num($$(sum(s.comm, L => L.value * L.comRate)), s.comm, 'Commissions owed', COL.comm)} is owed on ${pl(s.comm.length, 'job')} that ${s.comm.length === 1 ? 'is' : 'are'} paid in full and not yet on a commission check.<ul>${g.slice(0, 6).map(x => `<li>${x.r.name}: ${num($$(x.v), x.items, x.r.name + ', commissions owed', COL.comm)}</li>`).join('')}</ul>`;
        }],
        ['What cash comes in the next two weeks?', () => {
          const nx = p => p.d > 0 && p.d <= 14, jobs = LEADS.filter(L => h(L.sold) && L.pays.some(nx)), f = L => sum(L.pays, p => (nx(p) ? p.a : 0)), by = t => sum(jobs, L => sum(L.pays, p => (nx(p) && t(p.k) ? p.a : 0)));
          return `About ${num($k(sum(jobs, f)), jobs, 'Payments expected in the next 14 days', { h: 'Expected', f: L => $$(f(L)) })} from ${pl(jobs.length, 'job')}, based on how long each kind of payment usually takes: ${$k(by(k => k.startsWith('Insurance')))} in insurance checks, ${$k(by(k => k === 'Final payment' || k === 'Payment' || k === 'Deductible'))} in final payments and deductibles, and ${$k(by(k => k === 'Deposit'))} in deposits.`;
        }]
      ],
      marketing: [
        ['Which source sells cheapest?', () => {
          const len = -r.a + 1, g = SRC.map(x => ({ k: x.k, sp: x.spend * len, sold: m.sold.filter(L => L.src === x.k) })).filter(x => x.sold.length).map(x => Object.assign(x, { c: x.sp / x.sold.length })).sort((a, b) => a.c - b.c);
          return `${rng().label}, marketing cost per signed contract:<ul>${g.map(x => `<li>${x.k}: ${$$(x.c)} per sold job (${num(x.sold.length, x.sold, x.k + ', contracts signed', COL.sold)} sold, ${$k(sum(x.sold, L => L.value))} in contracts)</li>`).join('')}</ul>`;
        }],
        ['Is door knocking paying off?', () => {
          const len = -r.a + 1, ld = m.leads.filter(L => L.src === 'Door knocking'), sd = m.sold.filter(L => L.src === 'Door knocking'), sp = SRC[0].spend * len;
          return `Yes. ${rng().label}, canvassing brought in ${num(pl(ld.length, 'lead'), ld, 'Door knocking leads', COL.came)} at ${$$(sp / Math.max(1, ld.length))} each and ${num(pl(sd.length, 'signed contract'), sd, 'Door knocking, contracts signed', COL.sold)} worth ${$k(sum(sd, L => L.value))}. That is ${Math.round(sum(sd, L => L.value) / sp)} dollars sold for every dollar spent, and ${pc(sd.length, m.sold.length)} of all contracts signed.`;
        }],
        ['Which videos brought leads?', () => {
          const p = POSTS.filter(x => x.d >= r.a && x.leads.length).sort((a, b) => b.leads.length - a.leads.length).slice(0, 4);
          return p.length ? `Top posts ${low()} by leads that came in within 10 days of posting:<ul>${p.map(x => `<li>${esc(x.title)} (${x.plat}, ${fD(x.d)}): ${num(pl(x.leads.length, 'lead'), x.leads, 'Leads after: ' + x.title, COL.came)}, ${x.views.toLocaleString('en-US')} views</li>`).join('')}</ul>` : 'No posts in this date range are tied to leads yet. Try a longer range.';
        }],
        ['How are reviews trending?', () => {
          const tot = REV_BASE.n + REV.length, rate = (REV_BASE.sum + sum(REV, x => x.stars)) / tot, lowR = m.revs.filter(x => x.stars <= 3);
          return `${rate.toFixed(1)} stars across ${tot} Google reviews. ${num(pl(m.revs.length, 'new review'), uniq(m.revs.map(x => x.L)), 'Reviews, ' + low(), COL.rev)} came in ${low()}, compared with ${prev().revs.length} in the period before. ${lowR.length ? `${num(pl(lowR.length, 'review'), lowR.map(x => x.L), 'Reviews of 3 stars or less', COL.rev)} ${lowR.length === 1 ? 'was' : 'were'} 3 stars or lower.` : 'None were 3 stars or lower.'} ${pending().filter(a => a.kind === 'review').length} review requests are drafted and waiting in Approvals.`;
        }],
        ['How fast do we answer web forms?', () => {
          const f = m.forms.filter(L => L.resp > 0), fast = f.filter(L => L.resp <= 15), wait = m.forms.filter(L => L.resp == null);
          return `${num(pl(m.forms.length, 'website form'), m.forms, 'Website form submissions', COL.resp)} came in ${low()}. The typical form gets a call back in ${fMin(med(f.map(L => L.resp)))}. ${pc(fast.length, f.length)} are answered within 15 minutes and ${pc(f.filter(L => L.resp <= 60).length, f.length)} within an hour. ${wait.length ? `${num(pl(wait.length, 'form'), wait, 'Website forms with no response yet', COL.wait)} ${wait.length === 1 ? 'has' : 'have'} no response yet.` : 'Every one has been answered.'}`;
        }]
      ],
      service: [
        ['Which callbacks are oldest?', () => `${num(pl(s.tixOpen.length, 'callback'), uniq(s.tixOpen.map(t => t.L)), 'Open callbacks', COL.tix)} ${isAre(s.tixOpen.length)} open.<ul>${s.tixOpen.slice(0, 5).map(t => `<li>${jl(t.L)}, ${t.L.addr}: ${t.issue.toLowerCase()}, open ${dAgo(t.opened)}</li>`).join('')}</ul>`],
        ['Are we seeing repeat problems?', () => {
          const yr = TIX.filter(t => t.opened >= -364), g = {}; yr.forEach(t => (g[t.issue] = (g[t.issue] || []).concat(t)));
          const top = Object.keys(g).sort((a, b) => g[b].length - g[a].length)[0], it = g[top], c3 = it.filter(t => t.L.crew === 'c3');
          return `Yes. "${top}" is the most common callback in the last 12 months: ${num(it.length, uniq(it.map(t => t.L)), top + ', last 12 months', COL.tix)} of ${yr.length}. ${num(c3.length, uniq(c3.map(t => t.L)), top + ", Victor's crew builds", COL.tix)} of those are on roofs built by Victor's crew, more than the other two install crews combined. That points to one install detail worth a 15 minute refresher.`;
        }],
        ['Which jobs have no warranty?', () => `${num(pl(s.noWar.length, 'job'), s.noWar, 'Paid in full, warranty not registered', COL.paid)} paid in full in the last 120 days ${s.noWar.length === 1 ? 'has' : 'have'} no manufacturer warranty registered${s.noWar.length ? ': ' + names(s.noWar, 4) : ''}.`],
        ['What happened at a repeat address?', () => {
          const t = TIX.filter(x => x.repeat).pop(); if (!t) return 'No address has had a repeat issue.';
          const L = t.L, all = TIX.filter(x => x.L === L);
          return `${jl(L)}, ${L.addr}, ${L.city}. ${L.kind} completed ${fD(L.done)} ${dateOf(L.done).getFullYear()} by ${crewOf(L.crew).name}, ${L.squares} squares of ${L.shingle}. ${L.war != null ? L.warName + ' warranty registered.' : 'No warranty registered.'} ${pl(all.length, 'callback')} since:<ul>${all.map(x => `<li>${fD(x.opened)} ${dateOf(x.opened).getFullYear()}: ${x.issue.toLowerCase()}, ${x.opened + x.dur > 0 ? 'still open' : 'resolved in ' + pl(x.dur, 'day')}</li>`).join('')}</ul>`;
        }],
        ['How fast do we fix callbacks?', () => `${rng().label}: ${m.fixDays.toFixed(1)} days on average across ${num(pl(m.tixFixed.length, 'callback'), uniq(m.tixFixed.map(t => t.L)), 'Callbacks resolved, ' + low(), COL.tix)} resolved, compared with ${prev().fixDays.toFixed(1)} days in the period before. ${num(pl(s.tixOpen.filter(t => t.opened <= -7).length, 'callback'), uniq(s.tixOpen.filter(t => t.opened <= -7).map(t => t.L)), 'Callbacks open 7+ days', COL.tix)} ${isAre(s.tixOpen.filter(t => t.opened <= -7).length)} open longer than a week.`]
      ],
      team: [
        ['Who is my top performer?', () => {
          const g = byRep(m.sold, it => sum(it, L => L.value)).sort((a, b) => b.v - a.v), t = g[0];
          return `${t.r.name}, with ${num($k(t.v), t.items, t.r.name + ', contracts signed', COL.sold)} sold ${low()} on ${pl(t.items.length, 'contract')}. That is ${pc(t.v, m.soldV)} of everything the team signed. ${g[1].r.name} is next at ${$k(g[1].v)}.`;
        }],
        ['Who could use some coaching?', () => {
          const g = REPS.map(rp => ({ rp, run: cw.run.filter(L => L.rep === rp), sold: cw.sold.filter(L => L.rep === rp) })).filter(x => x.run.length >= 5).sort((a, b) => a.sold.length / a.run.length - b.sold.length / b.run.length)[0];
          const f = byRep(s.fu).sort((a, b) => b.v - a.v)[0];
          return `Over ${cwl}, ${g.rp.name} ran ${num(g.run.length, g.run, g.rp.name + ', appointments run', COL.appt)} appointments and signed ${g.sold.length}, the lowest close rate on the team at ${pc(g.sold.length, g.run.length)}. Riding along on an inspection or two would help. ${f.r === g.rp ? g.rp.first + ' also has' : f.r.name + ' has'} the most quiet leads: ${num(f.v, f.items, f.r.name + ', no contact in 7+ days', COL.touch)} with no contact in a week or more.`;
        }],
        ['Which crew has the fewest callbacks?', () => `<ul>${CREWS.filter(c => !c.svc).map(c => { const d = m.done.filter(L => L.crew === c.id), yr = LEADS.filter(L => L.crew === c.id && h(L.done) && L.done >= -364), cb = TIX.filter(t => t.L.crew === c.id && !t.L.legacy && t.L.done >= -364); return `<li>${c.name}: ${num(pl(d.length, 'build'), d, c.name + ', builds completed', COL.done)} and ${sum(d, L => L.squares)} squares ${low()}. Callback rate over 12 months: ${pc(cb.length, yr.length)}.</li>`; }).join('')}</ul>`],
        ['Who is slow to call new leads?', () => {
          const g = REPS.map(rp => ({ rp, it: m.resp.filter(L => L.rep === rp) })).filter(x => x.it.length >= 3).map(x => Object.assign(x, { v: med(x.it.map(L => L.resp)) })).sort((a, b) => b.v - a.v);
          if (!g.length) return 'Not enough leads in this date range. Try a longer range.';
          return `Team median is ${fMin(m.respMed)}. Slowest ${low()}:<ul>${g.slice(0, 3).map(x => `<li>${x.rp.name}: ${fMin(x.v)} median on ${num(pl(x.it.length, 'lead'), x.it, x.rp.name + ', response times', COL.resp)}</li>`).join('')}</ul>Fastest is ${g[g.length - 1].rp.name} at ${fMin(g[g.length - 1].v)}.`;
        }],
        ['How many doors did we knock?', () => {
          const d = m.leads.filter(L => L.src === 'Door knocking'), doors = sum(REPS, rp => d.filter(L => L.rep === rp).length * rp.doorsPer), sd = m.sold.filter(L => L.src === 'Door knocking');
          return `About ${doors.toLocaleString('en-US')} doors ${low()}, which turned into ${num(pl(d.length, 'lead'), d, 'Door knocking leads', COL.came)} and ${num(pl(sd.length, 'signed contract'), sd, 'Door knocking, contracts signed', COL.sold)}. That is roughly one lead for every ${Math.round(doors / Math.max(1, d.length))} doors.`;
        }]
      ]
    };
  }

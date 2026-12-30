'use strict';
/* Command Center prototype, part 3 of 3 */
  // ---------- TEAM ----------
  function vTeam() {
    const s = snap(), m = cur(), cw = closeWin();
    const R = REPS.map(rp => { const f = a => a.filter(L => L.rep === rp); const ld = f(m.leads), door = ld.filter(L => L.src === 'Door knocking'), sd = f(m.sold), rn = f(m.run), rs = f(m.resp); return { rp, ld, doors: door.length * rp.doorsPer, door, set: f(m.set), rn, sd, soldV: sum(sd, L => L.value), close: f(cw.run).length ? f(cw.sold).length / f(cw.run).length : -1, rs, resp: rs.length ? med(rs.map(L => L.resp)) : -1, fu: f(s.fu) }; });
    const keys = { soldV: x => x.soldV, doors: x => x.doors, leads: x => x.ld.length, set: x => x.set.length, run: x => x.rn.length, sold: x => x.sd.length, close: x => x.close, resp: x => -x.resp, fu: x => x.fu.length };
    R.sort((a, b) => keys[S.sort](b) - keys[S.sort](a));
    const th = (k, t) => `<th class="r"><button data-act="sort" data-k="${k}" class="${S.sort === k ? 'on' : ''}">${t}${S.sort === k ? ' ↓' : ''}</button></th>`;
    const C = CREWS.map(c => { const d = m.done.filter(L => L.crew === c.id), yr = LEADS.filter(L => L.crew === c.id && h(L.done) && L.done >= -364), cb = TIX.filter(t => t.L.crew === c.id && !t.L.legacy && t.L.done >= -364), on = d.filter(L => L.bs - Math.ceil(L.target) <= 1), pass = d.filter(L => L.n % 13 !== 0), up = s.stage.Approved.filter(L => L.crew === c.id && L.bs > 0 && L.bs <= 14); return { c, d, yr, cb, on, pass, up }; });
    return `
    <div><span class="seg"><button data-act="team" data-k="reps" class="${S.team === 'reps' ? 'on' : ''}">Sales reps</button><button data-act="team" data-k="crews" class="${S.team === 'crews' ? 'on' : ''}">Crews</button></span></div>
    ${S.team === 'reps' ? card('Activity and results by rep', `<div class="tw"><table><thead><tr><th>Rep</th>${th('doors', 'Doors knocked')}${th('leads', 'Leads')}${th('set', 'Appts set')}${th('run', 'Appts run')}${th('sold', 'Contracts')}${th('soldV', 'Sold')}${th('close', 'Close rate' + (rng().a > -89 ? ', 90 days' : ''))}${th('resp', 'Response time')}${th('fu', 'Follow-ups overdue')}</tr></thead><tbody>${R.map(x => `<tr><td><button class="jl" data-list="${reg(x.rp.name + ', open leads and jobs', s.open.filter(L => L.rep === x.rp))}">${x.rp.name}</button></td><td class="r">${x.doors ? num(x.doors.toLocaleString('en-US'), x.door, x.rp.name + ', door knocking leads', COL.came) : '<span class="di">0</span>'}</td><td class="r">${num(x.ld.length, x.ld, x.rp.name + ', leads', COL.src)}</td><td class="r">${num(x.set.length, x.set, x.rp.name + ', appointments set', COL.appt)}</td><td class="r">${num(x.rn.length, x.rn, x.rp.name + ', appointments run', COL.appt)}</td><td class="r">${num(x.sd.length, x.sd, x.rp.name + ', contracts signed', COL.sold)}</td><td class="r"><b>${num($k(x.soldV), x.sd, x.rp.name + ', contracts signed', COL.sold)}</b></td><td class="r">${x.close < 0 ? '<span class="di">n/a</span>' : Math.round(x.close * 100) + '%'}</td><td class="r">${x.resp < 0 ? '<span class="di">n/a</span>' : num(fMin(x.resp), x.rs, x.rp.name + ', response times', COL.resp)}</td><td class="r">${x.fu.length ? `<span class="${x.fu.length >= 3 ? 'wn' : ''}">${num(x.fu.length, x.fu, x.rp.name + ', no contact in 7+ days', COL.touch)}</span>` : '<span class="di">0</span>'}</td></tr>`).join('')}<tr><td><b>Team</b></td><td class="r"><b>${sum(R, x => x.doors).toLocaleString('en-US')}</b></td><td class="r"><b>${m.leads.length}</b></td><td class="r"><b>${m.set.length}</b></td><td class="r"><b>${m.run.length}</b></td><td class="r"><b>${m.sold.length}</b></td><td class="r"><b>${$k(m.soldV)}</b></td><td class="r"><b>${Math.round(cw.close * 100)}%</b></td><td class="r"><b>${fMin(m.respMed)}</b></td><td class="r"><b>${s.fu.length}</b></td></tr></tbody></table></div>`, rng().label + ' · click a column to sort, a name to see their open work')
      : card('Activity and results by crew', `<div class="tw"><table><thead><tr><th>Crew</th><th class="r">Builds completed</th><th class="r">Squares</th><th class="r">Started on schedule</th><th class="r">Passed final inspection first time</th><th class="r">Callbacks, 12 months</th><th class="r">Callback rate</th><th class="r">Booked, next 2 weeks</th></tr></thead><tbody>${C.map(x => `<tr><td><b style="font-weight:500">${x.c.name}</b><div class="sub">${x.c.svc ? 'Repairs and callbacks' : 'Led by ' + x.c.lead + ' · ' + x.c.size + ' on the crew'}</div></td><td class="r">${num(x.d.length, x.d, x.c.name + ', builds completed', COL.done)}</td><td class="r">${sum(x.d, L => (L.kind === 'Repair' ? 0 : L.squares)).toLocaleString('en-US')}</td><td class="r">${x.d.length ? pc(x.on.length, x.d.length) : 'n/a'}</td><td class="r">${x.d.length ? pc(x.pass.length, x.d.length) : 'n/a'}</td><td class="r">${x.c.svc ? '<span class="di">n/a</span>' : num(x.cb.length, uniq(x.cb.map(t => t.L)), x.c.name + ', callbacks on builds from the last 12 months', COL.tix)}</td><td class="r">${x.c.svc ? '<span class="di">n/a</span>' : pc(x.cb.length, x.yr.length)}</td><td class="r">${num(x.up.length, x.up, x.c.name + ', next 2 weeks', COL.build)}</td></tr>`).join('')}</tbody></table></div>`, rng().label)}`;
  }

  // ---------- job card ----------
  function events(L) {
    const e = [], c = L.claim, add = (d, t, w) => { if (d != null && d <= 0) e.push({ d: Math.floor(d), t, w }); };
    if (L.legacy) { add(L.sold, `Contract signed for ${$$(L.value)}`, L.rep.name); add(L.done, `Build completed by ${crewOf(L.crew).name}`); add(L.paid, 'Paid in full'); add(L.war, `${L.warName} warranty registered`); }
    else {
      add(L.created, `New lead from ${L.src === 'Google' || L.src === 'Social' ? L.src : L.src.toLowerCase()}${L.form ? ' (website form)' : ''}`);
      if (L.resp != null) add(L.touch0, L.resp === 0 ? 'Met the homeowner at the door' : `First call back, ${fMin(L.resp)} after the lead came in`, L.rep.name);
      add(L.apptSet, 'Inspection booked', L.rep.name); add(L.noShow, 'Homeowner was not home. Appointment missed', L.rep.name);
      add(L.insp, `Inspection completed. ${L.kind === 'Repair' ? 'Repair scoped' : L.squares + ' squares measured'}${L.ins ? ', storm damage photographed' : ''}`, L.rep.name);
      add(L.est, `Estimate sent for ${$$(L.value)}`, L.rep.name);
      if (c) { add(c.filed, `Claim filed with ${c.carrier} (${c.no})`); add(c.adj, 'Adjuster meeting on the roof', L.rep.name); add(c.approved, `Claim approved. ACV ${$$(c.acv)}, depreciation ${$$(c.dep)}, deductible ${$$(c.ded)}`); add(c.denied, 'Claim denied by the carrier'); if (c.supp && h(L.sold)) { add(c.supp.start, `Supplement sent for ${$$(c.supp.amt)}`); add(c.supp.end, 'Supplement approved'); } }
      add(L.sold, `Contract signed for ${$$(L.value)}`, L.rep.name); add(L.dead, `Marked lost: ${L.reason}`);
      if (h(L.sold)) {
        L.pays.forEach(p => add(p.d, `${p.k} received, ${$$(p.a)}`)); add(L.mat, `Materials ordered from ${L.supplier}: ${L.shingle}`);
        if (L.permit) { add(L.permit.applied, `Permit applied for with the City of ${L.city}`); add(L.permit.issued, 'Permit issued'); }
        add(L.sched, `Build scheduled for ${fDay(L.bs)} with ${crewOf(L.crew).name}`); add(L.del, 'Materials delivered'); add(L.bs, 'Crew on site. Tear-off started', crewOf(L.crew).name); add(L.done, 'Build completed. Yard magnet-swept', crewOf(L.crew).name);
        add(L.fi, 'Final inspection passed'); add(L.inv, 'Invoice sent'); add(L.paid, 'Paid in full'); add(L.war, `${L.warName} warranty registered`);
      }
      if (L.lastTouch != null && L.st[0] !== 'Closed' && L.st[0] !== 'Dead' && !e.some(x => x.d === L.lastTouch)) add(L.lastTouch, 'Follow-up text sent', L.rep.name);
    }
    TIX.filter(t => t.L === L).forEach(t => { add(t.opened, `Callback opened: ${t.issue.toLowerCase()}`); add(t.opened + t.dur, 'Callback resolved', 'Service crew'); });
    REV.filter(r => r.L === L).forEach(r => add(r.d, `Left a ${r.stars} star Google review`));
    e.sort((a, b) => b.d - a.d);
    return e;
  }
  function schedOpts() { const o = []; for (let d = 1; o.length < 14; d++) if (!isOff(d)) o.push(`<option value="${d}">${fW(d)}, ${fD(d)}${WX[d] ? ' · rain ' + WX[d].rain + '%' : ''}</option>`); return o.join(''); }
  function jobHTML(L) {
    const st = L.st, c = L.claim, sold = h(L.sold), idx = ['Lead', 'Prospect', 'Approved', 'Completed', 'Invoiced', 'Closed'].indexOf(st[0]);
    const tix = TIX.filter(t => t.L === L), up = [];
    if (L.apptDate > 0 && !h(L.apptRun)) up.push('Inspection ' + fDayL(L.apptDate));
    if (c && c.adj > 0 && !h(L.dead) && !sold && h(c.filed)) up.push('Adjuster meeting ' + fDayL(c.adj));
    if (sold && L.bs > 0) up.push('Build ' + fDayL(L.bs) + ' with ' + crewOf(L.crew).name + (h(L.sched) ? '' : ' (penciled in)'));
    const drafts = APPR.filter(a => a.L === L && a.state === 'pending');
    const fact = (k, v) => `<div><span>${k}</span><b>${v}</b></div>`;
    const qa = S.qa;
    const form = qa === 'assign' ? `<div class="form"><select id="qa-rep" aria-label="Rep">${REPS.map(r => `<option value="${r.id}" ${r === L.rep ? 'selected' : ''}>${r.name}</option>`).join('')}</select><button class="btn pri" data-act="qa-save">Assign</button></div>`
      : qa === 'sched' ? `<div class="form">${st[0] === 'Approved' ? `<select id="qa-crew" aria-label="Crew">${CREWS.filter(x => (L.kind === 'Repair') === !!x.svc).map(x => `<option value="${x.id}" ${x.id === L.crew ? 'selected' : ''}>${x.name}</option>`).join('')}</select>` : `<span class="sub">${st[0] === 'Lead' || st[0] === 'Prospect' ? 'Inspection with ' + L.rep.name : 'Service crew visit'}</span>`}<select id="qa-day" aria-label="Day">${schedOpts()}</select><button class="btn pri" data-act="qa-save">Schedule</button></div>`
      : qa === 'note' ? `<div class="form"><textarea id="qa-note" placeholder="Type a note for the team" aria-label="Note"></textarea><button class="btn pri" data-act="qa-save">Save note</button></div>` : '';
    return `<header><div><h2>${esc(L.name)}</h2><p>${esc(L.addr)}, ${L.city}, GA · <span class="mono">${L.id}</span></p><p style="margin-top:8px">${stPill(L)}</p></div><button class="x" data-act="close-job">Close</button></header>
    <div class="sc">
      ${idx >= 0 ? `<div class="steps">${['Lead', 'Prospect', 'Approved', 'Completed', 'Invoiced', 'Closed'].map((k, i) => `<div class="${i < idx ? 'dn2' : i === idx ? 'cur' : ''}">${k}</div>`).join('')}</div>` : ''}
      ${L.stall && st[0] === 'Approved' && L.stall.until > 0 && h(L.stall.since) ? `<div class="wait"><b>Waiting on: ${L.stall.why}.</b> ${L.stall.detail}, ${dAgo(L.stall.since)} now. Next step: ${L.stall.next} (${L.stall.owner}).</div>` : ''}
      ${up.length ? `<div class="sub" style="color:var(--text)">Coming up: ${up.join(' · ')}</div>` : ''}
      <div class="sec"><h4>Quick actions</h4><div class="qa"><button class="btn ${qa === 'assign' ? 'on' : ''}" data-act="qa" data-k="assign">Assign to rep</button><button class="btn ${qa === 'sched' ? 'on' : ''}" data-act="qa" data-k="sched">Schedule crew</button><button class="btn" data-act="qa-draft">Draft follow-up</button><button class="btn ${qa === 'note' ? 'on' : ''}" data-act="qa" data-k="note">Add note</button></div>${form ? '<div style="margin-top:8px">' + form + '</div>' : ''}${drafts.length ? `<p class="sub" style="margin-top:8px">${pl(drafts.length, 'draft')} for this customer waiting in <button class="jl" data-act="appr">Approvals</button>. Nothing sends until someone approves it.</p>` : ''}</div>
      <div class="facts">
        ${fact('Work', L.kind + (L.kind === 'Re-roof' ? (L.payIns || (c && !h(c.denied)) ? ', insurance' : ', retail') : ''))}${fact(sold ? 'Contract' : 'Estimate', $$(L.value))}
        ${fact('Size', L.kind === 'Repair' ? 'Repair' : L.squares + ' squares')}${fact('Rep', L.rep.name)}
        ${fact('Source', L.src + (L.form ? ', website form' : ''))}${fact('Phone', L.phone)}
        ${sold ? fact('Material', L.shingle) + fact('Crew', crewOf(L.crew).name + (L.bs != null ? ' · ' + fD(L.bs) : '')) : ''}
        ${sold && L.kind !== 'Repair' ? fact('Warranty', L.war != null && h(L.war) ? L.warName + ', registered' : h(L.paid) ? 'Not registered yet' : L.warName + ', after final payment') + fact('Margin', h(L.done) ? Math.round(L.m * 100) + '%' : Math.round(L.m * 100) + '% projected') : ''}
      </div>
      ${c ? `<div class="sec"><h4>Insurance claim</h4><div class="facts">${fact('Carrier', c.carrier)}${fact('Claim number', '<span class="mono" style="color:var(--text)">' + c.no + '</span>')}${fact('ACV', $$(c.acv))}${fact('Depreciation', $$(c.dep))}${fact('Deductible', $$(c.ded))}${fact('Status', insBucket(L) || (h(c.denied) ? 'Denied' : h(c.filed) ? 'Settled' : 'Not filed yet'))}${c.supp && sold ? fact('Supplement', $$(c.supp.amt) + (h(c.supp.end) ? ', approved' : h(c.supp.start) ? ', pending' : ', being prepared')) : ''}</div></div>` : ''}
      ${sold ? `<div class="sec"><h4>Money</h4><div class="facts">${fact('Collected', $$(collected(L)))}${fact('Balance', $$(bal(L)))}</div></div>` : ''}
      <div class="sec"><h4>Activity</h4><div class="tl2">${L.notes.map(n => `<div class="e note"><span class="d">Just now</span><span>${esc(n.t)}<div class="w">You</div></span></div>`).join('')}${events(L).map(x => `<div class="e"><span class="d">${x.d === 0 ? 'Today' : fD(x.d)}${x.d < -330 ? ' ' + String(dateOf(x.d).getFullYear()).slice(2) : ''}</span><span>${esc(x.t)}${x.w ? `<div class="w">${x.w}</div>` : ''}</span></div>`).join('')}</div></div>
      ${tix.length ? `<div class="sec"><h4>Callbacks at this address</h4><div class="rows">${tix.map(t => `<div class="row"><div class="grow"><div class="t1">${t.issue}</div><div class="t2">${t.kind} · opened ${fD(t.opened)} ${dateOf(t.opened).getFullYear()}</div></div>${t.opened + t.dur > 0 ? '<span class="pill w">Open</span>' : `<span class="pill o">Resolved in ${pl(t.dur, 'day')}</span>`}</div>`).join('')}</div></div>` : ''}
      <div class="sec"><h4>Photos and documents in Google Drive</h4><div class="files">${[h(L.insp) || L.legacy ? 'Inspection photos (' + (14 + (L.n % 22)) + ')' : null, sold ? 'Signed contract.pdf' : h(L.est) ? 'Estimate.pdf' : null, c && h(c.filed) ? 'Insurance scope of loss.pdf' : null, sold && h(L.done) ? 'Completion photos (' + (9 + (L.n % 12)) + ')' : null, L.war != null && h(L.war) ? 'Warranty certificate.pdf' : null].filter(Boolean).map(f => `<button data-act="file"><svg viewBox="0 0 24 24"><path d="M6 3h8l4 4v14H6V3zM14 3v4h4"/></svg>${f}</button>`).join('') || '<p class="empty">No files yet.</p>'}</div></div>
    </div>`;
  }

  // ---------- lists, drawers, toast ----------
  function sheetHTML(sp) {
    const tot = sum(sp.items, L => L.value);
    return `<header><div><h2>${esc(sp.title)}</h2><p>${pl(sp.items.length, 'record')} · ${$$(tot)} total · click a row to open it</p></div><button class="x" data-act="close-sheet">Close</button></header>
    <div class="tw">${sp.items.length ? `<table class="click"><thead><tr><th>Customer</th><th>Address</th><th>Status</th><th>Rep</th><th class="r">Value</th>${sp.col ? `<th class="r">${sp.col.h}</th>` : ''}</tr></thead><tbody>${sp.items.slice(0, 200).map(L => `<tr data-job="${L.id}"><td><b style="font-weight:500">${esc(L.name)}</b></td><td class="s">${esc(L.addr)}, ${L.city}</td><td>${stPill(L)}</td><td class="s">${L.rep.name}</td><td class="r">${$$(L.value)}${h(L.sold) ? '' : ' <span class="di">est.</span>'}</td>${sp.col ? `<td class="r s">${sp.col.f(L)}</td>` : ''}</tr>`).join('')}</tbody></table>${sp.items.length > 200 ? `<p class="empty" style="padding:12px">Showing the first 200 of ${sp.items.length.toLocaleString('en-US')}.</p>` : ''}` : '<p class="empty" style="padding:16px">Nothing in this list right now.</p>'}</div>`;
  }
  function apprHTML() {
    const p = pending(), done = APPR.filter(a => a.state !== 'pending');
    return `<header><div><h2>Approvals</h2><p>${pl(p.length, 'draft')} waiting for a person</p></div><button class="x" data-act="close-appr">Close</button></header><div class="sc">${RULE}<div>${p.map(apHTML).join('') || '<p class="empty">All caught up. New drafts show up here as they are written.</p>'}</div>${done.length ? `<div class="sec"><h4>Handled this session</h4><div class="rows">${done.map(a => `<div class="row"><div class="grow"><div class="t1">${KIND[a.kind]} · ${esc(a.to)}</div><div class="t2">${esc(a.L.addr)}</div></div><span class="pill ${a.state === 'approved' ? 'o' : ''}">${a.state === 'approved' ? 'Approved' : 'Dismissed'}</span></div>`).join('')}</div></div>` : ''}</div>`;
  }
  let tT;
  function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(tT); tT = setTimeout(() => el.classList.remove('on'), 3600); }

  // ---------- render ----------
  const VIEWS = { today: vToday, sales: vSales, production: vProduction, money: vMoney, marketing: vMarketing, service: vService, team: vTeam };
  const SUBT = { sales: 'Pipeline, appointments and results', production: 'Every job from signed contract to final inspection', money: 'Invoices, collections and margin', marketing: 'Where leads come from and what they cost', service: 'Callbacks, warranties and the history of every roof', team: 'Activity and results by rep and by crew' };
  const ICO = { sun: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600l1.400 1.400M17 17l1.400 1.400M5.600 18.400L7 17M17 7l1.400-1.400"/></svg>', moon: '<svg viewBox="0 0 24 24"><path d="M20 14.500A8 8 0 019.500 4a8 8 0 1010.500 10.500z"/></svg>', search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/></svg>' };
  function setTheme(t, animate) {
    S.theme = t; try { localStorage.setItem('cc-theme', t); } catch (e) { /* remembering the choice is optional */ }
    const root = document.documentElement;
    const apply = () => { root.setAttribute('data-theme', t); document.querySelectorAll('[data-act=theme]').forEach(b => { b.classList.toggle('on', b.dataset.k === t); b.setAttribute('aria-pressed', String(b.dataset.k === t)); }); };
    if (!animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return apply();
    if (document.startViewTransition) { document.startViewTransition(apply); return; }
    root.classList.add('theming'); apply(); setTimeout(() => root.classList.remove('theming'), 450);
  }
  function render() {
    LISTS = [];
    const tab = TABS.find(t => t[0] === S.tab), p = pending().length;
    $('#nav').innerHTML = TABS.map(t => `<button class="nav ${t[0] === S.tab ? 'on' : ''}" data-tab="${t[0]}"><svg viewBox="0 0 24 24"><path d="${t[2]}"/></svg>${t[1]}</button>`).join('') + `<div class="sep"></div><button class="nav" data-act="appr"><svg viewBox="0 0 24 24"><path d="M12 21a9 9 0 100-18 9 9 0 000 18zM8.500 12l2.500 2.500 4.500-5"/></svg>Approvals${p ? `<span class="bd">${p}</span>` : ''}</button>`;
    const upd = new Date(NOW.getTime() - 4 * 60000).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    $('#top').innerHTML = `<div class="tl"><span class="pop"><button class="stat" data-act="menu" data-k="sync"><span class="dot"></span><span>Up to date with AccuLynx<span class="mu"> · ${upd}</span></span></button>${S.menu === 'sync' ? `<div class="menu"><div class="hd">Everything this page reads from</div>${[['AccuLynx', upd], ['Gmail', upd], ['Text messages', upd], ['Google Drive', upd], ['Weather forecast', 'Hourly'], ['Google reviews', 'Hourly'], ['Instagram, Facebook, TikTok, YouTube', 'Daily']].map(x => `<div class="row"><span>${x[0]}</span><span>${x[1]}</span></div>`).join('')}</div>` : ''}</span><span class="tag">Sample data</span></div>
      <div class="tr"><span class="pop"><button class="ctl" data-act="menu" data-k="range">${rng().label}<svg class="chev" viewBox="0 0 24 24"><path d="M7 10l5 5 5-5"/></svg></button>${S.menu === 'range' ? `<div class="menu">${RANGES.map(r => `<button data-range="${r.k}" class="${r.k === S.range ? 'on' : ''}"><span>${r.label}</span><span class="sub">${fD(r.a)} to ${fD(0)}</span></button>`).join('')}</div>` : ''}</span>
      <div class="seg" role="group" aria-label="Appearance"><button data-act="theme" data-k="light" class="${S.theme === 'light' ? 'on' : ''}" aria-pressed="${S.theme === 'light'}">${ICO.sun}Light</button><button data-act="theme" data-k="dark" class="${S.theme === 'dark' ? 'on' : ''}" aria-pressed="${S.theme === 'dark'}">${ICO.moon}Dark</button></div>
      <button class="cta" data-act="appr">Approvals<span>${p}</span></button></div>`;
    const hello = nowMin < 720 ? 'Good morning' : nowMin < 1020 ? 'Good afternoon' : 'Good evening';
    $('#head').innerHTML = S.tab === 'today' ? `<h1>${hello}, Jake.</h1><p>${dateOf(0).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} · ${nowMin < 720 ? 'Morning brief' : 'Daily brief'}</p>` : `<h1>${tab[1]}</h1><p>${SUBT[S.tab]}</p>`;
    const qs = QS()[S.tab];
    let ans = '';
    if (S.ask) { const a = S.ask.miss ? null : QS()[S.ask.tab][S.ask.i]; ans = `<div class="ans"><div class="body">${a ? `<h4>${esc(a[0])}</h4>${a[1]()}<div class="src">Answered from your AccuLynx records, updated ${upd}.</div>` : `<h4>${esc(S.ask.text)}</h4>This preview answers the example questions from the sample data. Connected to your real records, it answers questions like this one in the same way.`}</div><button class="x" data-act="ask-close">Clear</button></div>`; }
    $('#ask').innerHTML = `<form class="askrow" id="ask-form">${ICO.search}<input id="ask-input" type="text" placeholder="Ask anything about the business" autocomplete="off" aria-label="Ask a question"><span class="kbd">return</span></form>
      <div class="qs"><span class="try">Try</span>${qs.map((q, i) => `<button class="q ${S.ask && !S.ask.miss && S.ask.tab === S.tab && S.ask.i === i ? 'on' : ''}" data-q="${i}">${esc(q[0])}</button>`).join('')}</div>${ans}`;
    $('#view').innerHTML = VIEWS[S.tab]();
    drawOverlays();
  }
  function drawOverlays() {
    $('#sheet').classList.toggle('on', !!S.sheet); if (S.sheet) $('#sheet').innerHTML = sheetHTML(S.sheet);
    $('#appr').classList.toggle('on', S.appr); if (S.appr) $('#appr').innerHTML = apprHTML();
    $('#job').classList.toggle('on', !!S.job); if (S.job) $('#job').innerHTML = jobHTML(S.job);
    $('#scrim').classList.toggle('on', !!(S.sheet || S.appr || S.job));
  }
  function go(tab) { if (!VIEWS[tab]) return; S.tab = tab; S.ask = null; S.menu = null; try { if (location.hash !== '#' + tab) location.hash = tab; } catch (e) { /* the address bar is optional */ } render(); $('main').scrollTop = 0; }

  // ---------- events ----------
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-list],[data-job],[data-act],[data-tab],[data-q],[data-range]');
    if (!t) { if (S.menu && !e.target.closest('.menu')) { S.menu = null; render(); } return; }
    const d = t.dataset;
    if (d.list != null) { S.sheet = LISTS[+d.list]; S.menu = null; return drawOverlays(); }
    if (d.job) { S.job = ALL.find(L => L.id === d.job); S.qa = null; return drawOverlays(); }
    if (d.tab) return go(d.tab);
    if (d.q != null) { S.ask = { tab: S.tab, i: +d.q }; return render(); }
    if (d.range) { S.range = d.range; S.menu = null; return render(); }
    const a = d.act, ap = d.id && APPR.find(x => x.id === d.id), L = S.job;
    if (a === 'theme') return setTheme(d.k, true);
    if (a === 'menu') { S.menu = S.menu === d.k ? null : d.k; return render(); }
    if (a === 'appr') { S.appr = true; S.job = null; S.sheet = null; return drawOverlays(); }
    if (a === 'close-appr') { S.appr = false; return drawOverlays(); }
    if (a === 'close-sheet') { S.sheet = null; return drawOverlays(); }
    if (a === 'close-job') { S.job = null; return drawOverlays(); }
    if (a === 'scrim') { if (S.job) S.job = null; else if (S.appr) S.appr = false; else S.sheet = null; return drawOverlays(); }
    if (a === 'ask-close') { S.ask = null; return render(); }
    if (a === 'team') { S.team = d.k; return render(); }
    if (a === 'sort') { S.sort = d.k; return render(); }
    if (a === 'file') return toast('Opens the file in Google Drive once connected to your account.');
    if (a === 'ap-ok') { approve(ap); return render(); }
    if (a === 'ap-no') { ap.state = 'dismissed'; toast('Dismissed. Nothing was sent.'); return render(); }
    if (a === 'ap-edit') { ap.editing = true; render(); const el = $('#ed-' + ap.id); if (el) el.focus(); return; }
    if (a === 'ap-cancel') { ap.editing = false; return render(); }
    if (a === 'ap-save') { const el = $('#ed-' + ap.id); ap.body = el.value.trim() || ap.body; ap.editing = false; ap.edited = true; toast('Saved. Still waiting for approval.'); return render(); }
    if (a === 'qa') { S.qa = S.qa === d.k ? null : d.k; return drawOverlays(); }
    if (a === 'qa-draft') {
      addAp({ kind: L.st[0] === 'Closed' ? 'review' : 'text', L, to: L.name, why: `Drafted from the job card. Status: ${L.st[0] === 'Dead' ? 'lost' : L.st[1].toLowerCase()}.`, when: 'Sends once approved', body: L.st[0] === 'Closed' ? `Hi ${first(L)}, thank you for trusting Transcend Roofing with your home. If you have 30 seconds, a quick Google review would mean a lot to the team. [review link]` : draftFor(L) });
      toast('Draft added to Approvals. Nothing sends until someone approves it.'); return render();
    }
    if (a === 'qa-save') {
      if (S.qa === 'assign') { const r = REPS.find(x => x.id === $('#qa-rep').value); L.rep = r; L.notes.unshift({ t: 'Assigned to ' + r.name + '.' }); toast(L.name + ' is now assigned to ' + r.name + '.'); }
      if (S.qa === 'note') { const v = $('#qa-note').value.trim(); if (!v) return toast('Type a note first.'); L.notes.unshift({ t: v }); toast('Note saved to the job.'); }
      if (S.qa === 'sched') {
        const day = +$('#qa-day').value;
        if (L.st[0] === 'Approved') {
          const crew = $('#qa-crew').value;
          if (crew !== 'sv' && !CC.crewFree(crew, day, L.dur, L)) return toast(crewOf(crew).name + ' is already booked ' + fWL(day) + '. Pick another day or crew.');
          CC.placeAt(L, crew, day); L.sched = Math.min(L.sched, 0); if (L.stall) L.stall.until = Math.min(L.stall.until, 0); CC.derive(L);
          L.notes.unshift({ t: `Build scheduled for ${fDay(L.bs)} with ${crewOf(crew).name}.` }); toast(`Build scheduled for ${fWL(day)}, ${fD(day)} with ${crewOf(crew).name}. A reminder will be drafted for approval the day before.`);
        } else if (L.st[0] === 'Lead' || L.st[0] === 'Prospect') {
          if (L.st[0] === 'Lead') { if (L.resp == null) { L.resp = hoursWaiting(L) * 60; L.touch0 = 0; } L.apptSet = 0; L.apptDate = day; L.apptRun = day; L.dead = null; L.st = CC.stage(L); }
          L.lastTouch = 0; L.notes.unshift({ t: `Inspection scheduled for ${fDay(day)} with ${L.rep.name}.` }); toast(`Inspection scheduled for ${fWL(day)}, ${fD(day)} with ${L.rep.name}.`);
        } else { L.notes.unshift({ t: `Service crew visit scheduled for ${fDay(day)}.` }); toast(`Service crew visit scheduled for ${fWL(day)}, ${fD(day)}.`); }
      }
      S.qa = null; bump(); return render();
    }
  });
  document.addEventListener('submit', e => { e.preventDefault(); const v = $('#ask-input').value.trim(); if (!v) return; const hit = freeAsk(v); S.ask = hit ? { tab: hit.tab, i: hit.i } : { miss: true, text: v }; render(); });
  document.addEventListener('input', e => { if (e.target.id === 'hist') $('#hist-res').innerHTML = searchHTML(e.target.value); });
  document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (S.job) S.job = null; else if (S.appr) S.appr = false; else if (S.sheet) S.sheet = null; else if (S.menu) { S.menu = null; return render(); } drawOverlays(); });
  addEventListener('hashchange', () => { const t = location.hash.slice(1); if (VIEWS[t] && t !== S.tab) go(t); });

  // ---------- start ----------
  function start(saved) {
    saved = saved || {};
    const t = location.hash.slice(1);
    S.tab = VIEWS[t] ? t : VIEWS[saved.tab] ? saved.tab : 'today';
    if (RANGES.some(r => r.k === saved.range)) S.range = saved.range;
    let th = saved.theme; try { th = th || localStorage.getItem('cc-theme'); } catch (e) { /* storage can be unavailable */ }
    setTheme(th === 'light' ? 'light' : 'dark', false);
    new MutationObserver(() => { const t = document.documentElement.getAttribute('data-theme'); if ((t === 'light' || t === 'dark') && t !== S.theme) setTheme(t, false); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    seedApprovals(); render();
  }
  start({});


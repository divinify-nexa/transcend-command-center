'use strict';
/* Command Center prototype, part 2 of 3 */
  function freeAsk(text) {
    const words = text.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w.length > 2 && !['the', 'are', 'who', 'what', 'which', 'how', 'our', 'and', 'for', 'with', 'did', 'does', 'this', 'that', 'any', 'have', 'has', 'not', 'from', 'out', 'now'].includes(w));
    const all = QS(); let best = null;
    Object.keys(all).forEach(tab => all[tab].forEach((q, i) => { const t = q[0].toLowerCase(); const sc = words.filter(w => t.includes(w.replace(/s$/, ''))).length + (tab === S.tab ? .5 : 0); if (!best || sc > best.sc) best = { tab, i, sc }; }));
    return best && best.sc >= 1.5 ? best : null;
  }

  // ---------- shared pieces ----------
  const card = (title, body, right, cls) => `<section class="card ${cls || ''}">${title ? `<div class="ch"><h3>${title}</h3>${right ? `<span class="rt">${right}</span>` : ''}</div>` : ''}${body}</section>`;
  const kpi = (label, big, sub) => `<section class="card"><div class="kl">${label}</div><div class="kv">${big}</div><div class="ks">${sub || ''}</div></section>`;
  function dl(c, p, goodUp, unit) { if (!p) return ''; const d = (c - p) / p; if (Math.abs(d) < .005) return 'Flat vs prior period'; const up = d > 0; return `<span class="${up === (goodUp !== false) ? 'up' : 'dn'}">${up ? '▲' : '▼'} ${Math.abs(Math.round(d * 100))}%</span> vs prior ${unit || 'period'}`; }
  function dlP(c, p) { const d = Math.round((c - p) * 100); return d ? `<span class="${d > 0 ? 'up' : 'dn'}">${d > 0 ? '▲' : '▼'} ${Math.abs(d)} pts</span> vs prior period` : 'Flat vs prior period'; }
  const stPill = L => `<span class="pill ${L.st[0] === 'Dead' ? '' : 'a'}">${L.st[0] === 'Dead' ? 'Lost' : L.st[0]}</span> <span class="sub">${esc(L.st[1] || '')}</span>`;
  const hbars = rows => { const mx = Math.max(1, ...rows.map(r => r.v)); return rows.map(r => `<div class="hb"><span class="lab">${r.label}</span><span class="trk" title="${esc(r.tip || '')}"><i style="width:${(r.v / mx) * 100}%"></i></span><span class="v">${r.text}</span></div>`).join(''); };
  const mini = (items, cols, empty) => (items.length ? `<div class="tw"><table class="click"><thead><tr>${cols.map(c => `<th class="${c.r ? 'r' : ''}">${c.h}</th>`).join('')}</tr></thead><tbody>${items.map(L => `<tr data-job="${(L.L || L).id}">${cols.map(c => `<td class="${c.r ? 'r' : ''} ${c.s ? 's' : ''} ${c.n ? 'nw' : ''}">${c.f(L)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : `<p class="empty">${empty || 'Nothing here right now.'}</p>`);
  const cName = { h: 'Customer', f: L => `<b style="font-weight:500">${esc(L.name)}</b><div class="sub">${esc(L.addr)}, ${L.city}</div>` };
  const wxIcon = w => (w.rain >= 60 ? '<svg viewBox="0 0 24 24"><path d="M7 15a4 4 0 010-8 5 5 0 019.6 1.200A3.500 3.500 0 0116.500 15H7zM9 18v2M13 18v3M17 18v2"/></svg>' : w.rain >= 30 ? '<svg viewBox="0 0 24 24"><path d="M7 17a4 4 0 010-8 5 5 0 019.6 1.200A3.500 3.500 0 0116.500 17H7z"/></svg>' : '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600l1.400 1.400M17 17l1.400 1.400M5.600 18.400L7 17M17 7l1.400-1.400"/></svg>');

  function apHTML(a) {
    return `<div class="ap"><div class="hd"><span class="pill a">${KIND[a.kind]}</span><b>${a.kind === 'task' ? 'For ' + esc(a.to) : 'To ' + esc(a.to)}</b>${a.edited ? '<span class="pill">Edited</span>' : ''}<button class="jl sub" data-job="${a.L.id}" style="margin-left:auto">${a.kind === 'task' ? esc(a.L.name) : esc(a.L.addr)}</button></div>
    <div class="why">${a.why}</div>
    ${a.editing ? `<textarea id="ed-${a.id}" aria-label="Edit draft">${esc(a.body)}</textarea><div class="ft"><button class="btn pri" data-act="ap-save" data-id="${a.id}">Save changes</button><button class="btn ghost" data-act="ap-cancel" data-id="${a.id}">Cancel</button></div>`
      : `<div class="msg">${esc(a.body)}</div><div class="ft"><button class="btn pri" data-act="ap-ok" data-id="${a.id}">Approve</button><button class="btn" data-act="ap-edit" data-id="${a.id}">Edit</button><button class="btn ghost" data-act="ap-no" data-id="${a.id}">Dismiss</button><span class="when">${a.when}</span></div>`}</div>`;
  }
  const RULE = `<div class="rule"><svg viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 4.500-3.200 8-8 9-4.800-1-8-4.500-8-9V6l8-3zM9 12l2 2 4-4"/></svg><span>Nothing reaches a customer without a person approving it. Invoices and review requests are never sent automatically. Build reminders go out the day before.</span></div>`;

  // ---------- TODAY ----------
  function vToday() {
    const s = snap(), lw = isOff(-1) ? -2 : -1, y = met(lw, lw), yl = lw === -1 ? 'Yesterday' : 'On Saturday';
    const ib = s.builds0.filter(L => L.kind !== 'Repair'), wet = s.wet[0], p = pending();
    const brief = `${yl} the team ran ${num(pl(y.run.length, 'appointment'), y.run, 'Appointments run ' + yl.toLowerCase(), COL.appt)}, signed ${num(pl(y.sold.length, 'contract'), y.sold, 'Contracts signed ' + yl.toLowerCase(), COL.sold)} worth ${num($$(y.soldV), y.sold, 'Contracts signed ' + yl.toLowerCase(), COL.sold)} and collected ${num($$(y.colV), y.col, 'Payments received ' + yl.toLowerCase())}.
      Today there ${isAre(ib.length)} ${num(pl(ib.length, 'build'), ib, "Today's builds", COL.build)} on the schedule and ${num(pl(s.appts0.length, 'appointment'), uniq(s.appts0.map(a => a.L)), "Today's appointments")}.
      ${num(pl(s.untouched.length, 'new lead'), s.untouched, 'Leads untouched for 48+ hours', COL.wait)} ${s.untouched.length === 1 ? 'has' : 'have'} waited more than 48 hours for a first call, ${num(pl(s.stalled.length, 'job'), s.stalled, 'Stalled jobs', COL.stall)} ${isAre(s.stalled.length)} stalled and ${num($k(sum(s.insOver, insPend)), s.insOver, 'Insurance checks more than 30 days out', COL.ins)} in insurance checks is more than 30 days out.
      ${wet && s.atRisk.length ? `Rain is likely ${fWL(wet.d)}, which puts ${num(pl(s.atRisk.length, 'build'), s.atRisk, 'Builds on a high-rain day', COL.build)} at risk.` : ''}`;
    const al = [
      ['bad', 'New leads untouched for 48+ hours', 'Nobody has called yet', s.untouched, 'Leads untouched for 48+ hours', COL.wait, s.untouched.length],
      ['bad', 'Jobs stalled', $k(sum(s.stalled, L => L.value)) + ' in signed work waiting on something', s.stalled, 'Stalled jobs', COL.stall, s.stalled.length],
      ['bad', 'Insurance checks more than 30 days out', $k(sum(s.insOver, insPend)) + ' outstanding', s.insOver, 'Insurance checks more than 30 days out', COL.ins, s.insOver.length],
      ['warn', 'Invoices past due', $k(sum(s.pastDue, bal)) + ' older than 30 days', s.pastDue, 'Invoices past due', COL.bal, s.pastDue.length],
      ['warn', 'Follow-ups overdue', 'Leads and prospects with no contact in 7+ days', s.fu, 'No contact in 7+ days', COL.touch, s.fu.length],
      ['warn', 'Deposits not received', $k(sum(s.depDue, L => L.depAmt)) + ' due on signed contracts', s.depDue, 'Deposits due', COL.dep, s.depDue.length],
      ['warn', 'Callbacks open more than a week', 'Homeowners waiting on a fix', uniq(s.tixOpen.filter(t => t.opened <= -7).map(t => t.L)), 'Callbacks open 7+ days', COL.tix, s.tixOpen.filter(t => t.opened <= -7).length]
    ].filter(a => a[6] > 0);
    return `
    <section class="brief"><p class="t">${brief}</p><p class="hint">Click any number to see the leads or jobs behind it.</p></section>
    <div class="g g21">
      ${card('Needs attention', `<div class="rows">${al.map(a => `<div class="row"><span class="sev ${a[0]}"></span><div class="grow"><div class="t1">${a[1]}</div><div class="t2">${a[2]}</div></div><div class="big">${num(a[6], a[3], a[4], a[5])}</div></div>`).join('')}</div>`)}
      ${card('Waiting for your approval', `${p.slice(0, 2).map(apHTML).join('') || '<p class="empty">All caught up.</p>'}<div style="margin-top:12px;display:flex;justify-content:space-between;align-items:center;gap:10px"><span class="sub">${pl(p.length, 'draft')} waiting</span><button class="btn" data-act="appr">See all approvals</button></div>`)}
    </div>
    <div class="g g2">
      ${card("Today's builds", mini(s.builds0, [{ h: 'Crew', f: L => crewOf(L.crew).name }, cName, { h: 'Work', f: L => (L.kind === 'Repair' ? 'Repair' : L.squares + ' squares, tear-off' + (L.dur > 1 ? ', day ' + (1 - L.bs) + ' of ' + L.dur : '')), s: 1 }, { h: 'Status', f: () => '<span class="pill a">In progress</span>' }], 'No builds on the schedule today.'), pl(sum(ib, L => L.squares), 'square') + ' on the roof')}
      ${card("Today's appointments", mini(s.appts0, [{ h: 'Time', f: a => fT(a.t), n: 1 }, { h: 'Customer', f: a => `<b style="font-weight:500">${esc(a.L.name)}</b><div class="sub">${a.L.city}</div>` }, { h: 'What', f: a => a.what, s: 1 }, { h: 'Who', f: a => a.who, s: 1 }, { h: '', f: a => (a.miss ? '<span class="pill w">No-show</span>' : a.done ? '<span class="pill o">Done</span>' : '<span class="pill">Upcoming</span>') }], 'No appointments today.'))}
    </div>
    ${card('Weather for scheduled builds', `<div class="wx">${WX.slice(0, 7).map(w => { const b = s.stage.Approved.filter(L => L.kind !== 'Repair' && L.bs <= w.d && L.be >= w.d); return `<div class="d ${w.risk === 'High' ? 'high' : w.risk ? 'watch' : ''}"><div class="dn2">${w.d === 0 ? 'Today' : fW(w.d) + ' ' + dateOf(w.d).getDate()}</div>${wxIcon(w)}<div class="tp">${w.hi}° <span class="mu" style="font-weight:400">${w.lo}°</span></div><div class="rn">Rain ${w.rain}% · gusts ${w.wind}</div><div class="bl">${isOff(w.d) ? '<span class="di">No builds</span>' : num(pl(b.length, 'build'), b, 'Builds on ' + fDay(w.d), COL.build)}${w.risk === 'High' && b.length ? '<div class="dn" style="font-weight:600">High risk</div>' : w.risk && b.length ? '<div class="wn">Watch</div>' : ''}</div></div>`; }).join('')}</div>
      <p class="sub" style="margin-top:12px">${WX.slice(0, 7).some(w => w.lo < 40) ? 'Mornings below 40° this week: plan for shingles to be hand-sealed. ' : ''}${LEADS.some(L => L.storm) ? `Hail was reported in north Cumming ${ago(-20)}. ${num(pl(LEADS.filter(L => L.storm).length, 'lead'), LEADS.filter(L => L.storm), 'Leads from the Cumming hail storm', COL.came)} have come from canvassing that area since.` : ''}</p>`, 'Sample forecast, next 7 days')}`;
  }

  // ---------- SALES ----------
  const SUBS = { Lead: ['New, not contacted', 'Contacted', 'Inspection scheduled', 'No-show, reschedule'], Prospect: ['Inspection completed', 'Inspection rescheduled', 'Estimate sent', 'Claim filed', 'Adjuster meeting', 'Claim approved, contract pending', 'Claim denied, retail option'], Approved: ['Contract signed', 'Materials ordered', 'Build scheduled', 'In progress'], Completed: ['Final inspection', 'Ready to invoice'], Invoiced: ['Invoice sent', 'Awaiting insurance check', 'Past due'], Closed: ['Paid in full', 'Warranty registered'] };
  function vSales() {
    const s = snap(), m = cur(), p = prev(), r = rng(), g = goalFor(r), share = m.soldV / g;
    const fast = m.resp.filter(L => L.resp <= 15);
    const stages = ['Lead', 'Prospect', 'Approved', 'Completed', 'Invoiced', 'Closed'].map(k => ({ k, items: k === 'Closed' ? m.closed : s.stage[k] }));
    const mx = Math.max(1, ...stages.map(x => sum(x.items, L => L.value)));
    const pipe = stages.map(x => {
      const it = x.items, t = x.k + (x.k === 'Closed' ? ', ' + low() : ', right now');
      return `<div class="st"><b>${x.k}${x.k === 'Closed' ? '<div class="sub" style="font-weight:400">' + rng().label + '</div>' : ''}</b><span class="cnt">${num(it.length, it, t)}</span><span class="usd">${num($k(sum(it, L => L.value)), it, t)}</span><span class="trk" title="${x.k}: ${$$(sum(it, L => L.value))}"><i style="width:${(sum(it, L => L.value) / mx) * 100}%"></i></span></div>
      <div class="subs">${SUBS[x.k].map(sb => { const si = it.filter(L => L.st[1] === sb); return si.length ? `<span>${num(si.length, si, x.k + ': ' + sb)}${sb}</span>` : ''; }).join('')}</div>`;
    }).join('');
    const src = SRC.map(x => { const it = m.leads.filter(L => L.src === x.k); return { label: x.k, v: it.length, text: `${num(it.length, it, x.k + ' leads, ' + low(), COL.came)} <span class="mu">· ${pc(it.length, m.leads.length)}</span>`, tip: x.k + ': ' + it.length + ' leads' }; }).sort((a, b) => b.v - a.v);
    const cw = closeWin(), lb = REPS.map(rp => { const sd = m.sold.filter(L => L.rep === rp), rn = m.run.filter(L => L.rep === rp), rs = m.resp.filter(L => L.rep === rp), cr = cw.run.filter(L => L.rep === rp), cs = cw.sold.filter(L => L.rep === rp); return { rp, sd, rn, cr, cs, v: sum(sd, L => L.value), rs: med(rs.map(L => L.resp)), rsI: rs }; }).sort((a, b) => b.v - a.v);
    const lmx = Math.max(1, lb[0].v);
    const ins = ['Claim filed', 'Adjuster meeting', 'Approved', 'Supplement pending'].map(k => ({ k, it: LEADS.filter(L => insBucket(L) === k) }));
    return `
    <div class="g g4">
      ${kpi('Sold, ' + low(), num($k(m.soldV), m.sold, 'Contracts signed, ' + low(), COL.sold), `<div class="prog" title="${Math.round(share * 100)}% of goal"><i style="width:${Math.min(100, share * 100)}%"></i></div>${Math.round(share * 100)}% of the ${$k(g)} goal${r.k === 'mo' ? '' : ' for this period'}<br>${dl(m.soldV, p.soldV)}`)}
      ${kpi('Close rate', num(Math.round(m.close * 100) + '%', m.sold, 'Contracts signed, ' + low(), COL.sold), `${m.sold.length} signed from ${num(m.run.length, m.run, 'Appointments run, ' + low(), COL.appt)} appointments run<br>${dlP(m.close, p.close)}`)}
      ${kpi('Average contract', num($$(m.avgC), m.sold, 'Contracts signed, ' + low(), COL.sold), `${num(pl(m.sold.length, 'contract'), m.sold, 'Contracts signed, ' + low(), COL.sold)}<br>${dl(m.avgC, p.avgC)}`)}
      ${kpi('Lead response time', num(fMin(m.respMed), m.resp.slice().sort((a, b) => b.resp - a.resp), 'Response times, slowest first', COL.resp), `Half of new leads get a call this fast · ${pc(fast.length, m.resp.length)} within 15 min`)}
    </div>
    <div class="g g21">
      ${card('Pipeline by stage', `<div class="pipe">${pipe}</div>`, `${num(s.open.length, s.open, 'Open pipeline, right now')} open · ${$k(sum(s.open, L => L.value))} · right now`)}
      <div class="g" style="align-content:start">
        ${card('Appointments and inspections', `<div class="g g3" style="gap:10px"><div><div class="kl">Set</div><div class="kv sm">${num(m.set.length, m.set, 'Appointments set, ' + low(), COL.appt)}</div></div><div><div class="kl">Run</div><div class="kv sm">${num(m.run.length, m.run, 'Appointments run, ' + low(), COL.appt)}</div></div><div><div class="kl">Inspections</div><div class="kv sm">${num(m.insp.length, m.insp, 'Inspections completed, ' + low(), COL.appt)}</div></div></div><p class="sub" style="margin-top:6px">${pc(m.run.length, m.set.length)} of appointments set were run<br>${dl(m.run.length, p.run.length)}</p>`, rng().label)}
        ${card('Leads by source', hbars(src), `${num(m.leads.length, m.leads, 'All leads, ' + low(), COL.src)} leads`)}
      </div>
    </div>
    ${card('Insurance tracker', `<div class="g g4" style="gap:12px">${ins.map(x => `<div class="tile"><div class="kl">${x.k}</div><div class="kv">${num(x.it.length, x.it, 'Insurance: ' + x.k, COL.insS)}</div><div class="ks">${$k(sum(x.it, L => (x.k === 'Supplement pending' ? L.claim.supp.amt : L.value)))}${x.k === 'Supplement pending' ? ' in supplements' : ''}</div><div class="rows" style="margin-top:10px">${x.it.slice().sort((a, b) => a.claim.filed - b.claim.filed).slice(0, 3).map(L => `<div class="row" style="padding:7px 0"><div class="grow"><div class="t1">${jl(L)}</div><div class="t2">${L.claim.carrier}${x.k === 'Adjuster meeting' && L.claim.adj >= 0 ? ' · meeting ' + fDayL(L.claim.adj) : x.k === 'Supplement pending' ? ' · ' + dAgo(L.claim.supp.start) + ' with carrier' : ' · filed ' + ago(L.claim.filed)}</div></div></div>`).join('')}</div></div>`).join('')}</div>`, 'Right now')}
    ${card('Rep leaderboard', `<div class="tw"><table><thead><tr><th>#</th><th>Rep</th><th style="width:26%"></th><th class="r">Sold</th><th class="r">Contracts</th><th class="r">Appointments run</th><th class="r">Close rate${r.a > -89 ? ', 90 days' : ''}</th><th class="r">Response time</th></tr></thead><tbody>${lb.map((x, i) => `<tr><td class="s">${i + 1}</td><td><b style="font-weight:500">${x.rp.name}</b></td><td><span class="hb" style="display:block;padding:0"><span class="trk" style="display:block" title="${x.rp.name}: ${$$(x.v)}"><i style="width:${(x.v / lmx) * 100}%"></i></span></span></td><td class="r">${num($k(x.v), x.sd, x.rp.name + ', contracts signed', COL.sold)}</td><td class="r">${x.sd.length}</td><td class="r">${num(x.rn.length, x.rn, x.rp.name + ', appointments run', COL.appt)}</td><td class="r">${x.cr.length ? pc(x.cs.length, x.cr.length) : '<span class="di">n/a</span>'}</td><td class="r">${x.rsI.length ? num(fMin(x.rs), x.rsI, x.rp.name + ', response times', COL.resp) : '<span class="di">n/a</span>'}</td></tr>`).join('')}</tbody></table></div>`, rng().label + ' · total ' + $k(sum(lb, x => x.v)))}`;
  }

  // ---------- PRODUCTION ----------
  function vProduction() {
    const s = snap(), m = cur(), p = prev();
    const sts = [['Approved', 'Contract signed'], ['Approved', 'Materials ordered'], ['Approved', 'Build scheduled'], ['Approved', 'In progress'], ['Completed', 'Final inspection'], ['Completed', 'Ready to invoice']];
    const days = []; for (let d = 0; days.length < 10; d++) if (!isOff(d)) days.push(d);
    const calRow = c => `<div class="cn">${c.name}<span>${c.svc ? 'Repairs and callbacks' : c.size + ' on the crew'}</span></div>` + days.map(d => {
      const jobs = s.stage.Approved.filter(L => L.crew === c.id && L.bs <= d && L.be >= d);
      const vis = c.svc ? s.tixOpen.filter(t => t.visit === d) : [];
      const w = WX[d];
      return `<div class="cell">${jobs.map(L => `<button class="jb ${h(L.sched) ? '' : 'tent'} ${c.svc ? 'svc' : ''} ${w && w.risk === 'High' && !c.svc ? 'risk' : ''}" data-job="${L.id}" title="${esc(L.name)}, ${esc(L.addr)}"><b>${esc(L.addr.replace(/^\d+ /, ''))}</b><span>${L.kind === 'Repair' ? 'Repair' : L.squares + ' sq'}${h(L.sched) ? '' : ' · penciled in'}</span></button>`).join('')}${vis.map(t => `<button class="jb svc" data-job="${t.L.id}" title="${esc(t.issue)}"><b>${esc(t.L.addr.replace(/^\d+ /, ''))}</b><span>Callback</span></button>`).join('')}</div>`;
    }).join('');
    return `
    <div class="g g6">${sts.map(x => { const it = s.stage[x[0]].filter(L => L.st[1] === x[1]); return `<div class="tile"><div class="kl">${x[1]}</div><div class="kv">${num(it.length, it, x[1], COL.build)}</div><div class="ks">${sum(it, L => (L.kind === 'Repair' ? 0 : L.squares))} squares · ${$k(sum(it, L => L.value))}</div></div>`; }).join('')}</div>
    <p class="sub" style="margin-top:-6px">${num(s.prod.length, s.prod, 'All jobs in production', COL.build)} jobs in production. That is the ${s.stage.Approved.length} Approved and ${s.stage.Completed.length} Completed jobs on the Sales pipeline.</p>
    <div class="g g4">
      ${kpi('Contract to build', num(m.c2b.toFixed(1) + ' days', m.built, 'Builds started, ' + low(), COL.c2b), `${pl(m.built.length, 'build')} started ${low()}<br>${dl(m.c2b, p.c2b, false)}`)}
      ${kpi('Builds completed', num(m.done.length, m.done, 'Builds completed, ' + low(), COL.done), `${sum(m.done, L => (L.kind === 'Repair' ? 0 : L.squares)).toLocaleString('en-US')} squares installed<br>${dl(m.done.length, p.done.length)}`)}
      ${kpi('Permits pending', num(s.permits.length, s.permits, 'Permits pending', COL.permit), s.permits.length ? 'Oldest applied ' + ago(Math.min(...s.permits.map(L => L.permit.applied))) : 'None waiting on a city')}
      ${kpi('Deliveries, next 5 days', num(s.deliv.length, s.deliv, 'Material deliveries, next 5 days', COL.del), s.deliv.filter(L => !L.delOk).length ? `<span class="wn">${pl(s.deliv.filter(L => !L.delOk).length, 'delivery', 'deliveries')} not confirmed</span>` : 'All confirmed by the supplier')}
    </div>
    ${card('Build calendar by crew', `<div class="tw"><div class="cal" style="grid-template-columns:124px repeat(${days.length},minmax(0,1fr))"><div></div>${days.map(d => { const w = WX[d]; return `<div class="hd ${d === 0 ? 'today' : ''}"><b>${d === 0 ? 'Today' : fW(d) + ' ' + dateOf(d).getDate()}</b>${w ? `<span class="${w.risk === 'High' ? 'rk' : ''}">Rain ${w.rain}%</span>` : ''}</div>`; }).join('')}${CREWS.map(calRow).join('')}</div></div>`, 'Next 10 working days · click a job to open it')}
    <div class="g g21">
      ${card('Stalled jobs and what each is waiting on', mini(s.stalled, [cName, { h: 'Waiting on', f: L => `<span class="pill w">${L.stall.why}</span><div class="sub" style="margin-top:4px;white-space:normal">${L.stall.detail}</div>` }, { h: 'Days', f: L => -L.stall.since, r: 1 }, { h: 'Next step', f: L => `${L.stall.next}<div class="sub">${L.stall.owner}</div>`, s: 1 }], 'Nothing is stalled right now.'), num(pl(s.stalled.length, 'job'), s.stalled, 'Stalled jobs', COL.stall) + ' · ' + $k(sum(s.stalled, L => L.value)))}
      <div class="g" style="align-content:start">
        ${card('Material deliveries', mini(s.deliv.slice(0, 6), [{ h: 'When', f: L => fDay(L.del), n: 1 }, { h: 'Job', f: L => `<b style="font-weight:500">${esc(L.addr)}</b><div class="sub">${L.supplier} · ${L.shingle}</div>` }, { h: '', f: L => (L.delOk ? '<span class="pill o">Confirmed</span>' : '<span class="pill w">Not confirmed</span>') }], 'No deliveries in the next 5 days.'))}
        ${card('Permits pending', mini(s.permits, [{ h: 'City', f: L => L.city }, { h: 'Job', f: L => esc(L.addr) }, { h: 'Waiting', f: L => dAgo(L.permit.applied), r: 1 }], 'No permits pending.'))}
      </div>
    </div>`;
  }

  // ---------- MONEY ----------
  function vMoney() {
    const s = snap(), m = cur(), p = prev(), r = rng(), len = -r.a + 1;
    const nb = len <= 7 ? len : len <= 31 ? 5 : len <= 90 ? 13 : 12, sz = len / nb, bk = [];
    for (let i = 0; i < nb; i++) { const a = r.a + Math.floor(i * sz), b = r.a + Math.floor((i + 1) * sz) - 1, x = met(a, b); bk.push({ a, inv: x.invV, col: x.colV, x }); }
    const mx = Math.max(1, ...bk.map(b => Math.max(b.inv, b.col)));
    const amx = Math.max(1, ...s.aging.map(a => sum(a.items, bal)));
    const lowM = m.done.slice().sort((a, b) => a.m - b.m);
    const cm = byRep(s.comm, it => sum(it, L => L.value * L.comRate)).filter(x => x.v).sort((a, b) => b.v - a.v);
    const rti = s.stage.Completed.filter(L => L.st[1] === 'Ready to invoice');
    return `
    <div class="g g4">
      ${kpi('Invoiced, ' + low(), num($k(m.invV), m.inv, 'Jobs invoiced, ' + low()), `${pl(m.inv.length, 'job')}<br>${dl(m.invV, p.invV)}`)}
      ${kpi('Collected, ' + low(), num($k(m.colV), m.col, 'Payments received, ' + low(), COL.col()), `${pc(m.colV, m.invV)} of what was invoiced<br>${dl(m.colV, p.colV)}`)}
      ${kpi('Outstanding', num($k(s.out), s.stage.Invoiced, 'Outstanding balances', COL.bal), `${pl(s.stage.Invoiced.length, 'invoiced job')} · right now${rti.length ? ' · ' + num(pl(rti.length, 'job'), rti, 'Ready to invoice') + ' ready to invoice' : ''}`)}
      ${kpi('Average margin', num(Math.round(m.margin * 100) + '%', lowM, 'Margin per job, lowest first', COL.margin), `${pl(m.done.length, 'job')} completed ${low()}<br>${dlP(m.margin, p.margin)}`)}
    </div>
    <div class="g g21">
      ${card('Invoiced vs collected', `<div class="cols">${bk.map(b => `<div class="c"><div class="pair"><i class="a" style="height:${(b.inv / mx) * 100}%" title="Invoiced ${$$(b.inv)}"></i><i class="b" style="height:${(b.col / mx) * 100}%" title="Collected ${$$(b.col)}"></i></div><div class="xl">${fD(b.a)}</div></div>`).join('')}</div><p class="sub" style="margin-top:10px">Tallest bar is ${$k(mx)}. Hover a bar for its amount.</p>`, `<span class="lg"><span><i class="k1"></i>Invoiced</span><span><i class="k2"></i>Collected</span></span>`)}
      ${card('Outstanding balances by age', s.aging.map(a => `<div class="hb"><span class="lab">${a.label}</span><span class="trk" title="${a.label}: ${$$(sum(a.items, bal))}"><i style="width:${(sum(a.items, bal) / amx) * 100}%"></i></span><span class="v">${num($k(sum(a.items, bal)), a.items, 'Balances, ' + a.label.toLowerCase(), COL.bal)} <span class="mu">· ${a.items.length}</span></span></div>`).join(''), 'Right now · total ' + $k(s.out))}
    </div>
    <div class="g g2">
      ${card('Deposits due', mini(s.depDue.slice(0, 6), [cName, { h: 'Signed', f: L => ago(L.sold), s: 1, n: 1 }, { h: 'Deposit', f: L => $$(L.depAmt), r: 1 }], 'No deposits outstanding.'), num(pl(s.depDue.length, 'job'), s.depDue, 'Deposits due', COL.dep) + ' · ' + $k(sum(s.depDue, L => L.depAmt)))}
      ${card('Insurance checks pending', mini(s.insPend.slice(0, 6), [cName, { h: 'Carrier', f: L => L.claim.carrier, s: 1 }, { h: 'Waiting', f: L => (insWait(L) > 30 ? `<span class="dn">${insWait(L)} days</span>` : insWait(L) + ' days'), r: 1 }, { h: 'Check', f: L => $$(insPend(L)), r: 1 }], 'No checks pending.'), num(pl(s.insPend.length, 'check'), s.insPend, 'Insurance checks pending', COL.ins) + ' · ' + $k(sum(s.insPend, insPend)))}
    </div>
    <div class="g g21">
      ${card('Margin per job', mini(lowM.slice(0, 8), [cName, { h: 'Crew', f: L => crewOf(L.crew).name, s: 1 }, { h: 'Contract', f: L => $$(L.value), r: 1 }, { h: 'Cost', f: L => $$(L.value * (1 - L.m)), r: 1 }, { h: 'Margin', f: L => (L.m < .25 ? `<span class="dn">${Math.round(L.m * 100)}%</span>` : Math.round(L.m * 100) + '%'), r: 1 }], 'No jobs completed in this date range.'), `Lowest first · ${num('all ' + m.done.length + ' jobs', lowM, 'Margin per job, lowest first', COL.margin)}`)}
      ${card('Commissions owed', cm.length ? hbars(cm.slice(0, 9).map(x => ({ label: x.r.name, v: x.v, text: num($$(x.v), x.items, x.r.name + ', commissions owed', COL.comm), tip: x.r.name + ': ' + $$(x.v) }))) : '<p class="empty">Nothing owed.</p>', num($$(sum(s.comm, L => L.value * L.comRate)), s.comm, 'Commissions owed', COL.comm) + ' on paid jobs')}
    </div>`;
  }

  // ---------- MARKETING ----------
  function vMarketing() {
    const m = cur(), p = prev(), r = rng(), len = -r.a + 1;
    const tot = REV_BASE.n + REV.length, rate = (REV_BASE.sum + sum(REV, x => x.stars)) / tot;
    const rows = SRC.map(x => { const ld = m.leads.filter(L => L.src === x.k), sd = m.sold.filter(L => L.src === x.k), sp = x.spend * len; return { k: x.k, ld, sd, sp, v: sum(sd, L => L.value) }; });
    const t0 = dateOf(0), ym = d => { const x = dateOf(d); return x.getFullYear() * 12 + x.getMonth(); }, nowYM = t0.getFullYear() * 12 + t0.getMonth();
    const mo = []; let cn = REV_BASE.n, cs = REV_BASE.sum; REV.filter(x => ym(x.d) < nowYM - 11).forEach(x => { cn++; cs += x.stars; });
    for (let i = 11; i >= 0; i--) { const it = REV.filter(x => ym(x.d) === nowYM - i); it.forEach(x => { cn++; cs += x.stars; }); mo.push({ lab: new Date(t0.getFullYear(), t0.getMonth() - i, 1).toLocaleDateString('en-US', { month: 'short' }), n: it.length, it, rate: cs / cn }); }
    const rmx = Math.max(1, ...mo.map(x => x.n)), lo = Math.min(...mo.map(x => x.rate)) - .01, hi = Math.max(...mo.map(x => x.rate)) + .01;
    const pts = mo.map((x, i) => [8 + (i * 284) / 11, 44 - ((x.rate - lo) / (hi - lo)) * 36]);
    const posts = POSTS.filter(x => x.d >= r.a).sort((a, b) => b.leads.length - a.leads.length || b.views - a.views).slice(0, 8);
    const storm = LEADS.filter(L => L.storm), stSold = storm.filter(L => h(L.sold));
    return `
    <div class="g g4">
      ${kpi('Leads, ' + low(), num(m.leads.length, m.leads, 'All leads, ' + low(), COL.src), dl(m.leads.length, p.leads.length))}
      ${kpi('Cost per lead', num($$(m.spend / Math.max(1, m.leads.length)), m.leads, 'All leads, ' + low(), COL.src), `${$k(m.spend)} marketing spend<br>${dl(m.spend / Math.max(1, m.leads.length), p.spend / Math.max(1, p.leads.length), false)}`)}
      ${kpi('Website form submissions', num(m.forms.length, m.forms, 'Website form submissions', COL.resp), `Answered in ${fMin(med(m.forms.filter(L => L.resp > 0).map(L => L.resp)))} at the median`)}
      ${kpi('Google rating', num(rate.toFixed(1), uniq(m.revs.map(x => x.L)), 'Reviews, ' + low(), COL.rev) + ' <span class="stars" style="font-size:18px">★</span>', `${tot} reviews · ${m.revs.length} new ${low()}`)}
    </div>
    ${card('Leads and cost per lead by source', `<div class="tw"><table><thead><tr><th>Source</th><th class="r">Leads</th><th class="r">Spend</th><th class="r">Cost per lead</th><th class="r">Contracts signed</th><th class="r">Sold</th><th class="r">Cost per sold job</th><th class="r">Sold per $1 spent</th></tr></thead><tbody>${rows.map(x => `<tr><td><b style="font-weight:500">${x.k}</b></td><td class="r">${num(x.ld.length, x.ld, x.k + ' leads, ' + low(), COL.came)}</td><td class="r">${$$(x.sp)}</td><td class="r">${x.ld.length ? $$(x.sp / x.ld.length) : 'n/a'}</td><td class="r">${num(x.sd.length, x.sd, x.k + ', contracts signed', COL.sold)}</td><td class="r">${$k(x.v)}</td><td class="r">${x.sd.length ? $$(x.sp / x.sd.length) : 'n/a'}</td><td class="r">${'$' + Math.round(x.v / x.sp)}</td></tr>`).join('')}<tr><td><b>Total</b></td><td class="r"><b>${m.leads.length}</b></td><td class="r"><b>${$$(m.spend)}</b></td><td class="r"><b>${$$(m.spend / Math.max(1, m.leads.length))}</b></td><td class="r"><b>${m.sold.length}</b></td><td class="r"><b>${$k(m.soldV)}</b></td><td class="r"><b>${m.sold.length ? $$(m.spend / m.sold.length) : 'n/a'}</b></td><td class="r"><b>${'$' + Math.round(m.soldV / m.spend)}</b></td></tr></tbody></table></div>`, rng().label)}
    <div class="g g2">
      ${card('Reviews and rating trend', `<div class="kl">Average rating, last 12 months</div><svg class="spark" viewBox="0 0 300 52" preserveAspectRatio="none" role="img" aria-label="Rating trend from ${mo[0].rate.toFixed(2)} to ${mo[11].rate.toFixed(2)}"><polyline points="${pts.map(q => q.join(',')).join(' ')}"/><circle cx="${pts[11][0]}" cy="${pts[11][1]}" r="3.500"/></svg><div style="display:flex;justify-content:space-between" class="sub"><span>${mo[0].rate.toFixed(2)} a year ago</span><span style="color:var(--text);font-weight:600">${mo[11].rate.toFixed(2)} now</span></div>
        <div class="kl" style="margin-top:16px">New reviews per month</div><div class="cols" style="height:92px">${mo.map(x => `<div class="c"><div class="y">${x.n}</div><i class="one" style="height:${(x.n / rmx) * 100}%" title="${x.lab}: ${x.n} reviews"></i><div class="xl">${x.lab}</div></div>`).join('')}</div>
        <div class="rows" style="margin-top:10px">${REV.slice(-3).reverse().map(x => `<div class="row"><div class="grow"><div class="t1" style="white-space:normal"><span class="stars">${'★'.repeat(x.stars)}</span> ${esc(x.txt)}</div><div class="t2">${jl(x.L)} · ${fD(x.d)}</div></div></div>`).join('')}</div>`, tot + ' reviews')}
      <div class="g" style="align-content:start">
        ${card('Social content performance', `<div class="tw"><table><thead><tr><th>Post</th><th class="r">Views</th><th class="r">Engaged</th><th class="r">Leads</th></tr></thead><tbody>${posts.map(x => `<tr><td><b style="font-weight:500">${esc(x.title)}</b><div class="sub">${x.plat} · ${fD(x.d)}</div></td><td class="r">${x.views.toLocaleString('en-US')}</td><td class="r">${x.eng.toFixed(1)}%</td><td class="r">${x.leads.length ? num(x.leads.length, x.leads, 'Leads after: ' + x.title, COL.came) : '<span class="di">0</span>'}</td></tr>`).join('')}</tbody></table></div>`, 'Monthly video and social · produced by Divinify')}
        ${storm.length ? card('Storm follow-up', `<p style="font-size:15px;line-height:1.6">Hail was reported in north Cumming ${ago(-20)}. Canvassing that area has produced ${num(pl(storm.length, 'lead'), storm, 'Leads from the Cumming hail storm', COL.came)} and ${num(pl(stSold.length, 'signed contract'), stSold, 'Cumming hail storm, contracts signed', COL.sold)} worth ${$k(sum(stSold, L => L.value))} so far.</p>`, 'From weather reports') : ''}
      </div>
    </div>`;
  }

  // ---------- SERVICE AND WARRANTY ----------
  const pastJobs = () => ALL.filter(L => h(L.sold));
  function searchHTML(q) {
    q = q.trim().toLowerCase();
    const res = q ? pastJobs().filter(L => (L.addr + ' ' + L.city + ' ' + L.name).toLowerCase().includes(q)).slice(0, 8) : uniq(TIX.filter(t => t.repeat).map(t => t.L)).slice(-4);
    if (!res.length) return '<p class="empty">No jobs at an address like that.</p>';
    return (q ? '' : '<p class="sub" style="margin:10px 0 2px">Try one of these addresses with more than one callback:</p>') + mini(res, [{ h: 'Address', f: L => `<b style="font-weight:500">${esc(L.addr)}</b><div class="sub">${L.city} · ${esc(L.name)}</div>` }, { h: 'Job', f: L => `${L.kind}, ${dateOf(L.done != null ? L.done : L.sold).getFullYear()}<div class="sub">${crewOf(L.crew).name}</div>` }, { h: 'Warranty', f: L => (L.kind === 'Repair' ? '<span class="di">n/a</span>' : L.war != null && h(L.war) ? '<span class="pill o">Registered</span>' : '<span class="pill w">Not registered</span>') }, { h: 'Callbacks', f: L => TIX.filter(t => t.L === L).length, r: 1 }]);
  }
  function vService() {
    const s = snap(), m = cur(), p = prev();
    const elig = m.closed.filter(L => L.kind !== 'Repair'), reg = elig.filter(L => h(L.war));
    const yr = TIX.filter(t => t.opened >= -364), g = {}; yr.forEach(t => (g[t.issue] = (g[t.issue] || []).concat(t)));
    const iss = Object.keys(g).map(k => ({ k, it: g[k] })).sort((a, b) => b.it.length - a.it.length);
    const rep = uniq(yr.filter(t => t.repeat).map(t => t.L)), top = iss[0], c3 = top.it.filter(t => t.L.crew === 'c3');
    return `
    <div class="g g4">
      ${kpi('Open callbacks', num(s.tixOpen.length, uniq(s.tixOpen.map(t => t.L)), 'Open callbacks', COL.tix), `${s.tixOpen.filter(t => t.opened <= -7).length} open more than a week · right now`)}
      ${kpi('Time to resolve', num(m.fixDays.toFixed(1) + ' days', uniq(m.tixFixed.map(t => t.L)), 'Callbacks resolved, ' + low(), COL.tix), `${pl(m.tixFixed.length, 'callback')} resolved ${low()}<br>${dl(m.fixDays, p.fixDays, false)}`)}
      ${kpi('Warranties registered', num(pc(reg.length, elig.length), elig.filter(L => !h(L.war)), 'Paid in full, warranty not registered yet', COL.paid), `${reg.length} of ${elig.length} roofs paid in full ${low()}`)}
      ${kpi('Repeat issues', num(rep.length, rep, 'Addresses with more than one callback, last 12 months', COL.tix), 'Addresses with more than one callback in 12 months')}
    </div>
    ${card('Job history by address', `<input class="search" id="hist" type="search" placeholder="Search any address, street, city or customer name" autocomplete="off" aria-label="Search job history"><div id="hist-res">${searchHTML('')}</div>`, pastJobs().length.toLocaleString('en-US') + ' past jobs since 2019')}
    <div class="g g21">
      ${card('Open callbacks', mini(s.tixOpen, [{ h: 'Opened', f: t => ago(t.opened), s: 1, n: 1 }, { h: 'Address', f: t => `<b style="font-weight:500">${esc(t.L.addr)}</b><div class="sub">${t.L.city} · built ${dateOf(t.L.done).getFullYear()} by ${crewOf(t.L.crew).name}</div>` }, { h: 'Issue', f: t => t.issue + `<div class="sub">${t.kind}</div>` }, { h: 'Status', f: t => (t.visit >= 0 ? `<span class="pill a">Visit ${fDayL(t.visit)}</span>` : t.opened <= -7 ? '<span class="pill b">Needs a second visit</span>' : '<span class="pill w">Waiting on parts</span>') }], 'No open callbacks.'), 'Right now')}
      ${card('Repeat issues', hbars(iss.slice(0, 6).map(x => ({ label: x.k, v: x.it.length, text: num(x.it.length, uniq(x.it.map(t => t.L)), x.k + ', last 12 months', COL.tix), tip: x.k + ': ' + x.it.length }))) + `<p class="sub" style="margin-top:12px;line-height:1.6">${top.k} is the most common callback. ${num(c3.length, uniq(c3.map(t => t.L)), top.k + ", Victor's crew builds", COL.tix)} of ${top.it.length} are on roofs built by Victor's crew.</p>`, 'Last 12 months · ' + yr.length + ' callbacks')}
    </div>`;
  }


// Small simulated demos, keyed by the `demo` field of a project in profile.js.
// Each takes the element to draw into and returns a cleanup function.
// Visible text goes through t() so it follows the page language; code samples stay as they are.
(() => {
const t = window.t;
window.DEMOS = {
  // A drone flies along warehouse shelves, reads each barcode and syncs the count to the ERP.
  drone(el) {
    const shelves = ['A-01', 'A-02', 'A-03', 'A-04', 'A-05', 'A-06', 'B-01', 'B-02', 'B-03', 'B-04', 'B-05', 'B-06']
      .map((loc, i) => ({ loc, sku: 48200 + i * 37, expected: 8 + (i * 5) % 9, counted: 8 + (i * 5) % 9 - (i === 4 ? 2 : 0) }));
    let timer;
    el.innerHTML = `<div class="demo-bar"><button class="run" data-act="fly">▶ ${t('Start flight')}</button><span class="muted">${t("The drone reads each shelf's barcode from its video feed and compares the count with the ERP.")}</span></div>
      <div class="shelves">${shelves.map(s => `<div class="shelf" data-loc="${s.loc}"><b>${s.loc}</b><i class="barcode"></i><span>SKU ${s.sku}</span></div>`).join('')}</div>
      <div class="log" data-log><div class="muted">${t('Waiting for take-off…')}</div></div>`;
    const log = el.querySelector('[data-log]');
    const fly = () => {
      clearInterval(timer); let i = 0; log.innerHTML = '';
      el.querySelectorAll('.shelf').forEach(x => x.className = 'shelf');
      timer = setInterval(() => {
        el.querySelectorAll('.shelf.scan').forEach(x => x.classList.remove('scan'));
        if (i === shelves.length) {
          clearInterval(timer);
          log.insertAdjacentHTML('beforeend', `<div><i>→</i>POST /erp/cycle-counts · 200 OK · ${t('{n} locations synced, 1 mismatch flagged').replace('{n}', shelves.length)}</div>`);
          return;
        }
        const s = shelves[i++], ok = s.counted === s.expected, cell = el.querySelector(`[data-loc="${s.loc}"]`);
        cell.classList.add('scan', ok ? 'ok' : 'bad');
        log.insertAdjacentHTML('beforeend', `<div><i class="${ok ? '' : 'warn'}">${ok ? '✓' : '!'}</i>${s.loc} · SKU ${s.sku} · ${t('counted')} ${s.counted}${ok ? '' : ` (${t('ERP expects')} ${s.expected})`}</div>`);
        log.scrollTop = log.scrollHeight;
      }, 420);
    };
    el.querySelector('[data-act]').onclick = fly;
    // Take off by itself the first time the demo is actually on screen
    const seen = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { seen.disconnect(); fly(); } }, { threshold: 0.4 });
    seen.observe(el);
    return () => { clearInterval(timer); seen.disconnect(); };
  },

  // Comments in one file link to a line in another; clicking jumps there. Styled like a code editor.
  linker(el) {
    const files = {
      'train.py': ['import yaml', '', '# thresholds live in [config.yaml:3]', 'cfg = yaml.safe_load(open("config.yaml"))', '', 'def keep(score):', '    return score >= cfg["min_score"]'],
      'config.yaml': ['# read by [train.py:6]', 'model: baseline', 'min_score: 0.72', 'max_rows: 25000'],
      'README.md': ['# Scoring', '', 'Entry point: [train.py:6]', 'Settings: [config.yaml:1]']
    };
    let open = 'train.py', flash = 0;
    const paint = l => l.replace(/[<>&]/g, '').replace(/\[([\w.]+):(\d+)\]/g, '<a data-f="$1" data-l="$2">$1:$2</a>').replace(/^(#.*)$/, '<i>$1</i>');
    const draw = () => {
      el.innerHTML = `<div class="ed">
        <div class="ed-side"><span>EXPLORER</span>${Object.keys(files).map(f => `<button class="${f === open ? 'on' : ''}" data-f="${f}">${f}</button>`).join('')}</div>
        <div class="ed-main">
          <div class="ed-tabs">${Object.keys(files).map(f => `<button class="${f === open ? 'on' : ''}" data-f="${f}">${f}</button>`).join('')}</div>
          <pre class="ed-code">${files[open].map((l, i) => `<span class="ln ${i + 1 === flash ? 'flash' : ''}">${paint(l) || ' '}</span>`).join('')}</pre>
          <div class="ed-status"><span>${flash ? t('Jumped to') + ' ' + open + ':' + flash : t('Click a highlighted reference')}</span><span>Comment Linker ✓</span></div>
        </div></div>`;
    };
    el.onclick = ev => { const x = ev.target.closest('[data-f]'); if (!x) return; open = x.dataset.f; flash = +x.dataset.l || 0; draw(); };
    draw();
    return () => { el.onclick = null; };
  },

  // LLM judge playground: three judges score a sample answer. All content is invented.
  judge(el) {
    const question = t('How do I reset my password?');
    const answers = [
      { label: t('Clear answer'), text: t('Open Settings, choose Security, then press "Reset password". We email you a link that works for 30 minutes.'), v: [1, 1, 1],
        why: [t('Gives the exact steps the user asked for.'), t('Neutral and friendly.'), t('Every detail matches the product guide.')] },
      { label: t('Vague answer'), text: t('You can usually find that somewhere in your account settings. Have a look around!'), v: [0, 1, 1],
        why: [t('Does not say where or how.'), t('Friendly enough.'), t('Nothing stated that could be wrong.')] },
      { label: t('Made-up answer'), text: t('Just call our 24/7 hotline and an agent will read your current password to you.'), v: [1, 1, 0],
        why: [t('It does offer a way forward.'), t('Polite.'), t('There is no hotline, and passwords are never read out.')] }
    ];
    const judges = [t('Answers the question'), t('Polite tone'), t('No made-up facts')];
    let pick = 0, shown = -1, timer;
    const draw = () => {
      const a = answers[pick];
      el.innerHTML = `<div class="jd"><div>
          <h4>${t('User question')}</h4><div class="jq"><p>${question}</p></div>
          <h4>${t('AI answer to evaluate')}</h4><div class="jtabs">${answers.map((x, i) => `<button class="${i === pick ? 'on' : ''}" data-a="${i}">${x.label}</button>`).join('')}</div>
          <div class="jq"><p>${a.text}</p></div>
          <button class="run" data-run>▶ ${t('Run 3 judges')}</button>
        </div><div>
          <h4>${t('Verdicts')}</h4>${judges.map((j, i) => `<div class="jrow"><span class="jv ${i <= shown ? (a.v[i] ? 'pass' : 'fail') : ''}">${i <= shown ? (a.v[i] ? '✓' : '✗') : ''}</span><div><b>${j}</b><span>${i <= shown ? a.why[i] : (shown === -1 ? t('Not run yet') : t('Judging…'))}</span></div></div>`).join('')}
          <div class="jcost">${shown === 2 ? `${a.v.reduce((s, x) => s + x, 0)}/3 ${t('passed')} · 1,248 tokens · $0.0021 · 2.4 s` : t('Tokens and cost are reported for every run.')}</div>
        </div></div>`;
    };
    el.onclick = ev => {
      const x = ev.target.closest('[data-a]');
      if (x) { clearInterval(timer); pick = +x.dataset.a; shown = -1; draw(); return; }
      if (ev.target.closest('[data-run]')) { clearInterval(timer); shown = -1; draw(); timer = setInterval(() => { shown++; draw(); if (shown === 2) clearInterval(timer); }, 600); }
    };
    draw();
    return () => { clearInterval(timer); el.onclick = null; };
  },

  // Asset Watch: search data products, see owner and health, read the triage agent's diagnosis. All content is invented.
  assets(el) {
    const rows = [
      { name: 'orders_daily', owner: t('Sales analytics'), tier: 1, fresh: '2 h', h: 'ok', lin: 'checkout_events → orders_daily → Sales dashboard' },
      { name: 'customer_profiles', owner: t('Customer data'), tier: 1, fresh: '31 h', h: 'bad', lin: 'signups → customer_profiles → recommendation model',
        diag: t("Freshness SLA missed (24 h). The upstream load finished 9 hours late, so today's run started outside its time window and timed out. No code change involved."), fix: t('Re-run after the upstream table lands; move the start time out of the peak window.'), ticket: 'TICKET-482' },
      { name: 'payments', owner: t('Finance'), tier: 2, fresh: '5 h', h: 'warn', lin: 'checkout_events → payments → Monthly revenue report',
        diag: t('Row count is 38% below the 30-day average. One of four source partitions arrived empty.'), fix: t('Backfill the empty partition, then rebuild yesterday.'), ticket: 'TICKET-479' },
      { name: 'newsletter_audience', owner: t('Marketing'), tier: 2, fresh: '1 h', h: 'ok', lin: 'customer_profiles → newsletter_audience → email tool' },
      { name: 'product_catalog', owner: t('Sales analytics'), tier: 3, fresh: '40 min', h: 'ok', lin: 'supplier feed → product_catalog → search and shop pages' }
    ];
    const label = { ok: t('Healthy'), warn: t('Degraded'), bad: t('Failing') };
    let q = '', sel = 1;
    const draw = () => {
      const list = rows.filter(r => (r.name + r.owner).toLowerCase().includes(q.toLowerCase())), r = rows[sel];
      el.innerHTML = `<div class="aw"><div>
          <input type="search" placeholder="${t('Search a data product or team…')}" value="${q.replace(/"/g, '')}">
          <table class="grid"><thead><tr><th>${t('Data product')}</th><th>${t('Owner')}</th><th>${t('Tier')}</th><th>${t('Health')}</th></tr></thead><tbody>
          ${list.map(x => `<tr class="${x === r ? 'on' : ''}" data-r="${rows.indexOf(x)}"><td><b>${x.name}</b></td><td>${x.owner}</td><td>${x.tier}</td><td><i class="hdot ${x.h}"></i>${label[x.h]}</td></tr>`).join('') || `<tr><td colspan="4">${t('No match')}</td></tr>`}</tbody></table>
        </div><div class="awd">
          <h4>${r.name}</h4><p>${t('Owned by {owner} · tier {tier} · updated {age} ago').replace('{owner}', r.owner).replace('{tier}', r.tier).replace('{age}', r.fresh)}</p>
          <div class="lin">${r.lin}</div>
          ${r.diag ? `<div class="triage"><b>${t('Triage agent')}</b><p>${r.diag}</p><p><b>${t('Suggested fix')}</b> ${r.fix}</p><p class="muted">${t('Ticket {id} updated · one ticket per failure, however often it repeats').replace('{id}', r.ticket)}</p></div>` : `<div class="triage"><i class="hdot ok"></i>${t('All checks passing: freshness, volume and data contract.')}</div>`}
        </div></div>`;
    };
    el.onclick = ev => { const x = ev.target.closest('[data-r]'); if (x) { sel = +x.dataset.r; draw(); } };
    el.oninput = ev => { q = ev.target.value; const pos = ev.target.selectionStart; draw(); const i = el.querySelector('input'); i.focus(); i.setSelectionRange(pos, pos); };
    draw();
    return () => { el.onclick = null; el.oninput = null; };
  }
};
})();

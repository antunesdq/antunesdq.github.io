(() => {
  const t = window.t;
  // Translate every text in the profile; names, ids and anything without a translation stay as they are
  const tr = v => typeof v === 'string' ? t(v) : Array.isArray(v) ? v.map(tr) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, tr(x)])) : v;
  const P = tr(window.PROFILE);
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const root = document.documentElement;
  root.classList.add('js');
  try { history.scrollRestoration = 'manual'; } catch (e) {} // the page decides where to start, from the link
  let cleanup = null;
  const wide = matchMedia('(min-width: 821px)');
  const state = { engine: 'bq', sql: 'whoami', skill: '', pipe: P.roles[0].id, projects: '0', models: '0' };

  const ENGINES = {
    bq: { label: 'BigQuery', compute: t('On-demand · EU'), ref: (s, t) => '`' + P.handle + '-portfolio.' + s + '.' + t + '`', month: c => `FORMAT_DATE('%b %Y', ${c})`, stat: 'bytes billed: 0 B' },
    dbx: { label: 'Databricks SQL', compute: t('Serverless warehouse · 2XS'), ref: (s, t) => `portfolio.${s}.${t}`, month: c => `date_format(${c}, 'MMM yyyy')`, stat: 'Photon · result cache' }
  };
  const STACK = { gcp: 'GCP', dbx: t('Databricks on AWS'), aws: 'AWS', power: t('Power Platform and AWS') };
  const ICON = {
    home: 'M2 7l6-5 6 5v7H2z', sql: 'M2 3h12v10H2zM2 6h12M6 6v7', dash: 'M3 14V8M7 14V3M11 14V6M15 14v-4',
    pipe: 'M3 4h.01M13 8h.01M3 12h.01M4 4c5 0 4 4 8 4M4 12c5 0 4-4 8-4',
    models: 'M8 2l5 3v6l-5 3-5-3V5zM8 8l5-3M8 8v6M8 8L3 5',
    resume: 'M4 2h6l3 3v9H4zM10 2v3h3M6 8h5M6 11h5', projects: 'M2 4h5l1 2h6v7H2zM6.5 8l3 1.7-3 1.7z',
    creds: 'M8 2a4 4 0 1 0 .01 0M5.5 9.5L4 14l4-2 4 2-1.5-4.5'
  };
  const icon = k => `<svg viewBox="0 0 16 16" class="ic"><path d="${ICON[k]}"/></svg>`;
  const VIEWS = [
    { id: 'home', label: t('Home') },
    { id: 'resume', label: t('Résumé') },
    { id: 'pipe', label: t('Pipelines'), title: t('Where I have worked'), hint: t('Every box is a job, in order. The colour shows the platform; dashed means upcoming. Click a box.') },
    { id: 'models', label: t('Models'), title: t('Platforms I built at work'), hint: t('Each row is a platform, listed like a model in a registry. Click a row.') },
    { id: 'projects', label: t('Projects'), title: t('Things you can try'), hint: t('Pick one and click around. The work platforms are simulations with invented data.') },
    { id: 'dash', label: t('Dashboards'), title: t('My career at a glance'), hint: t('Click any bar in the timeline to read about that job.') },
    { id: 'sql', label: t('SQL Editor'), title: t('Ask a question about me'), hint: t('Each file on the left is a question. Click one and the answer appears as a table. In the second one, change the skill.') }
  ];

  const DATE = new Intl.DateTimeFormat(window.I18N.locale, { month: 'short', year: 'numeric' });
  const fm = d => { const [y, m] = d.split('-'); return DATE.format(new Date(+y, m - 1, 1)); };
  const period = r => r.status === 'scheduled' ? `${t('from')} ${fm(r.start)}` : `${fm(r.start)} – ${r.end ? fm(r.end) : t('present')}`;
  const months = d => { const [y, m] = d.split('-').map(Number); return y * 12 + m - 1; };
  const chip = (s, cls = '') => `<span class="chip ${cls}">${esc(s)}</span>`;
  const stackChip = s => chip(STACK[s], 'st-' + s);
  const logo = s => s.icon ? `<img class="logo ${s.tone ? 'tone-' + s.tone : ''}" src="icons/${encodeURI(s.icon)}" alt="">` : `<span class="logo mono">${esc(s.name.replace(/[^A-Za-z ]/g, '').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase())}</span>`;
  const kpis = cls => `<div class="kpis ${cls}">${P.kpis.map(k => `<div class="kpi"><b>${esc(k.value)}</b><span>${esc(k.label)}</span></div>`).join('')}</div>`;

  const AREAS = () => [...new Set(P.skills.map(s => s.cat))].map(c => [c, P.skills.filter(s => s.cat === c).length]).sort((a, b) => b[1] - a[1]);

  // Skill evidence: every place a skill was used, across roles, platforms and projects
  const EVIDENCE = [
    ...[...P.roles].reverse().filter(r => r.uses).map(r => ({ uses: r.uses, row: [r.title, r.company, r.start.slice(0, 4) + (!r.end ? '–' + t('now') : r.end.slice(0, 4) === r.start.slice(0, 4) ? '' : '–' + r.end.slice(0, 4)), r.summary], go: 'pipe:' + r.id })),
    ...P.models.filter(m => m.uses).map((m, i) => ({ uses: m.uses, row: [m.plain, m.where, t('platform'), (m.desc.match(/^.+?(?:[.!?](?=\s|$)|[。！？])/) || [m.desc])[0]], go: 'models:' + i })),
    ...P.projects.filter(x => x.uses).map((x, i) => ({ uses: x.uses, row: [x.title, x.where || t('Personal project'), t('project'), x.desc], go: 'projects:' + i }))
  ];
  const BYNAME = Object.fromEntries(P.skills.map(s => [s.name, s]));
  const SKILLS = P.skills.map(s => [s.name, EVIDENCE.filter(e => e.uses.includes(s.name)).length]).filter(x => x[1]).sort((x, y) => y[1] - x[1]);
  state.skill = (SKILLS.find(x => x[0] === 'dbt') || SKILLS[0])[0];

  // ---------- saved queries ----------
  const QUERIES = [
    { id: 'whoami', file: 'who_am_i.sql', desc: t('Start here: the one-row summary'),
      sql: e => `-- ${t('Start here')}\nSELECT name, title, location, focus\nFROM ${e.ref('core', 'profile')}\nLIMIT 1;`,
      cols: ['name', 'title', 'location', 'focus'], rows: () => [[P.name, P.title, P.location, P.focus]] },
    { id: 'used', file: 'where_did_i_use.sql', desc: t('Pick a skill, see the proof'), param: true,
      sql: e => `-- ${t('Change the skill above and the query re-runs')}\nSELECT what, company, period, summary\nFROM ${e.ref('career', 'evidence')}\nWHERE skill = '${state.skill}'\nORDER BY started DESC;`,
      cols: ['what', 'where', 'when', 'summary'], rows: () => EVIDENCE.filter(e => e.uses.includes(state.skill)).map(e => e.row) },
    { id: 'wins', file: 'biggest_wins.sql', desc: t('What got faster because of my work'),
      sql: e => `SELECT platform, what, before, after\nFROM ${e.ref('work', 'impact')}\nORDER BY platform;`,
      cols: ['platform', 'what', 'before', 'after'], rows: () => P.models.flatMap(m => m.impact.map(i => [m.name, ...i])) },
    { id: 'faq', file: 'recruiter_faq.sql', desc: t('Roles, location, availability, permit'),
      sql: e => `SELECT question, answer\nFROM ${e.ref('core', 'faq')};`,
      cols: ['question', 'answer'], rows: () => P.faq.map(f => [f.q, f.a]) },
    { id: 'contact', file: 'contact.sql', desc: t('How to reach me'),
      sql: e => `SELECT channel, value\nFROM ${e.ref('core', 'contact')};`,
      cols: ['channel', 'value'], rows: () => P.links.map(l => [l.channel, l.value]) }
  ];

  const hl = sql => esc(sql).replace(/(--[^\n]*)|('[^']*')|(`[^`]*`)|\b(SELECT|FROM|WHERE|ORDER BY|GROUP BY|LIMIT|AS|DESC|IN|COUNT|ROUND|AVG|FORMAT_DATE|date_format)\b|\b(\d+(?:\.\d+)?)\b/g,
    (m, c, s, b, k) => `<i class="${c ? 'c' : s ? 's' : b ? 't' : k ? 'k' : 'n'}">${m}</i>`);
  const code = sql => hl(sql).split('\n').map(l => `<span class="ln">${l || ' '}</span>`).join('');
  const table = (cols, rows) => `<table class="grid"><thead><tr><th></th>${cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.map((r, i) => `<tr style="animation-delay:${i * 40}ms"><td class="rn">${i + 1}</td>${r.map(v => `<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

  // ---------- views ----------
  const V = {};

  V.home = () => `
    <div class="hero">
      <div class="photo">${P.photo ? `<img src="${esc(P.photo)}" alt="${esc(P.name)}">` : `<span>${t('photo')}</span>`}</div>
      <div class="hero-main"><h1>${esc(P.name)}</h1><p class="lead">${esc(P.title)} · ${esc(P.location)}</p>
        <p>${esc(P.about)}</p>
        <div class="cta"><a class="run big" href="${esc(P.links[0].url)}">${t('Get in touch')}</a><button class="btn2" data-go="resume">${t('Read the résumé')}</button>
          ${P.links.slice(1).map(l => `<a class="chip link" href="${esc(l.url)}">${esc(l.channel)}</a>`).join('')}</div></div>
      ${kpis('')}
    </div>
    <div class="plain">
      <div><h3>${t('What I do')}</h3><p>${esc(P.plain.what)}</p></div>
      <div><h3>${t('Recent work')}</h3><p>${esc(P.plain.recent)}</p></div>
    </div>
    <div class="results">${P.models.map((m, i) => `<button class="res" data-go="models:${i}"><span class="tag">${esc(m.plain)} · ${esc(m.where)}</span><b>${esc(m.impact[0][0])}</b><div><s>${esc(m.impact[0][1])}</s><i>→</i><strong>${esc(m.impact[0][2])}</strong></div>${m.also ? `<span class="also">${esc(m.also)}</span>` : ''}<span class="more">${t('See the platform')} →</span></button>`).join('')}</div>
    <div class="glance">
      <div class="gcard"><h3>${t('Core stack')}</h3>${[...new Set(P.skills.map(s => s.cat))].map(c => { const xs = P.skills.filter(s => s.cat === c && (s.level >= 4 || s.core)); return xs.length ? `<div class="cat"><span>${esc(c)}</span><div class="techs">${xs.map(s => `<span class="tech">${logo(s)}${esc(s.name)}</span>`).join('')}</div></div>` : ''; }).join('')}</div>
      <div class="gcol">
        <div class="gcard"><h3>${t('Languages')}</h3>${P.languages.map(l => `<div class="lang"><img src="${esc(l.flag)}" alt=""><b>${esc(l.name)}</b><span>${esc(l.label)}</span><span class="dots5" title="${l.level} / 5">${[1, 2, 3, 4, 5].map(n => `<i class="${n <= l.level ? 'on' : ''}"></i>`).join('')}</span></div>`).join('')}</div>
        <div class="gcard"><h3>${t('Certifications and education')}</h3><div class="stamps">${[...P.certs.map(c => [c, c.issuer]), ...P.education.map(c => [c, c.issuer + ' · ' + c.years])].map(([c, sub]) => `<${c.link ? `a href="${esc(c.link)}" target="_blank" rel="noopener"` : 'div'} class="stamp">${c.img ? `<img src="${esc(c.img)}" alt="" loading="lazy">` : '<span class="blank"></span>'}<b>${esc(c.name)}</b><span>${esc(sub)}</span>${c.link ? `<em>${t('View credential')}</em>` : ''}</${c.link ? 'a' : 'div'}>`).join('')}</div></div>
      </div>
    </div>`;

  // The same resume that build.mjs writes into index.html for crawlers, drawn here in the visitor's language
  const li = xs => `<ul>${xs.map(x => `<li>${x}</li>`).join('')}</ul>`;
  const resumeHTML = () => {
    const cats = [...new Set(P.skills.map(s => s.cat))], lower = s => s[0].toLowerCase() + s.slice(1);
    return `<article><h1>${esc(P.name)}</h1><p><strong>${esc(P.title)}</strong> · ${esc(P.location)}</p>
      <p>${esc(P.plain.what)}</p><p>${t('Recent work')}: ${esc(lower(P.plain.recent))}</p>
      <h2>${t('Experience')}</h2>${[...P.roles].reverse().map(r => `<section><h3>${esc(r.title)}, ${esc(r.company)}</h3><p class="when">${period(r)} · ${esc(r.place)}</p><p>${esc(r.summary)}</p>${li(r.bullets.map(esc))}</section>`).join('')}
      <h2>${t('Platforms built')}</h2>${P.models.map(m => `<section><h3>${esc(m.plain)} (${esc(m.where)})</h3><p>${esc(m.desc)}</p><p><strong>${t('Result')}:</strong> ${m.impact.map(i => `${esc(lower(i[0]))}: ${esc(i[1])} → ${esc(i[2])}`).join('; ')}.</p>${li(m.features.map(esc))}</section>`).join('')}
      <h2>${t('Skills')}</h2>${li(cats.map(c => `<strong>${esc(c)}:</strong> ${P.skills.filter(s => s.cat === c).map(s => esc(s.name)).join(', ')}`))}
      <h2>${t('Projects')}</h2>${li(P.projects.filter(p => !p.work).map(p => `<strong>${esc(p.title)}</strong> (${esc(p.kind)}): ${esc(p.desc)}`))}
      <h2>${t('Certifications and education')}</h2>${li([...P.certs.map(c => `${esc(c.issuer)} ${esc(c.name)}`), ...P.education.map(e => `${esc(e.name)}, ${esc(e.issuer)}, ${esc(e.years)}`), `${t('Languages')}: ${P.languages.map(l => `${esc(l.name)} (${esc(lower(l.label))})`).join(', ')}`])}
      <h2>${t('Contact')}</h2>${li(P.links.map(l => `${esc(l.channel)}: <a href="${esc(l.url)}">${esc(l.value)}</a>`))}</article>`;
  };
  V.resume = () => `<div class="rbar noprint"><button class="run" id="pdf">${t('Download as PDF')}</button><span class="muted">${t('Opens the print dialog. Choose "Save as PDF".')}</span></div><div class="panel resume">${resumeHTML()}</div>`;

  V.sql = () => {
    const q = QUERIES.find(x => x.id === state.sql) || QUERIES[0], e = ENGINES[state.engine];
    return `<div class="split">
      <div class="list"><h3>${t('Saved queries')}</h3>${QUERIES.map(x => `<button class="item ${x === q ? 'on' : ''}" data-go="sql:${x.id}"><b>${x.file}</b><span>${x.desc}</span></button>`).join('')}</div>
      <div class="pane">
        <div class="bar"><button class="run" id="run">▶ ${t('Run')}</button><span class="muted">${q.file}</span>${q.param ? `<div class="param">skill = <div class="pick"><button id="skillbtn" aria-haspopup="listbox">${logo(BYNAME[state.skill])}${esc(state.skill)}<i>▾</i></button><ul id="skillmenu" role="listbox" hidden>${SKILLS.map(s => `<li><button role="option" class="${s[0] === state.skill ? 'on' : ''}" data-skill="${esc(s[0])}">${logo(BYNAME[s[0]])}${esc(s[0])}<span>${s[1]}</span></button></li>`).join('')}</ul></div></div>` : ''}<span class="grow"></span>${chip(e.label, 'accent')}<span class="muted compute">${e.compute}</span></div>
        <pre class="code">${code(q.sql(e))}</pre>
        <div id="result" class="result"></div>
      </div></div>`;
  };
  const runQuery = () => {
    const q = QUERIES.find(x => x.id === state.sql) || QUERIES[0], e = ENGINES[state.engine], box = $('#result');
    if (!box) return;
    box.innerHTML = `<div class="running"><span class="spin"></span> ${t('Running…')}</div>`;
    setTimeout(() => {
      if (!box.isConnected) return;
      const rows = q.rows();
      box.innerHTML = `<div class="stat">✓ ${rows.length} ${rows.length === 1 ? t('row') : t('rows')} · ${(0.3 + rows.length * 0.07).toFixed(2)} s · ${e.stat}</div>${table(q.cols, rows)}`;
    }, 450);
  };

  V.dash = () => {
    const lo = Math.min(...P.roles.map(r => months(r.start))), hi = Math.max(...P.roles.map(r => months(r.end || r.start))) + 6, span = hi - lo;
    const years = []; for (let y = Math.ceil(lo / 12); y * 12 <= hi; y++) years.push(y);
    const top = P.skills.filter(s => s.level).sort((a, b) => (!!b.core - !!a.core) || b.level - a.level).slice(0, 14), areas = AREAS(), amax = areas[0][1];
    return `${kpis('wide')}
      <div class="panel"><h3>${t('Career timeline')}</h3>
        <div class="gantt">${P.roles.map(r => { const s = months(r.start), en = r.end ? months(r.end) : hi; return `<div class="grow-row"><span class="glabel">${esc(r.title)}</span><div class="gtrack"><button class="gbar st-${r.stack} ${r.status}" data-go="pipe:${r.id}" title="${esc(r.company)} · ${period(r)}" style="left:${(s - lo) / span * 100}%;width:${Math.max((en - s) / span * 100, 1.5)}%"></button></div></div>`; }).join('')}
          <div class="grow-row axis"><span class="glabel"></span><div class="gtrack">${years.map((y, i) => `<span class="${i % 2 ? 'odd' : ''}" style="left:${(y * 12 - lo) / span * 100}%">${y}</span>`).join('')}</div></div></div>
        <div class="legend">${['gcp', 'dbx', 'aws', 'power'].map(k => `<span><i class="dot st-${k}"></i>${STACK[k]}</span>`).join('')}</div></div>
      <div class="two">
        <div class="panel"><h3>${t('Strongest skills')}</h3>${top.map(s => `<div class="brow">${logo(s)}<span>${esc(s.name)}</span><div class="btrack"><i style="width:${s.level / 5 * 100}%"></i></div><b>${s.level}/5</b></div>`).join('')}</div>
        <div class="panel"><h3>${t('Skills by area')}</h3>${areas.map(a => `<div class="brow area"><span>${esc(a[0])}</span><div class="btrack"><i style="width:${a[1] / amax * 100}%"></i></div><b>${a[1]}</b></div>`).join('')}</div>
      </div>`;
  };

  V.pipe = () => {
    const sel = P.roles.find(r => r.id === state.pipe) || P.roles[0];
    return `<div class="bar plain"><b>career_pipeline</b><span class="muted">${P.roles.length} ${t('tasks')}</span></div>
      <div class="flow"><div class="flow-in">${P.roles.map((r, i) => `${i ? `<i class="arrow ${r.status === 'scheduled' ? 'scheduled' : ''}"></i>` : ''}<button class="node ${r.status === 'scheduled' ? 'scheduled' : ''} ${r === sel ? 'on' : ''}" data-go="pipe:${r.id}"><i class="state st-${r.stack}"></i><b>${r.task}</b><span>${esc(r.company)}</span><span>${r.start.slice(0, 4)}</span></button>`).join('')}</div></div>
      <div class="legend flowlegend">${['gcp', 'dbx', 'aws', 'power'].map(k => `<span><i class="dot st-${k}"></i>${STACK[k]}</span>`).join('')}</div>
      <div class="panel detail"><div class="dhead"><div><h3>${esc(sel.title)}</h3><p class="muted">${esc(sel.company)} · ${esc(sel.place)} · ${period(sel)}</p></div><div>${sel.status === 'scheduled' ? chip(t('upcoming'), 'scheduled') : ''} ${stackChip(sel.stack)}</div></div>
        <p>${esc(sel.summary)}</p><div class="log">${sel.bullets.map(b => `<div><i>${sel.status === 'scheduled' ? '○' : '✓'}</i>${esc(b)}</div>`).join('')}</div></div>`;
  };

  V.projects = () => {
    const sel = P.projects[+state.projects] || P.projects[0], m = sel.media;
    return `<div class="cards">${P.projects.map((p, i) => `<button class="card ${p === sel ? 'on' : ''}" data-go="projects:${i}">${icon('projects')}<b>${esc(p.title)}</b><span>${esc(p.desc)}</span><span>${chip(p.kind)} ${p.tags.map(t => chip(t)).join(' ')}</span></button>`).join('')}</div>
      <div class="panel demo"><div class="demo-grid ${m ? '' : 'solo'}">
        ${m ? `<figure class="media"><h3>${esc(m.caption)}</h3>${m.video ? `<video src="${esc(m.video)}" poster="${esc(m.poster)}" controls muted loop playsinline preload="none"></video>` : `<img src="${esc(m.src)}" alt="${esc(sel.title)}" loading="lazy">`}</figure>` : ''}
        <div><h3>${t('Try it')} <span class="muted">${t('simulated in the browser')}</span></h3><div id="demo"></div></div>
      </div></div>`;
  };

  V.models = () => {
    const sel = P.models[+state.models] || P.models[0];
    return `<div class="panel"><h3>${t('Registered models')}</h3><div class="scrollx"><table class="grid pick"><thead><tr><th>${t('Name')}</th><th>${t('Version')}</th><th>${t('Stage')}</th><th>${t('Built at')}</th><th>${t('Platform')}</th></tr></thead><tbody>
      ${P.models.map((m, i) => `<tr class="${m === sel ? 'on' : ''}" data-go="models:${i}"><td><b>${m.name}</b></td><td>v${m.version}</td><td>${chip(m.stage, 'success')}</td><td>${esc(m.where)}</td><td>${stackChip(m.stack)}</td></tr>`).join('')}</tbody></table></div></div>
      <div class="panel detail"><div class="dhead"><div><h3>${sel.name} <span class="muted">v${sel.version} · ${esc(sel.where)}</span></h3></div><div>${sel.tags.map(t => chip(t)).join(' ')}</div></div>
        <p>${esc(sel.desc)}</p>
        <div class="impact">${sel.impact.map(i => `<div class="imp"><span>${esc(i[0])}</span><div><s>${esc(i[1])}</s><i>→</i><b>${esc(i[2])}</b></div></div>`).join('')}</div>
        <h3>${t('What it does')}</h3><div class="feats">${sel.features.map(f => `<div><i>✓</i>${esc(f)}</div>`).join('')}</div></div>`;
  };

  // ---------- shell: one scrolling tour, plus a separate resume page ----------
  const TOUR = VIEWS.map(v => v.id).filter(id => id !== 'resume');
  let spy = 'home', mode = null, ranSql = false;
  // Sections whose items play one after another on a timer while the section is on screen.
  // Scrolling only moves between sections; a click inside a section hands control to the visitor.
  const STEPS = { sql: () => QUERIES.map(q => q.id), pipe: () => P.roles.map(r => r.id), projects: () => P.projects.map((_, i) => String(i)), models: () => P.models.map((_, i) => String(i)) };
  const taken = {}, waited = {}, dwell = {};
  // Seconds an item stays up: about a skim-read of its text, between 4 and 16 seconds
  const TEXT = {
    pipe: () => { const r = P.roles.find(x => x.id === state.pipe) || P.roles[0]; return [r.title, r.summary, ...r.bullets]; },
    models: () => { const m = P.models[+state.models] || P.models[0]; return [m.desc, ...m.impact.flat(), ...m.features]; },
    projects: () => { const p = P.projects[+state.projects] || P.projects[0]; return [p.desc, 'x '.repeat(18)]; }, // plus time to look at the demo
    sql: () => (QUERIES.find(q => q.id === state.sql) || QUERIES[0]).rows().flat().map(String)
  };
  const seconds = id => { const s = TEXT[id]().join(' '), words = window.I18N.lang === 'zh' ? s.length / 1.7 : s.split(/\s+/).length; return Math.min(16, Math.max(4, Math.round(2 + words / 3.5))); };
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still) { Object.keys(STEPS).forEach(k => taken[k] = true); state.pipe = P.roles[P.roles.length - 2].id; }
  const cue = document.body.appendChild(Object.assign(document.createElement('button'), { className: 'cue', innerHTML: `<span>${t('scroll')}</span><i></i>` }));
  const TOPY = 96; // where a section's top sits when it is the current page
  const setCue = (p = 0) => {
    const next = TOUR[TOUR.indexOf(spy) + 1], v = next && VIEWS.find(x => x.id === next);
    cue.classList.toggle('gone', mode !== 'tour' || !v || (!wide.matches && scrollY > 60));
    if (v) { cue.dataset.go = next; cue.title = v.label; cue.setAttribute('aria-label', v.label); }
    p = Math.min(1, p);
    cue.style.setProperty('--p', p * 100 + '%'); cue.style.setProperty('--pn', p);
    $('#view').style.transform = p ? `translateY(${-p * 26}px)` : ''; // the page gives a little as you push
  };

  const chrome = () => {
    const active = mode === 'resume' ? 'resume' : spy;
    root.dataset.engine = state.engine;
    $('#nav').innerHTML = VIEWS.map(v => `<button class="${v.id === active ? 'on' : ''}" data-go="${v.id}">${icon(v.id)}<span>${v.label}</span></button>`).join('');
    $('#crumbs').innerHTML = `<span class="muted">${esc(P.handle)}</span> / <b>${VIEWS.find(x => x.id === active).label}</b>`;
    document.querySelectorAll('.engine button').forEach(b => b.classList.toggle('on', b.dataset.engine === state.engine));
  };
  // Shrink the career pipeline so every task fits on one row (desktop only)
  const fitFlow = () => {
    const f = $('.flow'), fi = $('.flow-in'); if (!f || !fi) return;
    fi.style.zoom = 1;
    if (wide.matches) fi.style.zoom = Math.min(1, (f.clientWidth - 34) / fi.scrollWidth);
  };
  addEventListener('resize', fitFlow);
  const paint = id => {
    const el = $('#s-' + id); if (!el) return;
    const v = VIEWS.find(x => x.id === id);
    if (id === 'projects' && cleanup) { cleanup(); cleanup = null; }
    const steps = STEPS[id] ? STEPS[id]() : null; if (steps) dwell[id] = seconds(id);
    const dots = steps ? `<span class="steps ${taken[id] ? 'paused' : ''}" style="--dwell:${dwell[id]}s">${steps.map(s => `<button class="${s === state[id] ? 'on' : ''}" data-go="${id}:${s}" aria-label="${steps.indexOf(s) + 1}"></button>`).join('')}</span>` : '';
    el.innerHTML = id === 'home' ? V.home() : `<div class="stick"><header class="sec-head">${icon(id)}<div><span class="tag">${v.label}</span><h2>${v.title}</h2></div>${dots}</header>
      <p class="take">${esc(P.takeaways[id] || '')}</p>${v.hint ? `<p class="hint">${esc(v.hint)}${steps && !taken[id] ? ' ' + t('It plays on its own. Click anything to take over.') : ''}</p>` : ''}${V[id]()}</div>`;
    if (id === 'pipe') fitFlow();
    if (id === 'sql' && ranSql) runQuery();
    if (id === 'projects') { const p = P.projects[+state.projects] || P.projects[0]; cleanup = window.DEMOS[p.demo]($('#demo')); }
  };
  const io = new IntersectionObserver(entries => {
    const hit = entries.find(x => x.isIntersecting); if (!hit || mode !== 'tour') return;
    spy = hit.target.dataset.sec; chrome(); waited[spy] = 0; setCue();
    document.querySelectorAll('.sec').forEach(s => s.classList.toggle('playing', s === hit.target));
    history.replaceState(null, '', '#' + spy);
    if (spy === 'sql' && !ranSql) { ranSql = true; runQuery(); }
  }, { rootMargin: '-35% 0px -60% 0px' });
  const showTour = () => {
    mode = 'tour'; $('#view').className = 'tour';
    $('#view').innerHTML = TOUR.map(id => `<section class="sec" id="s-${id}" data-sec="${id}"></section>`).join('');
    TOUR.forEach(paint);
    document.querySelectorAll('.sec').forEach(s => io.observe(s));
  };
  const showResume = () => {
    mode = 'resume'; io.disconnect(); cue.classList.add('gone'); if (cleanup) { cleanup(); cleanup = null; }
    $('#view').className = 'v-resume'; $('#view').innerHTML = V.resume(); window.scrollTo(0, 0);
    history.replaceState(null, '', '#resume');
  };
  const go = target => {
    const [view, id] = target.split(':');
    if (view === 'resume') { showResume(); chrome(); return; }
    if (!TOUR.includes(view)) return;
    if (id !== undefined && view in state) { state[view] = id; taken[view] = true; }
    const wasTour = mode === 'tour';
    if (!wasTour) showTour(); else if (id !== undefined) paint(view);
    if (view !== spy || !wasTour) $('#s-' + view).scrollIntoView({ behavior: wasTour ? 'smooth' : 'auto', block: 'start' });
    chrome();
  };

  // Pages (desktop): a section scrolls normally while it has more to show. At its edge the wheel meets
  // resistance; push a little further and the next section slides fully into place.
  const PUSH = 220; let push = 0, pushAt = 0, lockUntil = 0, relax = 0;
  const secs = () => [...document.querySelectorAll('.sec')];
  const pageTo = el => { lockUntil = performance.now() + 900; push = 0; clearTimeout(relax); setCue(); scrollTo({ top: el.getBoundingClientRect().top + scrollY - TOPY, behavior: still ? 'auto' : 'smooth' }); };
  addEventListener('wheel', ev => {
    if (mode !== 'tour' || !wide.matches || ev.ctrlKey || ev.target.closest('#skillmenu, #langmenu, #hits, .log, .ed-code, .scrollx')) return;
    const now = performance.now();
    if (now < lockUntil) { ev.preventDefault(); return; }
    const all = secs(); let cur = all[0]; for (const s of all) if (s.getBoundingClientRect().top <= TOPY + 8) cur = s;
    const r = cur.getBoundingClientRect(), dy = ev.deltaY * (ev.deltaMode === 1 ? 32 : 1), dir = Math.sign(dy);
    if (!dir) return;
    const room = dir > 0 ? r.bottom - innerHeight : TOPY - r.top; // how far this section can still scroll that way
    if (room > 1) { if (Math.abs(dy) > room) { ev.preventDefault(); scrollBy(0, dir * room); } push = 0; setCue(); return; }
    ev.preventDefault();
    const next = all[all.indexOf(cur) + dir]; if (!next) return;
    if (now - pushAt > 250) push = 0;
    pushAt = now; push += Math.abs(dy); setCue(dir > 0 ? push / PUSH : 0);
    clearTimeout(relax); relax = setTimeout(() => { push = 0; setCue(); }, 320); // let go and it springs back
    if (push >= PUSH) pageTo(next);
  }, { passive: false });

  let ticking = false;
  const onScroll = () => {
    ticking = false;
    if (!wide.matches) setCue();
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  wide.addEventListener('change', () => { if (mode === 'tour') { fitFlow(); setCue(); } });
  // Play the items of the section in view, one at a time, stopping at the last one
  setInterval(() => {
    const id = spy;
    if (mode !== 'tour' || document.hidden || !STEPS[id] || taken[id]) return;
    waited[id] = (waited[id] || 0) + 1;
    if (waited[id] < dwell[id]) return;
    waited[id] = 0;
    const ids = STEPS[id](), i = ids.indexOf(state[id]);
    if (i < 0 || i >= ids.length - 1) taken[id] = true; else state[id] = ids[i + 1];
    paint(id); $('#s-' + id).classList.add('playing');
  }, 1000);
  document.addEventListener('input', ev => { const s = ev.target.closest('.sec'); if (s) taken[s.dataset.sec] = true; });

  document.addEventListener('click', ev => {
    const sec = ev.target.closest('.sec'); if (sec && STEPS[sec.dataset.sec] && !taken[sec.dataset.sec]) { taken[sec.dataset.sec] = true; if (!ev.target.closest('[data-go]')) { const h = sec.querySelector('.steps'); if (h) h.classList.add('paused'); } }
    const t = ev.target.closest('[data-go]'); if (t) { go(t.dataset.go); $('#hits').hidden = true; $('#search').value = ''; return; }
    const en = ev.target.closest('.engine button'); if (en) { state.engine = en.dataset.engine; chrome(); if (mode === 'tour') paint('sql'); return; }
    if (ev.target.closest('#run')) { ranSql = true; runQuery(); }
    if (ev.target.closest('#pdf')) window.print();
    const sk = ev.target.closest('[data-skill]'); if (sk) { state.skill = sk.dataset.skill; ranSql = true; paint('sql'); return; }
    const lg = ev.target.closest('[data-lang]'); if (lg) { try { localStorage.setItem('lang', lg.dataset.lang); } catch (e) {} location.reload(); return; }
    $('#langmenu').hidden = ev.target.closest('#langbtn') ? !$('#langmenu').hidden : true;
    const menu = $('#skillmenu'); if (menu) menu.hidden = ev.target.closest('#skillbtn') ? !menu.hidden : true;
    if (ev.target.closest('#theme')) { root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {} }
    if (!ev.target.closest('.search')) $('#hits').hidden = true;
  });

  const INDEX = [
    ...VIEWS.map(v => ({ label: v.title || v.label, sub: v.title ? v.label : t('View'), go: v.id })),
    ...QUERIES.map(q => ({ label: q.file, sub: t('Query') + ' · ' + q.desc, go: 'sql:' + q.id })),
    ...P.roles.map(r => ({ label: r.title, sub: t('Role') + ' · ' + r.company, go: 'pipe:' + r.id })),
    ...P.projects.map((p, i) => ({ label: p.title, sub: t('Project demo'), go: 'projects:' + i })),
    ...P.models.map((m, i) => ({ label: m.name, sub: t('Platform') + ' · ' + m.where, go: 'models:' + i })),
    ...P.certs.map(c => ({ label: c.name, sub: t('Certification') + ' · ' + c.issuer, go: 'home' })),
    ...P.skills.map(s => ({ label: s.name, sub: t('Skill') + ' · ' + s.cat, go: 'dash' })),
    ...P.faq.map(f => ({ label: f.q, sub: 'FAQ · ' + f.a, go: 'sql:faq' }))
  ];
  $('#search').addEventListener('input', ev => {
    const q = ev.target.value.trim().toLowerCase(), box = $('#hits');
    const hits = q ? INDEX.filter(x => (x.label + ' ' + x.sub).toLowerCase().includes(q)).slice(0, 8) : [];
    box.hidden = !hits.length;
    box.innerHTML = hits.map(x => `<li><button data-go="${x.go}"><b>${esc(x.label)}</b><span>${esc(x.sub)}</span></button></li>`).join('');
  });
  document.addEventListener('keydown', ev => {
    if (ev.key === '/' && document.activeElement !== $('#search')) { ev.preventDefault(); $('#search').focus(); }
    if (ev.key === 'Enter' && (ev.metaKey || ev.ctrlKey)) runQuery();
    if (ev.key === 'Enter' && document.activeElement === $('#search')) { const f = $('#hits button'); if (f) f.click(); }
  });

  // Language picker and the few texts that live in index.html
  $('#search').placeholder = t('Search queries, roles, projects…') + '  ( / )';
  $('#theme span').textContent = t('Theme');
  const flag = l => `<img src="images/flags/${l[2]}.png" alt="">`, cur = window.I18N.langs.find(l => l[0] === window.I18N.lang);
  $('#lang').innerHTML = `<button id="langbtn" aria-haspopup="listbox" aria-label="Language">${flag(cur)}${cur[1]}<i>▾</i></button><ul id="langmenu" role="listbox" hidden>${window.I18N.langs.map(l => `<li><button role="option" class="${l === cur ? 'on' : ''}" data-lang="${l[0]}">${flag(l)}<b>${l[1]}</b><span>${l[3]}</span></button></li>`).join('')}</ul>`;

  $('#avatar').textContent = P.name.split(' ').map(w => w[0]).join('');
  $('#who-name').textContent = P.name;
  const h = location.hash.slice(1).split('/');
  go(V[h[0]] ? h[0] + (h[1] ? ':' + h[1] : '') : 'home');
  if (!location.hash || h[0] === 'home') window.scrollTo(0, 0);
  onScroll(); setCue();
})();

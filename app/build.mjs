// Generates the parts of the site that must be readable without JavaScript, from app/profile.js:
//   - a plain HTML resume inside index.html (search engines, AI assistants, screen readers)
//   - meta description and schema.org JSON-LD in the <head>
//   - llms.txt, a Markdown summary for AI assistants
// Run after every change to app/profile.js:  node app/build.mjs
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const site = path.dirname(dir);
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(dir, 'profile.js'), 'utf8'), ctx);
const P = ctx.window.PROFILE;

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fm = d => { const [y, m] = d.split('-'); return `${MON[m - 1]} ${y}`; };
const period = r => r.status === 'scheduled' ? `Starting ${fm(r.start)}` : `${fm(r.start)} to ${r.end ? fm(r.end) : 'present'}`;
const roles = [...P.roles].reverse();
const cats = [...new Set(P.skills.map(s => s.cat))];
const nice = n => n.replace(/_/g, ' ');
const impact = m => m.impact.map(i => `${i[0].toLowerCase()} went from ${i[1]} to ${i[2]}`).join('; ');
const http = l => /^(https?:|mailto:)/.test(l.url);

const resume = `<article id="resume">
<h1>${esc(P.name)}</h1>
<p><strong>${esc(P.title)}</strong> · ${esc(P.location)}</p>
<p>${esc(P.plain.what)}</p>
<p>Recent work: ${esc(P.plain.recent[0].toLowerCase() + P.plain.recent.slice(1))}</p>
<h2>Experience</h2>
${roles.map(r => `<section><h3>${esc(r.title)}, ${esc(r.company)}</h3>
<p class="when">${period(r)} · ${esc(r.place)}</p>
<p>${esc(r.summary)}</p>
<ul>${r.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul></section>`).join('\n')}
<h2>Platforms built</h2>
${P.models.map(m => `<section><h3>${esc(nice(m.name))} (${esc(m.where)})</h3>
<p>${esc(m.desc)}</p>
<p><strong>Result:</strong> ${esc(impact(m))}.</p>
<ul>${m.features.map(f => `<li>${esc(f)}</li>`).join('')}</ul></section>`).join('\n')}
<h2>Skills</h2>
<ul>${cats.map(c => `<li><strong>${esc(c)}:</strong> ${P.skills.filter(s => s.cat === c).map(s => esc(s.name)).join(', ')}</li>`).join('')}</ul>
<h2>Projects</h2>
<ul>${P.projects.filter(p => !p.work).map(p => `<li><strong>${esc(p.title)}</strong> (${esc(p.kind)}): ${esc(p.desc)}</li>`).join('')}</ul>
<h2>Certifications and education</h2>
<ul>${P.certs.map(c => `<li>${esc(c.issuer)} ${esc(c.name)}</li>`).join('')}${P.education.map(e => `<li>${esc(e.name)}, ${esc(e.issuer)}, ${esc(e.years)}</li>`).join('')}<li>Languages: ${P.languages.map(l => `${esc(l.name)} (${esc(l.label.toLowerCase())})`).join(', ')}</li></ul>
<h2>Contact</h2>
<ul>${P.links.map(l => `<li>${esc(l.channel)}: ${http(l) ? `<a href="${esc(l.url)}">${esc(l.value)}</a>` : esc(l.value)}</li>`).join('')}</ul>
</article>`;

const description = `${P.name}, ${P.title} in ${P.location}. ${P.plain.what}`;
const jsonld = {
  '@context': 'https://schema.org', '@type': 'Person', name: P.name, jobTitle: P.title, description: P.plain.what,
  address: { '@type': 'PostalAddress', addressLocality: P.location },
  worksFor: { '@type': 'Organization', name: P.employer },
  knowsAbout: P.skills.map(s => s.name), knowsLanguage: P.languages.map(l => l.name),
  hasCredential: P.certs.map(c => ({ '@type': 'EducationalOccupationalCredential', name: `${c.issuer} ${c.name}` })),
  sameAs: P.links.filter(l => /^https?:/.test(l.url)).map(l => l.url)
};
const og = `${P.name} · ${P.title}`;
const head = `<meta name="description" content="${esc(description)}">
<meta property="og:type" content="profile">
<meta property="og:title" content="${esc(og)}">
<meta property="og:description" content="${esc(P.plain.what)}">
<meta property="og:url" content="${esc(P.site)}/">
<meta property="og:image" content="${esc(P.site)}/${esc(P.photo)}">
<meta name="twitter:card" content="summary">
<link rel="canonical" href="${esc(P.site)}/">
<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, '\\u003c')}</script>`;

const fill = (html, name, body) => {
  const re = new RegExp(`(<!--build:${name}-->)[\\s\\S]*?(<!--/build:${name}-->)`);
  if (!re.test(html)) throw new Error(`marker ${name} not found in index.html`);
  return html.replace(re, (_, a, b) => `${a}\n${body}\n${b}`);
};
const file = path.join(site, 'index.html');
fs.writeFileSync(file, fill(fill(fs.readFileSync(file, 'utf8'), 'head', head), 'resume', resume));

const md = `# ${P.name}

> ${P.title}, ${P.location}. ${P.plain.what}

Recent work: ${P.plain.recent[0].toLowerCase() + P.plain.recent.slice(1)}

## Experience

${roles.map(r => `### ${r.title}, ${r.company} (${period(r)})\n\n${r.summary}\n\n${r.bullets.map(b => `- ${b}`).join('\n')}`).join('\n\n')}

## Platforms built

${P.models.map(m => `### ${nice(m.name)} (${m.where})\n\n${m.desc}\n\nResult: ${impact(m)}.\n\n${m.features.map(f => `- ${f}`).join('\n')}`).join('\n\n')}

## Skills

${cats.map(c => `- ${c}: ${P.skills.filter(s => s.cat === c).map(s => s.name).join(', ')}`).join('\n')}

## Projects

${P.projects.filter(p => !p.work).map(p => `- ${p.title} (${p.kind}): ${p.desc}`).join('\n')}

## Certifications and education

${[...P.certs.map(c => `- ${c.issuer} ${c.name}`), ...P.education.map(e => `- ${e.name}, ${e.issuer}, ${e.years}`), `- Languages: ${P.languages.map(l => `${l.name} (${l.label.toLowerCase()})`).join(', ')}`].join('\n')}

## Practical details

${P.faq.map(f => `- ${f.q} ${f.a}`).join('\n')}

## Contact

${P.links.map(l => `- ${l.channel}: ${l.value}`).join('\n')}
`;
fs.writeFileSync(path.join(site, 'llms.txt'), md);
console.log(`built: resume (${roles.length} roles, ${P.models.length} platforms), JSON-LD, llms.txt`);

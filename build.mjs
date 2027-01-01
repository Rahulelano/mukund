// Builds the static site into dist/.  Usage: node build.mjs
import fs from 'node:fs';
import path from 'node:path';
import cfg from './site.config.mjs';
import { destinations as D, regions } from './src/destinations.mjs';
import { tours, services, fleet, faqs } from './src/pages.mjs';

const OUT = 'dist', S = cfg.siteUrl.replace(/\/$/, '');
const photos = JSON.parse(fs.readFileSync('src/photos.json', 'utf8'));
fs.rmSync(OUT, { recursive: true, force: true });
fs.cpSync('src/fonts', OUT + '/assets/fonts', { recursive: true });
fs.cpSync('src/img', OUT + '/assets/img', { recursive: true });
fs.copyFileSync('src/style.css', OUT + '/assets/style.css');
fs.copyFileSync('src/main.js', OUT + '/assets/main.js');

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const [P1, P2] = cfg.phones, tel = p => 'tel:+91' + p, show = p => p.slice(0, 5) + ' ' + p.slice(5);
const waLink = t => `https://wa.me/91${cfg.whatsapp}?text=${encodeURIComponent(t)}`;
const address = `${cfg.street}, ${cfg.city} ${cfg.pin}, ${cfg.state}`;
const mapQ = encodeURIComponent(`${cfg.street}, ${cfg.city}, ${cfg.state} ${cfg.pin}`);
const byslug = Object.fromEntries(D.map(d => [d.slug, d]));
const today = new Date().toISOString().slice(0, 10);
const ICON = {
  call: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg>',
  wa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 20.5l1.3-4.4a8.6 8.6 0 1 1 3.3 3.2z"/><path d="M8.5 11h7M8.5 14h4.5" stroke-linecap="round"/></svg>',
};
const callBtn = (t = 'Call ' + show(P1)) => `<a class="btn call" href="${tel(P1)}">${ICON.call}${t}</a>`;
const waBtn = (msg = 'Hello Mukund Tours & Travels, I would like to book a trip.', t = 'WhatsApp us') => `<a class="btn wa" href="${esc(waLink(msg))}" target="_blank" rel="noopener">${ICON.wa}${t}</a>`;

function img(key, sizes, { eager = false, alt } = {}) {
  const p = photos[key]; if (!p) throw new Error('No photo: ' + key);
  return `<img src="/assets/img/${key}-960.webp" srcset="${p.sizes.map(w => `/assets/img/${key}-${w}.webp ${w}w`).join(', ')}" sizes="${sizes}" width="${p.w}" height="${p.h}" alt="${esc(alt ?? p.alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}>`;
}
const stone = (d, tag = 'span class="stone"') => `<${tag === 'a' ? `a class="stone" href="/destinations/${d.slug}/"` : 'div class="stone" aria-hidden="true"'}><b>${esc(d.name.split(' and ')[0].split(' (')[0])}</b><span>${d.km}<i>km</i></span></${tag === 'a' ? 'a' : 'div'}>`;
const card = (d, h = 'h3') => `<a class="card" href="/destinations/${d.slug}/" data-region="${d.region}"><div class="ph">${img(d.slug, '(max-width:860px) 50vw, 300px')}${stone(d)}</div><${h}>${esc(d.name)}</${h}><p>${esc(d.tag)}</p></a>`;
const tourCard = t => `<a href="/tours/${t.slug}/">${img(t.pic, '(max-width:860px) 90vw, 260px')}<div><h3>${esc(t.name)}</h3><p>${esc(t.short)}</p><strong>${t.days}, ${t.dist}</strong></div></a>`;
const svcCard = s => `<a class="card" href="/services/${s.slug}/"><div class="ph">${img(s.pic, '(max-width:860px) 90vw, 400px')}</div><h3>${esc(s.name)}</h3><p>${esc(s.short)}</p></a>`;
const fleetCard = f => `<div class="card"><div class="ph">${img(f.key, '(max-width:860px) 90vw, 400px')}</div><h3>${f.name}: ${f.model}</h3><p><b>${f.seats}.</b> ${f.use}</p></div>`;
const faqHtml = q => q.map(([a, b]) => `<details><summary>${esc(a)}</summary><p>${esc(b)}</p></details>`).join('');
const list = (a, c = 'list') => `<ul class="${c}">${a.map(([x, y]) => `<li><b>${esc(x)}</b><span>${esc(y)}</span></li>`).join('')}</ul>`;

const form = (to = '', h = 'Get a quote for your trip') => `<form class="form" data-wa="91${cfg.whatsapp}" action="https://wa.me/91${cfg.whatsapp}" id="enquiry"><h2>${h}</h2>
<label>Your name<input name="name" data-label="Name" autocomplete="name" required></label>
<label>Travel date<input type="date" name="date" data-label="Date" required></label>
<label>Pickup from<input name="from" data-label="From" value="Thanjavur" required></label>
<label>Going to<input name="to" data-label="To" list="places" value="${esc(to)}" placeholder="Place or temple" required></label>
<label>Vehicle<select name="vehicle" data-label="Vehicle"><option>Suggest one for me</option><option>Sedan (Dzire)</option><option>Innova</option><option>Tempo traveller</option><option>Larger vehicle</option></select></label>
<label>Passengers<input type="number" name="people" data-label="Passengers" min="1" max="60" inputmode="numeric"></label>
<button class="btn wa full" type="submit">${ICON.wa}Send enquiry on WhatsApp</button>
<small>Opens WhatsApp with your details filled in. Prefer to talk? <a href="${tel(P1)}">${show(P1)}</a></small></form>`;
const datalist = `<datalist id="places">${D.map(d => `<option value="${esc(d.name)}">`).join('')}</datalist>`;

// ---------- structured data ----------
const org = { '@type': ['TravelAgency', 'LocalBusiness'], '@id': S + '/#business', name: cfg.name, alternateName: ['Mukund Travels Thanjavur'], url: S + '/', slogan: 'Safe journey, happy memories',
  description: 'Taxi and tour operator in Thanjavur, Tamil Nadu. 24/7 local cabs, outstation trips, temple tours, airport transfers and tempo traveller rental across Tamil Nadu.',
  telephone: '+91' + P1, email: cfg.email, image: S + '/assets/img/og.jpg', logo: S + '/assets/img/icon-512.png',
  address: { '@type': 'PostalAddress', streetAddress: cfg.street, addressLocality: cfg.city, addressRegion: cfg.state, postalCode: cfg.pin, addressCountry: 'IN' },
  hasMap: 'https://www.google.com/maps/search/?api=1&query=' + mapQ,
  contactPoint: cfg.phones.map(p => ({ '@type': 'ContactPoint', telephone: '+91' + p, contactType: 'reservations', name: cfg.contact, areaServed: 'IN-TN', availableLanguage: ['Tamil', 'English'] })),
  openingHoursSpecification: { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: '00:00', closes: '23:59' },
  areaServed: [{ '@type': 'City', name: 'Thanjavur' }, { '@type': 'State', name: 'Tamil Nadu' }],
  ...(cfg.social.length ? { sameAs: cfg.social } : {}) };
const faqLd = q => ({ '@type': 'FAQPage', mainEntity: q.map(([a, b]) => ({ '@type': 'Question', name: a, acceptedAnswer: { '@type': 'Answer', text: b } })) });

// ---------- layout ----------
const NAV = [['/', 'Home'], ['/services/', 'Services'], ['/destinations/', 'Destinations'], ['/tours/', 'Tour packages'], ['/vehicles/', 'Vehicles'], ['/about/', 'About'], ['/contact/', 'Contact']];
const pages = [];
const logo = `<a class="logo" href="/" aria-label="${esc(cfg.name)}, home"><b>MUKUND</b><span>Tours &amp; Travels</span></a>`;
function page({ url, title, desc, body, crumbs = [], ld = [], og = 'og', noindex = false, preload }) {
  const full = S + url, graph = [org, { '@type': 'WebSite', '@id': S + '/#website', url: S + '/', name: cfg.name, publisher: { '@id': S + '/#business' } },
    { '@type': 'WebPage', '@id': full, url: full, name: title, description: desc, inLanguage: 'en-IN', isPartOf: { '@id': S + '/#website' }, dateModified: today }, ...ld];
  if (crumbs.length) graph.push({ '@type': 'BreadcrumbList', itemListElement: [['Home', '/'], ...crumbs].map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: S + u })) });
  const ogimg = og === 'og' ? '/assets/img/og.jpg' : `/assets/img/${og}-og.jpg`;
  let html = `<!DOCTYPE html>
<html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${full}"><meta name="robots" content="index,follow,max-image-preview:large">`}
<meta name="geo.region" content="IN-TN"><meta name="geo.placename" content="Thanjavur, Tamil Nadu">
<meta property="og:type" content="website"><meta property="og:site_name" content="${esc(cfg.name)}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${full}"><meta property="og:image" content="${S}${ogimg}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:locale" content="en_IN"><meta name="twitter:card" content="summary_large_image">
${cfg.googleVerification ? `<meta name="google-site-verification" content="${esc(cfg.googleVerification)}">` : ''}
<meta name="theme-color" content="#161c66"><link rel="icon" href="/assets/img/icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/assets/img/icon-180.png">
<link rel="preload" href="/assets/fonts/anek-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/style.css"><script src="/assets/main.js" defer></script>
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script></head>
<body><a class="skip" href="#main">Skip to content</a>
<header class="top"><div class="wrap">${logo}<nav id="nav" aria-label="Main">${NAV.map(([u, n]) => `<a href="${u}"${(u === '/' ? url === '/' : url.startsWith(u)) ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</nav>${callBtn(show(P1))}<button class="btn" id="menu" aria-expanded="false" aria-controls="nav">Menu</button></div></header>
<main id="main">${body}</main>
<section class="end"><div class="wrap"><div><h2>Where shall we take you?</h2><p>Call ${cfg.contact} at any hour, or send your plan on WhatsApp.</p></div><div class="btns">${callBtn()}<a class="btn line" href="${tel(P2)}">${show(P2)}</a>${waBtn()}</div></div></section>
<footer><div class="wrap"><div>${logo}<p>Safe journey, happy memories.</p><address>${esc(cfg.street)}<br>${cfg.city} ${cfg.pin}, ${cfg.state}<br><a href="${tel(P1)}">${show(P1)}</a>, <a href="${tel(P2)}">${show(P2)}</a><br><a href="mailto:${cfg.email}">${cfg.email}</a></address></div>
<div><h2>Services</h2><ul>${services.map(s => `<li><a href="/services/${s.slug}/">${esc(s.name)}</a></li>`).join('')}<li><a href="/vehicles/">Vehicles</a></li></ul></div>
<div><h2>Tour packages</h2><ul>${tours.map(s => `<li><a href="/tours/${s.slug}/">${esc(s.name)}</a></li>`).join('')}</ul></div>
<div><h2>From Thanjavur to</h2><ul>${['kumbakonam', 'trichy', 'madurai', 'rameswaram', 'velankanni', 'kodaikanal', 'chennai'].map(s => `<li><a href="/destinations/${s}/">${esc(byslug[s].name)}</a></li>`).join('')}</ul></div>
<div class="fine">© ${new Date().getFullYear()} ${esc(cfg.name)}, Thanjavur. <a href="/faq/">FAQ</a> &nbsp; <a href="/photo-credits/">Photo credits</a> &nbsp; <a href="/sitemap.xml">Sitemap</a></div></div></footer>
<div class="bar">${callBtn('Call now')}${waBtn(undefined, 'WhatsApp')}</div></body></html>`;
  // Relative links, so the site also works from a subfolder. 404 keeps root paths.
  if (url !== '/404.html') { const up = '../'.repeat(url.split('/').length - 2) || './'; html = html.replace(/(href|src)="\/(?!\/)/g, `$1="${up}`).replace(/srcset="[^"]+"/g, m => m.replace(/(^srcset="|, )\//g, `$1${up}`)); }
  const f = path.join(OUT, url.endsWith('/') ? url + 'index.html' : url);
  fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html.replace(/\n{2,}/g, '\n'));
  if (!noindex) pages.push({ url, title, desc, og: ogimg });
}
const crumb = c => `<nav class="crumb" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li>${c.map(([n, u], i) => `<li>${i < c.length - 1 ? `<a href="${u}">${esc(n)}</a>` : `<span aria-current="page">${esc(n)}</span>`}</li>`).join('')}</ol></nav>`;
const hero = ({ pic, h1, p, c, d, btn = true, msg }) => `<section class="hero sub">${img(pic, '100vw', { eager: true })}<div class="wrap${d ? ' withstone' : ''}">${crumb(c)}<h1>${esc(h1)}</h1><p>${esc(p)}</p>${btn ? `<div class="btns">${callBtn()}${waBtn(msg)}</div>` : ''}${d ? stone(d) : ''}</div></section>`;
const facts = (rows, msg) => `<dl class="facts">${rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}<div class="btns">${callBtn()}${waBtn(msg)}</div></dl>`;
const provider = { '@id': S + '/#business' };

// ---------- home ----------
const feat = ['thanjavur', 'kumbakonam', 'trichy', 'madurai', 'rameswaram', 'velankanni', 'kodaikanal', 'ooty'].map(s => byslug[s]);
const road = `<section class="navy" style="padding-top:clamp(48px,6vw,80px)"><div class="wrap head"><div><h2>How far is it from Thanjavur?</h2><p>Approximate road distances. Pick a milestone to see the trip.</p></div></div><div class="road" tabindex="0" role="region" aria-label="Distances from Thanjavur">${[...D].sort((a, b) => a.km - b.km).map(d => stone(d, 'a')).join('')}</div><div class="tar"></div></section>`;
page({ url: '/', title: 'Mukund Tours & Travels, Thanjavur | Taxi & Tamil Nadu Tours', desc: 'Taxi and tour operator in Thanjavur, open 24/7. Local cabs, outstation trips, temple tours, airport transfers and tempo travellers. Call 7418520656.',
  ld: [faqLd(faqs), { '@type': 'ItemList', name: 'Destinations from Thanjavur', itemListElement: D.map((d, i) => ({ '@type': 'ListItem', position: i + 1, name: d.name, url: `${S}/destinations/${d.slug}/` })) }],
  body: `<section class="hero home">${img('thanjavur', '100vw', { eager: true })}<div class="wrap"><div><h1>Thanjavur taxi and Tamil Nadu tours</h1><p>Mukund Tours &amp; Travels takes you from the Big Temple to the last temple on your list. All types of vehicles, 24 hours a day.</p><div class="btns">${callBtn()}${waBtn()}</div></div>${form()}</div></section>${datalist}
${road}
<section class="band"><div class="wrap"><div class="head"><h2>What we do from Thanjavur</h2><a class="more" href="/services/">All services</a></div><div class="grid g3">${services.slice(0, 3).map(svcCard).join('')}</div></div></section>
<section class="band tint"><div class="wrap"><div class="head"><div><h2>Tour packages</h2><p>Starting points, not fixed menus. Change the days, order and stops.</p></div><a class="more" href="/tours/">All packages</a></div><div class="tour">${tours.slice(0, 4).map(tourCard).join('')}</div></div></section>
<section class="band"><div class="wrap"><div class="head"><h2>Popular destinations</h2><a class="more" href="/destinations/">See all ${D.length} destinations</a></div><div class="grid">${feat.map(d => card(d)).join('')}</div></div></section>
<section class="band navy"><div class="wrap"><div class="head"><div><h2>Pick the right vehicle</h2><p>Photos show the model type. We confirm the exact vehicle when you book.</p></div><a class="more" href="/vehicles/">Compare vehicles</a></div><div class="grid g3">${fleet.map(fleetCard).join('')}</div></div></section>
<section class="band"><div class="wrap brief"><div><h2>About Mukund Tours &amp; Travels</h2><p style="margin-top:18px">Mukund Tours &amp; Travels is a taxi and tour operator in Thanjavur, Tamil Nadu. The office is at ${esc(cfg.street)}, and bookings are handled by ${cfg.contact}.</p><p>We arrange local cabs, outstation trips, temple tours, airport and railway transfers, and group vehicles. Trips run all over Tamil Nadu, at any hour.</p><p><a class="more" href="/about/">More about us</a></p></div><div><h2>Common questions</h2><div style="margin-top:18px">${faqHtml(faqs.slice(1, 6))}</div></div></div></section>` });

// ---------- destinations ----------
page({ url: '/destinations/', title: `Places to Visit from Thanjavur by Car | ${D.length} Destinations`, desc: 'Plan a trip from Thanjavur: distances, driving times, what to see and the best season for temples, beaches and hill stations across Tamil Nadu.', crumbs: [['Destinations', '/destinations/']], og: 'madurai',
  body: hero({ pic: 'madurai', h1: 'Places to visit from Thanjavur', p: 'Temples, beaches, forts and hill stations across Tamil Nadu, with the distance from Thanjavur on every one.', c: [['Destinations', '/destinations/']], btn: false }) + `<section class="band"><div class="wrap"><div class="filters" role="group" aria-label="Filter by region"><button data-filter="all" aria-pressed="true">All</button>${Object.entries(regions).map(([k, v]) => `<button data-filter="${k}" aria-pressed="false">${v}</button>`).join('')}</div><div class="grid">${D.map(d => card(d, 'h2')).join('').replace(/<h2>/g, '<h2 style="font-size:22px;margin:14px 0 4px">')}</div></div></section>
<section class="band tint"><div class="wrap"><h2>Distance chart from Thanjavur</h2><div class="scroll" style="margin-top:20px"><table><thead><tr><th>Destination</th><th>Distance</th><th>Driving time</th><th>Suggested trip</th></tr></thead><tbody>${[...D].sort((a, b) => a.km - b.km).slice(1).map(d => `<tr><td><a href="/destinations/${d.slug}/">${esc(d.name)}</a></td><td>${d.km} km</td><td>${d.hrs}</td><td>${d.days}</td></tr>`).join('')}</tbody></table></div><p style="margin-top:16px">Distances and times are approximate and change with route and traffic.</p></div></section>` });
for (const d of D) {
  const local = d.km === 0, short = d.name.split(' (')[0], c = [['Destinations', '/destinations/'], [d.name, `/destinations/${d.slug}/`]], msg = `Hello Mukund Tours & Travels, I would like to plan a trip to ${d.name}.`;
  const extra = [2, 3].map(n => `${d.slug}-${n}`).filter(k => photos[k]);
  const rel = tours.filter(t => t.dest.includes(d.slug));
  page({ url: `/destinations/${d.slug}/`, title: local ? 'Thanjavur Sightseeing by Car | Places, Timings, Taxi' : `Thanjavur to ${short} Taxi | ${d.km} km, Places to See`.replace(/^(.{61,})$/, `Thanjavur to ${short.split(' and ')[0]} Taxi and Trip Guide`), desc: (local ? `See the Big Temple, Maratha palace, Thiruvaiyaru and Kallanai with a local taxi.` : `Thanjavur to ${short.split(' and ')[0]} by car: about ${d.km} km, ${d.hrs}. Places to see, day plan and best season.`) + ` Book a cab 24/7: ${P1}.`, crumbs: c, og: d.slug,
    ld: [{ '@type': 'TouristDestination', name: d.name, description: d.intro[0], image: `${S}/assets/img/${d.slug}-960.webp`, touristType: ['Pilgrims', 'Families', 'Groups'], includesAttraction: d.stops.map(([n, t]) => ({ '@type': 'TouristAttraction', name: n, description: t })) },
      { '@type': 'Service', serviceType: local ? 'Local sightseeing taxi' : 'Outstation taxi', name: local ? 'Thanjavur sightseeing taxi' : `Thanjavur to ${d.name} taxi`, provider, areaServed: ['Thanjavur', d.name] }, faqLd(d.faq)],
    body: hero({ pic: d.slug, h1: local ? 'Thanjavur sightseeing by car' : `Thanjavur to ${d.name}`, p: d.tag + '.', c, d, msg }) + `<div class="band"><div class="wrap two"><div>
<section><h2>${local ? 'Why start with Thanjavur' : `About ${esc(d.name)}`}</h2><p class="lead">${esc(d.intro[0])}</p><p>${esc(d.intro[1])}</p></section>
${extra.length ? `<section class="pics">${extra.map(k => `<figure>${img(k, '(max-width:860px) 50vw, 380px')}<figcaption>${esc(photos[k].alt)}</figcaption></figure>`).join('')}</section>` : ''}
<section><h2>Places to see</h2>${list(d.stops)}</section>
<section><h2>A suggested plan from Thanjavur</h2>${list(d.plan, 'list plan')}<div class="tip"><b>Good to know:</b> ${esc(d.tip)}</div></section>
<section><h2>Questions about this trip</h2>${faqHtml(d.faq)}</section></div>
<aside class="side">${facts([...(local ? [['Our office', 'Ganapathy Nagar']] : [['Distance', `About ${d.km} km`], ['Driving time', d.hrs]]), ['Suggested trip', d.days], ['Best time', d.best], ['Vehicles', 'Sedan to tempo traveller']], msg)}${form(d.name, 'Plan this trip')}${datalist}</aside></div></div>
${rel.length ? `<section class="band tint"><div class="wrap"><h2 style="margin-bottom:28px">Packages that include ${esc(short)}</h2><div class="tour">${rel.map(tourCard).join('')}</div></div></section>` : ''}
<section class="band"><div class="wrap"><h2 style="margin-bottom:28px">Often combined with</h2><div class="grid g3">${d.near.map(n => card(byslug[n])).join('')}</div></div></section>` });
}

// ---------- tours ----------
page({ url: '/tours/', title: 'Tamil Nadu Tour Packages from Thanjavur | Mukund Tours', desc: 'Navagraha, Arupadai Veedu, Rameswaram, Velankanni, Ooty and Kodaikanal tour packages by car or tempo traveller from Thanjavur. Call 7418520656.', crumbs: [['Tour packages', '/tours/']], og: 'rameswaram',
  body: hero({ pic: 'rameswaram', h1: 'Tour packages from Thanjavur', p: 'Six routes our guests ask for most. Every one can be shortened, stretched or reordered.', c: [['Tour packages', '/tours/']] }) + `<section class="band tint"><div class="wrap"><div class="tour">${tours.map(tourCard).join('').replace(/h3>/g, 'h2>').replace(/<h2>/g, '<h2 style="font-size:22px">')}</div></div></section><section class="band"><div class="wrap brief"><div><h2>Want a different route?</h2><p style="margin-top:18px">Tell us the places, the number of days and who is travelling. We will suggest an order that fits temple timings and keeps the driving reasonable.</p><p>Ask whether you need only the vehicle and driver or a fuller package, and we will quote for exactly that.</p></div>${form()}${datalist}</div></section>` });
for (const t of tours) {
  const c = [['Tour packages', '/tours/'], [t.name, `/tours/${t.slug}/`]], msg = `Hello Mukund Tours & Travels, I am interested in the ${t.name}.`;
  page({ url: `/tours/${t.slug}/`, title: `${t.name} from Thanjavur`.length > 42 ? `${t.name} Tour from Thanjavur`.replace(/tour Tour/i, 'Tour') : `${t.name} from Thanjavur | Mukund Tours`, desc: `${t.short} ${t.days} from Thanjavur, ${t.dist}, by car or van. Plan and booking: ${P1}.`, crumbs: c, og: t.pic,
    ld: [{ '@type': 'TouristTrip', name: t.name, description: t.intro, provider, touristType: 'Families and groups', itinerary: { '@type': 'ItemList', itemListElement: t.stops.map(([n, x], i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': 'TouristAttraction', name: n, description: x } })) } }, faqLd(t.faq)],
    body: hero({ pic: t.pic, h1: t.name + ' from Thanjavur', p: t.short, c, msg }) + `<div class="band"><div class="wrap two"><div><section><h2>About this tour</h2><p class="lead">${esc(t.intro)}</p></section><section><h2>Stops on the route</h2>${list(t.stops)}</section><section><h2>Suggested plan</h2>${list(t.plan, 'list plan')}</section><section><h2>Questions about this tour</h2>${faqHtml(t.faq)}</section></div><aside class="side">${facts([['Duration', t.days], ['Round trip', t.dist], ['Starts from', 'Thanjavur'], ['Fare', 'On request']], msg)}${form(t.name, 'Plan this tour')}${datalist}</aside></div></div><section class="band tint"><div class="wrap"><h2 style="margin-bottom:28px">Read more about the places</h2><div class="grid">${t.dest.map(s => card(byslug[s])).join('')}</div></div></section>` });
}

// ---------- services ----------
page({ url: '/services/', title: 'Taxi and Travel Services in Thanjavur | Mukund Tours', desc: 'Local taxi, outstation cabs, temple trips, Trichy airport transfers and tempo traveller rental from Thanjavur, 24/7. Call 7418520656 or 8608564762.', crumbs: [['Services', '/services/']], og: 'thanjavur',
  body: hero({ pic: 'thanjavur-2', h1: 'Travel services in Thanjavur', p: 'One number for a station drop, a wedding party or a week of temples.', c: [['Services', '/services/']] }) + `<section class="band"><div class="wrap grid g3">${services.map(svcCard).join('').replace(/h3>/g, 'h2>').replace(/<h2>/g, '<h2 style="font-size:24px;margin:14px 0 4px">')}</div></section>` });
for (const s of services) {
  const c = [['Services', '/services/'], [s.name, `/services/${s.slug}/`]], msg = `Hello Mukund Tours & Travels, I need: ${s.name}.`;
  page({ url: `/services/${s.slug}/`, title: `${s.title} | Mukund Tours`.length <= 62 ? `${s.title} | Mukund Tours` : s.title, desc: `${s.short} Mukund Tours & Travels, Ganapathy Nagar, Thanjavur. Open 24/7. Call ${P1}.`, crumbs: c, og: s.pic,
    ld: [{ '@type': 'Service', name: s.name, serviceType: s.name, description: s.intro[0], provider, areaServed: [{ '@type': 'City', name: 'Thanjavur' }, { '@type': 'State', name: 'Tamil Nadu' }] }, faqLd(s.faq)],
    body: hero({ pic: s.pic, h1: /Thanjavur/.test(s.name) ? s.name : s.name + ' from Thanjavur', p: s.short, c, msg }) + `<div class="band"><div class="wrap two"><div><section><h2>How it works</h2><p class="lead">${esc(s.intro[0])}</p><p>${esc(s.intro[1])}</p></section><section><h2>What you can book</h2>${list(s.points)}</section>${s.areas ? `<section><h2>Areas we serve in and around Thanjavur</h2><ul class="areas">${s.areas.map(a => `<li>${a}</li>`).join('')}</ul></section>` : ''}<section><h2>Questions</h2>${faqHtml(s.faq)}</section></div><aside class="side">${form()}${datalist}</aside></div></div><section class="band tint"><div class="wrap"><h2 style="margin-bottom:28px">Popular trips from Thanjavur</h2><div class="grid">${feat.slice(1, 5).map(d => card(d)).join('')}</div></div></section>` });
}

// ---------- vehicles, about, contact, faq, credits ----------
page({ url: '/vehicles/', title: 'Dzire, Innova & Tempo Traveller for Rent in Thanjavur', desc: 'Compare vehicles for hire in Thanjavur: Dzire sedan, Innova and tempo traveller, with seating and the trips each one suits. Call 7418520656.', crumbs: [['Vehicles', '/vehicles/']], og: 'innova',
  body: hero({ pic: 'innova', h1: 'Vehicles for hire in Thanjavur', p: 'All types of vehicles, from a sedan for two to transport for a full wedding party.', c: [['Vehicles', '/vehicles/']] }) + `<section class="band"><div class="wrap"><div class="grid g3">${fleet.map(fleetCard).join('').replace(/h3>/g, 'h2>').replace(/<h2>/g, '<h2 style="font-size:24px;margin:14px 0 4px">')}</div><p style="margin-top:28px">Photos show the model type and not the exact vehicle. We confirm the vehicle, seating and fare when you book.</p></div></section><section class="band tint"><div class="wrap brief"><div><h2>Which one do you need?</h2>${list([['1 to 4 people with light bags', 'Sedan. Easy in town lanes and economical on long drives.'], ['5 to 7 people, or elders who need space', 'Innova. Easier to get in and out of, and steady on ghat roads.'], ['8 to 17 people', 'Tempo traveller. Everyone together, with one plan and one driver.'], ['More than 17 people', 'Call us with the head count, and we will arrange a larger vehicle.']])}</div>${form('', 'Check availability')}${datalist}</div></section>` });
page({ url: '/about/', title: 'About Mukund Tours & Travels, Thanjavur', desc: 'Mukund Tours & Travels is a 24/7 taxi and tour operator at Ganapathy Nagar, M.C. Road, Thanjavur, run by D.R. Rajesh. Trips across Tamil Nadu.', crumbs: [['About', '/about/']], ld: [{ '@type': 'AboutPage', url: S + '/about/', about: provider }],
  body: hero({ pic: 'thanjavur', h1: 'Your trusted travel partner in Thanjavur', p: 'Safe journey, happy memories.', c: [['About', '/about/']] }) + `<div class="band"><div class="wrap two"><div><section><h2>Who we are</h2><p class="lead">Mukund Tours &amp; Travels is a taxi and tour operator in Thanjavur, Tamil Nadu. We arrange vehicles with drivers for local trips, outstation tours and temple circuits across the state.</p><p>When you call, you speak to ${cfg.contact}. You tell us where you are going and who is coming, and we suggest the vehicle, the start time and the route.</p></section><section><h2>How we work</h2>${list([['We are local', 'Our office is in Ganapathy Nagar. We know the delta’s roads, temple timings and festival days.'], ['We answer at any hour', 'The service is 24/7, for early darshan, late trains and everything between.'], ['You know the fare first', 'We quote for your plan before you confirm, and tell you which extras apply.'], ['The plan is yours', 'Add a stop, skip a stop or rest for the afternoon.']])}</section></div><aside class="side">${facts([['Name', cfg.name], ['Contact', cfg.contact], ['Base', 'Thanjavur ' + cfg.pin], ['Area', 'All Tamil Nadu'], ['Hours', '24/7']])}</aside></div></div>` });
page({ url: '/contact/', title: 'Contact Mukund Tours & Travels, Thanjavur | 7418520656', desc: 'Call 7418520656 or 8608564762, or visit 15C, Ganapathy Nagar, M.C. Road, Thanjavur 613007. Taxi and tour bookings, 24 hours a day.', crumbs: [['Contact', '/contact/']], ld: [{ '@type': 'ContactPage', url: S + '/contact/', about: provider }],
  body: `<section class="band tint"><div class="wrap">${crumb([['Contact', '/contact/']])}<div class="brief" style="margin-top:28px"><div><h1>Call, message or visit us</h1><p class="lead" style="margin-top:18px">Bookings are open 24 hours, every day.</p>${list([['Phone', '@phones'], ['Email', '@mail'], ['Ask for', cfg.contact], ['Office', address]]).replace('@phones', `<a href="${tel(P1)}">${show(P1)}</a> or <a href="${tel(P2)}">${show(P2)}</a>`).replace('@mail', `<a href="mailto:${cfg.email}">${cfg.email}</a>`)}<div class="btns" style="margin-top:20px">${callBtn()}<a class="btn line" href="https://www.google.com/maps/search/?api=1&amp;query=${mapQ}" target="_blank" rel="noopener">Get directions</a></div></div>${form('', 'Send an enquiry')}${datalist}</div></div></section><section class="band"><div class="wrap"><h2 style="margin-bottom:22px">Find us on M.C. Road</h2><iframe title="Map of Ganapathy Nagar, M.C. Road, Thanjavur" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${mapQ}&amp;output=embed"></iframe></div></section>` });
const allFaq = [...faqs, services[0].faq[0], services[1].faq[2], ...services[2].faq.slice(1), ...services[3].faq.slice(0, 2), services[4].faq[0], tours[0].faq[0], tours[1].faq[0]];
page({ url: '/faq/', title: 'Thanjavur Taxi and Tour FAQ | Mukund Tours & Travels', desc: 'Answers on booking a taxi in Thanjavur, fares, vehicles, airport transfers, temple timings and tour planning with Mukund Tours & Travels.', crumbs: [['FAQ', '/faq/']], ld: [faqLd(allFaq)],
  body: `<section class="band"><div class="wrap two"><div>${crumb([['FAQ', '/faq/']])}<h1 style="margin:28px 0">Questions before you book</h1>${faqHtml(allFaq)}</div><aside class="side">${form()}${datalist}</aside></div></section>` });
page({ url: '/photo-credits/', noindex: true, title: 'Photo credits | Mukund Tours & Travels', desc: 'Photographers and licences for the images on this site.', crumbs: [['Photo credits', '/photo-credits/']],
  body: `<section class="band"><div class="wrap">${crumb([['Photo credits', '/photo-credits/']])}<h1 style="margin:28px 0 16px">Photo credits</h1><p>These photographs come from Wikimedia Commons and are used under the licences shown. They have been resized and compressed, and some are cropped by the page layout.</p><div class="scroll"><table><thead><tr><th>Photo</th><th>Photographer</th><th>Licence</th></tr></thead><tbody>${Object.values(photos).map(p => `<tr><td><a href="${esc(p.page)}" rel="noopener">${esc(p.alt)}</a></td><td>${esc(p.by || 'See source page')}</td><td>${p.licurl ? `<a href="${esc(p.licurl)}" rel="license noopener">${esc(p.lic)}</a>` : esc(p.lic)}</td></tr>`).join('')}</tbody></table></div></div></section>` });

page({ url: '/404.html', noindex: true, title: 'Page not found | Mukund Tours & Travels', desc: 'This page does not exist.', body: `<section class="band"><div class="wrap"><h1>This road ends here</h1><p class="lead" style="margin:18px 0 26px">The page you wanted has moved or never existed.</p><div class="btns"><a class="btn call" href="/">Go to the home page</a><a class="btn line" href="/destinations/">See destinations</a></div></div></section>` });

// ---------- crawler files ----------
const w = (f, s) => fs.writeFileSync(path.join(OUT, f), s);
w('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${pages.map(p => `<url><loc>${S}${p.url}</loc><lastmod>${today}</lastmod><image:image><image:loc>${S}${p.og}</image:loc></image:image></url>`).join('\n')}\n</urlset>\n`);
w('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${S}/sitemap.xml\n`);
w('llms.txt', `# ${cfg.name}\n\n> Taxi and tour operator in Thanjavur, Tamil Nadu, India. Open 24/7. Local cabs, outstation trips, temple tours, airport transfers and tempo traveller rental across Tamil Nadu.\n\n- Contact: ${cfg.contact}, +91 ${P1}, +91 ${P2}, ${cfg.email}\n- Address: ${address}, India\n- Vehicles: Dzire sedan, Innova, tempo traveller and other types on request\n- Fares: quoted on request\n\n` + [['Services', '/services/.+'], ['Tour packages', '/tours/.+'], ['Destinations from Thanjavur', '/destinations/.+'], ['Company', '/(about|contact|faq|vehicles)/']].map(([h, r]) => `## ${h}\n\n${pages.filter(p => new RegExp('^' + r + '$').test(p.url)).map(p => `- [${p.title}](${S}${p.url}): ${p.desc}`).join('\n')}\n`).join('\n'));
console.log(pages.length + 2, 'pages built');
if (/YOUR-DOMAIN/.test(S)) console.warn('WARNING: set siteUrl in site.config.mjs to the real domain and build again before publishing.');

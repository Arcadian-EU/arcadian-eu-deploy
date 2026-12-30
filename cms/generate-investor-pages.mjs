import {readFile, writeFile, mkdir, readdir} from 'node:fs/promises';
import {refreshSiteLanguages} from './site-languages.mjs';

import {navigation, writeProductPages} from './product-pages.mjs';
import {wordmark} from './landing.mjs';
import {copy as menu} from './product-copy.mjs';

const root = new URL('../static-site/', import.meta.url);
const release = 'investors-20261230-t12';
const roadmapAsOf = '2026-12-30';
const asOfLabel = roadmapAsOf.split('-').reverse().join('.');
const softwareMonth = '2026-12';
// Company split follows the owner's approved August 2026 chronology.
const companySplitMonth = '2026-08';
// Calendar anchors are the starts of the displayed periods, not promised completion dates.
const roadmapDates = ['2025-03-01', '2026-08-01', '2026-10-01', '2026-12-01', '2027-01-01', '2027-04-01', '2028-01-01', '2029-01-01'];
const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
// Identity, portrait and contacts match the homepage. Team/scope: owner, 2026-10-15.
// KBO/BCE and employer registration are separate planned steps:
// https://business.belgium.be/start-a-business/register-your-business/register-as-a-company
// Career dates: founder's LinkedIn, read 2026-10-15. Collaborations: owner statement.
// KBO confirms identity; it does not establish the commercial relationship.
// Radiance's Schoten entity was confirmed by the owner after the register lookup.
// Suren Electro belongs to the TRADE-PASS period, as clarified by the owner.
// EUR account and exact beneficiary name supplied/confirmed by the owner, 2026-10-15.
const bankDetails = {beneficiary: 'ARCADIAN Sp. z o.o.', iban: 'LT263250099245830416', bic: 'REVOLT21'};
const collaborators = [
  ['Suren Electro BV', '0747730537', 'SUREN ELECTRO BV'],
  ['Cleys BV', '0471821955', 'CLEYS BV'],
  ['Radiance Belgium NV', '0536830662', 'RADIANCE BELGIUM NV'],
];
const corporateLinkedIn = 'https://www.linkedin.com/company/arcadian-eu/';
const companyLinks = text => collaborators.reduce((html, [name, number, legalName]) => html.replaceAll(name, `<a href="https://kbopub.economie.fgov.be/kbopub/zoeknummerform.html?nummer=${number}" target="_blank" rel="noopener noreferrer" title="KBO · ${legalName} · ${number}">${name}</a>`), esc(text));
const copy = {
  en: {
    prefix: '',
    hero: 'Renovating homes', heroAccent: 'for resale',
    lead: 'We’re looking for investors who buy older homes in Belgium and fund their renovation.',
    investmentText: 'Arcadian designs and carries out the renovation, from wiring and plumbing to the final finishes. We hand the house back ready for sale.',
    contact: 'Discuss a property', investmentTitle: 'Have a house in mind?',
    details: 'Company and bank details',
    roadmapTitle: 'Milestones', roadmapNote: 'Planned dates. Timing may change.', nowLabel: 'NOW',
    software: {
      date: 'DEC 2026',
      core: 'Crews log hours on iPhone. The office runs payroll in Core.',
      one: 'Encrypted VPN tunnels, Vault and Wallets in private testing. Pulse tracks markets on Mac.',
    },
    splitLabel: 'Separate paths', forkLabel: 'Trade-Pass follows a separate path. Arcadian continues along this roadmap.',
    history: [
      ['MAR 2025 – AUG 2026', 'Construction', 'TRADE-PASS Sp. z o.o.', 'Construction projects with Suren Electro BV.'],
      ['AUG 2026', '', '', ''],
    ],
    stages: [
      ['2026 / Q4', 'Current', 'ARCADIAN Sp. z o.o.', 'Projects with Cleys BV and Radiance Belgium NV.'],
      ['2027 / Q1', 'Planned', 'Belgian employer', 'Register with KBO/BCE and as an employer with RSZ/ONSS.'],
      ['2027 / Q2', 'Planned', 'Complete renovation', 'Take on the full scope: building systems, plumbing, roofs, facades and finishes.'],
      ['2028', 'Planned', 'Land acquisition', 'Acquire land for a development project.'],
      ['2029', 'Planned', 'Build. Sell.', 'Build the property and sell the completed asset.'],
    ],
    founderRole: 'Founder · Design & delivery',
    founderBio: 'I design electrical and plumbing systems and take responsibility for project delivery.',
    emailLabel: 'Email', whatsappLabel: 'WhatsApp',
    companyLabel: 'Polish limited liability company', addressCountry: 'Poland',
    accountLabel: 'EUR account', beneficiaryLabel: 'Beneficiary', accountNote: 'Transfers under a signed agreement.', skip: 'Skip to content',
  },
  nl: {
    prefix: 'nl/',
    hero: 'Woningen renoveren', heroAccent: 'voor verkoop',
    lead: 'We zoeken investeerders die oudere woningen in België kopen en de renovatie financieren.',
    investmentText: 'Arcadian maakt het ontwerp en voert de renovatie uit, van de technische installaties tot de afwerking. We leveren de woning verkoopklaar op.',
    contact: 'Project bespreken', investmentTitle: 'Een woning op het oog?',
    details: 'Bedrijfs- en bankgegevens',
    roadmapTitle: 'Mijlpalen', roadmapNote: 'Geplande termijnen. Timing kan wijzigen.', nowLabel: 'NU',
    software: {
      date: 'DEC 2026',
      core: 'Ploegen boeken uren op hun iPhone. Het kantoor verwerkt de lonen in Core.',
      one: 'Besloten test van versleutelde VPN-tunnels, Vault en Wallets. Pulse volgt de markten op Mac.',
    },
    splitLabel: 'Eigen trajecten', forkLabel: 'Trade-Pass volgt een eigen koers. Arcadian gaat verder volgens deze roadmap.',
    history: [
      ['MRT 2025 – AUG 2026', 'Bouwactiviteiten', 'TRADE-PASS Sp. z o.o.', 'Bouwprojecten met Suren Electro BV.'],
      ['AUG 2026', '', '', ''],
    ],
    stages: [
      ['2026 / Q4', 'Huidig', 'ARCADIAN Sp. z o.o.', 'Projecten met Cleys BV en Radiance Belgium NV.'],
      ['2027 / Q1', 'Gepland', 'Belgische werkgever', 'Inschrijving in de KBO/BCE en registratie als werkgever bij de RSZ/ONSS.'],
      ['2027 / Q2', 'Gepland', 'Totaalrenovatie', 'Het volledige werkpakket opnemen: installaties, sanitair, daken, gevels en afwerking.'],
      ['2028', 'Gepland', 'Grond kopen', 'Grond aankopen voor een bouwproject.'],
      ['2029', 'Gepland', 'Bouwen. Verkopen.', 'Het pand bouwen en het afgewerkte vastgoed verkopen.'],
    ],
    founderRole: 'Oprichter · Ontwerp & uitvoering',
    founderBio: 'Ik ontwerp elektrische en sanitaire systemen en neem de verantwoordelijkheid voor de projectuitvoering.',
    emailLabel: 'E-mail', whatsappLabel: 'WhatsApp',
    companyLabel: 'Poolse vennootschap met beperkte aansprakelijkheid', addressCountry: 'Polen',
    accountLabel: 'EUR-rekening', beneficiaryLabel: 'Begunstigde', accountNote: 'Overschrijvingen op basis van een ondertekende overeenkomst.', skip: 'Naar de inhoud',
  },
  pl: {
    prefix: 'pl/',
    hero: 'Remonty domów', heroAccent: 'na sprzedaż',
    lead: 'Szukamy inwestorów, którzy kupują starsze domy w Belgii i finansują ich remont.',
    investmentText: 'Arcadian opracowuje projekt i prowadzi remont, od instalacji po wykończenie. Oddajemy dom gotowy do sprzedaży.',
    contact: 'Omówmy projekt', investmentTitle: 'Masz już dom na oku?',
    details: 'Dane firmy i rachunku bankowego',
    roadmapTitle: 'Kamienie milowe', roadmapNote: 'Planowane terminy. Harmonogram może się zmienić.', nowLabel: 'TERAZ',
    software: {
      date: 'XII 2026',
      core: 'Ekipy zapisują godziny na iPhonie. Biuro nalicza płace w Core.',
      one: 'Zamknięte testy szyfrowanych tuneli VPN, Vault i Wallets. Pulse śledzi rynki na Macu.',
    },
    splitLabel: 'Osobne kierunki', forkLabel: 'Trade-Pass podąża osobną drogą. Arcadian kontynuuje rozwój zgodnie z tym planem.',
    history: [
      ['III 2025 – VIII 2026', 'Budownictwo', 'TRADE-PASS Sp. z o.o.', 'Prace budowlane z Suren Electro BV.'],
      ['VIII 2026', '', '', ''],
    ],
    stages: [
      ['2026 / Q4', 'Obecnie', 'ARCADIAN Sp. z o.o.', 'Wspólne projekty z Cleys BV i Radiance Belgium NV.'],
      ['2027 / Q1', 'Planowane', 'Pracodawca w Belgii', 'Wpis do KBO/BCE i rejestracja jako pracodawca w RSZ/ONSS.'],
      ['2027 / Q2', 'Planowane', 'Kompleksowe remonty', 'Pełny zakres prac: instalacje sanitarne i elektryczne, dachy, elewacje oraz wykończenie.'],
      ['2028', 'Planowane', 'Zakup gruntu', 'Zakup gruntu pod projekt budowlany.'],
      ['2029', 'Planowane', 'Budowa. Sprzedaż.', 'Budowa nieruchomości i sprzedaż gotowego obiektu.'],
    ],
    founderRole: 'Założyciel · Projektowanie i realizacja',
    founderBio: 'Projektuję instalacje elektryczne i sanitarne oraz odpowiadam za realizację projektu.',
    emailLabel: 'E-mail', whatsappLabel: 'WhatsApp',
    companyLabel: 'Polska spółka z ograniczoną odpowiedzialnością', addressCountry: 'Polska',
    accountLabel: 'Rachunek EUR', beneficiaryLabel: 'Odbiorca', accountNote: 'Przelewy na podstawie podpisanej umowy.', skip: 'Przejdź do treści',
  },
};

copy.de = {
  prefix: 'de/',
  hero: 'Häuser sanieren', heroAccent: 'und weiterverkaufen',
  lead: 'Wir suchen Investoren, die ältere Häuser in Belgien kaufen und die Sanierung finanzieren.',
  investmentText: 'Arcadian plant und saniert das Haus von der Haustechnik bis zum Innenausbau. Wir übergeben es verkaufsfertig.',
  contact: 'Projekt besprechen', investmentTitle: 'Ein Haus im Blick?',
  details: 'Firmen- und Bankdaten',
  roadmapTitle: 'Meilensteine', roadmapNote: 'Geplante Termine. Der Zeitplan kann sich ändern.', nowLabel: 'JETZT',
  software: {
    date: 'DEZ 2026',
    core: 'Teams erfassen Stunden auf dem iPhone. Das Büro berechnet die Löhne in Core.',
    one: 'Interner Test von verschlüsselten VPN-Tunneln, Vault und Wallets. Pulse zeigt Marktdaten auf dem Mac.',
  },
  splitLabel: 'Getrennte Wege', forkLabel: 'Trade-Pass geht einen eigenen Weg. Arcadian setzt diesen Entwicklungsplan fort.',
  history: [
    ['MÄR 2025 – AUG 2026', 'Bautätigkeit', 'TRADE-PASS Sp. z o.o.', 'Bauprojekte mit Suren Electro BV.'],
    ['AUG 2026', '', '', ''],
  ],
  stages: [
    ['2026 / Q4', 'Aktuell', 'ARCADIAN Sp. z o.o.', 'Projekte mit Cleys BV und Radiance Belgium NV.'],
    ['2027 / Q1', 'Geplant', 'Arbeitgeber in Belgien', 'Eintrag in die KBO/BCE und Anmeldung als Arbeitgeber beim RSZ/ONSS.'],
    ['2027 / Q2', 'Geplant', 'Komplettsanierung', 'Den gesamten Leistungsumfang übernehmen: Gebäudetechnik, Sanitär, Dächer, Fassaden und Ausbau.'],
    ['2028', 'Geplant', 'Grundstückskauf', 'Ein Grundstück für ein Bauprojekt erwerben.'],
    ['2029', 'Geplant', 'Bauen. Verkaufen.', 'Die Immobilie bauen und das fertige Objekt verkaufen.'],
  ],
  founderRole: 'Gründer · Planung und Ausführung',
  founderBio: 'Ich plane Elektro- und Sanitäranlagen und verantworte die Projektabwicklung.',
  emailLabel: 'E-Mail', whatsappLabel: 'WhatsApp', companyLabel: 'Polnische Gesellschaft mit beschränkter Haftung', addressCountry: 'Polen',
  accountLabel: 'EUR-Konto', beneficiaryLabel: 'Empfänger', accountNote: 'Überweisungen auf Grundlage eines unterzeichneten Vertrags.', skip: 'Zum Inhalt',
};

for (const [locale, c] of Object.entries(copy)) {
  // Keep each explanatory block within the owner's requested 180 characters.
  for (const text of [c.lead, c.software.core, c.software.one, c.roadmapNote, c.founderBio, c.investmentText, c.accountNote, ...c.history.map(stage => stage[3]), ...c.stages.map(stage => stage[3])]) {
    if ([...text].length > 180) throw new Error(`${locale}: block exceeds 180 characters (${[...text].length}): ${text}`);
  }
  const home = await readFile(new URL(`${c.prefix}index.html`, root), 'utf8');
  const pageTitle = `${menu[locale].investors} · ${c.hero} ${c.heroAccent}`;
  const nav = navigation(locale, 'investors/', c.contact);
  let footer = home.match(/<footer\b[\s\S]*?<\/footer>/)[0];
  footer = footer.replaceAll('href="/investors/"', `href="/${c.prefix}investors/"`);
  const path = `/${c.prefix}investors/`;
  const email = 'mailto:info@arcadian-eu.com?subject=' + encodeURIComponent(`Arcadian | ${c.contact}`);
  // One December milestone on the existing axis. Private testing is not a public release.
  const entries = [...c.history, c.stages[0], [c.software.date], ...c.stages.slice(1)];
  if (entries.length !== roadmapDates.length) throw new Error('Roadmap labels and dates are out of sync');
  const timeline = entries.map(([date, status, title, text], i) => {
    const software = roadmapDates[i].startsWith(softwareMonth);
    const isSplit = roadmapDates[i].startsWith(companySplitMonth);
    const current = i === c.history.length || software;
    const classes = [i < c.history.length ? 'is-past' : current ? 'is-current' : '', software ? 'is-software' : '', isSplit ? 'is-split' : ''].filter(Boolean).join(' ');
    const splitMarker = isSplit ? `<div class="inv-split-marker" role="note" aria-label="${esc(c.splitLabel)}: ${esc(date)}"><span class="inv-now-label">${esc(c.splitLabel)}<time datetime="${companySplitMonth}">${esc(date)}</time></span><span class="inv-now-arrow" aria-hidden="true"></span></div>` : '';
    const splitInline = isSplit ? `<span class="inv-split-inline" aria-hidden="true">${esc(c.splitLabel)} · <time datetime="${companySplitMonth}">${esc(date)}</time></span>` : '';
    const nowInline = software ? `<span class="inv-now-inline" aria-hidden="true">${esc(c.nowLabel)} · <time datetime="${roadmapAsOf}">${asOfLabel}</time></span>` : '';
    const companyFork = isSplit ? `<div class="inv-company-fork" role="img" aria-label="${esc(c.forkLabel)}"><svg class="inv-fork-horizontal" viewBox="0 0 172 90" preserveAspectRatio="none" aria-hidden="true"><path class="inv-fork-main" d="M0 0H142M136 -4L142 0L136 4"/><path class="inv-fork-separate" d="M0 0C0 28 28 46 50 46H142M136 42L142 46L136 50"/></svg><svg class="inv-fork-vertical" viewBox="0 0 240 76" aria-hidden="true"><path class="inv-fork-main" d="M0 -26V68M-4 62L0 68L4 62"/><path class="inv-fork-separate" d="M0 -26C0 -6 20 30 46 30H210M204 26L210 30L204 34"/></svg><span class="inv-path-main" aria-hidden="true">ARCADIAN</span><span class="inv-path-separate" aria-hidden="true">TRADE-PASS</span></div>` : '';
    const stageDate = `<span class="inv-stage-date">${esc(date)}</span>`;
    let stageCopy;
    if (isSplit) {
      stageCopy = `<div class="inv-stage-copy inv-fork-copy">${stageDate}${splitInline}${companyFork}</div>`;
    } else if (software) {
      stageCopy = `<div class="inv-stage-copy">${stageDate}${nowInline}
        <div id="roadmap-core"><h3><a href="https://werfvolt.be/" target="_blank" rel="noopener noreferrer">${wordmark()}Werfvolt Core <span aria-hidden="true">↗</span></a></h3><p>${esc(c.software.core)}</p></div>
        <div id="roadmap-one"><h3><a href="/${c.prefix}#one">${wordmark()}Werfvolt One <span aria-hidden="true">→</span></a></h3><p>${esc(c.software.one)}</p></div>
      </div>`;
    } else {
      stageCopy = `<div class="inv-stage-copy">${stageDate}<span class="inv-status">${esc(status)}</span><h3>${esc(title)}</h3><p>${companyLinks(text)}</p></div>`;
    }
    return `<li data-roadmap-date="${roadmapDates[i]}"${classes ? ` class="${classes}"` : ''}><span class="inv-wire" aria-hidden="true"></span><span class="inv-milestone" aria-hidden="true"></span>${splitMarker}${stageCopy}</li>`;
  }).join('');
  const main = `
  <main id="main-content" class="main">
    <section id="partnership" class="inv-contact" aria-labelledby="partnership-title">
      <div class="inv-wrap">
        <div class="inv-contact-grid">
          <header id="expertise" class="inv-offer">
            <span class="eyebrow">${esc(menu[locale].investors)}</span>
            <h1 id="partnership-title">${esc(c.hero)} <span>${esc(c.heroAccent)}</span></h1>
            <p>${esc(c.lead)}</p>
            <p>${esc(c.investmentText)}</p>
          </header>
          <article id="project-contact" class="inv-investment" aria-labelledby="contact-title">
            <h2 id="contact-title">${esc(c.investmentTitle)}</h2>
            <div class="inv-founder">
              <span class="av"><img src="/assets/img/team/tony-k.png?v=ae92cf41a42ff6243383db607a632ca00095facf" alt="" width="800" height="800"></span>
              <div><a href="https://www.linkedin.com/in/tony-k-52657a164/" target="_blank" rel="noopener noreferrer" aria-label="TONY K. · LinkedIn">TONY K. <span aria-hidden="true">↗</span></a>
                <span class="inv-founder-role">${esc(c.founderRole)}</span></div>
            </div>
            <p>${esc(c.founderBio)}</p>
            <div class="inv-contact-links"><a href="${esc(email)}"><span>${esc(c.emailLabel)}</span>info@arcadian-eu.com <span aria-hidden="true">↗</span></a><a href="https://wa.me/32466495409" target="_blank" rel="noopener noreferrer"><span>${esc(c.whatsappLabel)}</span>+32 466 495 409 <span aria-hidden="true">↗</span></a></div>
          </article>
        </div>
        <details class="inv-credentials">
          <summary>${esc(c.details)}</summary>
          <div class="inv-company-grid">
            <div class="inv-company"><h3>ARCADIAN Sp. z o.o.</h3><p>${esc(c.companyLabel)}</p><address>ul. Ostrobramska 101/4, 04-041 Warszawa, ${esc(c.addressCountry)}</address><dl><div><dt>KRS</dt><dd>0001242523</dd></div><div><dt>VAT EU</dt><dd>PL1133202795</dd></div><div><dt>REGON</dt><dd>544816335</dd></div></dl></div>
            <div class="inv-account"><div class="inv-account-heading"><h3>${esc(c.accountLabel)}</h3></div><dl class="inv-bank-details"><div><dt>${esc(c.beneficiaryLabel)}</dt><dd>${esc(bankDetails.beneficiary)}</dd></div><div><dt>IBAN</dt><dd><code>${esc(bankDetails.iban.match(/.{1,4}/g).join(' '))}</code></dd></div><div><dt>BIC</dt><dd><code>${esc(bankDetails.bic)}</code></dd></div></dl><p>${esc(c.accountNote)}</p></div>
          </div>
        </details>
      </div>
    </section>
    <section id="roadmap" class="inv-roadmap inv-section blueprint" aria-labelledby="roadmap-title"><div class="inv-wrap">
      <div class="inv-track-heading" id="construction-history"><h2 id="roadmap-title">${esc(c.roadmapTitle)} <span>2025 – 2029</span></h2><a href="${corporateLinkedIn}" target="_blank" rel="noopener noreferrer" aria-label="ARCADIAN · LinkedIn">ARCADIAN · LinkedIn <span aria-hidden="true">↗</span></a></div>
      <div class="inv-roadmap-track">
        <ol class="inv-timeline" aria-label="${esc(c.roadmapTitle)}">${timeline}</ol>
        <div class="inv-now" role="note" aria-label="${esc(c.nowLabel)}: ${asOfLabel}" data-now-label="${esc(c.nowLabel)}" hidden><span class="inv-now-label">${esc(c.nowLabel)}<time datetime="${roadmapAsOf}">${asOfLabel}</time></span><span class="inv-now-arrow" aria-hidden="true"></span></div>
      </div>
      <p class="inv-note">${esc(c.roadmapNote)}</p>
    </div></section>
  </main>`;
  const html = `<!DOCTYPE html>
<html lang="${locale}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc((esc(pageTitle) + ' | ARCADIAN').length > 70 ? menu[locale].investors : pageTitle)} | ARCADIAN</title>
  <meta name="description" content="${esc(c.lead)}">
  <meta name="theme-color" content="#0b1020">
  <meta name="arcadian-release" content="${release}">
  <link rel="canonical" href="https://arcadian-eu.com${path}">
${Object.entries(copy).map(([key, value]) => `  <link rel="alternate" hreflang="${key}" href="https://arcadian-eu.com/${value.prefix}investors/">`).join('\n')}
  <link rel="alternate" hreflang="x-default" href="https://arcadian-eu.com/investors/">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="ARCADIAN">
  <meta property="og:title" content="${esc(pageTitle)} | ARCADIAN">
  <meta property="og:description" content="${esc(c.lead)}">
  <meta property="og:url" content="https://arcadian-eu.com${path}">
  <meta property="og:locale" content="${{en: 'en_GB', nl: 'nl_BE', de: 'de_DE', pl: 'pl_PL'}[locale]}">
  <meta property="og:image" content="https://arcadian-eu.com/assets/img/arcadian-t12-profile.png">
  <meta property="og:image:width" content="1024">
  <meta property="og:image:height" content="1024">
  <meta property="og:image:alt" content="ARCADIAN">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(pageTitle)} | ARCADIAN">
  <meta name="twitter:description" content="${esc(c.lead)}">
  <meta name="twitter:image" content="https://arcadian-eu.com/assets/img/arcadian-t12-profile.png">
  <link href="/assets/img/arcadian-t12-web.png" rel="icon" type="image/png">
  <link href="/assets/img/arcadian-t12-profile.png" rel="apple-touch-icon">
  <link href="/assets/css/arcadian.css?v=contacts-20261005" rel="stylesheet">
  <link href="/assets/css/legal-footer.css?v=ae92cf41a42ff6243383db607a632ca00095facf" rel="stylesheet">
  <link href="/assets/css/investors.css?v=${release}" rel="stylesheet">
</head>
<body class="index-page investor-page">
  <a class="inv-skip" href="#main-content">${esc(c.skip)}</a>
  ${nav}
${main}
${footer}
  <script src="/assets/js/arcadian.js?v=ae92cf41a42ff6243383db607a632ca00095facf"></script>
  <script src="/assets/js/investors.js?v=${release}"></script>
  <script src="/assets/js/cookie-preferences.js?v=ae92cf41a42ff6243383db607a632ca00095facf"></script>
  <script src="/assets/js/wv-beacon.js" defer></script>
</body>
</html>
`;
  const destination = new URL(`${c.prefix}investors/`, root);
  await mkdir(destination, {recursive: true});
  await writeFile(new URL('index.html', destination), html);
  await writeProductPages(root, locale, c.contact);
}

// Keep the existing site navigation in its selected language.
async function localizeLinks(directory, prefix = '') {
  for (const entry of await readdir(directory, {withFileTypes: true})) {
    if (['assets', 'dist'].includes(entry.name) || entry.name.startsWith('.')) continue;
    const file = new URL(entry.name + (entry.isDirectory() ? '/' : ''), directory);
    const relative = prefix + entry.name;
    if (entry.isDirectory()) { await localizeLinks(file, relative + '/'); continue; }
    if (!entry.name.endsWith('.html')) continue;
    const locale = relative.startsWith('nl/') ? 'nl' : relative.startsWith('de/') ? 'de' : relative.startsWith('pl/') ? 'pl' : 'en';
    if (locale === 'en') continue;
    const original = await readFile(file, 'utf8');
    const updated = original.replace(/<div class="(?:nav-links|ft-col)"[^>]*>[\s\S]*?<\/div>/g, block => block.replaceAll('href="/investors/"', `href="/${locale}/investors/"`));
    if (updated !== original) await writeFile(file, updated);
  }
}
await localizeLinks(root);
await refreshSiteLanguages(root);
console.log('Generated concise investor roadmap and EN, NL, DE, PL language menus; explanatory blocks <= 180 characters.');

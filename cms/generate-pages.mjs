import {readFile, mkdir, writeFile, readdir} from 'node:fs/promises';
import {siteContacts, contactFacts, contactStrip, contactConfirmation} from './site-contacts.mjs';
import {execFileSync} from 'node:child_process';
import {languageMenu} from './site-languages.mjs';

const site = new URL('../static-site/', import.meta.url);
const workerEarnings = JSON.parse(await readFile(new URL('./worker-earnings.json', import.meta.url), 'utf8'));
const earningsOverview = locale => {
  const copy = workerEarnings.locales[locale];
  const number = new Intl.NumberFormat(locale);
  const cards = workerEarnings.roles.map(role => {
    const amount = role.from === role.to ? `≈ €${number.format(role.from)}` : `€${number.format(role.from)}–${number.format(role.to)}`;
    const reference = role.unit_reference?.scope === 'facades' ? `<span class="worker-earning-reference">(${copy.facadeReference.replace('{from}', number.format(role.unit_reference.from)).replace('{to}', number.format(role.unit_reference.to))})</span>` : '';
    return `<article class="worker-earning"><h3>${copy.roles[role.key]}</h3><p class="worker-earning-amount">${amount}${reference}</p></article>`;
  }).join('');
  return `<section class="worker-earnings" aria-labelledby="worker-earnings-title"><h2 id="worker-earnings-title">${copy.title}</h2><p class="worker-earnings-basis">${copy.basis}</p><div class="worker-earnings-grid">${cards}</div><p class="worker-earnings-note">${copy.note} ${copy.housing}</p></section>`;
};

execFileSync('python3', [new URL('./generate-german-pages.py', import.meta.url).pathname], {stdio: 'inherit'});
const locales = {
  en: {prefix: '', work: 'Our work', electrical: 'Electrical engineering & installation', rates: 'Work with Arcadian', intro: 'Electrical design, installation and facade renovation. Selected drawings, completed finishes and details from site delivery.', electricalIntro: 'Single-line diagrams, lighting and power layouts, distribution boards and cable infrastructure. Selected engineering drawings and installation work.', ratesIntro: 'Cooperation terms for employees, independent specialists and crews. Each published position states the payment basis and what is expected.', all: 'All work', finishing: 'Finishing & renovation', facades: 'Facades', electricalFilter: 'Electrical', loading: 'Loading…', more: 'Show more', cta: 'Discuss your project or cooperation with our team.', contact: 'Contact Arcadian', close: 'Close', prev: 'Previous photograph', next: 'Next photograph', homeIntro: 'Site delivery, documented.', homeDescription: 'Explore completed work or discuss joining our delivery teams.', renovationDescription: 'Finishing, renovation and facade projects, with photographs and scope of work.', electricalDescription: 'A dedicated portfolio for electrical engineering and installation.', ratesDescription: 'Cooperation terms for employees, independent specialists and crews.', open: 'Explore →'},
  pl: {prefix: 'pl/', work: 'Nasze realizacje', electrical: 'Projektowanie i instalacje elektryczne', rates: 'Współpraca z Arcadian', intro: 'Projektowanie i instalacje elektryczne oraz renowacje elewacji. Wybrane rysunki, gotowe wykończenia i detale wykonawcze.', electricalIntro: 'Schematy jednokreskowe, plany oświetlenia i zasilania, rozdzielnice oraz infrastruktura kablowa. Wybrane projekty i prace instalacyjne.', ratesIntro: 'Warunki współpracy dla pracowników, samodzielnych specjalistów i brygad. Każda opublikowana pozycja określa podstawę rozliczenia i wymagania.', all: 'Wszystkie prace', finishing: 'Wykończenia i renowacje', facades: 'Elewacje', electricalFilter: 'Elektryka', loading: 'Ładowanie…', more: 'Pokaż więcej', cta: 'Porozmawiaj z naszym zespołem o projekcie lub współpracy.', contact: 'Kontakt z Arcadian', close: 'Zamknij', prev: 'Poprzednie zdjęcie', next: 'Następne zdjęcie', homeIntro: 'Realizacje i współpraca.', homeDescription: 'Zobacz wykonane prace lub porozmawiaj o dołączeniu do naszych zespołów.', renovationDescription: 'Wykończenia, renowacje i elewacje: zdjęcia i zakres wykonanych prac.', electricalDescription: 'Osobne portfolio projektowania i instalacji elektrycznych.', ratesDescription: 'Warunki współpracy dla pracowników, samodzielnych specjalistów i brygad.', open: 'Zobacz →'},
  nl: {prefix: 'nl/', work: 'Onze werken', electrical: 'Elektrisch ontwerp & installatie', rates: 'Samenwerken met Arcadian', intro: 'Elektrisch ontwerp, installaties en gevelrenovatie. Geselecteerde tekeningen, afgewerkte gevels en uitvoeringsdetails.', electricalIntro: 'Eendraadschema’s, verlichtings- en elektriciteitsplannen, verdeelborden en kabelinfrastructuur. Geselecteerde ontwerpen en installatiewerken.', ratesIntro: 'Samenwerkingsvoorwaarden voor werknemers, zelfstandige specialisten en ploegen. Elke gepubliceerde positie vermeldt de betalingsbasis en de verwachtingen.', all: 'Alle werken', finishing: 'Afwerking & renovatie', facades: 'Gevels', electricalFilter: 'Elektriciteit', loading: 'Laden…', more: 'Meer tonen', cta: 'Bespreek uw project of samenwerking met ons team.', contact: 'Contact met Arcadian', close: 'Sluiten', prev: 'Vorige foto', next: 'Volgende foto', homeIntro: 'Werken en samenwerking.', homeDescription: 'Bekijk uitgevoerde werken of bespreek samenwerking met onze ploegen.', renovationDescription: 'Afwerking, renovatie en gevelwerken, met foto’s en de uitgevoerde werkzaamheden.', electricalDescription: 'Een afzonderlijk portfolio voor elektrisch ontwerp en installatie.', ratesDescription: 'Samenwerkingsvoorwaarden voor werknemers, zelfstandige specialisten en ploegen.', open: 'Bekijk →'},
};
const escape = (value) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
const portfolioCopy = {
  en: {systems: 'Engineering systems', systemsIntro: 'Electrical design and on-site installation, from cable routes to distribution boards.', facadeIntro: 'Installation, cladding, insulation and finishing work on building envelopes.'},
  nl: {systems: 'Gebouwtechnieken', systemsIntro: 'Elektrotechnisch ontwerp en installatiewerken op de werf, van kabeltrajecten tot verdeelborden.', facadeIntro: 'Montage, bekleding, isolatie en afwerking van de gebouwschil.'},
  de: {systems: 'Gebäudetechnik', systemsIntro: 'Elektroplanung und Montage vor Ort, von Kabeltrassen bis zu Verteilungen.', facadeIntro: 'Montage, Bekleidung, Dämmung und Oberflächenarbeiten an der Gebäudehülle.'},
  pl: {systems: 'Instalacje budynkowe', systemsIntro: 'Projektowanie instalacji elektrycznych i montaż na budowie, od tras kablowych po rozdzielnice.', facadeIntro: 'Montaż, okładziny, izolacja i wykończenie zewnętrznych części budynku.'},
};
const featuredTitles = {
  en: 'Selected projects with our partners',
  nl: 'Geselecteerde projecten met onze partners',
  de: 'Ausgewählte Projekte mit unseren Partnern',
  pl: 'Wybrane realizacje z naszymi partnerami',
};
const photoDialog = copy => `<dialog class="photo-dialog" data-photo-dialog aria-label="${copy.work}"><div class="photo-bar"><span data-photo-position></span><div class="photo-controls"><button type="button" data-photo-previous aria-label="${copy.prev}">←</button><button type="button" data-photo-next aria-label="${copy.next}">→</button><button type="button" data-photo-close>${copy.close}</button></div></div><img src="/assets/img/icon.svg" alt=""><p class="photo-caption" data-photo-caption></p></dialog>`;
locales.de = {prefix: 'de/', work: 'Unsere Arbeiten', electrical: 'Elektroplanung und Installation', rates: 'Mit Arcadian arbeiten', intro: 'Elektroplanung, Installation und Fassadensanierung. Ausgewählte Zeichnungen, fertiggestellte Oberflächen und Ausführungsdetails.', electricalIntro: 'Einpolige Schaltpläne, Licht- und Stromversorgungspläne, Verteiler und Kabelinfrastruktur. Ausgewählte Planungs- und Installationsarbeiten.', ratesIntro: 'Bedingungen der Zusammenarbeit für Mitarbeitende, Selbstständige und Teams. Jede veröffentlichte Position nennt die Abrechnungsgrundlage und Anforderungen.', all: 'Alle Arbeiten', finishing: 'Ausbau und Sanierung', facades: 'Fassaden', electricalFilter: 'Elektrotechnik', loading: 'Wird geladen…', more: 'Mehr anzeigen', cta: 'Besprechen Sie Ihr Projekt oder eine Zusammenarbeit mit unserem Team.', contact: 'Arcadian kontaktieren', close: 'Schließen', prev: 'Vorheriges Foto', next: 'Nächstes Foto', homeIntro: 'Baustellenarbeit, dokumentiert.', homeDescription: 'Sehen Sie unsere Arbeiten an oder sprechen Sie mit uns über eine Zusammenarbeit.', renovationDescription: 'Ausbau-, Sanierungs- und Fassadenprojekte mit Fotos und Leistungsumfang.', electricalDescription: 'Ein eigenes Portfolio für Elektroplanung und Installation.', ratesDescription: 'Bedingungen der Zusammenarbeit für Mitarbeitende, Selbstständige und Teams.', open: 'Ansehen →'};
const documentCopy = {
  en: {ratesIntro: 'Current rate sheets and cooperation terms, organised by trade. View or download the published PDF documents. The payment basis and working arrangements are stated in each document.', electricalTrade: 'Electricians', facadeTrade: 'Facades & roofing', finishingTrade: 'Finishing specialists', crews: 'Subcontractor crews', tradeIntro: 'Published PDF rate sheets and cooperation terms for this trade. View the document or download a copy.', crewsIntro: 'Cooperation with independent contractors and companies. Scope, rates, transport, tools and payment terms are agreed individually for each project before work starts.', viewRates: 'View rate sheets →'},
  pl: {ratesIntro: 'Aktualne cenniki i warunki współpracy według rodzaju prac. Przeglądaj lub pobierz opublikowane dokumenty PDF. Podstawa rozliczenia i organizacja pracy są określone w każdym dokumencie.', electricalTrade: 'Elektrycy', facadeTrade: 'Elewacje i dachy', finishingTrade: 'Pracownicy wykończeniowi', crews: 'Brygady podwykonawcze', tradeIntro: 'Opublikowane cenniki PDF i warunki współpracy dla tego rodzaju prac. Przejrzyj dokument lub pobierz kopię.', crewsIntro: 'Współpraca z samodzielnymi wykonawcami i firmami. Zakres prac, stawki, transport, narzędzia i warunki płatności uzgadniamy indywidualnie dla każdego projektu przed rozpoczęciem prac.', viewRates: 'Zobacz cenniki →'},
  nl: {ratesIntro: 'Actuele tarieflijsten en samenwerkingsvoorwaarden per vakgebied. Bekijk of download de gepubliceerde PDF-documenten. De betalingsbasis en werkafspraken staan in elk document.', electricalTrade: 'Elektriciens', facadeTrade: 'Gevels en daken', finishingTrade: 'Afwerkingsspecialisten', crews: 'Onderaannemersploegen', tradeIntro: 'Gepubliceerde PDF-tarieflijsten en samenwerkingsvoorwaarden voor dit vakgebied. Bekijk het document of download een exemplaar.', crewsIntro: 'Samenwerking met zelfstandige aannemers en bedrijven. Omvang, tarieven, vervoer, gereedschap en betalingsvoorwaarden spreken we per project af voordat het werk begint.', viewRates: 'Bekijk tarieflijsten →'},
};
const cooperationCopy = {
  en: {employees: 'For workers', employeeOffer: 'Piecework rates are per worker and accepted unit. Arcadian provides transport to site and tools. A private room costs EUR 450 per month, paid by the worker. Scope and payment dates are agreed before work starts.', crewsOfferTitle: 'For independent contractors', crewOffer: 'For independent contractors and companies, scope, rates and payment terms are agreed individually for each project before work starts.', employeeAction: 'View piecework rates', crewAction: 'View crew terms'},
  pl: {employees: 'Dla pracowników', employeeOffer: 'Stawki akordowe dotyczą jednego pracownika i odebranej jednostki pracy. Arcadian zapewnia transport na budowę i narzędzia. Pokój jednoosobowy kosztuje 450 EUR miesięcznie i opłaca go pracownik. Zakres prac i terminy płatności uzgadniamy przed rozpoczęciem prac.', crewsOfferTitle: 'Dla brygad podwykonawczych', crewOffer: 'Dla samodzielnych wykonawców i firm zakres prac, stawki i warunki płatności uzgadniamy indywidualnie dla każdego projektu przed rozpoczęciem prac.', employeeAction: 'Zobacz stawki akordowe', crewAction: 'Zobacz warunki dla brygad'},
  nl: {employees: 'Voor werknemers', employeeOffer: 'De stukwerktarieven gelden per werknemer en opgeleverde eenheid. Arcadian zorgt voor vervoer naar de werf en gereedschap. Een eigen kamer kost EUR 450 per maand, te betalen door de werknemer. Omvang en betaaldata spreken we vóór de start af.', crewsOfferTitle: 'Voor onderaannemersploegen', crewOffer: 'Voor zelfstandige aannemers en bedrijven spreken we de omvang, tarieven en betalingsvoorwaarden per project af voordat het werk begint.', employeeAction: 'Bekijk stukwerktarieven', crewAction: 'Bekijk voorwaarden voor ploegen'},
};
const cooperationOffers = (copy, section) => `<div class="cooperation-offers">
      <section class="cooperation-offer" aria-labelledby="employee-offer"><h2 id="employee-offer">${copy.employees}</h2><p>${copy.employeeOffer}</p><a class="cooperation-link" href="${section === 'rates' ? '#trade-rates' : '/' + copy.prefix + 'rates/#trade-rates'}">${copy.employeeAction}<span aria-hidden="true">→</span></a></section>
      <section class="cooperation-offer" aria-labelledby="crew-offer"><h2 id="crew-offer">${copy.crewsOfferTitle}</h2><p>${copy.crewOffer}</p><a class="cooperation-link" href="${section === 'subcontractors' ? '#rate-documents' : '/' + copy.prefix + 'subcontractors/'}">${copy.crewAction}<span aria-hidden="true">→</span></a></section>
    </div>`;
const cleanHtml = (value) => value.replace(/&amp;(nbsp|times);/g, '&$1;').replace(/&(?!(?:amp|lt|gt|quot|nbsp|times|copy);|#[0-9]+;|#x[0-9a-f]+;)/gi, '&amp;').replace(/[ \t]+\n/g, '\n');
documentCopy.de = {ratesIntro: 'Aktuelle Preisblätter und Bedingungen der Zusammenarbeit nach Gewerk. Öffnen oder laden Sie die veröffentlichten PDF-Dokumente herunter. Abrechnungsgrundlage und Arbeitsorganisation stehen im jeweiligen Dokument.', electricalTrade: 'Elektriker', facadeTrade: 'Fassaden und Dächer', finishingTrade: 'Ausbaufachkräfte', crews: 'Nachunternehmerteams', tradeIntro: 'Veröffentlichte PDF-Preisblätter und Bedingungen der Zusammenarbeit für dieses Gewerk. Öffnen Sie das Dokument oder laden Sie eine Kopie herunter.', crewsIntro: 'Zusammenarbeit mit selbstständigen Auftragnehmern und Unternehmen. Leistungsumfang, Vergütung, Transport, Werkzeug und Zahlungsbedingungen werden für jedes Projekt vor Arbeitsbeginn individuell vereinbart.', viewRates: 'Preisblätter ansehen →'};
cooperationCopy.de = {employees: 'Für Mitarbeitende', employeeOffer: 'Die Stücksätze gelten pro Mitarbeiter und abgenommener Einheit. Arcadian stellt Transport zur Baustelle und Werkzeug bereit. Ein Einzelzimmer kostet EUR 450 pro Monat und wird vom Mitarbeiter bezahlt. Umfang und Zahlungstermine werden vor Arbeitsbeginn vereinbart.', crewsOfferTitle: 'Für selbstständige Auftragnehmer', crewOffer: 'Für selbstständige Auftragnehmer und Unternehmen werden Leistungsumfang, Vergütung und Zahlungsbedingungen für jedes Projekt vor Arbeitsbeginn individuell vereinbart.', employeeAction: 'Stücksätze ansehen', crewAction: 'Bedingungen für Teams'};
const contractorCopy = {
  en: {termsTitle: 'Terms agreed for your project', termsIntro: 'Tell us your trade, team size and availability. We agree the scope and commercial terms in writing before work starts.', termsFacts: [['Scope of work', 'Tasks, quantities, schedule and responsibilities are defined for the specific project.'], ['Rates and resources', 'Unit rates or an agreed project amount, transport, tools and accommodation are discussed individually.'], ['Acceptance and payment', 'Acceptance criteria, payment dates and any additional work are recorded in the contract or work order.']]},
  pl: {termsTitle: 'Warunki ustalane dla Twojego projektu', termsIntro: 'Podaj specjalizację, wielkość zespołu i dostępność. Zakres prac i warunki handlowe uzgadniamy pisemnie przed rozpoczęciem prac.', termsFacts: [['Zakres prac', 'Zadania, ilości, harmonogram i odpowiedzialność określamy dla konkretnego projektu.'], ['Stawki i organizacja', 'Stawki jednostkowe lub kwotę za projekt, transport, narzędzia i zakwaterowanie uzgadniamy indywidualnie.'], ['Odbiór i płatność', 'Kryteria odbioru, terminy płatności i prace dodatkowe zapisujemy w umowie lub zleceniu.']]},
  nl: {termsTitle: 'Afspraken voor uw project', termsIntro: 'Laat ons uw vakgebied, ploegomvang en beschikbaarheid weten. We leggen de omvang en commerciële voorwaarden schriftelijk vast vóór de start.', termsFacts: [['Omvang van de werken', 'Taken, hoeveelheden, planning en verantwoordelijkheden worden per project bepaald.'], ['Tarieven en middelen', 'Eenheidstarieven of een afgesproken projectbedrag, vervoer, gereedschap en huisvesting bespreken we individueel.'], ['Oplevering en betaling', 'Opleveringscriteria, betaaldata en meerwerk leggen we vast in de overeenkomst of werkopdracht.']]},
  de: {termsTitle: 'Vereinbarungen für Ihr Projekt', termsIntro: 'Teilen Sie uns Ihr Gewerk, Ihre Teamgröße und Verfügbarkeit mit. Leistungsumfang und kaufmännische Bedingungen werden vor Arbeitsbeginn schriftlich vereinbart.', termsFacts: [['Leistungsumfang', 'Aufgaben, Mengen, Termine und Verantwortlichkeiten werden für das jeweilige Projekt festgelegt.'], ['Vergütung und Ausstattung', 'Einheitspreise oder eine vereinbarte Projektsumme, Transport, Werkzeug und Unterkunft werden individuell abgestimmt.'], ['Abnahme und Zahlung', 'Abnahmekriterien, Zahlungstermine und Zusatzarbeiten werden im Vertrag oder Arbeitsauftrag festgehalten.']]},
};
const contractorTerms = copy => `<article class="contractor-terms" aria-labelledby="contractor-terms-title"><span class="eyebrow">B2B</span><h2 id="contractor-terms-title">${copy.termsTitle}</h2><p>${copy.termsIntro}</p><div class="contractor-facts">${copy.termsFacts.map(([title, description]) => `<section><h3>${title}</h3><p>${description}</p></section>`).join('')}</div><a class="btn btn-copper" href="/${copy.prefix}#contact">${copy.contact}</a></article>`;
for (const [locale, copy] of Object.entries(locales)) {
  Object.assign(copy, documentCopy[locale], cooperationCopy[locale], contractorCopy[locale], portfolioCopy[locale]);
  const sourceUrl = new URL(`${copy.prefix}index.html`, site);
  let source = await readFile(sourceUrl, 'utf8');
  if (!source.includes('<!-- site-contacts:start -->') || !source.includes('<!-- site-contacts:end -->')) throw new Error(`Missing public contact section: ${copy.prefix}index.html`);
  source = source.replace(/<!-- site-contacts:start -->[\s\S]*?<!-- site-contacts:end -->/, `<!-- site-contacts:start -->\n          ${contactFacts(locale)}\n          <!-- site-contacts:end -->`);
  source = source.replace(/(<div class="sent-message">)[\s\S]*?(<\/div>)/, `$1${contactConfirmation(locale)}$2`);
  source = source.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/, (_, start, json, end) => {
    const organization = JSON.parse(json);
    organization.telephone = siteContacts.main.number;
    organization.contactPoint = [{ '@type': 'ContactPoint', telephone: siteContacts.poland.number, contactType: 'Corporate office in Poland' }];
    return `${start}${JSON.stringify(organization)}${end}`;
  });
  source = source.replace(/\/assets\/css\/content\.css\?v=[A-Za-z0-9_-]+/g, '/assets/css/content.css?v=projects-rates-20261015b');
  const links = `<a href="/${copy.prefix}gallery/">${copy.work}</a><a href="/${copy.prefix}rates/">${copy.rates}</a>`;
  source = source.replace(/(<div class="nav-links" id="nav-links">\s*)([\s\S]*?)(\s*<\/div>)/, (_, start, body, end) => `${start}${body.replace(/<a href="[^\"]*\/#team">[\s\S]*?<\/a>/, '').replace(/<a href="[^\"]*\/#about">[\s\S]*?<\/a>/, '')}${body.includes('/gallery/') ? '' : links}${end}`);
  if (!source.includes('/assets/css/content.css')) source = source.replace('</head>', '  <link href="/assets/css/content.css?v=projects-rates-20261015b" rel="stylesheet">\n</head>');
  if (!source.includes('id="work-and-cooperation"')) {
    const section = `  <section class="lt" id="work-and-cooperation">\n    <div class="content-wrap">\n      <div class="sect-head"><span class="eyebrow">ARCADIAN</span><h2>${copy.homeIntro}</h2><p>${copy.homeDescription}</p></div>\n      <div class="services-entry">\n        <a href="/${copy.prefix}gallery/"><span class="eyebrow">${copy.finishing} · ${copy.facades}</span><h3>${copy.work}</h3><p>${copy.renovationDescription}</p><span class="entry-link">${copy.open}</span></a>\n        <a href="/${copy.prefix}electrical/"><span class="eyebrow">${copy.electricalFilter}</span><h3>${copy.electrical}</h3><p>${copy.electricalDescription}</p><span class="entry-link">${copy.open}</span></a>\n        <a href="/${copy.prefix}rates/"><span class="eyebrow">ARCADIAN</span><h3>${copy.rates}</h3><p>${copy.ratesDescription}</p><span class="entry-link">${copy.open}</span></a>\n      </div>\n    </div>\n  </section>\n\n`;
    source = source.replace('  <section class="lt blueprint products"', section + '  <section class="lt blueprint products"');
  }
  const systemsEntry = `<a href="/${copy.prefix}systems/"><span class="eyebrow">${copy.electricalFilter}</span><h3>${copy.systems}</h3><p>${copy.systemsIntro}</p><span class="entry-link">${copy.open}</span></a>`;
  const oldSystemsEntry = new RegExp(`<a href="/${copy.prefix}(?:electrical|systems)/">\\s*<span class="eyebrow">[\\s\\S]*?</a>`);
  source = source.replace(oldSystemsEntry, systemsEntry);
  const featuredSection = `  <!-- featured-projects:start -->
  <section class="lt featured-projects" id="featured-projects" aria-labelledby="featured-projects-title" data-content-page="gallery" data-content-featured hidden>
    <div class="content-wrap">
      <header class="featured-projects-head"><h2 id="featured-projects-title">${featuredTitles[locale]}</h2><a class="btn btn-outline btn-sm" href="/${copy.prefix}gallery/">${copy.work} →</a></header>
      <p class="content-status" data-content-status role="status" hidden></p>
      <div class="content-grid featured-grid" data-content-list></div>
    </div>
    ${photoDialog(copy)}
  </section>
  <!-- featured-projects:end -->`;
  const featuredScripts = `  <!-- featured-project-scripts:start -->
  <script src="/assets/js/content-config.js"></script>
  <script src="/assets/js/content.js?v=portfolio-20261108" defer></script>
  <!-- featured-project-scripts:end -->`;
  source = source.includes('<!-- featured-projects:start -->')
    ? source.replace(/  <!-- featured-projects:start -->[\s\S]*?<!-- featured-projects:end -->/, featuredSection)
    : source.replace('  <section class="lt blueprint products"', `${featuredSection}\n\n  <section class="lt blueprint products"`);
  source = source.includes('<!-- featured-project-scripts:start -->')
    ? source.replace(/  <!-- featured-project-scripts:start -->[\s\S]*?<!-- featured-project-scripts:end -->/, featuredScripts)
    : source.replace('</body>', `${featuredScripts}\n</body>`);
  await writeFile(sourceUrl, cleanHtml(source));
  const galleries = {
    gallery: {title: copy.work, intro: copy.intro},
    systems: {title: copy.systems, intro: copy.systemsIntro, sector: 'electrical'},
    facades: {title: copy.facadeTrade, intro: copy.facadeIntro, sector: 'facades'},
    electrical: {title: copy.electrical, intro: copy.electricalIntro, sector: 'electrical'},
  };
  const portfolioRoutes = ['systems', 'facades'];
  const trades = [['facades', copy.facadeTrade, 'rates/facades'], ['subcontractors', copy.crews, 'subcontractors']];
  for (const section of [...Object.keys(galleries), 'rates', ...trades.map(([, , path]) => path)]) {
    const gallery = galleries[section];
    const trade = trades.find(([, , path]) => path === section);
    const isDocument = section === 'rates' || Boolean(trade);
    const isContractor = trade?.[0] === 'subcontractors';
    const title = gallery?.title || trade?.[1] || (locale === 'en' ? 'Rates & cooperation' : copy.rates);
    const intro = gallery?.intro || (trade ? (isContractor ? copy.crewsIntro : copy.tradeIntro) : copy.ratesIntro);
    const sector = gallery?.sector || trade?.[0];
    let head = source.slice(0, source.indexOf('  <main class="main">'));
    head = head.replace(/^  <meta name="google-site-verification"[^>]*>\n/m, '');
    head = head.replace('<nav class="nav on-dark" id="site-nav">', '<nav class="nav on-dark" id="site-nav" aria-label="ARCADIAN">');
    head = head.replace(/<title>[^<]+<\/title>/, `<title>${title} — ARCADIAN</title>`);
    head = head.replace(/(<meta (?:name="description"|property="og:description"|name="twitter:description") content=")[^"]+("[^>]*>)/g, `$1${escape(intro)}$2`);
    head = head.replace(/(<meta (?:property="og:title"|name="twitter:title") content=")[^"]+("[^>]*>)/g, `$1${escape(title)} — ARCADIAN$2`);
    head = head.replace(/(<link rel="canonical" href="https:\/\/arcadian-eu.com\/)[^"]*(">)/, `$1${copy.prefix}${section}/$2`);
    head = head.replace(/(<meta property="og:url" content="https:\/\/arcadian-eu.com\/)[^"]*(">)/, `$1${copy.prefix}${section}/$2`);
    head = head.replace(/(<link rel="alternate" hreflang="(en|nl|de|pl|x-default)" href=")[^"]+(">)/g, (_, before, lang, after) => `${before}https://arcadian-eu.com/${['pl', 'nl', 'de'].includes(lang) ? lang + '/' : ''}${section}/${after}`);
    head = head.replace(/<div class="lang">[\s\S]*?<\/div>/, languageMenu(`${section}/`, locale));
    const footer = source.slice(source.indexOf('  <footer'), source.indexOf('</footer>') + '</footer>'.length);
    const documentNav = isDocument ? `<nav class="document-sections" id="trade-rates" aria-label="${copy.rates}">${trades.map(([sector, label, path]) => `<a href="/${copy.prefix}${path}/"${trade?.[0] === sector ? ' aria-current="page"' : ''}><span class="eyebrow">${sector === 'subcontractors' ? 'B2B' : 'PDF'}</span><h2>${label}</h2><span class="entry-link">${sector === 'subcontractors' ? copy.crewAction + ' →' : copy.viewRates}</span></a>`).join('')}</nav>` : '';
    const filters = section === 'gallery' ? `<div class="content-filters" role="group" aria-label="${copy.work}">${[['', copy.all], ['finishing', copy.finishing], ['facades', copy.facades], ['electrical', copy.electricalFilter]].map(([value, text]) => `<button type="button" data-sector="${value}" aria-pressed="${value === ''}">${text}</button>`).join('')}</div>` : '';
    let portfolioNav = '';
    if (section === 'gallery') {
      portfolioNav = `<nav class="document-sections" aria-label="${copy.work}">${portfolioRoutes.map(route => {
        const destination = galleries[route];
        return `<a href="/${copy.prefix}${route}/"><h2>${destination.title}</h2><p>${destination.intro}</p><span class="entry-link">${copy.open}</span></a>`;
      }).join('')}</nav>`;
    } else if (gallery) {
      const links = ['gallery', ...portfolioRoutes].filter(route => route !== section);
      portfolioNav = `<nav class="content-filters" aria-label="${copy.work}">${links.map(route => `<a class="btn btn-ghost btn-sm" href="/${copy.prefix}${route}/">${galleries[route].title}</a>`).join('')}</nav>`;
    }
    const discipline = section === 'systems' ? `<h2 class="project-section-title">${copy.electrical}</h2>` : '';
    const dialog = isDocument ? '' : photoDialog(copy);
    const hero = `<header class="content-head${isDocument ? ' cooperation-head' : ' portfolio-head'}"><div class="content-wrap"><span class="eyebrow on-dark">ARCADIAN</span><h1>${title}</h1>${isDocument ? cooperationOffers(copy, section) : '<p>' + intro + '</p>'}</div>${isDocument ? contactStrip(locale) : ''}</header>`;
    const html = `${head}  <main class="main" data-content-page="${isContractor ? 'cooperation' : isDocument ? 'documents' : 'gallery'}"${sector ? ` data-content-sector="${sector}"` : ''}>\n    ${hero}\n    <section class="content-body" aria-label="${title}"><div class="content-wrap">${documentNav}${isDocument && !isContractor ? earningsOverview(locale) : ''}${portfolioNav}${filters}${discipline}<p class="content-status" data-content-status role="status"${isContractor ? ' hidden' : ''}>${copy.loading}</p><div class="content-grid${isContractor ? ' document-grid' : ''}"${isDocument ? ' id="rate-documents"' : ''} data-content-list>${isContractor ? contractorTerms(copy) : ''}</div><button type="button" class="btn btn-outline content-more" data-content-more hidden>${copy.more}</button><div class="content-cta"><p>${copy.cta}</p><a class="btn btn-copper" href="/${copy.prefix}#contact">${copy.contact}</a></div><noscript><p>${copy.cta} <a href="/${copy.prefix}#contact">${copy.contact}</a></p></noscript></div></section>\n    ${dialog}\n  </main>\n${footer}\n  <script src="/assets/js/arcadian.js"></script>\n  <script src="/assets/js/content-config.js"></script>\n  <script src="/assets/js/pdf-preview.js?v=projects-rates-20261015b"></script>\n  <script src="/assets/js/content.js?v=projects-rates-20261015b"></script>\n  <script src="/assets/js/cookie-preferences.js"></script>\n</body>\n</html>\n`;
    const destination = new URL(`${copy.prefix}${section}/`, site);
    await mkdir(destination, {recursive: true});
    const linkedHtml = locale === 'nl' && section === 'gallery'
      ? html.replace(/(<div class="content-cta">[\s\S]*?<a class="btn btn-copper" href=")[^"]+(">)[^<]+(?=<\/a>)/, '$1/nl/gevelwerken/$2Bereken je gevelprijs')
      : html;
    await writeFile(new URL('index.html', destination), cleanHtml(linkedHtml));
  }
  for (const oldTrade of ['finishing', 'electrical']) {
    const destination = new URL(`${copy.prefix}rates/${oldTrade}/`, site);
    const target = `/${copy.prefix}rates/facades/`;
    const alias = `<!DOCTYPE html><html lang="${locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><meta http-equiv="refresh" content="0;url=${target}"><link rel="canonical" href="https://arcadian-eu.com${target}"><title>${copy.facadeTrade} — ARCADIAN</title></head><body><main><h1>${copy.facadeTrade}</h1><p><a href="${target}">${copy.viewRates}</a></p></main></body></html>
`;
    await mkdir(destination, {recursive: true});
    await writeFile(new URL('index.html', destination), cleanHtml(alias));
  }

}
async function refreshNavigation(directory) {
  for (const entry of await readdir(directory, {withFileTypes: true})) {
    const path = new URL(entry.name + (entry.isDirectory() ? '/' : ''), directory);
    if (entry.isDirectory() && !['assets', 'dist'].includes(entry.name) && !entry.name.startsWith('.')) await refreshNavigation(path);
    if (!entry.isFile() || !entry.name.endsWith('.html')) continue;
    const original = await readFile(path, 'utf8');
    const updated = original.replace(/<nav\b[^>]*\bid="site-nav"[^>]*>[\s\S]*?<\/nav>/g, nav => nav.replace('<small>Engineering Group</small>', ''));
    if (updated !== original) await writeFile(path, updated);
  }
}
await refreshNavigation(site);
await import('./generate-investor-pages.mjs');
console.log('Generated galleries, cooperation and investor pages, and refreshed navigation in EN, NL, DE and PL.');

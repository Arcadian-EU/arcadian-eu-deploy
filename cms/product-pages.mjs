import {consentCopy} from './consent-copy.mjs';
import {wordmark,landing,mobilePair} from './landing.mjs';
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {copy} from './product-copy.mjs';
import {languageMenu, siteVersion as version} from './site-languages.mjs';
import {actions, downloadsRedirect, help, storeLink} from './download-pages.mjs';
import {downloads} from './download-catalog.mjs';

const emblem = '/assets/img/arcadian-t12-web.png';

function brand(locale, route) {
  const home = base(locale);
  const group = locale === 'de' ? 'Ingenieurgruppe' : 'Engineering Group';
  const lockup = `<span class="logo-tile"><img src="${emblem}" width="40" height="40" alt=""></span>
      <span class="word">ARCADIAN<small>${group}</small></span>`;
  if (route) return `<a class="brand-lock" href="${home}">${lockup}</a>`;
  const label = esc(landing(locale).viewEmblem);
  return `<button class="brand-lock" type="button" aria-controls="symbol" aria-haspopup="dialog" aria-label="ARCADIAN ${group} · ${label}" title="${label}">${lockup}</button>`;
}

function emblemDialog(locale) {
  const t = landing(locale);
  return `<dialog id="symbol" data-site-block aria-label="ARCADIAN · ${esc(t.emblem)}">
    <button type="button" aria-label="${esc(t.close)}" autofocus>×</button>
    <img alt="" src="${emblem}" draggable="false" width="1024" height="1024">
    <span>ARCADIAN</span>
  </dialog>`;
}

const esc = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const base = locale => locale === 'en' ? '/' : `/${locale}/`;
const featureBanners = locale => [landing(locale).tunnels, 'Vault', 'Wallets', 'Pulse']
  .map(label => `<li>${esc(label)}</li>`).join('');
const arrow = (out = false) => `<span aria-hidden="true" class="wv-arrow">${out ? '↗' : '→'}</span>`;
const external = 'target="_blank" rel="noopener noreferrer"';
const privateOne = ['one-macos','one-ios'].every(id=>downloads.get(id).availability==='private');
const preview = t => `<span class="one-status">${privateOne ? t.preview : t.by}</span>`;

function productLinks(t, home) {
  return `<a class="wv-choice" href="https://werfvolt.be" ${external}>${wordmark()}<span><b>Werfvolt Core</b><small>${t.coreShort}</small></span>${arrow(true)}</a>
        <a class="wv-choice" href="${home}#one">${wordmark()}<span><b>Werfvolt One</b><small>${t.oneShort}</small></span>${arrow()}</a>`;
}

export function navigation(locale, route, partnership = '') {
  const t = copy[locale];
  const home = base(locale);
  const calc = route === 'gevelwerken/';
  const group = (name, label, content) => `<details class="nav-group nav-${name}"><summary>${label}</summary><div class="nav-panel">${content}</div></details>`;
  const services = group('services', t.services, `
        <a href="${home}facades/">${esc(t.facade)}</a>
        <a href="${home}systems/">${t.electrical}</a>
        <a class="nav-calculator" href="/nl/gevelwerken/#calculator" hreflang="nl">${t.calc}${locale === 'nl' ? '' : ' · NL'}</a>
        ${calc ? '<a href="#afwerkingen">Afwerkingen</a><a href="#premie">Premie &amp; documenten</a>' : ''}`);
  const software = group('software', t.software, `
        <div class="nav-panel-top"><a href="${home}#products">${t.softwareTitle}</a>${storeLink(true)}</div>
        <div class="nav-product-links">${productLinks(t,home)}</div>`);
  const company = group('company', t.company, `
        <a href="${home}#about">${t.about}</a><a href="${home}#team">${t.team}</a>
        <a href="${home}rates/">${t.jobs}</a><a href="${home}investors/"${route==='investors/'?' aria-current="page"':''}>${esc(t.investors)}</a>`);
  let action = `<a class="btn btn-copper btn-sm" href="${home}#contact">${t.contact}</a>`;
  if (partnership) action = `<a class="btn btn-copper btn-sm inv-enquiry" href="#project-contact">${esc(partnership)}</a>`;
  if (calc) action = '<a class="btn btn-copper btn-sm" href="#calculator">Bereken je gevel ↗</a>';
  const links = `${services}
      <a href="${home}gallery/"${route==='gallery/'?' aria-current="page"':''}>${t.work}</a>
      ${software}
      ${company}
      <span class="nav-mobile-cta">${action}</span>`;
  return `<nav class="nav on-dark site-menu" id="site-nav" data-site-block aria-label="ARCADIAN">
  <div class="nav-in">
    ${brand(locale,route)}
    <div class="nav-links" id="nav-links">
      ${links}
    </div>
    <div class="spacer"></div>
    ${calc ? '' : languageMenu(route, locale) + '\n    '}${action}
    <button class="nav-burger" type="button" aria-label="${t.menu}" aria-controls="nav-links" aria-expanded="false"><span></span><span></span><span></span></button>
  </div>
</nav>`;
}

export function homeProducts(source, locale) {
  const t = copy[locale], home = base(locale);
  const copyHome = landing(locale);
  const section = `<section class="lt blueprint products" id="products" data-site-block>
    <div class="wrap">
      <div class="wv-title"><h2>${t.softwareTitle}</h2><a href="${home}investors/#roadmap">${t.roadmap} ${arrow()}</a></div>
      <div class="wv-catalog">
        <article id="core">
          <div class="wv-name">${wordmark()}<h3>Werfvolt Core</h3></div>
          <h4>${t.coreTitle}</h4><p>${t.core}</p>
          ${mobilePair(locale,t.preview)}
          ${actions(locale,'core')}
          <a class="dl-more" href="https://werfvolt.be" ${external}>${t.openCore} ${arrow(true)}</a>
        </article>
        <article id="one">
          <div class="wv-name">${wordmark()}<h3>Werfvolt One</h3>${preview(t)}</div>
          <h4>${copyHome.platform}</h4><p>${t.overview}</p>
          <ul class="one-features">${featureBanners(locale)}</ul>
          ${actions(locale,'one')}
        </article>
      </div>
      ${help(locale)}
    </div>
  </section>`;
  const hero = /<div class="hero" id="top"[^>]*>[\s\S]*?(?=<section class="partners")/;
  const catalog = /<section class="lt blueprint products"[\s\S]*?<\/section>/;
  if (!hero.test(source) || !catalog.test(source)) throw new Error(`Missing landing block in ${locale}`);
  return source.replace(catalog,section);
}

export async function writeProductPages(root, locale, partnership) {
  const home = base(locale), t = copy[locale];
  const folder = new URL(home.slice(1),root);
  await mkdir(new URL('one/', folder), {recursive:true});
  await mkdir(new URL('downloads/', folder), {recursive:true});
  await writeFile(new URL('downloads/index.html',folder),downloadsRedirect(locale));
  await writeFile(new URL('one/index.html',folder),downloadsRedirect(locale,'one'));
  // The calculator is Dutch only. The two old rate aliases are bare redirects.
  const routes = ['', 'gallery/', 'systems/', 'electrical/', 'facades/', 'rates/', 'rates/facades/',
    'subcontractors/', 'terms/', 'privacy/', 'investors/'];
  if (locale === 'nl') routes.push('gevelwerken/');
  for (const route of routes) {
    const file = new URL(route+'index.html', folder);
    const header = navigation(locale,route,route==='investors/' ? partnership : '');
    let html = (await readFile(file, 'utf8')).replace(/<nav class="nav on-dark\b[^"]*"[^>]*>[\s\S]*?<\/nav>/,header);
    // Replace both the original and regenerated Company footer links.
    html = html.replace(/<footer\b[\s\S]*?<\/footer>/, block => block.replace(
      /<a href="\/(?:de\/|nl\/|pl\/)?investors\/"(?: data-site-block)?>[^<]+<\/a>/g,
      `<a href="${home}investors/" data-site-block>${esc(t.investors)}</a>`));
    html = html.replace(/<div class="ft-col"[^>]*>\s*<small>[^<]*<\/small>\s*<a href="https:\/\/werfvolt\.be"[\s\S]*?<\/div>/,
      `<div class="ft-col" data-site-block>
        <small>${t.software}</small>
        <a href="https://werfvolt.be" ${external}>Werfvolt Core</a><a href="${home}#one">Werfvolt One</a>${storeLink()}
      </div>`);
    html = html.replace(/\s*<link href="\/assets\/css\/(?:site-menu|downloads|showcase)\.css[^"]*" rel="stylesheet">/g,'')
      .replace('</head>', `  <link href="/assets/css/site-menu.css?v=${version}-group" rel="stylesheet">\n</head>`);
    if (['', 'investors/'].includes(route))
      html = html.replace('</head>', `  <link href="/assets/css/downloads.css?v=${version}-inline" rel="stylesheet">\n</head>`);
    html = html.replace('</head>', `  <link href="/assets/css/showcase.css?v=${version}-inline" rel="stylesheet">\n</head>`)
      .replace(/(class="wv-tile"><img src=")\/assets\/img\/werfvolt-icon\.svg(?:\?[^"]*)?/g,'$1/assets/img/business-platinum-192.png');
    if (!route) {
      // Only the four landing pages open the emblem. Inner pages keep their home links.
      html = html.replace(/\s*<dialog id="symbol"[^>]*>[\s\S]*?<\/dialog>/g, '')
        .replace('</main>', `</main>\n  ${emblemDialog(locale)}`);
    }
    if (!html.includes('/assets/js/arcadian.js')) html = html.replace('</body>','  <script src="/assets/js/arcadian.js"></script>\n</body>');
    html = html.replace(/\/assets\/js\/arcadian\.js[^"]*/g,`/assets/js/arcadian.js?v=${version}`);
    if (!html.includes('id="site-nav"') || !html.includes('class="ft-col" data-site-block')) throw new Error(`Missing shared navigation on ${file.pathname}`);
    await writeFile(file,consentCopy(html,locale));
  }
}

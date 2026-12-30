import {downloads} from './download-catalog.mjs';
import {downloadCopy} from './download-copy.mjs';

const home = locale => locale === 'en' ? '/' : `/${locale}/`;
const glyphs = {
  macos: '<rect x="3" y="3" width="18" height="13" rx="2"/><path d="M7 21h10M10 16v5m4-5v5"/>',
  ios: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 5h4m-3 14h2"/>',
};
const glyph = platform => `<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">${glyphs[platform]}</svg>`;

// Public paths always come from the independently pinned catalog. Closed
// channels have no navigation behavior, including in the offline preview.
export function downloadAction(locale, item) {
  const {product, platform, target, availability, channel} = item;
  const id = product+'-'+platform;
  const t = downloadCopy[locale];
  const device = platform === 'macos' ? 'Mac' : 'iPhone';
  if (!target) {
    const status = availability === 'private' ? '' : ' · '+t[availability];
    return `<button type="button" class="dl-device" data-download="${id}" data-state="${availability}" disabled>${glyph(platform)}${device}${status}</button>`;
  }
  const file = channel === 'dmg' || channel === 'pkg';
  const label = file ? t.mac : channel === 'web' ? t.web : 'iPhone · App Store';
  const attrs = file ? `download="${target.split('/').at(-1)}"` : 'target="_blank" rel="noopener noreferrer"';
  return `<a class="dl-action" data-download="${id}" href="${target}" ${attrs}>${glyph(platform)}${label}<span aria-hidden="true" class="dl-arrow">${file ? '↓' : '↗'}</span></a>`;
}

export function actions(locale, product) {
  const items = ['macos','ios'].map(platform=>downloads.get(product+'-'+platform));
  return `<div class="dl-actions">${items.map(item=>downloadAction(locale,item)).join('')}</div>`;
}

export function storeLink(nav = false) {
  const item = downloads.get('core-ios');
  if (item.channel !== 'app-store' || !item.target) return '';
  return `<a${nav ? ' class="nav-download"' : ''} href="${item.target}" target="_blank" rel="noopener noreferrer">Werfvolt · App Store${nav ? ' ↗' : ''}</a>`;
}

export function help(locale) {
  const t = downloadCopy[locale];
  const entries = Array.from(downloads).filter(([,item])=>item.target);
  if (!entries.length) return '';
  const row = ([id,item]) => {
    const reasons = item.channel === 'web' ? ['network'] : ['network','unavailable_region','incompatible_os'];
    const name = item.product==='one' ? 'Werfvolt One' : item.platform==='macos' ? 'Werfvolt Core' : 'Werfvolt';
    const advice = item.channel==='web' ? t.tipWeb : id==='core-ios' ? t.tipStore : t.updates;
    return `<details class="dl-help" data-help="${id}">
        <summary>${name} · ${item.platform === 'macos' ? 'Mac' : 'iPhone'}</summary>
        <p>${t[id] || ''} ${advice}</p>
        <div class="dl-feedback" data-feedback hidden>
          <strong>${t.report}</strong>
          ${reasons.map(reason=>`<button type="button" data-reason="${reason}">${t[reason]}</button>`).join('')}
          <span role="status" data-saved="${t.reported}" data-failed="${t.failed}"></span>
        </div>
      </details>`;
  };
  return `<details class="dl-guide"><summary>${t.help}</summary>
      ${entries.map(row).join('')}
      <a class="dl-support" href="${home(locale)}#contact">${t.contact} →</a>
    </details>`;
}

// Retire the old page while keeping bookmarked addresses usable on static hosting.
export function downloadsRedirect(locale, section='products') {
  const target = home(locale)+'#'+section;
  return `<!DOCTYPE html>
<html lang="${locale}"><head>
  <meta charset="utf-8">
  <meta name="robots" content="noindex">
  <meta http-equiv="refresh" content="0;url=${target}">
  <link rel="canonical" href="https://arcadian-eu.com${home(locale)}">
  <title>Werfvolt Core &amp; Werfvolt One | ARCADIAN</title>
</head><body><a href="${target}">Werfvolt Core &amp; Werfvolt One</a></body></html>
`;
}

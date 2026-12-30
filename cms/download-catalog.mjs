import {readFileSync} from 'node:fs';

// Trust is independent of the catalog. Only a reviewed listing or an attested
// versioned image may be pinned here. No staging, TestFlight or DEV fallback.
const approvals = new Map([
  ['core-macos', {channel:'web', target:'https://werfvolt.be/app', releaseId:'core-web'}],
  ['core-ios', {channel:'app-store', target:'https://apps.apple.com/app/id6818248486', releaseId:'worker-ios-1.0.0'}],
  ['one-macos', null],
  ['one-ios', null],
]);
export const keyFor = entry => `${entry.product}-${entry.platform}`;

export function validateCatalog(input) {
  if (input?.schemaVersion !== 1 || !Array.isArray(input.entries) ||
      input.entries.length !== approvals.size || Object.keys(input).length !== 2) {
    throw new Error('Invalid download catalog version or size');
  }
  const channels = new Map();
  for (const entry of input.entries) {
    const id = keyFor(entry);
    if (!approvals.has(id) || channels.has(id) ||
        Object.keys(entry).sort().join()!=='availability,channel,platform,product,releaseId,target' ||
        typeof entry.product !== 'string' || typeof entry.platform !== 'string') {
      throw new Error('Unknown or duplicate delivery channel');
    }
    const {availability, target, releaseId, channel} = entry;
    if (availability === 'available') {
      const pin = approvals.get(id);
      if (!pin || target !== pin.target || releaseId !== pin.releaseId || channel !== pin.channel) {
        throw new Error(`Unapproved download for ${id}`);
      }
    } else if (!['private','paused','withdrawn'].includes(availability) ||
               target !== null || releaseId !== null || channel !== 'none') {
      throw new Error(`Unavailable channel must have no target or release for ${id}`);
    }
    channels.set(id, Object.freeze({...entry}));
  }
  return channels;
}

export const downloads = validateCatalog(JSON.parse(readFileSync(new URL('./downloads.json', import.meta.url), 'utf8')));

// Check the rendered result as well as the catalog. Retain the legacy probe
// surface for installations of System that still monitor old bookmarks.
export function checkPlacement(html, entry, surface, prefix) {
  if (surface === 'downloads' || surface === 'one') {
    const target = surface === 'one' ? '#one' : '#products';
    const redirects = [...html.matchAll(/<meta http-equiv="refresh" content="([^"]+)">/g)];
    if (!redirects.length) return 'missing';
    return redirects.length === 1 && redirects[0][1] === `0;url=/${prefix}${target}` &&
      !html.includes('data-download=') ? 'ok' : 'content';
  }
  const key = keyFor(entry);
  const items = [...html.matchAll(/<[^<>]+ data-download="([^"]+)"[^<>]*>/g)]
    .filter(match => match[1] === key);
  if (!items.length) return 'missing';
  if (items.length !== 1) return 'content';
  return items.every(([tag]) => {
    if (!entry.target) return tag === `<button type="button" class="dl-device" data-download="${key}" data-state="${entry.availability}" disabled>`;
    if (!tag.startsWith('<a ') || !tag.includes(` href="${entry.target}"`)) return false;
    const installer = entry.channel==='pkg' || entry.channel==='dmg';
    return installer ? tag.includes(` download="${entry.target.split('/').at(-1)}"`) && !tag.includes(' target=') :
      !tag.includes(' download=');
  }) ? 'ok' : 'content';
}

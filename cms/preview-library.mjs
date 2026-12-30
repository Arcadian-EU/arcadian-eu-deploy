// Offline preview. Prefer a local snapshot of the public CMS, if present.
import {readFileSync, existsSync} from 'node:fs';
import {caseStudies} from '../static-site/assets/js/project-cases.js';
import {workerRateSheet} from '../static-site/assets/js/worker-rate-sheet.js';

const images = new Map();
const projects = [];
const snapshotRoot = new URL('./.state/public-projects/', import.meta.url);
const catalog = new URL('projects.json', snapshotRoot);
const haveSnapshot = existsSync(catalog);
if (haveSnapshot) {
  projects.push(...JSON.parse(readFileSync(catalog,'utf8')));
  for (const project of projects) {
    for (const photo of project.photos) {
      if (!/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(photo.id)) throw new Error('Invalid public image ID');
      const path = `/api/images/${photo.id}/`;
      const variants = {};
      for (const size of ['small','card','large']) {
        const file = new URL(`${photo.id}-${size}.webp`,snapshotRoot);
        if (existsSync(file)) variants[size] = file;
      }
      if (!variants.card || !variants.small) throw new Error(`Missing snapshot image ${photo.id}`);
      images.set(path,variants);
    }
  }
} else {
  function image(url, description) {
    const id = `00000000-0000-4000-8000-${String(images.size + 1).padStart(12, '0')}`;
    images.set(`/api/images/${id}/`, url);
    return {id, description};
  }
  for (const [id, study] of Object.entries(caseStudies)) {
    const previews = study.documents?.flatMap(document => document.previews);
    if (!previews?.length) continue;
    projects.push({
      id, ...study.copy.en, category:'electrical',
      photos: previews.map(item => image(item.url, item.caption.en)),
    });
  }
  projects.push({
    category:'facades', title:'Facade renovation', title_nl:'Gevelrenovatie',
    title_de:'Fassadensanierung', title_pl:'Renowacja elewacji',
    photos:[image('/assets/img/facades/rendered-house.webp','')],
  });
}
const documents = [{id:workerRateSheet.id, ...workerRateSheet.document}];

export function library(url) {
  const path = url.pathname;
  if (images.has(path)) {
    const variants = images.get(path);
    if (!haveSnapshot) return {file:variants};
    const size = url.searchParams.get('size');
    return {image:size==='small'?variants.small:size==='large' && variants.large ? variants.large:variants.card};
  }
  const collection = path === '/api/projects/' ? projects : path === '/api/documents/' ? documents : null;
  if (!collection) return null;
  const category = url.searchParams.get('category');
  const data = collection.filter(item => !category || item.category === category);
  if (haveSnapshot && collection===projects) {
    const start = Math.max(0, (Number.parseInt(url.searchParams.get('page'),10) || 1)-1)*12;
    return {json:JSON.stringify({data:data.slice(start,start+12),has_more:start+12<data.length})};
  }
  return {json:JSON.stringify({data, has_more:false})};
}

export function previewHTML(body) {
  const notice = {
    en:'Local preview. Sending is disabled.', nl:'Lokaal voorbeeld. Verzenden is uitgeschakeld.',
    pl:'Podgląd lokalny. Wysyłanie jest wyłączone.', de:'Lokale Vorschau. Versand deaktiviert.',
  };
  const locale = body.match(/<html lang="([a-z]+)"/)?.[1];
  return body.replace(/<script src="(?:https:\/\/challenges\.cloudflare\.com\/|\/assets\/js\/(?:contact-form|wv-beacon)\.js)[^>]*><\/script>/g,'')
    .replaceAll('action="https://werfvolt.be/api/public/leads/form"', 'action="/preview-disabled"')
    .replace(/<div data-turnstile-container[^>]*><\/div>/g, `<p>${notice[locale] || notice.en}</p>`);
}

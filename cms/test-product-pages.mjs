// Run against the local, offline Arcadian preview. Do not follow outbound links.
import assert from 'node:assert/strict';
import {chromium, webkit} from '@playwright/test';

const origin = 'http://127.0.0.1:' + (process.env.SITE_PORT || '8173');
const locales = ['/', '/nl/', '/de/', '/pl/'];
const errors = new Set();
const check = (condition, message) => {if (!condition) errors.add(message);};
const headers = (await fetch(origin)).headers;
assert.match(headers.get('content-security-policy') || '', /form-action 'none'/, 'Offline preview required');
const routes = [...(await (await fetch(origin+'/sitemap.xml')).text()).matchAll(/<loc>https:\/\/arcadian-eu\.com([^<]*)<\/loc>/g)]
  .map(match=>match[1]).filter(route=>!route.match(/rates\/(finishing|electrical)\/$/));
assert.ok(routes.length>=45,'Missing localized content in the sitemap');
assert.ok(routes.every(route=>!/(one|downloads)\/$/.test(route)));
for (const prefix of locales) {
  for (const [old,target] of [['one/','#one'],['downloads/','#products']]) {
    const response = await fetch(origin+prefix+old);
    assert.ok(response.ok);
    const html = await response.text();
    assert.ok(html.includes(`<meta http-equiv="refresh" content="0;url=${prefix}${target}">`));
    assert.doesNotMatch(html,/data-download=|class="dl-page"|class="one-page"|<main/);
  }
}
const pages = new Map(), files = new Set();
for (const path of routes) {
  const response = await fetch(origin+path);
  const html = await response.text();
  check(response.ok && html.includes('id="site-nav"'), path+' navigation');
  check(!/wv-beacon\.js|challenges\.cloudflare\.com|action="https:/.test(html), path+' offline isolation');
  const logo = '/assets/img/arcadian-t12-web.png';
  check(html.includes(logo) && !/arcadian-(?:signature|gears)\.png|\/assets\/img\/icon\.svg/.test(html),path+' current identity');
  check(html.split('<footer').at(-1).includes(logo),path+' footer emblem');
  check(html.includes(`<link href="${logo}" rel="icon" type="image/png">`),path+' site icon');
  check(html.includes('arcadian-t12-profile.png" rel="apple-touch-icon"'),path+' touch icon');
  check(html.includes(`class="logo-tile"><img src="${logo}" width="40" height="40"`),path+' T12 emblem');
  const group = path.startsWith('/de/') ? 'Ingenieurgruppe' : 'Engineering Group';
  const descriptor = `ARCADIAN<small>${group}</small>`;
  check(html.split('</nav>')[0].includes(descriptor) && html.split('<footer').at(-1).includes(descriptor),path+' brand consistency');
  check(html.includes('id="symbol"')===locales.includes(path),path+' home-only viewer');
  if (locales.includes(path)) {
    check(html.includes('id="products"') && html.includes('Werfvolt Pro') && !/(?:home-matrix-showcase|hours-matrix|data-hours-|matrix-demo)/.test(html) && html.includes('Urenmatrix'),path+' public overview');
    check(html.includes('href="'+path+'#one"') && html.includes('class="hero-visual"') && html.includes('class="app-win"') && html.includes('DALI-CTRL / E-401') && !html.includes('cover-photo'),path+' product routes');
    check(!['/pl/', '/nl/'].includes(path) || !html.includes('>Cookies and privacy<'),path+' localised cookie choices');
  }
  check(!/href="[^"]*\/(?:one|downloads)\/|href="[^"]*#(?:vpn|vault|wallets|pulse)"|one\.(?:js|css)|one-orbit|Explore Werfvolt One/.test(html),path+' no microsite or feature navigation');
  check(html.includes('href="https://apps.apple.com/app/id6818248486"'),path+' App Store shortcut');
  if (locales.includes(path)) {
    check(html.includes('data-download="core-ios" href="https://apps.apple.com/app/id6818248486"'),path+' worker');
    check(html.includes('data-download="core-macos" href="https://werfvolt.be/app"'),path+' web');
    check(html.includes('data-help="core-ios"') && html.includes('data-help="core-macos"'),path+' inline help');
  }
  if (locales.includes(path)) {
    check((html.match(/<button type="button" class="dl-device" data-download="one-[a-z]+" data-state="private" disabled>/g)||[]).length===2,path+' pending One installers');
    check(!/\.ipa\b|\.pkg\b|\.dmg\b|testflight\.apple|data-final-copy=|<a [^>]+data-download="one-/.test(html),path+' no unavailable downloads');
  }
  pages.set(path,html);
}
for (const [path,html] of pages) {
  for (const [,value] of html.matchAll(/(?:href|src)="(\/[^"]*|#[^"]+)"/g)) {
    const {pathname,hash} = new URL(value,origin+path);
    if (!pages.has(pathname)) files.add(pathname);
    else if (hash) check(pages.get(pathname).includes('id="'+hash.slice(1)+'"'), path+' → '+value);
  }
}
for (const path of files) check((await fetch(origin+path,{method:'HEAD'})).ok, 'broken link '+path);
console.log(`${pages.size} localized pages, ${files.size} local destinations, ${errors.size} link errors`);

const ranges = process.env.WEBKIT ? [webkit] : [chromium];
for (const engine of ranges) {
  const browser = await engine.launch({headless:true, executablePath:process.env.PLAYWRIGHT_EXECUTABLE_PATH || undefined});
  try {
    const context = await browser.newContext({baseURL:origin, reducedMotion:'reduce'});
    await context.route('**/*',route=>{
      const req=route.request();
      if(new URL(req.url()).origin!==origin || !['HEAD','GET'].includes(req.method())) {
        errors.add('unexpected traffic '+new URL(req.url()).origin);
        return route.abort();
      }
      return route.continue();
    });
    const page = await context.newPage();
    page.setDefaultTimeout(4000);
    page.on('pageerror',err=>errors.add('JS '+err.message));
    page.on('response',resp=>check(resp.status()<400, resp.url()+' '+resp.status()));
    page.on('console',message=>{if(message.type()==='error')errors.add('console '+message.text().slice(0,120));});
    const menu=page.locator('.nav-burger');
    const expand=async()=>{
      if(await menu.isVisible() && await menu.getAttribute('aria-expanded')!=='true')await menu.click();
    };
    const layout=async(label)=>{
      const result = await page.evaluate(async()=>{
        await document.fonts.ready;
        const overflow=document.documentElement.scrollWidth-document.documentElement.clientWidth;
        const nav=document.querySelector('#site-nav');
        const boxes=[...nav.querySelectorAll('.brand-lock,.lang,.nav-burger,.nav-in>.btn,.nav-in>.one-by,summary,.nav-links>a,.nav-group[open] .nav-panel')]
          .filter(node=>node.getClientRects().length).map(node=>node.getBoundingClientRect());
        const outside=boxes.filter(b=>b.left < -1 || b.right>innerWidth+1).length;
        return {overflow,outside};
      });
      check(result.overflow<=1 && result.outside===0,label+' '+JSON.stringify(result));
    };
    let checked=0;
    for(const width of [320,390,768,1024,1061,1280,1440]) {
      await page.setViewportSize({width,height:width<500 ? 844 : 900});
      for (const prefix of locales) {
        const label=engine.name()+' '+width+' '+prefix;
        await page.goto(prefix);
        const reject=page.locator('[data-cookie-banner] [data-cookie-action="reject"]');
        if(await reject.isVisible())await reject.click();
        await layout(label+' landing');
        const brand=page.locator('#site-nav .brand-lock');
        const emblem=page.locator('#symbol');
        const logo=await brand.locator('img').boundingBox();
        const emblemSize=width<=365 ? 48 : width<=720 ? 52 : 56;
        check(logo?.width===emblemSize && logo.height===emblemSize,label+' T12 size');
        const footerLogo=await page.locator('.ft-brand .logo-tile img').boundingBox();
        check(footerLogo?.width===56 && footerLogo.height===56,label+' T12 footer size');
        check(await page.locator('.wv-mini img[src$="business-platinum-192.png"]').count()===1,label+' Core thumbnail');
        check(await page.locator('.hero h1').evaluate(el=>getComputedStyle(el).fontFamily.startsWith('Roboto')),label+' Core type');
        await brand.click();
        check(await emblem.isVisible() && await emblem.locator('img').evaluate(img=>img.naturalWidth===1024),label+' zoom');
        await page.keyboard.press('Escape');
        check(!await emblem.isVisible(),label+' close viewer');
        const selection = page.locator('#featured-projects .work-card');
        await selection.nth(3).waitFor();
        check(await selection.count()===4,label+' four highlights');
        const partners = await selection.locator('.work-title img').evaluateAll(nodes=>nodes.map(img=>img.alt));
        check(partners.join()==='EEG Group,CLEYS,DECAT,ELEM',label+' partner order');
        const cleys = selection.nth(1);
        check(await cleys.locator('a,.work-external').count()===0,label+' CLEYS stays on the site');
        check(await cleys.locator('.work-photo img[src$="/cleys-koekelare.jpg"]').count()===1,label+' Koekelare cover');
        check(/^2\s/.test(await cleys.locator('.work-count').innerText()),label+' CLEYS photo count');
        for (const entry of ['.work-photo','.work-title']) {
          const startURL = page.url();
          await cleys.locator(entry).click();
          const album = page.locator('.project-dialog[open]');
          await album.waitFor();
          check((await album.locator('h2').innerText()).includes('Koekelare'),label+' CLEYS project');
          check(await album.locator('.project-photo').count()===2 && await album.locator('a').count()===0,label+' local photo pair');
          if (entry==='.work-photo') {
            await album.locator('.project-photo').first().click();
            const viewer = page.locator('[data-photo-dialog][open]');
            await viewer.waitFor();
            for (const name of ['cleys-koekelare','cleys-koekelare-detail']) {
              if (name.endsWith('-detail')) await viewer.locator('[data-photo-next]').click();
              const path = await viewer.locator('img').evaluate(async image=>{
                await image.decode();
                return image.naturalWidth===1638 && image.naturalHeight===2047 && new URL(image.src).pathname;
              });
              check(path==='/assets/img/projects/'+name+'.jpg',label+' '+name);
            }
            await page.keyboard.press('ArrowLeft');
            check(await viewer.locator('img').getAttribute('src')==='/assets/img/projects/cleys-koekelare.jpg',label+' keyboard back from last photo');
            await page.keyboard.press('Escape');
            await viewer.waitFor({state:'hidden'});
          }
          await album.locator('.project-close').click();
          await page.locator('.project-dialog').waitFor({state:'detached'});
          check(page.url()===startURL && context.pages().length===1 &&
            await cleys.locator(entry).evaluate(button => document.activeElement===button && document.body.style.overflow!=='hidden'),
            label+' album returns to its trigger without navigation');
        }
        check(await selection.locator('.work-attribution a').count()===2,label+' photo licence');
        check(await selection.locator('.work-body').evaluateAll(nodes=>nodes.every(el=>{
          const logo=el.querySelector('img').getBoundingClientRect();
          const title=el.querySelector('.work-title span').getBoundingClientRect();
          return el.offsetHeight<=60 && el.scrollWidth<=el.clientWidth+1 && logo.right<title.left &&
            Math.abs(logo.top+logo.height/2-title.top-title.height/2)<2 && title.height<22;
        })),label+' single-line caption with logo');
        const tunnelName = await page.locator('#one .one-features li').first().innerText();
        check(['VPN tunnels','VPN-tunnels','VPN-Tunnel','Tunele VPN'].includes(tunnelName),label+' VPN tunnels');
        check(await page.locator('#top .hero-visual .app-win').count()===1,label+' original visual');
        await page.locator('#top .hero-actions a[href$="#products"]').click();
        await page.waitForURL(origin+prefix+'#products');
        check(await page.locator('#products .wv-catalog article').count()===2 && await page.locator('#hours-matrix,[data-matrix-grid],a[href="#hours-matrix"]').count()===0,label+' two products only');
        await layout(label+' products');
        const oneCard = page.locator('#one');
        const tiles = oneCard.locator('.one-features li');
        check((await tiles.allTextContents()).join('|')===[tunnelName,'Vault','Wallets','Pulse'].join('|'),label+' static One features');
        check(await oneCard.locator('a,[role=link],.one-features [tabindex],.one-features button').count()===0,label+' no feature links');
        const beforeTiles = page.url();
        for (const tile of await tiles.all()) {
          await tile.click();
          check(page.url()===beforeTiles && context.pages().length===1,label+' feature stays in Arcadian');
        }
        check(await oneCard.locator('.one-features + .dl-actions .dl-device:disabled').count()===2,label+' direct device slots');
        check(await oneCard.locator('.dl-device').allTextContents().then(r=>r.join()==='Mac,iPhone'),label+' platform labels');
        await layout(label+'static One');
        await page.goto(prefix);
        await expand();
        await page.locator('.nav-services summary').click();
        await layout(label+'services');
        await page.locator('.nav-company summary').click();
        check(await page.locator('.nav-group[open]').count()===1,label+' accordion');
        await layout(label+'company');
        const combined=page.locator('.nav-company a[href*="/investors/"]');
        const names={'/':'Investors & Roadmap','/nl/':'Investeerders & roadmap','/de/':'Investoren & Roadmap','/pl/':'Inwestorzy i plan rozwoju'};
        check(await combined.count()===1 && await combined.textContent()===names[prefix],label+' combined menu');
        check(await page.locator('footer a[href*="/investors/"]').count()===1,label+' single investor footer link');
        await combined.click();
        await page.waitForURL(origin+prefix+'investors/');
        await layout(label+' proposal');
        check(await page.locator('#site-nav .brand-lock').getAttribute('href')===prefix,label+' localized home link');
        check(await page.locator('#partnership + #roadmap').count()===1 && await page.locator('.inv-offer p').count()===2,label+' investor offer before roadmap');
        const credentials=page.locator('.inv-credentials summary');
        check(!(await page.locator('.inv-account').isVisible()),label+' details closed');
        await credentials.click();
        check(await page.locator('.inv-account').isVisible(),label+' show company details');
        await layout(label+' company details');
        await credentials.click();
        await page.goto(prefix);
        await expand();
        const software=page.locator('.nav-software summary');
        await software.click();
        await layout(label+'home');
        await page.keyboard.press('Escape');
        check(!await page.locator('.nav-software[open]').count(),label+' escape');
        await software.click();
        await page.locator('.nav-software a.wv-choice[href$="#one"]').click();
        await page.waitForURL(origin+prefix+'#one');
        await layout(label+'One in Arcadian');
        await page.locator('#products .wv-title a[href$="#roadmap"]').click();
        await page.waitForURL(origin+prefix+'investors/#roadmap');
        await layout(label+'roadmap');
        await expand();
        check(await page.locator('#site-nav .inv-enquiry:visible').count()===1,label+' partnership');
        if(await menu.isVisible())await menu.click();
        check(await page.locator('.inv-actions,.inv-gallery-note,.inv-team,.wv-track,.dl-roadmap-link,.inv-turnover').count()===0,label+' removed roadmap blocks');
        check(await page.locator('.inv-timeline li[data-roadmap-date]').count()===8,label+' milestones');
        const december = page.locator('.inv-timeline li[data-roadmap-date="2026-12-01"]');
        check(await december.locator('#roadmap-core a,#roadmap-one a').count()===2 && /VPN|tunel/i.test(await december.innerText()),label+' software milestone');
        check(await page.locator('.inv-company-fork:visible').count()===1,label+' August fork');
        await page.locator('#roadmap-one a').click();
        await page.waitForURL(origin+prefix+'#one');
        await layout(label+'one');
        check(await page.locator('#site-nav .brand-lock[aria-controls="symbol"]').count()===1,label+' Arcadian header');
        await page.goto(prefix+'one/#wallets');
        await page.waitForURL(origin+prefix+'#one');
        check(await page.locator('#one .dl-device[data-state="private"]:visible').count()===2,label+' closed platforms');
        check(!await page.locator('a[data-download^="one-"]').count(),label+' no empty One actions');
        await page.goto(prefix+'downloads/#one-macos-status');
        await page.waitForURL(origin+prefix+'#products');
        await layout(label+'products');
        await page.locator('.dl-guide>summary').click();
        await page.locator('[data-help="core-ios"] summary').click();
        check(!(await page.locator('[data-feedback]:visible').count()),label+' refused consent');
        await page.locator('footer a[href$="#one"]').click();
        await page.waitForURL(origin+prefix+'#one');
        await page.locator('#site-nav .lang a[lang="de"]').click();
        await page.waitForURL(origin+'/de/#one');
        checked++;
      }
    }
    await page.goto('/#featured-projects');
    await page.waitForSelector('#featured-projects .work-card--cleys');
    const anchorTop = await page.locator('#featured-projects').evaluate(el=>el.getBoundingClientRect().top);
    check(anchorTop>=70 && anchorTop<150,'featured projects fragment '+anchorTop);
    await page.goto('/investors/');
    await page.goto('/#products');
    await page.waitForSelector('#featured-projects .work-card--cleys');
    await page.waitForFunction(()=>{
      const top=document.getElementById('products').getBoundingClientRect().top;
      const bottom=document.getElementById('site-nav').getBoundingClientRect().bottom;
      return top>=bottom-1 && top<=bottom+6;
    });
    await page.goto('/gallery/');
    await page.waitForSelector('.work-card');
    check(await page.locator('.work-card').count()>=4,'portfolio');
    check(await page.locator('.work-title img[alt="QUMAN"]').count()===1,'QUMAN retained in gallery');
    await page.goto('/rates/');
    await page.waitForSelector('a[href*="facades-roofing-en.pdf"]',{state:'attached'});
    await page.goto('/nl/gevelwerken/#calculator');
    await page.waitForSelector('#calculator');
    await layout('calculator');
    console.log(`${engine.name()} completed ${checked} flows, ${errors.size} findings`);
  } finally {await browser.close();}
}
assert.deepEqual([...errors],[]);

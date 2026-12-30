import {createServer} from 'node:http';
import {readFile, stat} from 'node:fs/promises';
import {resolve, extname, sep} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = resolve(fileURLToPath(new URL('../static-site/', import.meta.url)));
const port = Number(process.env.SITE_PORT || 8173);
const cms = process.env.CMS_URL || 'http://127.0.0.1:8057';
const offline = process.env.ARCADIAN_OFFLINE_PREVIEW === '1' ? await import('./preview-library.mjs') : null;
const types = {'.pdf':'application/pdf', '.woff':'font/woff', '.ico':'image/x-icon', '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2'};
createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    let path = decodeURIComponent(url.pathname);
    if (offline && ![`localhost:${port}`,`127.0.0.1:${port}`].includes(req.headers.host)) {
      res.writeHead(403); return res.end();
    }
    if (!['GET', 'HEAD'].includes(req.method)) {res.writeHead(405); return res.end();}
    if (offline) {
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('Content-Security-Policy', "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; worker-src 'self' blob:; connect-src 'self'; form-action 'none'; frame-ancestors 'none'");
      res.setHeader('Referrer-Policy', 'no-referrer');
      if (path === '/admin' || path === '/admin/' || path === '/build-turnstile-site.sh') throw new Error('Unavailable offline');
      const asset = offline.library(url);
      if (asset?.json) {
        res.writeHead(200, {'Content-Type':'application/json'});
        return res.end(req.method === 'HEAD' ? undefined : asset.json);
      }
      if (asset?.image) {
        const body = req.method === 'HEAD' ? undefined : await readFile(asset.image);
        res.writeHead(200, {'Content-Type':'image/webp'});
        return res.end(body);
      }
      if (asset?.file) path = asset.file;
      if (path === '/assets/js/content-config.js') {
        res.writeHead(200, {'Content-Type':'text/javascript'});
        return res.end('window.ARCADIAN_CMS_URL = location.origin;');
      }
    }
    if (path === '/assets/js/content-config.js') {
      res.writeHead(200, {'Content-Type': 'text/javascript', 'Cache-Control': 'no-store'});
      return res.end(`window.ARCADIAN_CMS_URL = ${JSON.stringify(cms)};\n`);
    }
    if (path === '/admin/' || path === '/admin') {res.writeHead(302, {Location: `${cms}/admin/`}); return res.end();}
    let file = resolve(root, `.${path}`);
    if ((file !== root && !file.startsWith(root + sep)) || path.includes('/.')) throw new Error('Invalid path');
    if ((await stat(file)).isDirectory()) file = resolve(file, 'index.html');
    let body = await readFile(file);
    if (offline && extname(file) === '.html') {
      body = offline.previewHTML(body.toString('utf8'));
    }
    res.writeHead(200, {'Content-Type': types[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store'});
    res.end(req.method === 'HEAD' ? undefined : body);
  } catch (_) {res.writeHead(404); res.end('Not found');}
}).listen(port, '127.0.0.1', async () => {
  console.log(`Arcadian preview: http://127.0.0.1:${port}`);
});

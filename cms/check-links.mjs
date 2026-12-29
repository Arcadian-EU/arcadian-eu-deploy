import {LinkChecker} from 'linkinator';
const checker = new LinkChecker();
const result = await checker.check({
  path: 'static-site/dist', recurse: true, port: 8174,
  urlRewriteExpressions: [{pattern: /^https:\/\/(?:www\.)?arcadian-eu\.com(?=\/|$)/, replacement: 'http://localhost:8174'}],
  linksToSkip: ['linkedin\\.com|instagram\\.com|facebook\\.com|wa\\.me|maps\\.google\\.|google\\.com/maps'],
});
// The corporate check runs before promotion. Some GitHub.com runners get 403
// for these exact official links even when the pages are available.
const publication = process.env.GITHUB_ACTIONS === 'true'
  && process.env.GITHUB_SERVER_URL === 'https://github.com'
  && process.env.GITHUB_REPOSITORY === 'Arcadian-EU/arcadian-eu-deploy'
  && process.env.GITHUB_REF === 'refs/heads/main';
const premium = 'https://www.vlaanderen.be/bouwen-wonen-en-energie/bouwen-en-verbouwen/premies-voor-renovatie/mijn-verbouwpremie';
const verifiedLinks = new Set([
  'https://www.vlaanderen.be/mijnverbouwpremie',
  `${premium}/attesten-voor-de-aannemer`,
  `${premium}/mijn-verbouwpremie-voor-buitenmuur`,
  `${premium}/regelgeving`,
]);
const broken = result.links.filter(link => link.state === 'BROKEN');
let warnings = 0;
for (const link of broken) {
  if (publication && link.status === 403 && verifiedLinks.has(link.url)) {
    console.warn(`::warning::HTTP 403 on GitHub.com for ${link.url}. Corporate validation remains required.`);
    warnings++;
  } else {
    console.error(`${link.status}: ${link.url}`);
  }
}
if (broken.length > warnings || (!result.passed && broken.length === 0)) process.exitCode = 1;
else console.log(`PASS: ${result.links.length} links checked, ${warnings} warning(s).`);

// The same public page is generated for all four languages. No business records here.
const labels = {
  en: {
    viewEmblem:'View the emblem', emblem:'12 titanium stars', close:'Close',
    mobile:'Hours, sites and pay', pro:'Teams and projects',
    tunnels:'VPN tunnels', one:'VPN tunnels, Vault, Wallets and Pulse', platform:'Personal tools for Mac and iPhone',
    overview:'Connect through an encrypted VPN tunnel, manage passwords in Vault and view wallet balances. On Mac, follow markets and events in Pulse.',
  },
  nl: {
    viewEmblem:'Embleem vergroten', emblem:'12 titanium sterren', close:'Sluiten',
    mobile:'Uren, werven en loon', pro:'Ploegen en projecten',
    tunnels:'VPN-tunnels', one:'VPN-tunnels, Vault, Wallets en Pulse', platform:'Persoonlijke tools voor Mac en iPhone',
    overview:'Maak verbinding via een versleutelde VPN-tunnel, beheer wachtwoorden in Vault en bekijk je wallets. Op Mac volg je de markten en het nieuws in Pulse.',
  },
  de: {
    viewEmblem:'Emblem vergrößern', emblem:'12 Titansterne', close:'Schließen',
    mobile:'Stunden, Baustellen und Lohn', pro:'Teams und Projekte',
    tunnels:'VPN-Tunnel', one:'VPN-Tunnel, Vault, Wallets und Pulse', platform:'Persönliche Werkzeuge für Mac und iPhone',
    overview:'Einen verschlüsselten VPN-Tunnel nutzen, Passwörter in Vault verwalten und Wallets einsehen. Auf dem Mac zeigt Pulse Märkte und aktuelle Ereignisse.',
  },
  pl: {
    viewEmblem:'Powiększ znak', emblem:'12 tytanowych gwiazd', close:'Zamknij',
    mobile:'Godziny, budowy i wypłaty', pro:'Zespoły i projekty',
    tunnels:'Tunele VPN', one:'Tunele VPN, Vault, Wallets i Pulse', platform:'Narzędzia osobiste na Maca i iPhone’a',
    overview:'Połącz się przez szyfrowany tunel VPN, zarządzaj hasłami w Vault i sprawdzaj salda portfeli. Na Macu możesz też obserwować rynki i wydarzenia w Pulse.',
  },
};

export const landing = locale => labels[locale];
export const wordmark = (theme = 'platinum') =>
  `<img class="product-mark" src="/assets/img/business-${theme}-192.png" alt="" width="40" height="40">`;

export function mobilePair(locale, preview) {
  const t = labels[locale];
  const phone = (img, name, caption) =>
    `<div><img src="/assets/img/${img}.png" width="38" height="38" loading="lazy" decoding="async" alt=""><span><b>${name}</b><small>${caption}</small></span></div>`;
  return `<div class="mobile-pair">${phone('werfvolt-worker','Werfvolt',t.mobile)}${phone('werfvolt-pro','Werfvolt Pro',t.pro+' · '+preview)}</div>`;
}

// Localise only the visible text of the existing consent controls.
const terms = [
  ['Cookie notice','Cookiemelding','Informacja o plikach cookie'],
  ['Cookies and privacy','Cookies en privacy','Pliki cookie i prywatność'],
  ['ARCADIAN uses necessary cookies for language, security and site operation. Optional preference, analytics or marketing cookies stay off unless you choose to allow them.',
    'ARCADIAN gebruikt noodzakelijke cookies voor de taalkeuze, beveiliging en werking van de site. Cookies voor voorkeuren, analyse en marketing blijven uit tot je toestemming geeft.',
    'ARCADIAN używa niezbędnych plików cookie do obsługi języka, ochrony i działania witryny. Pliki dotyczące preferencji, analityki i marketingu włączamy tylko za Twoją zgodą.'],
  ['Cookie choices','Cookiekeuzes','Wybór plików cookie'],
  ['Reject optional','Optionele weigeren','Odrzuć opcjonalne'],
  ['Manage cookies','Cookies beheren','Ustawienia plików cookie'],
  ['Accept all','Alles accepteren','Zaakceptuj wszystkie'],
  ['EU cookie choices','Cookiekeuzes in de EU','Ustawienia plików cookie w UE'],
  ['Close cookie settings','Cookie-instellingen sluiten','Zamknij ustawienia plików cookie'],
  ['Necessary cookies are always on because the site needs them for language preference and request protection. Optional categories are only enabled after consent.',
    'Noodzakelijke cookies staan altijd aan om je taalkeuze te onthouden en verzoeken te beveiligen. Andere cookies activeren we alleen met je toestemming.',
    'Niezbędne pliki cookie są zawsze aktywne. Zapamiętują język i zabezpieczają żądania. Pozostałe kategorie włączamy tylko za Twoją zgodą.'],
  ['Necessary','Noodzakelijk','Niezbędne'],
  ['Required for the website, security and language preference.','Nodig voor de werking van de website, beveiliging en taalkeuze.','Zapewniają działanie witryny, bezpieczeństwo i zapamiętanie języka.'],
  ['Preferences','Voorkeuren','Preferencje'],
  ['Stores your browser time zone so dates and messages use your local time.','Slaat de tijdzone van je browser op zodat je datums en berichten in je lokale tijd ziet.','Zapisują strefę czasową przeglądarki, aby wyświetlać daty i wiadomości według lokalnego czasu.'],
  ['Analytics','Analyse','Analityka'],
  ['Helps understand aggregate website usage. No analytics tool is enabled by default.','Geeft inzicht in het gebruik van de website via samengevoegde gegevens. Analyse is standaard uitgeschakeld.','Pomagają analizować zbiorcze dane o korzystaniu z witryny. Narzędzia analityczne są domyślnie wyłączone.'],
  ['Reserved for optional campaign or social media integrations. Off by default.','Voor optionele koppelingen met campagnes of sociale media. Standaard uitgeschakeld.','Służą opcjonalnej integracji z kampaniami lub mediami społecznościowymi. Domyślnie wyłączone.'],
  ['Save preferences','Voorkeuren opslaan','Zapisz ustawienia'],
];
export function consentCopy(html,locale){
  const column = {nl:1,pl:2}[locale];
  if (!column) return html;
  const dict = new Map(terms.map(entry=>[entry[0],entry[column]]));
  return html.replace(/<section class="cookie-banner"[\s\S]*?(?=<\/footer>)/,block=>
    block.replace(/(aria-label=")([^"]+)(")|(>)([^<]+)(?=<)/g,(source,attr,label,end,open,text)=>{
      const value = dict.get((label||text).trim().replace(/\s+/g,' '));
      return value ? (attr ? attr+value+end : open+value) : source;
    }));
}

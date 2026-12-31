// Tests voor de site zelf. Ze bouwen de site (bouw.mjs) en controleren het resultaat in _site:
// staan de afgesproken prijzen en regels erin, zijn de oude teksten weg en werken alle links.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { bouw } from '../bouw.mjs';
import { INSTELLINGEN } from '../instellingen.mjs';

const UIT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '_site');
const TEKST = new Set(['.html', '.js', '.css', '.ics', '.txt', '.xml']);
let bestanden = [];   // [pad binnen _site, inhoud]
let home = '', spelregels = '';

async function lees(map, basis = '') {
  for (const item of await readdir(map, { withFileTypes: true })) {
    const rel = path.posix.join(basis, item.name);
    if (item.isDirectory()) await lees(path.join(map, item.name), rel);
    else if (TEKST.has(path.extname(item.name))) bestanden.push([rel, await readFile(path.join(map, item.name), 'utf8')]);
  }
}
const bestaat = (rel) => stat(path.join(UIT, rel)).then((s) => s.isFile(), () => false);
// leesbare tekst: zonder opmaak, met gewone spaties
const plat = (html) => html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&middot;/g, '·').replace(/&amp;/g, '&').replace(/\s+/g, ' ');

before(async () => {
  await bouw();
  await lees(UIT);
  home = bestanden.find(([p]) => p === 'index.html')[1];
  spelregels = bestanden.find(([p]) => p === 'spelregels.html')[1];
});

test('de naam van het goede doel is overal ingevuld', () => {
  for (const [pad, inhoud] of bestanden) assert.ok(!inhoud.includes('{{'), `in ${pad} staat nog een niet ingevulde instelling`);
  assert.ok(plat(home).includes(INSTELLINGEN.DOEL), 'de naam van het doel staat op de homepage');
  assert.ok(plat(spelregels).includes(INSTELLINGEN.DOEL), 'de naam van het doel staat in de spelregels');
});

test('de teksten van het vorige programma zijn weg', () => {
  const oud = [/Oplaaie/i, /laaiklep/i, /bakwagen/i, /Muziekspeelplaats/i, /exclusief\s+(21%\s+)?btw/i, /staantafel voor acht/i, /bijkopen/i,
    /26(\s|&nbsp;)november/i, /veiling van de eerste rij/i, /onder de hamer/i, /winstoogmerk/i, /1\.600,-/, /2\.400,-/, /eerste-rij/, /\/beheer/, /dertig adressen/i];
  for (const [pad, inhoud] of bestanden) for (const patroon of oud) assert.ok(!patroon.test(inhoud), `in ${pad} staat nog ${patroon}`);
});

test('het aanbod en de prijzen kloppen, inclusief btw', () => {
  const t = plat(home);
  for (const stuk of ['Eigen tafel € 1.500,- per tafel voor tien personen, inclusief btw', '€ 150,- per persoon',
    'Tafel op de eerste rij € 2.000,- per tafel voor tien personen, inclusief btw', 'Veertien tafels, op is op', 'Eigen statafel met je bedrijfsnaam erop', 'Eten en drinken inbegrepen*',
    '* Drinken is inbegrepen tot 21.00 uur. Na 21.00 uur zijn de drankjes voor eigen rekening.', `€ 111,- naar ${INSTELLINGEN.DOEL}`, `Van elke tafel gaat € 111,- naar ${INSTELLINGEN.DOEL}.`, '€ 1,- per ticket'])
    assert.ok(t.includes(stuk), 'op de homepage ontbreekt: ' + stuk);
  const s = plat(spelregels);
  for (const stuk of ['€ 1.500,-', '€ 2.000,-', 'Alle prijzen zijn inclusief btw', 'Annuleren kan niet', 'dan krijgt iedereen zijn geld terug'])
    assert.ok(s.includes(stuk), 'in de spelregels ontbreekt: ' + stuk);
  assert.ok(!/hele tafelgeld/i.test(t + s), 'nergens staat dat het hele tafelgeld naar het doel gaat');
});

test('de vaste regels staan erin', () => {
  const t = plat(home);
  for (const regel of ['Wij pruuve veur, heel Lampegat viert mee.', 'Tien aan tafel. De elfde viert thuis mee.', 'Een dag voordat 3 Uurkes Vurraf begint, gaan wij al veurpruuve.'])
    assert.ok(t.includes(regel), 'ontbreekt: ' + regel);
  const tafel = home.slice(home.indexOf('<div class="pullen">'), home.indexOf('<div class="blad">'));
  assert.equal((tafel.match(/<svg class="pul"/g) || []).length, 10, 'er staan tien pullen op tafel');
  assert.equal((home.match(/<svg class="pul vol"/g) || []).length, 1, 'en er is een elfde');
  assert.ok(!/17\.11|18\.11/.test(t), 'de tijden 17.11 en 18.11 uur staan er niet in zolang ze niet bevestigd zijn');
});

test('bij de start verkopen we alleen tafels', async () => {
  assert.equal(INSTELLINGEN.LOSSE_TICKETS, false, 'losse tickets staan uit tot er in januari 2027 over besloten is');
  for (const [pad, inhoud] of bestanden) {
    assert.ok(!/losse\s+tickets?/i.test(inhoud) && !/los\s+ticket/i.test(inhoud), `in ${pad} staan nog losse tickets`);
    assert.ok(!/gedeelde\s+tafel/i.test(inhoud), `in ${pad} staat nog een gedeelde tafel`);
    assert.ok(!/170,-/.test(inhoud), `in ${pad} staat nog de prijs van een los ticket`);
    assert.ok(!inhoud.includes('ALS:') && !inhoud.includes('EINDE:'), `in ${pad} staat nog een schakelregel van de bouwstap`);
  }
  assert.equal((home.match(/<div class="card[ "]/g) || []).length, 2, 'er staan twee prijskaarten: de eigen tafel en de eerste rij');
  // De kaart staat klaar in de bron, zodat hij in één keer terug kan.
  const bron = await readFile(path.join(UIT, '..', 'site', 'index.html'), 'utf8');
  assert.match(bron, /<!-- ALS:LOSSE_TICKETS -->[\s\S]*Losse tickets[\s\S]*<!-- EINDE:LOSSE_TICKETS -->/);
});

test('minder of meer dan tien: overal dezelfde tekst, en na 21.00 uur drankjes voor eigen rekening', () => {
  const vast = 'Een tafel is altijd voor tien. Met minder dan tien deel je een tafel met een ander bedrijf, of neem je klanten en relaties mee. Met meer dan tien neem je een tweede tafel.';
  assert.equal(plat(home).split(vast).length - 1, 2, 'de vaste tekst staat in de korte spelregels en bij de vraag');
  assert.ok(plat(spelregels).includes(vast), 'de vaste tekst staat in de spelregels');
  for (const [naam, tekst] of [['de homepage', plat(home)], ['de spelregels', plat(spelregels)]])
    for (const stuk of tekst.split(/drinken tot 21\.00 uur/i).slice(1))
      assert.ok(stuk.slice(0, 160).includes('Na 21.00 uur zijn de drankjes voor eigen rekening.'), `op ${naam} ontbreekt de zin over de drankjes na 21.00 uur bij: drinken tot 21.00 uur${stuk.slice(0, 60)}`);
});

test('de speelse onderdelen staan erin, en werken ook zonder script', () => {
  // De elfde inschenken: de knop staat verborgen in de pagina en wordt door het script getoond.
  // Zonder script is de uitkomst dus gewoon te lezen.
  assert.match(home, /<div class="elfde-actie" hidden>[\s\S]*?<button[^>]*id="schenk"[^>]*>Schenk de elfde in<\/button>/);
  const uitkomst = plat(home.slice(home.indexOf('id="elfdeUitkomst"'), home.indexOf('</section>', home.indexOf('id="elfdeUitkomst"'))));
  assert.ok(uitkomst.includes('Jullie zijn met elf.'), 'de uitkomst van de elfde');
  assert.ok(uitkomst.includes(`Van elke tafel gaat € 111,- naar ${INSTELLINGEN.DOEL}. Het zit in de prijs.`), 'en het bedrag staat erbij, kort');
  assert.ok(uitkomst.includes('Zet je tafel neer'));
  // De uitleg van de elfde: wat het doel doet en het voorbeeld dat de federatie heeft aangeleverd.
  for (const stuk of ['Kun jij niet naar carnaval, dan komt carnaval naar jou.', 'Op Veurpruuve proeft zakelijk Eindhoven als eerste. En wie als eerste proeft, zorgt dat de rest ook wat krijgt.', 'een initiatief van Stichting Federatie Eindhovens Carnaval', 'naar het Máxima Medisch Centrum', 'Even aandacht, even gezien worden, even niet ziek zijn.', 'optredens, middagen vol muziek en bezoek van de Stadsprins'])
    assert.ok(plat(home).includes(stuk), 'in de uitleg van de elfde ontbreekt: ' + stuk);
  // De medaille is een knop, de pul bij de tijden en de aftelling staan klaar.
  assert.match(home, /<button class="medaille" id="medaille" type="button" aria-label="[^"]*confetti[^"]*">/);
  assert.match(home, /<li class="meeloper" aria-hidden="true">/);
  assert.match(home, /<div class="aftel" id="aftel" hidden aria-hidden="true">/);
  for (const [naam, pad] of [['het blok', 'programma-2027/blok.js'], ['de confetti', 'site.js']])
    assert.match(bestanden.find(([p]) => p === pad)[1], /prefers-reduced-motion/, `${naam} houdt rekening met wie animaties uit heeft staan`);
});

test('de afgesproken veelgestelde vragen staan erin', () => {
  const vragen = [...home.slice(home.indexOf('id="faqLijst"')).matchAll(/<summary>(.*?)<\/summary>/g)].map((m) => m[1]);
  for (const vraag of ['Wat kost het per persoon?', 'Wat zit erin?', 'We zijn met minder of meer dan tien. Wat dan?', 'Wie staat er op het podium?', 'Tot hoe laat duurt het?',
    `Wat is ${INSTELLINGEN.DOEL}?`, 'Wat doet mijn tafel voor het goede doel?', 'Hoe werkt het rondje van de zaak?', 'Kan ik annuleren, en krijg ik een factuur?',
    'Is dit hetzelfde als Roet Korte Put?', 'Wat als het niet doorgaat?'])
    assert.ok(vragen.includes(vraag), 'de vraag ontbreekt: ' + vraag);
});

test('de verkoop start op dinsdag 1 december 2026 om 11.11 uur', async () => {
  const js = bestanden.find(([p]) => p === 'home.js')[1];
  assert.match(js, /VERKOOP_START = '2026-12-01T11:11:00\+01:00'/);
  assert.equal(new Date('2026-12-01T11:11:00+01:00').toLocaleDateString('nl-NL', { weekday: 'long', timeZone: 'Europe/Amsterdam' }), 'dinsdag');
  const ics = bestanden.find(([p]) => p === 'agenda/verkoopstart.ics')[1];
  assert.match(ics, /DTSTART:20261201T101100Z/);
  assert.ok(plat(home).includes('De verkoop start op dinsdag 1 december 2026 om 11.11 uur'));
  for (const [pad, inhoud] of bestanden) assert.ok(!/4(\s|&nbsp;)december/.test(inhoud) && !/vrijdag 4/.test(inhoud), `in ${pad} staat nog de oude startdatum`);
});

test('alle links en plaatjes op de pagina\'s bestaan', async () => {
  const doorverwijzingen = new Set(['/', '/spelregels', '/bedankt']);   // Netlify toont spelregels.html ook als /spelregels
  for (const [pad, metOpmerkingen] of bestanden.filter(([p]) => p.endsWith('.html'))) {
    const inhoud = metOpmerkingen.replace(/<!--[\s\S]*?-->/g, '');   // wat in een opmerking staat, is nog niet in gebruik
    const ids = new Set([...inhoud.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
    for (const [, soort, doel] of inhoud.matchAll(/\s(href|src|action)="([^"]+)"/g)) {
      if (/^(https?:|mailto:|tel:|data:)/.test(doel)) continue;
      const [route, anker] = doel.split('#');
      if (route === '' ) { assert.ok(ids.has(anker), `${pad}: het anker #${anker} bestaat niet`); continue; }
      if (doorverwijzingen.has(route)) {
        if (anker && route === '/') assert.ok(new RegExp(`\\sid="${anker}"`).test(home), `${pad}: het anker /#${anker} bestaat niet op de homepage`);
        if (anker && route === '/spelregels') assert.ok(new RegExp(`\\sid="${anker}"`).test(spelregels), `${pad}: het anker ${doel} bestaat niet`);
        continue;
      }
      assert.ok(await bestaat(route.replace(/^\//, '')), `${pad}: ${soort} ${doel} bestaat niet`);
    }
  }
  for (const [pad, inhoud] of bestanden.filter(([p]) => p.endsWith('.css')))
    for (const [, doel] of inhoud.matchAll(/url\((\/[^)]+)\)/g)) assert.ok(await bestaat(doel.replace(/^\//, '')), `${pad}: ${doel} bestaat niet`);
});

test('de weg naar de ticketshop is kort, en op factuur bestellen kan', () => {
  // De volgorde op de homepage: de elfde, de avond, de tafels en dan meteen bestellen. Vragen en spelregels komen daarna.
  const plek = (id) => home.indexOf(`id="${id}"`);
  // Sinds 1 december 2026 staan de spelregels in het kort bij de prijzen, vlak voor het bestellen.
  // Sinds 1 december 2026 (testversie): eerst de avond, de tafels en bestellen, daarna het verhaal van de elfde.
  const volgorde = ['gastheer', 'wat', 'avond', 'tafels', 'spelregels', 'bestellen', 'elfde', 'faq', 'contact'];
  for (let i = 1; i < volgorde.length; i++) assert.ok(plek(volgorde[i - 1]) > 0 && plek(volgorde[i - 1]) < plek(volgorde[i]), `${volgorde[i - 1]} staat voor ${volgorde[i]}`);
  // Het losse blok over het goede doel is opgegaan in de elfde. Het adres /#doel blijft werken.
  assert.ok(!home.includes('class="band blauw doelen"'), 'het losse blok over het doel is weg');
  assert.ok(plek('elfde') < plek('doel') && plek('doel') < plek('faq'), '/#doel komt uit bij de elfde');
  assert.ok(plat(home).includes('De rest van het tafelgeld betaalt de avond.'), 'er staat eerlijk bij dat de rest van het tafelgeld de avond betaalt (bij de vraag)');
  for (const tekst of [plat(home), plat(spelregels)]) assert.match(tekst, /niet online afrekenen/, 'op factuur bestellen staat erbij');
});

test('de ticketshop wordt ingesloten met de code van Weeztix', () => {
  const js = bestanden.find(([p]) => p === 'home.js')[1];
  assert.match(js, /className = 'ot-iframe'/, 'het vak heeft de klasse ot-iframe');
  assert.match(js, /data-ot-url/, 'het vak noemt het adres van de shop');
  assert.match(js, /data-ot-guid/, 'het vak noemt de code van de shop');
  assert.match(js, /v1\.widget\.shop\.weeztix\.com\/injector\.js/, 'het script van Weeztix wordt geladen');
  assert.ok(!js.includes('integrate.js') && !js.includes('shop-frame'), 'de oude insluitcode is weg');
  assert.ok(js.indexOf('shop.appendChild(frame)') < js.indexOf('s.src = WEEZTIX_SCRIPT'), 'het vak staat er voordat het script laadt');
});

test('na de verkoopstart staat er nergens meer dat de verkoop nog moet beginnen', () => {
  const js = bestanden.find(([p]) => p === 'home.js')[1];
  // Elke vaste zin over de start staat in een vak met de klasse voorstart of startmelding; het script verbergt die op het startmoment.
  const zonder = home.replace(/<span class="voorstart">[\s\S]*?<\/span>/g, '').replace(/<script[\s\S]*?<\/script>/g, '');
  const rest = plat(zonder.replace(/<div class="nognet"[\s\S]*?<\/form>[\s\S]*?<\/div>/, ''));
  assert.ok(!/De verkoop start op dinsdag/.test(rest), 'buiten het wachtblok staat geen losse zin meer over de start');
  assert.ok(!/vanaf dinsdag 1 december 2026/.test(rest), 'ook de zin bij Wat is het valt weg na de start');
  assert.match(js, /querySelectorAll\('\.voorstart'\)/, 'het script verbergt de zinnen op het startmoment');
});

test('de feedback van de federatie: de avond verkoopt zichzelf, het doel staat er kort en goed', () => {
  const t = plat(home);
  // De opening: één boodschap en één knop, zonder de verkoopregel, zonder het bedrag voor het doel.
  const opening = home.slice(home.indexOf('<section class="hero'), home.indexOf('</section>', home.indexOf('<section class="hero')));
  assert.equal((opening.match(/class="btn/g) || []).length, 1, 'in de opening staat één knop');
  assert.ok(!plat(opening).includes('111'), 'het bedrag voor het doel staat niet in de opening');
  assert.ok(!plat(opening).includes('Vurraf'), 'de verkoopregel staat niet in de opening');
  // Het doel: de kop en het bedrag, met de naam zoals de federatie die schrijft, en het logo.
  const doel = plat(home.slice(home.indexOf('id="elfde"'), home.indexOf('id="tien"')));
  assert.ok(doel.includes(`Van elke tafel gaat € 111,- naar ${INSTELLINGEN.DOEL}, een initiatief van Stichting Federatie Eindhovens Carnaval. Daarmee geeft de federatie ongeveer elf mensen per verkochte tafel een mooie carnaval.`), 'het bedrag staat bij het doel, zonder dat je hoeft te tikken');
  assert.match(home, /<img src="\/img\/fec-logo\.png"[^>]*alt="Logo van Stichting Federatie Eindhovens Carnaval"/, 'het logo van de federatie staat erbij');
  assert.equal(INSTELLINGEN.DOEL, 'Lampegat voor Iedereen', 'het doel heet zoals de federatie het heeft opgegeven');
  assert.ok(!t.includes('Heel Lampegat viert mee'), 'de oude naam van het doel staat nergens meer');
  assert.ok(t.includes('Wij pruuve veur, heel Lampegat viert mee.'), 'de hoofdregel blijft zoals hij is');
  assert.ok(t.includes('een optreden van de Stadshofkapel en een schilderij op maat van Peer Retera'), 'de twee kavels staan erbij');
  // Niet te vaak: het bedrag staat bij wat is het, bij het doel, bij de pullen, op de twee kaarten, bij de spelregels en bij de vragen.
  assert.ok(!t.includes('Daarom geen € 100,-'), 'de uitleg van het getal elf is eruit');
  assert.ok(!t.includes('voor de elfde.'), 'de stempel met het bedrag staat niet meer bij het bestellen en in het slot');
  assert.ok(!t.includes('de garderobe en de toiletten. Na 21.00 uur zijn de drankjes voor eigen rekening. Van elke'), 'de strook met alles inbegrepen staat niet meer onder de kaarten');
  assert.ok(!home.includes('id="deelMail"'), 'het blok over intern voorleggen is weg');
  assert.ok(!t.includes('staantafel') && !plat(spelregels).includes('staantafel'), 'het is statafel');
  const slot = plat(home.slice(home.indexOf('id="slot"')));
  assert.ok(slot.includes('Donderdag 4 februari 2027. Zorg dat je erbij bent.') && !slot.slice(0, 200).includes('111'), 'het slot is een oproep, zonder het goede doel');
  assert.ok(home.indexOf('id="slot"') > home.indexOf('id="contact"'), 'het slot staat onderaan');
  assert.match(home, /<meta property="og:description" content="[^"]*€ 111,-[^"]*">/, 'het bedrag staat in de voorvertoning bij delen');
  const vragen = [...home.slice(home.indexOf('id="faqLijst"')).matchAll(/<summary>(.*?)<\/summary>/g)].map((m) => m[1]);
  assert.ok(vragen.indexOf('Wat doet mijn tafel voor het goede doel?') <= 2, 'de vraag over het goede doel staat bij de eerste drie');
});

test('de formulieren lopen via Netlify Forms', () => {
  assert.match(home, /<form[^>]*name="contact"[^>]*data-netlify="true"/);
  assert.match(home, /<form[^>]*name="verkoopstart"[^>]*data-netlify="true"/);
  assert.ok(plat(home).includes('info@veurpruuve.nl'));
});

test('de gastheer is bekend: zijn naam staat vast in de pagina\'s, en het theater met de gordijnen is weg', () => {
  // Sinds dinsdag 15 december 2026 is bekend wie de gastheer is. De teksten staan daarom vast in de pagina's, ook zonder script.
  const naam = 'Zanger Hans x Joël Borelli';
  const t = plat(home);
  for (const stuk of [`${naam} is jullie gastheer.`, `${naam} praat en zingt de avond aan elkaar.`, `${naam} trapt af.`, `${naam} is de gastheer. Hij praat en zingt de avond aan elkaar.`])
    assert.ok(t.includes(stuk), 'op de homepage ontbreekt: ' + stuk);
  assert.ok(plat(spelregels).includes(`De gastheer. ${naam} praat en zingt de avond aan elkaar.`), 'in de spelregels staat wie de gastheer is');
  assert.ok(home.includes(`"performer":{"@type":"PerformingGroup","name":"${naam}"}`), 'zoekmachines weten wie de gastheer is');
  // van het theater is niets over
  for (const [pad, inhoud] of bestanden) for (const patroon of [/De gordijnen/, /data-na=/, /ONTHULLING/, /class="doek/, /15 december 2026 om 11\.11 uur/, /generale=/])
    assert.ok(!patroon.test(inhoud), `in ${pad} staat nog ${patroon}`);
  assert.match(home, /id="gordijn"/, 'het oude adres /#gordijn werkt nog: het komt uit bij de gastheer');
});

test('het filmpje van de gastheer: je knipt zijn das door, en dan begint hij', async () => {
  const blok = home.slice(home.indexOf('<section class="gast"'), home.indexOf('</section>', home.indexOf('<section class="gast"')));
  const js = bestanden.find(([p]) => p === 'gastheer/gast.js')[1], css = bestanden.find(([p]) => p === 'gastheer/gast.css')[1];
  // het staat meteen onder de opening, voor Wat is het
  assert.ok(home.indexOf('class="hero') < home.indexOf('id="gastheer"') && home.indexOf('id="gastheer"') < home.indexOf('id="wat"'), 'de gastheer zit meteen onder de opening');
  assert.match(home.slice(home.indexOf('id="wat"'), home.indexOf('id="avond"')), /<a href="#gastheer">Kijk wat hij zegt<\/a>/, 'bij Wat is het staat een wegwijzer');
  assert.match(blok, /<button class="btn gast-start" type="button">[\s\S]*?Knip zijn das door<\/button>/, 'de knop om te beginnen');
  // zonder script, of met animaties uit, is er een gewoon filmpje met knoppen; er speelt niets vanzelf met geluid
  assert.match(blok, /<video class="gast-film" controls playsinline preload="none" poster="\/gastheer\/film\.jpg" src="\/gastheer\/film\.mp4"/);
  assert.ok(!/autoplay/.test(blok), 'er speelt niets vanzelf');
  assert.match(js, /prefers-reduced-motion/, 'het script houdt rekening met wie animaties uit heeft staan');
  // wat hij zegt, is ook te lezen
  const tekst = plat(blok);
  for (const stuk of ['Lees wat hij zegt', 'Je vat met tien een tafel', 'Jullie noemen dat netwerken, maar volgens mij is dat gewoon bierzuipen.', 'Ik zie jullie allemaal in Eindhoven bij Veurpruuve.'])
    assert.ok(tekst.includes(stuk), 'in de uitgeschreven tekst ontbreekt: ' + stuk);
  // in beeld staan de afgesproken regels, ook waar hij het korter zegt
  for (const stuk of ['Na 21.00 uur', 'drankjes voor', 'eigen rekening', 'van elke tafel', INSTELLINGEN.DOEL, 'februari 2027']) assert.ok(js.includes(stuk), 'in beeld ontbreekt: ' + stuk);
  // de bestanden zijn er, en zijn licht genoeg voor een telefoon
  for (const [bestand, max] of [['joel.mp4', 9e6], ['joel-wacht.mp4', 6e5], ['joel-wacht.webp', 1e5], ['film.mp4', 1e7], ['film.jpg', 1.2e5]]) {
    const maat = (await stat(path.join(UIT, 'gastheer', bestand))).size;
    assert.ok(maat > 1000 && maat < max, `gastheer/${bestand} is ${maat} bytes`);
  }
  // elke aanwijzing in het script heeft ook echt opmaak
  const klassen = new Set([...js.matchAll(/'(c-[a-z]+)'\]/g)].map((m) => m[1]));
  assert.ok(klassen.size >= 18, 'de aanwijzingen staan in het script');
  for (const klasse of klassen) assert.ok(css.includes('.' + klasse), `voor ${klasse} staat geen opmaak in gast.css`);
  assert.match(js, /getElementById\('shop'\)/, 'bij de ticketshop houdt hij zijn mond');
  // is hij uitgepraat, dan staat de deelknop in beeld, in elke browser en ook bij het gewone filmpje
  assert.match(blok, /<button class="btn lijn gast-stuur" type="button">/, 'de deelknop');
  assert.match(js, /aan\['c-slot'\] && inBeeld\) knoppenInBeeld\(\)/, 'bij het slot schuift de deelknop in beeld');
  assert.match(js, /film\.addEventListener\('ended', knoppenInBeeld\)/, 'ook na het gewone filmpje');
  assert.ok(js.indexOf("zoek('.gast-stuur')") < js.indexOf('metFilm(); return;'), 'de deelknop werkt ook met animaties uit');
});

test('zo staat jouw tafel erbij, en de strook met bedrijven', async () => {
  const { alsTekst } = await import('../bouw.mjs');
  assert.match(home, /id="jouwtafel"/, 'het blok met je eigen tafel staat bij Tafels');
  assert.ok(home.indexOf('id="jouwtafel"') > home.indexOf('class="cards"') && home.indexOf('id="jouwtafel"') < home.indexOf('id="bestellen"'), 'het staat onder de prijskaarten, voor het bestellen');
  assert.match(home, /<input id="jtNaam"/, 'je kunt je bedrijfsnaam typen');
  assert.match(home, /<script src="\/tafel.js"><\/script>/, 'het script wordt geladen');
  assert.ok(plat(home).includes('Een impressie. De echte tafel en het bordje kunnen er anders uitzien.'), 'er staat bij dat het een impressie is');
  const tafel = bestanden.find(([p]) => p === 'tafel.js')[1];
  assert.ok(!/fetch\((?!url)/.test(tafel) && !/XMLHttpRequest|sendBeacon/.test(tafel), 'de getypte naam gaat nergens naartoe');
  // zolang er geen bedrijven in instellingen.mjs staan, staat de strook nergens
  if (!INSTELLINGEN.BEDRIJVEN.length) assert.ok(!home.includes('id="alerbij"') && !home.includes('{{BEDRIJVEN}}'), 'zonder bedrijven geen lege strook');
  assert.equal(alsTekst([{ naam: 'A & B <x>', logo: '/img/bedrijven/a.svg' }, { naam: 'C' }]), '<li><img src="/img/bedrijven/a.svg" alt="A &amp; B &lt;x&gt;" loading="lazy"></li><li><span>C</span></li>', 'een bedrijf wordt een logo, of de naam als er geen logo is');
});

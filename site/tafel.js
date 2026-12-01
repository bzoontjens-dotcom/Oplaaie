/* Zo staat jouw tafel erbij.
   Wie zijn bedrijfsnaam typt, ziet hem meteen op het bordje van een statafel staan.
   Het plaatje kun je bewaren, of op een telefoon doorsturen naar een collega.
   De naam blijft op het eigen apparaat: hij gaat nergens naartoe en wordt alleen in deze browser onthouden.
   Daarnaast: met ?voorbeeld=1 achter het adres staat de strook "Deze bedrijven pruuven al veur" er met lege vakken,
   zodat je kunt zien hoe hij eruitziet voordat er echte logo's zijn. */
(function(){
  'use strict';
  var beeld = document.getElementById('jtBeeld');
  if (!beeld) return;
  var veld = document.getElementById('jtNaam'), doe = document.getElementById('jtDoe');
  var tekst = document.getElementById('jtNaamTekst'), bewaarKnop = document.getElementById('jtBewaar');
  var NS = 'http://www.w3.org/2000/svg', LEEG = 'Jouw bedrijf';

  /* ---------- het decor: vlaggetjes, publiek en tien pullen ---------- */
  var maak = function(naam, attrs){ var el = document.createElementNS(NS, naam); for (var k in attrs) el.setAttribute(k, attrs[k]); return el; };
  var vlaggen = document.getElementById('jtVlaggen'), kleuren = ['#F07D1A', '#FAF6EE', '#3B66CF'];
  for (var i = 0; i < 24; i++) {
    var x = 25 + i * 50, t = x / 1200, y = 150 + 220 * t * (1 - t);
    vlaggen.appendChild(maak('path', { d: 'M' + (x - 17) + ' ' + y + 'h34l-17 34z', fill: kleuren[i % 3] }));
  }
  var publiek = document.getElementById('jtPubliek');
  for (var p = 0; p < 17; p++) {
    var px = 20 + p * 72 + (p % 2 ? 18 : 0), py = 520 + (p % 3) * 10;
    publiek.appendChild(maak('circle', { cx: px, cy: py - 46, r: 24 }));
    publiek.appendChild(maak('ellipse', { cx: px, cy: py + 12, rx: 44, ry: 48 }));
  }
  var pullen = document.getElementById('jtPullen');
  [124, 176, 228, 280, 332, 816, 868, 920, 972, 1024].forEach(function(px){
    var s = maak('svg', { x: px, y: 384, width: 52, height: 48, viewBox: '0 0 170 156' });
    s.appendChild(maak('use', { href: '#p27-pul' }));
    pullen.appendChild(s);
  });

  /* ---------- de naam op het bordje: zo groot als past, zo nodig op twee regels ---------- */
  var BREED = 350;
  var regels = function(lijst, grootte){
    while (tekst.firstChild) tekst.removeChild(tekst.firstChild);
    tekst.setAttribute('font-size', grootte);
    var midden = lijst.length === 1 ? 358 : 340, stap = grootte * 1.02;
    lijst.forEach(function(regel, n){
      var t = maak('tspan', { x: 600, y: midden + n * stap });
      t.textContent = regel; tekst.appendChild(t);
    });
    return [].map.call(tekst.childNodes, function(t){ return t.getComputedTextLength(); });
  };
  var past = function(lengtes){ return Math.max.apply(null, lengtes) <= BREED; };
  var zetNaam = function(naam){
    naam = (naam || '').replace(/\s+/g, ' ').trim() || LEEG;
    tekst.setAttribute('fill', naam === LEEG ? '#8D95B0' : '#0E1D4A');
    // eerst op één regel, zo groot mogelijk
    for (var g = 56; g >= 32; g -= 2) if (past(regels([naam], g))) return;
    // dan op twee regels, gesplitst bij de spatie die het dichtst bij het midden ligt
    var woorden = naam.split(' ');
    if (woorden.length > 1) {
      var beste = 1, verschil = 1e9;
      for (var w = 1; w < woorden.length; w++) {
        var links = woorden.slice(0, w).join(' ').length, rechts = woorden.slice(w).join(' ').length;
        if (Math.abs(links - rechts) < verschil) { verschil = Math.abs(links - rechts); beste = w; }
      }
      var twee = [woorden.slice(0, beste).join(' '), woorden.slice(beste).join(' ')];
      for (var h = 44; h >= 24; h -= 2) if (past(regels(twee, h))) return;
    }
    // past het nog steeds niet, dan persen we het in de breedte
    regels([naam], 30);
    tekst.firstChild.setAttribute('textLength', BREED); tekst.firstChild.setAttribute('lengthAdjust', 'spacingAndGlyphs');
  };

  /* ---------- typen ---------- */
  var onthouden = '';
  try { onthouden = localStorage.getItem('vp-tafelnaam') || ''; } catch (e) {}
  // het contactformulier vult de naam alvast in, zolang daar nog niets getypt is
  var contact = document.getElementById('bedrijf');
  if (contact) contact.addEventListener('input', function(){ contact.dataset.zelf = '1'; });
  var bijwerken = function(){
    var naam = veld.value;
    zetNaam(naam);
    try { if (naam.trim()) localStorage.setItem('vp-tafelnaam', naam.trim()); else localStorage.removeItem('vp-tafelnaam'); } catch (e) {}
    if (contact && !contact.dataset.zelf && (!contact.value || contact.dataset.vanTafel === '1')) {
      contact.value = naam.trim(); contact.dataset.vanTafel = '1';
    }
  };
  veld.value = onthouden;
  veld.addEventListener('input', bijwerken);
  veld.addEventListener('keydown', function(e){ if (e.key === 'Enter') veld.blur(); });
  doe.hidden = false;
  var start = function(){ zetNaam(veld.value); };
  if (document.fonts && document.fonts.ready) {
    // de letters moeten geladen zijn voordat we kunnen meten
    ['54px "Alfa Slab One"', '700 40px Caveat', '700 17px Manrope'].forEach(function(f){ try { document.fonts.load(f); } catch (e) {} });
    document.fonts.ready.then(start);
  }
  start();

  /* ---------- bewaren of doorsturen ---------- */
  var alsData = function(url){
    return fetch(url).then(function(r){ return r.blob(); }).then(function(b){
      return new Promise(function(klaar){ var lezer = new FileReader(); lezer.onload = function(){ klaar(lezer.result); }; lezer.readAsDataURL(b); });
    });
  };
  var LETTERS = [
    ['Alfa Slab One', 400, '/fonts/alfa-slab-one-400-latin.woff2'],
    ['Caveat', 700, '/fonts/caveat-600-700-latin.woff2'],
    ['Manrope', 700, '/fonts/manrope-500-800-latin.woff2']
  ];
  var letterCss = null;
  var maakPlaatje = function(){
    // een kopie van het beeld, met de letters en de pul erin, zodat het als los plaatje klopt
    var kopie = beeld.cloneNode(true), defs = kopie.querySelector('defs'), pul = document.getElementById('p27-pul');
    if (pul) defs.appendChild(pul.cloneNode(true));
    kopie.setAttribute('width', 1200); kopie.setAttribute('height', 760);
    var css = letterCss || Promise.all(LETTERS.map(function(l){
      return alsData(l[2]).then(function(d){ return '@font-face{font-family:"' + l[0] + '";font-weight:' + l[1] + ';src:url(' + d + ') format("woff2")}'; });
    })).then(function(r){ return r.join(''); });
    letterCss = css;
    return css.then(function(regels){
      var stijl = document.createElementNS(NS, 'style'); stijl.textContent = regels; defs.appendChild(stijl);
      var bron = new XMLSerializer().serializeToString(kopie);
      return new Promise(function(klaar, mis){
        var img = new Image();
        img.onload = function(){
          var doek = document.createElement('canvas'); doek.width = 2400; doek.height = 1520;
          var ctx = doek.getContext('2d'); ctx.drawImage(img, 0, 0, 2400, 1520);
          doek.toBlob(function(b){ b ? klaar(b) : mis(new Error('geen plaatje')); }, 'image/png');
        };
        img.onerror = mis;
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(bron);
      });
    });
  };
  var bestandsnaam = function(){
    var n = (veld.value || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return 'veurpruuve-tafel' + (n ? '-' + n : '') + '.png';
  };
  var kanDelen = !!(navigator.canShare && window.File && navigator.canShare({ files: [new File([''], 'a.png', { type: 'image/png' })] }));
  var aanraak = window.matchMedia && matchMedia('(hover: none)').matches;
  if (kanDelen && aanraak) bewaarKnop.textContent = 'Stuur naar een collega';
  bewaarKnop.addEventListener('click', function(){
    var oud = bewaarKnop.textContent; bewaarKnop.disabled = true; bewaarKnop.textContent = 'Even geduld';
    maakPlaatje().then(function(blob){
      var bestand = window.File ? new File([blob], bestandsnaam(), { type: 'image/png' }) : null;
      if (kanDelen && aanraak && bestand) {
        return navigator.share({ files: [bestand], title: 'Onze tafel op Veurpruuve', text: 'Zo staat onze tafel erbij op Veurpruuve, donderdag 4 februari 2027 in de Bavaria Bierhal. https://veurpruuve.nl/#tafels' }).catch(function(){});
      }
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = bestandsnaam();
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function(){ URL.revokeObjectURL(a.href); }, 4000);
    }).catch(function(){
      bewaarKnop.textContent = 'Dat lukte niet. Maak een schermafbeelding.';
      setTimeout(function(){ bewaarKnop.textContent = oud; }, 3500);
      return 'mis';
    }).then(function(r){ bewaarKnop.disabled = false; if (r !== 'mis') bewaarKnop.textContent = oud; });
  });

  /* ---------- voorbeeld van de strook met bedrijven: ?voorbeeld=1 ---------- */
  if (/[?&]voorbeeld=1/.test(location.search) && !document.getElementById('alerbij')) {
    var bestel = document.getElementById('bestellen');
    if (bestel) bestel.insertAdjacentHTML('beforeend', '<div class="wrap alerbij" id="alerbij"><span class="voorbeeld">Voorbeeld: hier komen de logo\'s van de eerste bedrijven, met hun toestemming</span><p class="hand">Deze bedrijven pruuven al veur</p><ul class="logos">' + new Array(7).join('<li class="leeg">Logo</li>') + '</ul></div>');
  }
})();

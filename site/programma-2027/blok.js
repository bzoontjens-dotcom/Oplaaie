/* Het blok voor 2027.
   1. De elfde: de tien pullen komen op tafel, en de bezoeker schenkt met één tik de elfde in.
   2. De avond: een pul schuift mee langs de tijden terwijl je scrolt.
   Zonder dit script, en voor wie animaties heeft uitgezet, staat alles er meteen in de eindstand. */
(function(){
  'use strict';
  var rustig = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- de elfde ---------- */
  var blok = document.querySelector('.p27-elfde'), beeld = document.querySelector('.elfde-beeld');
  var knop = document.getElementById('schenk'), opnieuw = document.getElementById('schenkOpnieuw'), actie = document.querySelector('.elfde-actie');
  if (blok && beeld && knop && !rustig && 'animate' in document.documentElement && 'IntersectionObserver' in window) {
    var pullen = [].slice.call(beeld.querySelectorAll('.pullen .pul')), glas = beeld.querySelector('.glas'), elfde = beeld.querySelector('.de-elfde');
    blok.classList.add('speel');          // de elfde begint leeg
    actie.hidden = false; if (opnieuw) opnieuw.hidden = false;
    elfde.setAttribute('aria-label', 'De elfde pul. Hij is nog leeg.');

    // de tien komen een voor een op tafel zodra het beeld in beeld komt
    beeld.classList.add('wacht');
    var kijk = new IntersectionObserver(function(items){
      items.forEach(function(item){ if (item.isIntersecting) { beeld.classList.remove('wacht'); beeld.classList.add('start'); kijk.disconnect(); } });
    }, { threshold: .4 });
    kijk.observe(beeld);

    var schenken = function(){
      if (blok.classList.contains('bezig')) return;
      // nog een rondje: eerst weer leeg
      if (blok.classList.contains('vol')) { blok.classList.remove('vol'); void glas.offsetWidth; knop.focus({ preventScroll: true }); }
      beeld.classList.remove('wacht', 'start');
      blok.classList.add('bezig'); knop.disabled = true;
      var kader = beeld.getBoundingClientRect(), doel = glas.getBoundingClientRect();
      var naarX = doel.left + doel.width * .55 - kader.left, naarY = doel.top + doel.height * .22 - kader.top;
      pullen.forEach(function(pul, i){
        var wacht = i * 95, plek = pul.getBoundingClientRect();
        var vanX = plek.left + plek.width * .62 - kader.left, vanY = plek.top + plek.height * .12 - kader.top;
        // de pul kantelt even
        pul.animate([{ transform: 'none' }, { transform: 'rotate(24deg)', offset: .45 }, { transform: 'none' }], { duration: 620, delay: wacht, easing: 'ease-in-out' });
        // en er vliegt een druppel in een boog naar de elfde
        var druppel = document.createElement('i'); druppel.className = 'druppel'; beeld.appendChild(druppel);
        var top = Math.min(vanY, naarY) - 70 - Math.random() * 30;
        druppel.animate([
          { transform: 'translate(' + vanX + 'px,' + vanY + 'px) scale(.6)', opacity: 0 },
          { transform: 'translate(' + (vanX + (naarX - vanX) * .12) + 'px,' + (vanY - 24) + 'px) scale(1)', opacity: 1, offset: .12 },
          { transform: 'translate(' + (vanX + (naarX - vanX) * .55) + 'px,' + top + 'px) scale(1)', opacity: 1, offset: .55 },
          { transform: 'translate(' + naarX + 'px,' + naarY + 'px) scale(.7)', opacity: 1, offset: .96 },
          { transform: 'translate(' + naarX + 'px,' + naarY + 'px) scale(.2)', opacity: 0 }
        ], { duration: 780, delay: wacht + 200, easing: 'cubic-bezier(.3,.1,.6,1)' }).onfinish = function(){ druppel.remove(); };
      });
      // zodra de eerste druppels er zijn, loopt de elfde vol
      setTimeout(function(){ blok.classList.add('vol'); elfde.setAttribute('aria-label', 'De elfde pul. Hij is vol en licht op.'); }, 900);
      setTimeout(function(){
        blok.classList.remove('bezig'); knop.disabled = false;
        if (window.vpConfetti) window.vpConfetti(elfde, 90);
      }, 900 + 1300);
    };
    knop.addEventListener('click', schenken);
    if (opnieuw) opnieuw.addEventListener('click', schenken);
  }

  /* ---------- de avond: de pul schuift mee ---------- */
  var lijst = document.getElementById('tijden');
  if (lijst) {
    var loper = lijst.querySelector('.meeloper'), regels = [].slice.call(lijst.querySelectorAll('li:not(.meeloper)'));
    var bezigLijst = false;
    var schuif = function(){
      var r = lijst.getBoundingClientRect(), hoog = r.height - loper.offsetHeight;
      // de pul is boven als de lijst onderin beeld komt, en onder als de lijst bovenin beeld is
      var deel = Math.max(0, Math.min(1, (innerHeight * .78 - r.top) / Math.max(1, r.height + innerHeight * .25)));
      var y = deel * hoog;
      loper.style.setProperty('--y', y + 'px');
      regels.forEach(function(regel){ regel.classList.toggle('geweest', regel.offsetTop <= y + loper.offsetHeight * .6); });
    };
    lijst.classList.add('loopt');
    addEventListener('scroll', function(){ if (!bezigLijst) { bezigLijst = true; requestAnimationFrame(function(){ bezigLijst = false; schuif(); }); } }, { passive: true });
    addEventListener('resize', schuif); schuif();
  }
})();

/* De rode gordijnen bij de gastheer. Dicht tot dinsdag 15 december 2026, 11.11 uur.
   Tot die tijd is het een spelletje:
   - tik op het gordijn en het gaat open; het podium is donker en je vinger of muis is de zaklamp;
   - elke keer staat er iets anders, er zijn elf verrassingen om te vinden;
   - aan het koord kun je trekken, maar verder dan een kier gaat het niet; in die kier knipperen twee ogen;
   - elke dag om 11.11 uur gaat er een golf door de gordijnen;
   - een roffel bij het gluren, alleen na een tik en uit te zetten;
   - buiten beeld staat alles stil, dat spaart de batterij;
   - wie niets doet, wordt geholpen: het licht zoekt dan zelf, zodat elke keer gluren iets oplevert.
   Op het afgesproken moment gaan de gordijnen echt open: zie ONTHULLING hieronder en de README. */
(function(){
  var doek = document.getElementById('doek');
  if (!doek) return;
  var kijk = document.getElementById('doekKijk'), koord = document.getElementById('doekKoord');
  var vondst = document.getElementById('doekVondst'), zin = document.getElementById('doekZin');
  var kop = document.getElementById('doekKop'), tel = document.getElementById('doekTel');
  var score = document.getElementById('doekScore'), stand = document.getElementById('doekStand');
  var stippen = document.getElementById('doekStippen'), geluidKnop = document.getElementById('doekGeluid');
  var snippers = document.getElementById('doekConfetti'), tip = doek.querySelector('.doek-tip');
  var rustig = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var muis = window.matchMedia && matchMedia('(hover: hover)').matches;
  var zet = function(naam, waarde){ doek.style.setProperty(naam, waarde); };
  var TIP_DICHT = muis ? 'Klik om te gluren' : 'Tik om te gluren', TIP_ZOEK = muis ? 'Zoek met je muis' : 'Veeg met je vinger om te zoeken';

  /* --- DE BEKENDMAKING ---
     Tot het zover is, blijft dit leeg (null). Dan staat de naam nergens in de site.
     Op de dag zelf vul je het in en zet je de site kort voor het moment live, bijvoorbeeld:
       var ONTHULLING = { naam: 'De naam', foto: '/programma-2027/img/gastheer.webp' };
     De gordijnen gaan dan vanzelf open op het tijdstip van OPEN, ook bij wie op dat moment al op de pagina zit. */
  var ONTHULLING = null;
  var OPEN = new Date('2026-12-15T11:11:00+01:00').getTime();
  // Oefenen zonder dat er iets verklapt wordt: ?generale=1 (meteen open) of ?generale=15 (over vijftien tellen).
  var generale = /[?&]generale=(\d+)/.exec(location.search), proef = false;
  if (generale) { proef = true; OPEN = Date.now() + (+generale[1] > 1 ? +generale[1] * 1000 : -1); ONTHULLING = ONTHULLING || { naam: 'Naam van de gastheer', foto: '' }; }

  /* --- de elf verrassingen: een tekening, een zin en een plek (op de vloer, aan de muur of aan het plafond) ---
     breed = de breedte in procenten van het doek; mik = waar het licht op moet vallen, van boven (0) tot onder (1) */
  var T = function(binnen, vak){ return '<svg viewBox="' + (vak || '0 0 120 120') + '" aria-hidden="true" focusable="false">' + binnen + '</svg>'; };
  var PUL = function(x, y, b, kleur){ return '<svg x="' + x + '" y="' + y + '" width="' + b + '" height="' + (b * 156 / 170) + '" viewBox="0 0 170 156"' + (kleur ? ' style="filter:drop-shadow(0 0 5px ' + kleur + ')"' : '') + '><use href="#p27-pul"/></svg>'; };
  var STATAFEL = '<ellipse cx="60" cy="100" rx="50" ry="9" fill="#FAF6EE"/><rect x="56" y="106" width="8" height="80" fill="#9AA3BF"/><ellipse cx="60" cy="190" rx="28" ry="6" fill="#5B6587"/>';
  var VONDSTEN = [
    { zin: 'Goeie vraag.', plek: 'muur', breed: 30, mik: .5, beeld: T('<text x="60" y="104" text-anchor="middle" font-family="Alfa Slab One,Georgia,serif" font-size="118" fill="#F07D1A">?</text>') },
    { zin: 'We zijn nog aan het poetsen.', plek: 'vloer', breed: 34, mik: .6, beeld: T('<path d="M72 8 52 76" stroke="#C99A5B" stroke-width="6" stroke-linecap="round"/><path d="M36 76h34l8 34H26z" fill="#F2C14E"/><path d="M38 86l-3 24M48 86l-1 24M58 86l1 24M67 86l4 24" stroke="#B8862B" stroke-width="2"/><path d="M80 74h30l-4 36H84z" fill="#3B66CF"/><path d="M80 74q15-24 30 0" fill="none" stroke="#FAF6EE" stroke-width="3"/>', '0 0 120 112') },
    { zin: 'Nee, nog steeds niet.', plek: 'vloer', breed: 36, mik: .3, beeld: T('<rect x="56" y="56" width="8" height="60" fill="#C99A5B"/><rect x="10" y="12" width="100" height="50" rx="7" fill="#FAF6EE" stroke="#F07D1A" stroke-width="5"/><text x="60" y="50" text-anchor="middle" font-family="Alfa Slab One,Georgia,serif" font-size="34" fill="#0E1D4A">Nee.</text>', '0 6 120 110') },
    { zin: 'Proost. Maar je ziet nog niks.', plek: 'vloer', breed: 30, mik: .3, beeld: T(PUL(24, 30, 72) + STATAFEL, '0 26 120 172') },
    { zin: 'De blazers stemmen nog.', plek: 'muur', breed: 36, mik: .5, beeld: T('<rect x="6" y="58" width="14" height="12" rx="3" fill="#B8862B"/><path d="M18 56h44l44-28v72L62 72H18z" fill="#F2C14E"/><path d="M106 28v72" stroke="#B8862B" stroke-width="5" stroke-linecap="round"/><rect x="34" y="46" width="7" height="12" rx="2" fill="#B8862B"/><rect x="46" y="46" width="7" height="12" rx="2" fill="#B8862B"/><circle cx="30" cy="22" r="6" fill="#FAF6EE"/><path d="M36 22V4l12 4" fill="none" stroke="#FAF6EE" stroke-width="3"/>', '0 0 120 104') },
    { zin: 'De discobal hangt al.', plek: 'plafond', breed: 32, mik: .76, beeld: T('<path d="M60-70v96" stroke="#FAF6EE" stroke-width="3"/><circle cx="60" cy="66" r="40" fill="#9FB4E8"/><path d="M20 66h80M26 46h68M26 86h68M60 26v80M40 31q-14 35 0 70M80 31q14 35 0 70" fill="none" stroke="#3B66CF" stroke-width="2.5"/><path d="M44 44l10 4-4 10-10-4z" fill="#FAF6EE"/><path d="M104 22l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#F7D77A"/>', '0 -70 120 180') },
    { zin: 'De lichtman is nog bezig.', plek: 'vloer', breed: 34, mik: .4, beeld: T('<path d="M36 116 52 22M88 116 72 22" stroke="#C99A5B" stroke-width="6" stroke-linecap="round"/><path d="M40 96h44M43 76h38M46 56h32M49 38h26" stroke="#C99A5B" stroke-width="5"/><circle cx="62" cy="14" r="11" fill="#F7D77A"/><path d="M40 8l-10-5M84 8l10-5M62-2v-8" stroke="#F7D77A" stroke-width="3" stroke-linecap="round"/>', '0 -14 120 134') },
    { zin: 'De confetti ligt klaar.', plek: 'vloer', breed: 34, mik: .55, beeld: T('<path d="M34 56q26-14 52 0l8 56H26z" fill="#C99A5B"/><path d="M40 56q20 8 40 0" fill="none" stroke="#8A6534" stroke-width="4"/><rect x="24" y="30" width="9" height="13" rx="2" fill="#F07D1A" transform="rotate(-20 28 36)"/><rect x="52" y="14" width="9" height="13" rx="2" fill="#FAF6EE" transform="rotate(15 56 20)"/><rect x="82" y="28" width="9" height="13" rx="2" fill="#3B66CF" transform="rotate(35 86 34)"/><rect x="68" y="38" width="8" height="12" rx="2" fill="#F2C14E" transform="rotate(-30 72 44)"/><rect x="40" y="38" width="8" height="12" rx="2" fill="#D3262D" transform="rotate(25 44 44)"/><rect x="96" y="8" width="8" height="12" rx="2" fill="#F07D1A" transform="rotate(-10 100 14)"/><rect x="12" y="8" width="8" height="12" rx="2" fill="#F2C14E" transform="rotate(40 16 14)"/>', '0 0 120 113') },
    { zin: 'De microfoon staat er al.', plek: 'vloer', breed: 28, mik: .3, beeld: T('<path d="M60 52v56M36 112h48" stroke="#9AA3BF" stroke-width="6" stroke-linecap="round"/><rect x="50" y="40" width="20" height="18" rx="4" fill="#5B6587"/><circle cx="60" cy="26" r="20" fill="#C9CFE2"/><path d="M42 20h36M41 30h38M52 8v36M68 8v36" stroke="#5B6587" stroke-width="2.5"/>', '0 2 120 114') },
    { zin: 'Tien aan tafel. De elfde viert thuis mee.', plek: 'vloer', breed: 44, mik: .5, beeld: T('<path d="M3 20v97M113 20v97" stroke="#8A6534" stroke-width="4" stroke-linecap="round"/><path d="M3 47h110M3 75h110" stroke="#C99A5B" stroke-width="4"/>' + [0, 1, 2, 3, 4].map(function(n){ return PUL(7 + n * 20.5, 22, 25) + PUL(7 + n * 20.5, 50, 25); }).join('') + PUL(41, 81, 39, '#FF9636'), '0 16 120 103') },
    { zin: 'Even een worstenbroodje halen.', plek: 'vloer', breed: 30, mik: .3, beeld: T('<ellipse cx="60" cy="92" rx="44" ry="8" fill="#E7DFCF"/><rect x="22" y="60" width="76" height="30" rx="15" fill="#C98A3C"/><path d="M28 70q32-14 64 0" fill="none" stroke="#E2AE62" stroke-width="5" stroke-linecap="round"/><path d="M42 68l5 14M58 65l5 16M74 68l5 14" stroke="#9A6424" stroke-width="3" stroke-linecap="round"/>' + STATAFEL, '0 50 120 148') }
  ];
  var ELF = VONDSTEN.length;

  /* --- wat je al gevonden hebt, onthouden we in deze browser --- */
  var gezien = [];
  try { gezien = (JSON.parse(localStorage.getItem('vp-doek')) || []).filter(function(n, i, lijst){ return n === Math.floor(n) && n >= 0 && n < ELF && lijst.indexOf(n) === i; }); } catch (e) { gezien = []; }
  var bewaar = function(){ try { localStorage.setItem('vp-doek', JSON.stringify(gezien)); } catch (e) {} };
  var geluid = true;
  try { geluid = localStorage.getItem('vp-geluid') !== '0'; } catch (e) {}

  var toonStand = function(){
    geluidKnop.classList.toggle('stil', !geluid);
    geluidKnop.setAttribute('aria-label', geluid ? 'Zet het geluid uit' : 'Zet het geluid aan');
    if (!score) return;
    score.hidden = false;
    stippen.innerHTML = VONDSTEN.map(function(v, n){ return '<i' + (n < gezien.length ? ' class="aan"' : '') + '></i>'; }).join('');
    if (gezien.length >= ELF) stand.innerHTML = '<b>Alle elf gevonden.</b> Jij bent klaar voor Veurpruuve.<br><a class="btn bestel" href="#bestellen">Bestel je tafel</a>';
    else if (!gezien.length) stand.innerHTML = '<b>0 van de 11</b> gevonden. ' + (muis ? 'Klik op het gordijn en zoek met je muis.' : 'Tik op het gordijn en zoek met je vinger.') + ' Of trek aan het koord.';
    else stand.innerHTML = '<b>' + gezien.length + ' van de 11</b> gevonden.' + (gezien.length >= 3 ? ' Je tafel al geregeld? <a href="#bestellen">Bestel je tafel</a>' : '');
    zetTip();
  };
  // op het dichte gordijn staat wat je kunt doen, en na de eerste vondst hoeveel er nog te vinden zijn
  var zetTip = function(){ if (tip && !open) tip.textContent = gezien.length && gezien.length < ELF ? 'Nog ' + (ELF - gezien.length) + ' te vinden' : TIP_DICHT; };
  geluidKnop.addEventListener('click', function(){ geluid = !geluid; try { localStorage.setItem('vp-geluid', geluid ? '1' : '0'); } catch (e) {} toonStand(); });

  /* --- geluid: gemaakt in de browser, er wordt niets gedownload --- */
  var audio = null;
  var klank = function(){
    if (!geluid) return null;
    try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume(); } catch (e) { audio = null; }
    return audio;
  };
  var toon = function(van, naar, duur, hard, soort, wacht){
    var a = klank(); if (!a) return;
    var t = a.currentTime + (wacht || 0), o = a.createOscillator(), g = a.createGain();
    o.type = soort || 'sine'; o.frequency.setValueAtTime(van, t); o.frequency.exponentialRampToValueAtTime(naar, t + duur);
    g.gain.setValueAtTime(hard, t); g.gain.exponentialRampToValueAtTime(.001, t + duur);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + duur + .02);
  };
  var roffel = function(){
    var a = klank(); if (!a) return;
    var ruis = a.createBuffer(1, a.sampleRate * .05, a.sampleRate), d = ruis.getChannelData(0);
    for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    for (var n = 0, t = a.currentTime; n < 16; n++) {
      var b = a.createBufferSource(), g = a.createGain(), f = a.createBiquadFilter();
      b.buffer = ruis; f.type = 'highpass'; f.frequency.value = 900; g.gain.value = .05 + n * .008;
      b.connect(f); f.connect(g); g.connect(a.destination); b.start(t);
      t += .075 - n * .003;
    }
  };
  var ting = function(){ toon(880, 880, .18, .09, 'triangle'); toon(1320, 1320, .3, .09, 'triangle', .12); };
  var fanfare = function(){ [523, 659, 784, 1047].forEach(function(f, n){ toon(f, f, .28, .09, 'triangle', n * .14); }); };
  var boing = function(){ toon(320, 70, .45, .12, 'sawtooth'); };

  /* --- confetti binnen het doek --- */
  var confetti = function(aantal){
    if (rustig || !snippers || !('animate' in snippers)) return;
    var kleuren = ['#F07D1A', '#F2C14E', '#FAF6EE', '#3B66CF', '#D3262D'], hoog = doek.offsetHeight;
    for (var n = 0; n < aantal; n++) (function(){
      var s = document.createElement('i');
      s.style.left = Math.random() * 100 + '%'; s.style.background = kleuren[n % kleuren.length];
      snippers.appendChild(s);
      var klaar = s.animate([{ transform: 'translate(0,0) rotate(0)' }, { transform: 'translate(' + (Math.random() * 80 - 40) + 'px,' + (hoog * 1.1) + 'px) rotate(' + (Math.random() * 900 - 450) + 'deg)' }],
        { duration: 1400 + Math.random() * 1400, delay: Math.random() * 500, easing: 'cubic-bezier(.3,.2,.6,1)', fill: 'forwards' });
      klaar.onfinish = function(){ s.remove(); };
    })();
  };

  /* --- gluren met de zaklamp --- */
  var open = false, raak = false, mag = false, nu = -1, vx = 0, vy = 0, lx = 0, ly = 0, klok, zoekKlok;
  var dicht = function(){
    open = false; clearTimeout(klok); clearTimeout(zoekKlok);
    doek.classList.remove('kier', 'gevonden'); zet('--o', 0);
    zetTip();
  };
  // Een open doek houdt het scrollen met je vinger tegen. Daarom valt het vanzelf weer dicht.
  var straks = function(ms){ clearTimeout(klok); klok = setTimeout(dicht, ms); };
  var gevonden = function(){
    if (raak) return;
    raak = true; clearTimeout(zoekKlok);
    zin.textContent = VONDSTEN[nu].zin; doek.classList.add('gevonden');
    var nieuw = gezien.indexOf(nu) < 0;
    if (nieuw) { gezien.push(nu); bewaar(); }
    toonStand();
    if (nieuw && gezien.length === ELF) { fanfare(); confetti(70); straks(5200); }
    else { ting(); straks(3200); }
  };
  var licht = function(x, y){
    var r = doek.getBoundingClientRect();
    lx = x; ly = y; zet('--mx', (x - r.left) + 'px'); zet('--my', (y - r.top) + 'px');
    if (!mag || raak) return;
    var dx = x - r.left - vx * r.width, dy = y - r.top - vy * r.height;
    if (Math.sqrt(dx * dx + dy * dy) < r.width * .19) gevonden();
  };
  // Wie niets doet, wordt geholpen: het licht schuift zelf naar de verrassing. Zo levert elke keer gluren iets op.
  var zoekZelf = function(){
    if (!open || raak) return;
    mag = true;
    if (rustig) { gevonden(); return; }
    var x0 = lx, y0 = ly, t0 = null;
    var loop = function(t){
      if (!open || raak) return;
      t0 = t0 || t; var d = Math.min(1, (t - t0) / 800), e = d * (2 - d), r = doek.getBoundingClientRect();
      licht(x0 + (r.left + vx * r.width - x0) * e, y0 + (r.top + vy * r.height - y0) * e);
      if (d < 1) requestAnimationFrame(loop); else gevonden();
    };
    requestAnimationFrame(loop);
  };
  var gluur = function(e){
    var r = doek.getBoundingClientRect(), vrij = [];
    for (var n = 0; n < ELF; n++) if (gezien.indexOf(n) < 0) vrij.push(n);
    var kies = vrij.length ? vrij : VONDSTEN.map(function(v, n){ return n; }).filter(function(n){ return n !== nu; });
    nu = kies[Math.floor(Math.random() * kies.length)];
    var v = VONDSTEN[nu], links = .17 + v.breed / 200, x = links + Math.random() * (1 - 2 * links);
    var y = v.plek === 'vloer' ? .74 + Math.random() * .07 : v.plek === 'plafond' ? 0 : .3 + Math.random() * .2;
    vondst.className = 'doek-vondst ' + v.plek; vondst.innerHTML = v.beeld;
    zet('--vx', x * 100 + '%'); zet('--vy', y * 100 + '%'); zet('--vb', v.breed + '%');
    // waar het licht op moet vallen: het midden van de tekening, of het punt dat bij de tekening hoort
    var vr = vondst.getBoundingClientRect();
    vx = (vr.left + vr.width / 2 - r.left) / r.width; vy = (vr.top + vr.height * v.mik - r.top) / r.height;
    zin.textContent = ''; zet('--r', Math.round(r.width * .27) + 'px');
    open = true; raak = false; mag = false;
    doek.classList.remove('gevonden'); doek.classList.add('kier'); zet('--o', 1);
    if (tip) tip.textContent = TIP_ZOEK;
    roffel();
    var metToetsen = !e || e.detail === 0;
    if (metToetsen || rustig) licht(r.left + r.width * .5, r.top + r.height * .3);
    else licht(e.clientX, e.clientY);
    setTimeout(function(){ if (open) mag = true; }, 650);
    clearTimeout(zoekKlok); zoekKlok = setTimeout(zoekZelf, metToetsen || rustig ? 700 : 2000);
    straks(9000);
  };
  var beweeg = function(e){
    if (!open) return;
    licht(e.clientX, e.clientY);
    if (!raak) { clearTimeout(zoekKlok); zoekKlok = setTimeout(zoekZelf, 2600); straks(9000); }
  };
  kijk.addEventListener('click', function(e){ if (!open) gluur(e); });
  kijk.addEventListener('pointerdown', beweeg);
  kijk.addEventListener('pointermove', beweeg);
  document.addEventListener('keydown', function(e){ if (open && (e.key === 'Escape' || e.key === 'Esc')) dicht(); });

  /* --- het koord --- */
  var y0 = null, ver = 0, ho = false, geschud = false, getrokken = false, kopKlok;
  var zegt = function(tekst){ kop.textContent = tekst; clearTimeout(kopKlok); };
  var terug = function(){
    doek.classList.remove('trekt'); doek.classList.add('veert');
    zet('--trek', '0px'); zet('--rek', 1); zet('--o', 0);
    kopKlok = setTimeout(function(){ kop.textContent = 'Wie o wie?'; doek.classList.remove('veert', 'schud'); }, 1500);
  };
  var trek = function(px){
    var hoog = Math.max(60, koord.offsetHeight - 46), t = Math.max(0, Math.min(px, 150));
    zet('--trek', t + 'px'); zet('--rek', 1 + t / hoog); zet('--o', Math.min(t / 110, 1) * .42);
    if (t >= 110 && !ho) { ho = true; zegt('Ho ho.'); toon(660, 660, .1, .07, 'square'); }
    if (t >= 148 && !geschud) { geschud = true; zegt('Afblijven.'); if (!rustig) doek.classList.add('schud'); boing(); }
  };
  // de ogen in de kier kijken naar je vinger of je muis
  var kijkNaar = function(x, y){
    var r = doek.getBoundingClientRect(), dx = (x - r.left - r.width * .5) / (r.width * .5), dy = (y - r.top - r.height * .27) / (r.height * .5);
    zet('--px', Math.max(-1, Math.min(1, dx))); zet('--py', Math.max(-1, Math.min(1, dy)));
  };
  var begin = function(){
    if (open) dicht();
    getrokken = true; ho = false; geschud = false; clearTimeout(kopKlok);
    vondst.innerHTML = ''; koord.classList.remove('zwaai'); doek.classList.remove('veert', 'schud');
  };
  var vanzelf = function(){ begin(); zet('--px', .7); zet('--py', .2); trek(112); setTimeout(terug, 1100); };
  koord.addEventListener('pointerdown', function(e){
    begin(); y0 = e.clientY; ver = 0; doek.classList.add('trekt'); kijkNaar(e.clientX, e.clientY);
    try { koord.setPointerCapture(e.pointerId); } catch (x) {}
    e.preventDefault();
  });
  koord.addEventListener('pointermove', function(e){ if (y0 === null) return; var d = e.clientY - y0; ver = Math.max(ver, d); trek(d); kijkNaar(e.clientX, e.clientY); });
  var los = function(){ if (y0 === null) return; y0 = null; if (ver < 6) { doek.classList.remove('trekt'); vanzelf(); } else terug(); };
  koord.addEventListener('pointerup', los); koord.addEventListener('pointercancel', los);
  koord.addEventListener('click', function(e){ if (e.detail === 0) vanzelf(); });

  /* --- in beeld of niet: buiten beeld staat alles stil --- */
  var inBeeld = true;
  if ('IntersectionObserver' in window) {
    inBeeld = false; doek.classList.add('slaapt');
    new IntersectionObserver(function(items){ inBeeld = items[0].isIntersecting; doek.classList.toggle('slaapt', !inBeeld); if (!inBeeld && open) dicht(); if (inBeeld) { kijkGolf(); kijkOpen(); } }, { threshold: .35 }).observe(doek);
  }
  // Wie nog nooit aan het koord heeft getrokken, ziet het flosje af en toe zwaaien.
  if (!rustig) setInterval(function(){
    if (!inBeeld || getrokken || open || y0 !== null) return;
    koord.classList.add('zwaai'); setTimeout(function(){ koord.classList.remove('zwaai'); }, 1900);
  }, 7000);

  /* --- de bekendmaking: de gordijnen gaan helemaal open --- */
  var isOpen = false;
  var gaOpen = function(){
    if (isOpen || !ONTHULLING) return;
    isOpen = true; if (open) dicht(); y0 = null;
    var ster = document.getElementById('doekSter'), naam = document.createElement('span'), hand = document.createElement('span'), vet = document.createElement('b');
    if (ONTHULLING.foto) { var foto = document.createElement('img'); foto.src = ONTHULLING.foto; foto.alt = ONTHULLING.naam; ster.appendChild(foto); }
    else ster.insertAdjacentHTML('beforeend', T('<rect x="14" y="8" width="92" height="104" rx="10" fill="none" stroke="#FAF6EE" stroke-width="2" stroke-dasharray="6 6" opacity=".7"/><text x="60" y="58" text-anchor="middle" font-family="Manrope,sans-serif" font-weight="700" font-size="10" fill="#FAF6EE">Hier komt</text><text x="60" y="72" text-anchor="middle" font-family="Manrope,sans-serif" font-weight="700" font-size="10" fill="#FAF6EE">de foto</text>'));
    naam.className = 'doek-naam'; hand.className = 'hand'; hand.textContent = 'Jullie gastheer'; vet.textContent = ONTHULLING.naam;
    naam.appendChild(hand); naam.appendChild(vet); ster.appendChild(naam);
    if (proef) { var p = document.createElement('span'); p.className = 'doek-proef'; p.textContent = 'Generale repetitie'; doek.appendChild(p); }
    kijk.hidden = koord.hidden = geluidKnop.hidden = true; if (score) score.hidden = true;
    doek.classList.remove('trekt', 'veert', 'schud', 'golf'); doek.classList.add('open'); zet('--trek', '0px'); zet('--rek', 1);
    fanfare(); setTimeout(function(){ confetti(90); }, 500);
  };
  // pas open als je ernaar kijkt, zodat niemand het mist
  var kijkOpen = function(){ if (ONTHULLING && !isOpen && Date.now() >= OPEN && inBeeld) gaOpen(); };
  if (ONTHULLING && OPEN > Date.now() && OPEN - Date.now() < 2e9) setTimeout(kijkOpen, OPEN - Date.now() + 30);

  /* --- de klok op het bordje, en elke dag om 11.11 uur een golf --- */
  var golfDag = '';
  var stuk = function(n, een, meer){ return n + ' ' + (n === 1 ? een : meer); };
  var golf = function(){
    if (rustig || open || isOpen || y0 !== null || !inBeeld) return false;
    doek.classList.add('golf'); confetti(34);
    setTimeout(function(){ doek.classList.remove('golf'); }, 2700);
    return true;
  };
  var kijkGolf = function(){
    var d = new Date(), dag = d.toDateString();
    if (d.getHours() === 11 && d.getMinutes() === 11 && golfDag !== dag && golf()) golfDag = dag;
  };
  var tik = function(){
    kijkGolf(); kijkOpen();
    if (tel) {
      var rest = OPEN - Date.now();
      if (rest <= 0) tel.textContent = 'Het is zover. De gordijnen gaan zo open.';
      else {
        var min = Math.floor(rest / 60000), dagen = Math.floor(min / 1440), uren = Math.floor(min % 1440 / 60), m = min % 60;
        tel.textContent = 'Nog ' + (dagen ? stuk(dagen, 'dag', 'dagen') + ', ' : '') + stuk(uren, 'uur', 'uur') + ' en ' + m + ' min';
      }
    }
    setTimeout(tik, 60000 - (Date.now() % 60000) + 50);
  };
  kijk.hidden = koord.hidden = geluidKnop.hidden = false;
  tik(); toonStand();
})();

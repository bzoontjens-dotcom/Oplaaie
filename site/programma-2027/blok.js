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
   - elke keer staat er iets anders: elf verrassingen, en elke vondst doet iets (de discobal draait, de toeter toetert);
   - de elfde vondst is altijd de elfde pul, met het verhaal van het goede doel;
   - onder het doek staat het rek met wat je al vond; met een tik speel je een vondst opnieuw af;
   - aan het koord kun je trekken, maar verder dan een kier gaat het niet. In de kier knipperen twee ogen,
     de grap loopt op, en de vijfde keer houdt een hand het gordijn dicht;
   - wie niets doet, wordt geholpen: het licht zoekt dan zelf;
   - als niemand eraan zit, leeft het doek: er schuifelt iemand achter langs, of er gluren twee ogen door de kier;
   - de eerste keer doet een vingertje voor hoe het werkt;
   - elke dag om 11.11 uur gaat er een golf door de gordijnen;
   - geluid klinkt alleen na een tik en is uit te zetten; buiten beeld staat alles stil.
   Op het afgesproken moment gaan de gordijnen echt open: zie ONTHULLING hieronder en de README. */
(function(){
  var doek = document.getElementById('doek');
  if (!doek) return;
  var kijk = document.getElementById('doekKijk'), koord = document.getElementById('doekKoord');
  var vondst = document.getElementById('doekVondst'), zin = document.getElementById('doekZin');
  var kop = document.getElementById('doekKop'), tel = document.getElementById('doekTel');
  var score = document.getElementById('doekScore'), stand = document.getElementById('doekStand');
  var rek = document.getElementById('doekRek'), geluidKnop = document.getElementById('doekGeluid');
  var snippers = document.getElementById('doekConfetti'), tip = doek.querySelector('.doek-tip');
  var rustig = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var muis = window.matchMedia && matchMedia('(hover: hover)').matches;
  var zet = function(naam, waarde){ doek.style.setProperty(naam, waarde); };
  // een animatie opnieuw laten lopen: de klasse eraf, even ademhalen, de klasse er weer op
  var opnieuw = function(el, klasse, duur){
    if (rustig) return;
    el.classList.remove(klasse); void el.offsetWidth; el.classList.add(klasse);
    if (duur) setTimeout(function(){ el.classList.remove(klasse); }, duur);
  };
  var tril = function(patroon){ try { if (navigator.vibrate) navigator.vibrate(patroon); } catch (e) {} };
  var TIP_DICHT = muis ? 'Klik om te gluren' : 'Tik om te gluren', TIP_ZOEK = muis ? 'Zoek met je muis' : 'Veeg met je vinger om te zoeken';

  /* --- DE BEKENDMAKING ---
     De gastheer is Zanger Hans x Joël Borelli. De gordijnen gaan vanzelf open op het tijdstip van OPEN,
     ook bij wie op dat moment al op de pagina zit. Tot dat moment blijft alles dicht en staat de naam nergens in beeld:
     hij staat alleen hier en in site.js (de teksten voor na de bekendmaking), niet in de pagina's zelf.
     Het beeld volgt de flyer: Zanger Hans groot op het podium, Joël rechtsonder.
     Zet je ONTHULLING terug op null, dan blijven de gordijnen dicht. */
  var ONTHULLING = { naam: 'Zanger Hans x Joël Borelli', regels: ['Zanger Hans', 'x Joël Borelli'], foto: '/programma-2027/img/gastheer.webp', bij: 'Zanger Hans',
    tweede: { foto: '/programma-2027/img/gastheer-joel.webp', bij: 'Joël Borelli' } };
  var OPEN = new Date('2026-12-15T11:11:00+01:00').getTime();
  // Oefenen zonder dat er iets verklapt wordt: ?generale=1 (meteen open) of ?generale=15 (over vijftien tellen).
  var generale = /[?&]generale=(\d+)/.exec(location.search), proef = false;
  if (generale) { proef = true; OPEN = Date.now() + (+generale[1] > 1 ? +generale[1] * 1000 : -1); ONTHULLING = ONTHULLING || { naam: 'Naam van de gastheer', foto: '' }; }

  /* --- geluid: gemaakt in de browser, er wordt niets gedownload --- */
  var geluid = true, audio = null;
  try { geluid = localStorage.getItem('vp-geluid') !== '0'; } catch (e) {}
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
  // een stukje ruis: voor de roffel, het vegen, een plop of een hap
  var ruisje = function(duur, hard, soort, freq, wacht){
    var a = klank(); if (!a) return;
    var buf = a.createBuffer(1, Math.max(1, Math.floor(a.sampleRate * duur)), a.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    var b = a.createBufferSource(), g = a.createGain(), f = a.createBiquadFilter();
    b.buffer = buf; f.type = soort || 'highpass'; f.frequency.value = freq || 900; g.gain.value = hard;
    b.connect(f); f.connect(g); g.connect(a.destination); b.start(a.currentTime + (wacht || 0));
  };
  var roffel = function(){ for (var n = 0, t = 0; n < 16; n++) { ruisje(.05, .05 + n * .008, 'highpass', 900, t); t += .075 - n * .003; } };
  var ting = function(){ toon(880, 880, .18, .08, 'triangle'); toon(1320, 1320, .3, .08, 'triangle', .12); };
  var fanfare = function(){ [523, 659, 784, 1047].forEach(function(f, n){ toon(f, f, .28, .09, 'triangle', n * .14); }); };
  var boing = function(){ toon(320, 70, .45, .12, 'sawtooth'); };
  var klink = function(wacht){ toon(2300, 2300, .09, .05, 'sine', wacht); toon(3150, 3150, .14, .04, 'sine', (wacht || 0) + .02); };

  /* --- de elf verrassingen: een tekening, een zin, een plek (vloer, muur of plafond) en wat ze doen als je ze vindt ---
     breed = de breedte in procenten van het doek; mik = waar het licht op moet vallen, van boven (0) tot onder (1).
     De klassen die met a- beginnen, bewegen zodra de vondst gevonden is (zie blok.css). */
  var T = function(binnen, vak){ return '<svg viewBox="' + (vak || '0 0 120 120') + '" aria-hidden="true" focusable="false">' + binnen + '</svg>'; };
  var PUL = function(x, y, b, kleur){ return '<svg x="' + x + '" y="' + y + '" width="' + b + '" height="' + (b * 156 / 170) + '" viewBox="0 0 170 156"' + (kleur ? ' style="filter:drop-shadow(0 0 5px ' + kleur + ')"' : '') + '><use href="#p27-pul"/></svg>'; };
  var STATAFEL = '<ellipse cx="60" cy="100" rx="50" ry="9" fill="#FAF6EE"/><rect x="56" y="106" width="8" height="80" fill="#9AA3BF"/><ellipse cx="60" cy="190" rx="28" ry="6" fill="#5B6587"/>';
  var NOOT = function(x, y, k){ return '<g class="a-noot' + (k || '') + '"><circle cx="' + x + '" cy="' + y + '" r="6" fill="#FAF6EE"/><path d="M' + (x + 6) + ' ' + y + 'V' + (y - 18) + 'l12 4" fill="none" stroke="#FAF6EE" stroke-width="3"/></g>'; };
  var ELFDE = 9;
  var VONDSTEN = [
    { zin: 'Goeie vraag.', plek: 'muur', breed: 30, mik: .5, doet: function(){ toon(300, 620, .26, .08, 'triangle', .3); },
      beeld: T('<text class="a-vraag" x="60" y="104" text-anchor="middle" font-family="Alfa Slab One,Georgia,serif" font-size="118" fill="#F07D1A">?</text>') },
    { zin: 'We zijn nog aan het poetsen.', plek: 'vloer', breed: 34, mik: .6, doet: function(){ for (var n = 0; n < 4; n++) ruisje(.22, .06, 'bandpass', 2400, .35 + n * .55); },
      beeld: T('<g class="a-bezem"><path d="M72 8 52 76" stroke="#C99A5B" stroke-width="6" stroke-linecap="round"/><path d="M36 76h34l8 34H26z" fill="#F2C14E"/><path d="M38 86l-3 24M48 86l-1 24M58 86l1 24M67 86l4 24" stroke="#B8862B" stroke-width="2"/></g><circle class="a-stofje" cx="24" cy="104" r="4" fill="#E7DFCF"/><circle class="a-stofje" cx="16" cy="98" r="3" fill="#E7DFCF"/><circle class="a-stofje" cx="12" cy="108" r="2.5" fill="#E7DFCF"/><path d="M80 74h30l-4 36H84z" fill="#3B66CF"/><path d="M80 74q15-24 30 0" fill="none" stroke="#FAF6EE" stroke-width="3"/>', '0 0 120 112') },
    { zin: 'Nee, nog steeds niet.', plek: 'vloer', breed: 36, mik: .3, doet: function(){ toon(210, 180, .16, .07, 'square', .35); toon(180, 150, .2, .07, 'square', .62); },
      beeld: T('<rect x="56" y="56" width="8" height="60" fill="#C99A5B"/><g class="a-nee"><rect x="10" y="12" width="100" height="50" rx="7" fill="#FAF6EE" stroke="#F07D1A" stroke-width="5"/><text x="60" y="50" text-anchor="middle" font-family="Alfa Slab One,Georgia,serif" font-size="34" fill="#0E1D4A">Nee.</text></g>', '0 6 120 110') },
    { zin: 'Proost. Maar je ziet nog niks.', plek: 'vloer', breed: 30, mik: .3, doet: function(){ klink(.5); klink(1.5); },
      beeld: T('<circle class="a-schuim" cx="50" cy="34" r="4" fill="#fff"/><circle class="a-schuim" cx="62" cy="30" r="5" fill="#fff"/><circle class="a-schuim" cx="74" cy="35" r="3.5" fill="#fff"/><g class="a-proost">' + PUL(24, 30, 72) + '</g>' + STATAFEL, '0 26 120 172') },
    { zin: 'De blazers stemmen nog.', plek: 'muur', breed: 36, mik: .5, doet: function(){ toon(392, 392, .13, .06, 'sawtooth', .35); toon(392, 392, .13, .06, 'sawtooth', .55); toon(523, 523, .42, .06, 'sawtooth', .75); },
      beeld: T(NOOT(30, 22) + NOOT(56, 14, ' n2') + '<g class="a-toet"><rect x="6" y="58" width="14" height="12" rx="3" fill="#B8862B"/><path d="M18 56h44l44-28v72L62 72H18z" fill="#F2C14E"/><path d="M106 28v72" stroke="#B8862B" stroke-width="5" stroke-linecap="round"/><rect x="34" y="46" width="7" height="12" rx="2" fill="#B8862B"/><rect x="46" y="46" width="7" height="12" rx="2" fill="#B8862B"/></g>', '0 -6 120 110') },
    { zin: 'De discobal hangt al.', plek: 'plafond', breed: 32, mik: .76, doet: function(){ [330, 415, 494, 659, 494, 415].forEach(function(f, n){ toon(f, f, .12, .04, 'square', .25 + n * .16); }); },
      beeld: T('<g class="a-bal"><path d="M60-70v96" stroke="#FAF6EE" stroke-width="3"/><circle cx="60" cy="66" r="40" fill="#9FB4E8"/><path d="M20 66h80M26 46h68M26 86h68M60 26v80M40 31q-14 35 0 70M80 31q14 35 0 70" fill="none" stroke="#3B66CF" stroke-width="2.5"/><path d="M44 44l10 4-4 10-10-4z" fill="#FAF6EE"/></g><path class="a-ster" d="M104 22l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#F7D77A"/><path class="a-ster" d="M14 78l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#F7D77A"/>', '0 -70 120 180') },
    { zin: 'De lichtman is nog bezig.', plek: 'vloer', breed: 34, mik: .4, doet: function(){ ruisje(.03, .12, 'highpass', 2500, .35); ruisje(.03, .12, 'highpass', 2500, .65); toon(110, 110, .7, .03, 'sawtooth', .95); },
      beeld: T('<circle class="a-gloed" cx="62" cy="14" r="34" fill="#F7D77A"/><path d="M36 116 52 22M88 116 72 22" stroke="#C99A5B" stroke-width="6" stroke-linecap="round"/><path d="M40 96h44M43 76h38M46 56h32M49 38h26" stroke="#C99A5B" stroke-width="5"/><circle cx="62" cy="14" r="11" fill="#F7D77A"/><path d="M40 8l-10-5M84 8l10-5M62-2v-8" stroke="#F7D77A" stroke-width="3" stroke-linecap="round"/>', '0 -22 120 142') },
    { zin: 'De confetti ligt klaar.', plek: 'vloer', breed: 34, mik: .55, doet: function(){ ruisje(.09, .16, 'lowpass', 1200, .3); toon(520, 110, .14, .08, 'sine', .3); setTimeout(function(){ confetti(28); }, 350); },
      beeld: T('<g class="a-snips"><rect x="24" y="30" width="9" height="13" rx="2" fill="#F07D1A" transform="rotate(-20 28 36)"/><rect x="52" y="14" width="9" height="13" rx="2" fill="#FAF6EE" transform="rotate(15 56 20)"/><rect x="82" y="28" width="9" height="13" rx="2" fill="#3B66CF" transform="rotate(35 86 34)"/><rect x="68" y="38" width="8" height="12" rx="2" fill="#F2C14E" transform="rotate(-30 72 44)"/><rect x="40" y="38" width="8" height="12" rx="2" fill="#D3262D" transform="rotate(25 44 44)"/><rect x="96" y="8" width="8" height="12" rx="2" fill="#F07D1A" transform="rotate(-10 100 14)"/><rect x="12" y="8" width="8" height="12" rx="2" fill="#F2C14E" transform="rotate(40 16 14)"/></g><g class="a-zak"><path d="M34 56q26-14 52 0l8 56H26z" fill="#C99A5B"/><path d="M40 56q20 8 40 0" fill="none" stroke="#8A6534" stroke-width="4"/></g>', '0 0 120 113') },
    { zin: 'De microfoon staat er al.', plek: 'vloer', breed: 30, mik: .3, doet: function(){ ruisje(.03, .14, 'lowpass', 700, .4); ruisje(.03, .14, 'lowpass', 700, .65); toon(1900, 2300, .3, .02, 'sine', .95); },
      beeld: T('<path class="a-golf" d="M88 12q12 14 0 28" fill="none" stroke="#F7D77A" stroke-width="3" stroke-linecap="round"/><path class="a-golf g2" d="M98 4q18 22 0 44" fill="none" stroke="#F7D77A" stroke-width="3" stroke-linecap="round"/><path class="a-golf" d="M32 12q-12 14 0 28" fill="none" stroke="#F7D77A" stroke-width="3" stroke-linecap="round"/><path class="a-golf g2" d="M22 4q-18 22 0 44" fill="none" stroke="#F7D77A" stroke-width="3" stroke-linecap="round"/><g class="a-mic"><path d="M60 52v56M36 112h48" stroke="#9AA3BF" stroke-width="6" stroke-linecap="round"/><rect x="50" y="40" width="20" height="18" rx="4" fill="#5B6587"/><circle cx="60" cy="26" r="20" fill="#C9CFE2"/><path d="M42 20h36M41 30h38M52 8v36M68 8v36" stroke="#5B6587" stroke-width="2.5"/></g>', '0 2 120 114') },
    { zin: 'Tien aan tafel. De elfde viert thuis mee.', plek: 'vloer', breed: 44, mik: .5, doet: function(){ for (var n = 0; n < 5; n++) klink(.35 + n * .09); toon(784, 784, .5, .06, 'triangle', 1.2); },
      beeld: T('<path d="M3 20v97M113 20v97" stroke="#8A6534" stroke-width="4" stroke-linecap="round"/><path d="M3 47h110M3 75h110" stroke="#C99A5B" stroke-width="4"/>' + [0, 1, 2, 3, 4].map(function(n){ return '<g class="a-klink" style="--d:' + n + '">' + PUL(7 + n * 20.5, 22, 25) + '</g><g class="a-klink" style="--d:' + (n + 2) + '">' + PUL(7 + n * 20.5, 50, 25) + '</g>'; }).join('') + '<g class="a-elfde">' + PUL(41, 81, 39, '#FF9636') + '</g>', '0 16 120 103') },
    { zin: 'Even een worstenbroodje halen.', plek: 'vloer', breed: 30, mik: .3, doet: function(){ ruisje(.12, .12, 'lowpass', 1500, .8); ruisje(.12, .12, 'lowpass', 1500, 1.6); },
      beeld: T('<mask id="doekHap" maskUnits="userSpaceOnUse" x="0" y="40" width="120" height="60"><rect x="0" y="40" width="120" height="60" fill="#fff"/><circle class="a-hap" cx="96" cy="66" r="13" fill="#000"/><circle class="a-hap h2" cx="80" cy="60" r="10" fill="#000"/></mask><ellipse cx="60" cy="92" rx="44" ry="8" fill="#E7DFCF"/><g mask="url(#doekHap)"><rect x="22" y="60" width="76" height="30" rx="15" fill="#C98A3C"/><path d="M28 70q32-14 64 0" fill="none" stroke="#E2AE62" stroke-width="5" stroke-linecap="round"/><path d="M42 68l5 14M58 65l5 16M74 68l5 14" stroke="#9A6424" stroke-width="3" stroke-linecap="round"/></g><circle class="a-kruimel" cx="92" cy="80" r="2.5" fill="#C98A3C"/><circle class="a-kruimel" cx="100" cy="74" r="2" fill="#C98A3C"/><circle class="a-kruimel" cx="86" cy="76" r="1.8" fill="#E2AE62"/>' + STATAFEL, '0 50 120 148') }
  ];
  var ELF = VONDSTEN.length;

  /* --- wat je al gevonden hebt, onthouden we in deze browser --- */
  var gezien = [], open = false;
  try { gezien = (JSON.parse(localStorage.getItem('vp-doek')) || []).filter(function(n, i, lijst){ return n === Math.floor(n) && n >= 0 && n < ELF && lijst.indexOf(n) === i; }); } catch (e) { gezien = []; }
  var bewaar = function(){ try { localStorage.setItem('vp-doek', JSON.stringify(gezien)); } catch (e) {} };

  // op het dichte gordijn staat wat je kunt doen, en na de eerste vondst hoeveel er nog te vinden zijn
  var zetTip = function(){ if (tip && !open) tip.textContent = gezien.length && gezien.length < ELF ? 'Nog ' + (ELF - gezien.length) + ' te vinden' : TIP_DICHT; };
  // het rek: een plaatje voor wat je vond, een leeg rondje voor wat nog komt
  var toonStand = function(nieuw){
    geluidKnop.classList.toggle('stil', !geluid);
    geluidKnop.setAttribute('aria-label', geluid ? 'Zet het geluid uit' : 'Zet het geluid aan');
    if (!score) return;
    // de rij met wat je vond staat er pas na de eerste vondst; daarvoor staat de uitleg op het gordijn zelf
    score.hidden = !gezien.length;
    rek.innerHTML = gezien.map(function(n){ return '<button type="button" class="doek-plek' + (n === nieuw ? ' nieuw' : '') + '" data-n="' + n + '" aria-label="Bekijk opnieuw: ' + VONDSTEN[n].zin + '">' + VONDSTEN[n].beeld.replace(/ mask="[^"]*"/, '') + '</button>'; }).join('') + new Array(ELF - gezien.length + 1).join('<i class="doek-plek"></i>');
    if (gezien.length >= ELF) stand.innerHTML = '<b>Alle elf gevonden.</b> De elfde viert thuis mee: van elke tafel gaat een deel naar {{DOEL}}. <a href="#elfde">Lees hoe</a><br><a class="btn bestel" href="#bestellen">Bestel je tafel</a>';
    else if (!gezien.length) stand.innerHTML = '<b>0 van de 11</b> gevonden. ' + (muis ? 'Klik op het gordijn en zoek met je muis.' : 'Tik op het gordijn en zoek met je vinger.') + ' Of trek aan het koord.';
    else stand.innerHTML = '<b>' + gezien.length + ' van de 11</b> gevonden. Tik op een plaatje om het nog eens te zien.' + (gezien.length >= 3 ? ' Je tafel al geregeld? <a href="#bestellen">Bestel je tafel</a>' : '');
    zetTip();
  };
  geluidKnop.addEventListener('click', function(){ geluid = !geluid; try { localStorage.setItem('vp-geluid', geluid ? '1' : '0'); } catch (e) {} toonStand(); });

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

  /* --- gluren met de zaklamp ---
     De lamp loopt een fractie achter je vinger aan, zoals een echte zaklamp, en de schaduw valt van het licht af. */
  var raak = false, mag = false, nu = -1, vx = 0, vy = 0, lx = 0, ly = 0, tx = 0, ty = 0, traag = .28, loopt = false, klok, zoekKlok, bezig = 0, gespeeld = false;
  var actief = function(){ bezig = Date.now(); stopLes(); };
  var dicht = function(){
    var was = open;
    open = false; loopt = false; clearTimeout(klok); clearTimeout(zoekKlok);
    doek.classList.remove('kier', 'gevonden', 'leeft', 'aan', 'veegles'); zet('--o', 0);
    zetTip();
    if (was) { opnieuw(doek, 'zwiert', 1700); setTimeout(function(){ if (!open) opnieuw(doek, 'schommelt', 1800); }, 650); }
  };
  // Een open doek houdt het scrollen met je vinger tegen. Daarom valt het vanzelf weer dicht.
  var straks = function(ms){ clearTimeout(klok); klok = setTimeout(dicht, ms); };
  var gevonden = function(stil){
    if (raak) return;
    raak = true; clearTimeout(zoekKlok);
    zin.textContent = VONDSTEN[nu].zin; doek.classList.add('gevonden', 'leeft');
    var nieuw = !stil && gezien.indexOf(nu) < 0;
    if (nieuw) { gezien.push(nu); bewaar(); }
    toonStand(nieuw ? nu : -1);
    if (nieuw && gezien.length === ELF) { fanfare(); confetti(70); VONDSTEN[nu].doet(); straks(6000); }
    else { if (!stil) ting(); VONDSTEN[nu].doet(); straks(3600); }
  };
  var zetLicht = function(){
    var r = doek.getBoundingClientRect(), x = lx - r.left, y = ly - r.top;
    zet('--mx', x + 'px'); zet('--my', y + 'px');
    var dx = x - vx * r.width, dy = y - vy * r.height;
    // de schaduw valt van het licht af
    zet('--sx', Math.max(-12, Math.min(12, -dx / r.width * 34)).toFixed(1)); zet('--sy', Math.max(-10, Math.min(10, -dy / r.width * 34)).toFixed(1));
    if (mag && !raak && Math.sqrt(dx * dx + dy * dy) < r.width * .19) gevonden();
  };
  var stap = function(){
    if (!open || raak) { loopt = false; return; }
    lx += (tx - lx) * traag; ly += (ty - ly) * traag; zetLicht();
    requestAnimationFrame(stap);
  };
  var licht = function(x, y, meteen){
    tx = x; ty = y;
    if (meteen || rustig) { lx = x; ly = y; zetLicht(); }
    if (!loopt && open && !raak && !rustig) { loopt = true; requestAnimationFrame(stap); }
  };
  // Wie niets doet, wordt geholpen: het licht schuift zelf naar de verrassing. Zo levert elke keer gluren iets op.
  var zoekZelf = function(){
    if (!open || raak) return;
    mag = true; doek.classList.remove('veegles');
    if (rustig) { gevonden(); return; }
    var r = doek.getBoundingClientRect();
    traag = .075; licht(r.left + vx * r.width, r.top + vy * r.height);
  };
  var gluur = function(e, welke){
    var r = doek.getBoundingClientRect(), vrij = [], herhaal = welke >= 0;
    for (var n = 0; n < ELF; n++) if (gezien.indexOf(n) < 0) vrij.push(n);
    // de elfde pul is altijd de laatste die je vindt
    if (vrij.length > 1) vrij = vrij.filter(function(n){ return n !== ELFDE; });
    var kies = vrij.length ? vrij : VONDSTEN.map(function(v, n){ return n; }).filter(function(n){ return n !== nu; });
    nu = herhaal ? welke : kies[Math.floor(Math.random() * kies.length)];
    var v = VONDSTEN[nu], links = .17 + v.breed / 200, x = herhaal ? .5 : links + Math.random() * (1 - 2 * links);
    var y = v.plek === 'vloer' ? .74 + Math.random() * .07 : v.plek === 'plafond' ? 0 : .32 + Math.random() * .18;
    vondst.className = 'doek-vondst ' + v.plek; vondst.innerHTML = v.beeld; doek.setAttribute('data-v', nu);
    zet('--vx', x * 100 + '%'); zet('--vy', y * 100 + '%'); zet('--vb', v.breed + '%');
    // waar het licht op moet vallen: het midden van de tekening, of het punt dat bij de tekening hoort
    var vr = vondst.getBoundingClientRect();
    vx = (vr.left + vr.width / 2 - r.left) / r.width; vy = (vr.top + vr.height * v.mik - r.top) / r.height;
    zin.textContent = ''; zet('--r', Math.round(r.width * .27) + 'px');
    open = true; raak = false; mag = false; traag = .28;
    doek.classList.remove('gevonden', 'leeft', 'bobbelt', 'gluurt', 'schommelt'); doek.classList.add('kier'); zet('--o', 1);
    opnieuw(doek, 'zwiert', 1700); opnieuw(doek, 'aan', 700);
    if (tip) tip.textContent = TIP_ZOEK;
    roffel();
    var metToetsen = !e || e.detail === 0;
    if (metToetsen || rustig || herhaal) licht(r.left + r.width * .5, r.top + r.height * .3, true);
    else licht(e.clientX, e.clientY, true);
    clearTimeout(zoekKlok);
    if (herhaal) { setTimeout(function(){ if (open) gevonden(true); }, 700); }
    else {
      setTimeout(function(){ if (open) mag = true; }, 650);
      zoekKlok = setTimeout(zoekZelf, metToetsen || rustig ? 700 : 2000);
      // de eerste keer doet een vingertje voor dat je moet vegen
      if (!gespeeld && !metToetsen && !rustig) setTimeout(function(){ if (open && !raak && !gespeeld) opnieuw(doek, 'veegles', 1900); }, 450);
    }
    straks(9000);
  };
  var beweeg = function(e){
    if (!open) return;
    actief();
    if (e.type === 'pointermove' || e.pointerType !== 'mouse') gespeeld = true;
    doek.classList.remove('veegles'); traag = .28; licht(e.clientX, e.clientY);
    if (!raak) { clearTimeout(zoekKlok); zoekKlok = setTimeout(zoekZelf, 2600); straks(9000); }
  };
  kijk.addEventListener('click', function(e){ actief(); if (!open && !isOpen) gluur(e, -1); });
  kijk.addEventListener('pointerdown', beweeg);
  kijk.addEventListener('pointermove', beweeg);
  document.addEventListener('keydown', function(e){ if (open && (e.key === 'Escape' || e.key === 'Esc')) dicht(); });
  // een plaatje op het rek speelt de vondst opnieuw af
  rek.addEventListener('click', function(e){
    var knop = e.target.closest ? e.target.closest('button.doek-plek') : null;
    if (!knop || isOpen) return;
    actief(); if (open) dicht();
    if (y0 !== null) return;
    var r = doek.getBoundingClientRect();
    if (r.top < 70 || r.bottom > innerHeight) doek.scrollIntoView({ behavior: rustig ? 'auto' : 'smooth', block: 'center' });
    setTimeout(function(){ if (!open) gluur(null, +knop.getAttribute('data-n')); }, 260);
  });

  /* --- het koord: de grap loopt op, en de vijfde keer houdt een hand het gordijn dicht --- */
  var y0 = null, ver = 0, ho = false, geschud = false, getrokken = false, trekNr = 0, vast = false, kopKlok;
  var HO = ['Ho ho.', 'Nog steeds niet.', 'Nou zeg.', 'Geduld.', 'Dicht is dicht.'];
  var zegt = function(tekst){ kop.textContent = tekst; clearTimeout(kopKlok); };
  var terug = function(){
    doek.classList.remove('trekt'); doek.classList.add('veert');
    zet('--trek', '0px'); zet('--rek', 1); zet('--o', 0);
    opnieuw(doek, 'schommelt', 1800);
    setTimeout(function(){ if (y0 === null) opnieuw(koord, 'slingert', 1600); }, 620);
    kopKlok = setTimeout(function(){ kop.textContent = 'Wie o wie?'; doek.classList.remove('veert', 'schud', 'boos', 'grijpt'); }, 1500);
  };
  var trek = function(px){
    if (vast) return;
    var hoog = Math.max(60, koord.offsetHeight - 46), t = Math.max(0, Math.min(px, 150));
    zet('--trek', t + 'px'); zet('--rek', 1 + t / hoog); zet('--o', Math.min(t / 110, 1) * .42);
    if (t >= 110 && !ho) {
      ho = true; trekNr++;
      var stap = (trekNr - 1) % HO.length;
      zegt(HO[stap]); toon(660 - stap * 60, 660 - stap * 60, .1, .07, 'square'); tril(12);
      if (stap >= 2) doek.classList.add('boos');
      if (stap === 4) {
        // de hand komt door de kier en trekt het gordijn dicht, hoe hard je ook trekt
        vast = true; doek.classList.add('grijpt'); tril([20, 40, 20]);
        setTimeout(function(){ boing(); terug(); }, 420);
      }
    }
    if (t >= 148 && !geschud && !vast) { geschud = true; if (trekNr < 3) zegt('Afblijven.'); if (!rustig) doek.classList.add('schud'); boing(); tril([20, 40, 20]); }
  };
  // de ogen in de kier kijken naar je vinger of je muis
  var kijkNaar = function(x, y){
    var r = doek.getBoundingClientRect(), dx = (x - r.left - r.width * .5) / (r.width * .5), dy = (y - r.top - r.height * .27) / (r.height * .5);
    zet('--px', Math.max(-1, Math.min(1, dx))); zet('--py', Math.max(-1, Math.min(1, dy)));
  };
  var begin = function(){
    actief(); if (open) dicht();
    getrokken = true; ho = false; geschud = false; vast = false; clearTimeout(kopKlok);
    vondst.innerHTML = ''; koord.classList.remove('zwaai', 'slingert');
    doek.classList.remove('veert', 'schud', 'boos', 'grijpt', 'bobbelt', 'gluurt', 'schommelt', 'zwiert');
  };
  var vanzelf = function(){ begin(); zet('--px', .7); zet('--py', .2); trek(112); if (!vast) setTimeout(terug, 1100); };
  koord.addEventListener('pointerdown', function(e){
    if (isOpen) return;
    begin(); y0 = e.clientY; ver = 0; doek.classList.add('trekt'); kijkNaar(e.clientX, e.clientY);
    try { koord.setPointerCapture(e.pointerId); } catch (x) {}
    e.preventDefault();
  });
  koord.addEventListener('pointermove', function(e){ if (y0 === null) return; var d = e.clientY - y0; ver = Math.max(ver, d); trek(d); kijkNaar(e.clientX, e.clientY); });
  var los = function(){ if (y0 === null) return; y0 = null; if (vast) return; if (ver < 6) { doek.classList.remove('trekt'); vanzelf(); } else terug(); };
  koord.addEventListener('pointerup', los); koord.addEventListener('pointercancel', los);
  koord.addEventListener('click', function(e){ if (e.detail === 0 && !isOpen) vanzelf(); });

  /* --- in beeld of niet: buiten beeld staat alles stil --- */
  var inBeeld = true;
  if ('IntersectionObserver' in window) {
    inBeeld = false; doek.classList.add('slaapt');
    new IntersectionObserver(function(items){ inBeeld = items[0].isIntersecting; doek.classList.toggle('slaapt', !inBeeld); if (!inBeeld && open) dicht(); if (inBeeld) { bezig = Math.max(bezig, Date.now() - 4000); kijkGolf(); kijkOpen(); kijkLes(); } }, { threshold: .35 }).observe(doek);
  }

  /* --- de eerste keer doet een vingertje voor hoe het werkt: tikken op het gordijn, trekken aan het koord --- */
  var lesGehad = false, lesKlok;
  try { lesGehad = localStorage.getItem('vp-doek-les') === '1'; } catch (e) {}
  var stopLes = function(){ clearTimeout(lesKlok); if (doek.classList.contains('les')) doek.classList.remove('les'); if (!lesGehad) { lesGehad = true; try { localStorage.setItem('vp-doek-les', '1'); } catch (e) {} } };
  var kijkLes = function(){
    if (lesGehad || rustig || isOpen || gezien.length) return;
    clearTimeout(lesKlok);
    lesKlok = setTimeout(function(){
      if (!inBeeld || open || y0 !== null || lesGehad) return;
      doek.classList.add('les'); bezig = Date.now() + 2000;
      lesKlok = setTimeout(stopLes, 4900);
    }, 900);
  };

  /* --- het doek leeft als niemand eraan zit: iemand schuifelt achter het gordijn langs, twee ogen gluren door de kier, of het flosje zwaait --- */
  var rust = 0, pauze = 6500;
  if (!rustig) setInterval(function(){
    if (!inBeeld || open || isOpen || y0 !== null || doek.classList.contains('les') || doek.classList.contains('veert') || Date.now() - bezig < pauze) return;
    bezig = Date.now(); pauze = 6500 + Math.random() * 4500;
    var wat = rust++ % 3;
    if (wat === 0) { opnieuw(doek, 'bobbelt', 3300); setTimeout(function(){ if (!open && y0 === null) opnieuw(doek, 'schommelt', 1800); }, 1300); }
    else if (wat === 1) {
      doek.classList.add('gluurt'); zet('--px', -.8); zet('--py', .3); zet('--o', .22);
      setTimeout(function(){ zet('--px', .8); }, 800);
      setTimeout(function(){ if (!open && y0 === null) zet('--o', 0); }, 1700);
      setTimeout(function(){ doek.classList.remove('gluurt'); }, 2500);
    }
    else if (!getrokken) { koord.classList.add('zwaai'); setTimeout(function(){ koord.classList.remove('zwaai'); }, 1900); }
    else opnieuw(doek, 'bobbelt', 3300);
  }, 1000);

  /* --- de bekendmaking: de gordijnen gaan helemaal open --- */
  var isOpen = false;
  var gaOpen = function(){
    if (isOpen || !ONTHULLING) return;
    isOpen = true; if (open) dicht(); y0 = null; stopLes();
    var ster = document.getElementById('doekSter'), naam = document.createElement('span'), hand = document.createElement('span'), vet = document.createElement('b');
    if (ONTHULLING.foto) { var foto = document.createElement('img'); foto.src = ONTHULLING.foto; foto.alt = ONTHULLING.bij || ONTHULLING.naam; ster.appendChild(foto); }
    else ster.insertAdjacentHTML('beforeend', T('<rect x="14" y="8" width="92" height="104" rx="10" fill="none" stroke="#FAF6EE" stroke-width="2" stroke-dasharray="6 6" opacity=".7"/><text x="60" y="58" text-anchor="middle" font-family="Manrope,sans-serif" font-weight="700" font-size="10" fill="#FAF6EE">Hier komt</text><text x="60" y="72" text-anchor="middle" font-family="Manrope,sans-serif" font-weight="700" font-size="10" fill="#FAF6EE">de foto</text>'));
    naam.className = 'doek-naam'; hand.className = 'hand'; hand.textContent = 'Jullie gastheer';
    // de naam op het bord: op twee regels als dat is opgegeven, anders op één
    (ONTHULLING.regels || [ONTHULLING.naam]).forEach(function(regel, i){ if (i) vet.appendChild(document.createElement('br')); vet.appendChild(document.createTextNode(regel)); });
    naam.appendChild(hand); naam.appendChild(vet); ster.appendChild(naam);
    if (ONTHULLING.tweede && ONTHULLING.tweede.foto) { var twee = document.createElement('img'); twee.className = 'doek-tweede'; twee.src = ONTHULLING.tweede.foto; twee.alt = ONTHULLING.tweede.bij || ''; ster.appendChild(twee); doek.classList.add('duo'); }
    if (proef) { var p = document.createElement('span'); p.className = 'doek-proef'; p.textContent = 'Generale repetitie'; doek.appendChild(p); }
    kijk.hidden = koord.hidden = geluidKnop.hidden = true; if (score) score.hidden = true;
    doek.classList.remove('trekt', 'veert', 'schud', 'golf', 'bobbelt', 'gluurt', 'schommelt', 'boos', 'grijpt'); doek.classList.add('open'); zet('--trek', '0px'); zet('--rek', 1);
    opnieuw(doek, 'zwiert', 1700);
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
    doek.classList.add('golf'); confetti(34); bezig = Date.now();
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
  bezig = Date.now(); tik(); toonStand(); if (inBeeld) kijkLes();
})();

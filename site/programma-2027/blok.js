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
   - aan het koord kun je trekken, maar verder dan een kier gaat het niet;
   - elke dag om 11.11 uur gaat er een golf door de gordijnen;
   - een roffel bij het gluren, alleen na een tik en uit te zetten. */
(function(){
  var doek = document.getElementById('doek');
  if (!doek) return;
  var kijk = document.getElementById('doekKijk'), koord = document.getElementById('doekKoord');
  var vondst = document.getElementById('doekVondst'), zin = document.getElementById('doekZin');
  var kop = document.getElementById('doekKop'), tel = document.getElementById('doekTel');
  var score = document.getElementById('doekScore'), stand = document.getElementById('doekStand');
  var stippen = document.getElementById('doekStippen'), geluidKnop = document.getElementById('doekGeluid');
  var snippers = document.getElementById('doekConfetti');
  var rustig = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var muis = window.matchMedia && matchMedia('(hover: hover)').matches;
  var zet = function(naam, waarde){ doek.style.setProperty(naam, waarde); };

  /* --- de elf verrassingen: een tekening en een zin --- */
  var T = function(binnen){ return '<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">' + binnen + '</svg>'; };
  var PUL = function(x, y, b, kleur){ return '<svg x="' + x + '" y="' + y + '" width="' + b + '" height="' + (b * 156 / 170) + '" viewBox="0 0 170 156"' + (kleur ? ' style="filter:drop-shadow(0 0 5px ' + kleur + ')"' : '') + '><use href="#p27-pul"/></svg>'; };
  var VONDSTEN = [
    { zin: 'Goeie vraag.', beeld: T('<text x="60" y="104" text-anchor="middle" font-family="Alfa Slab One,Georgia,serif" font-size="118" fill="#F07D1A">?</text>') },
    { zin: 'We zijn nog aan het poetsen.', beeld: T('<path d="M72 8 52 76" stroke="#C99A5B" stroke-width="6" stroke-linecap="round"/><path d="M36 76h34l8 34H26z" fill="#F2C14E"/><path d="M38 86l-3 24M48 86l-1 24M58 86l1 24M67 86l4 24" stroke="#B8862B" stroke-width="2"/><path d="M80 74h30l-4 36H84z" fill="#3B66CF"/><path d="M80 74q15-24 30 0" fill="none" stroke="#FAF6EE" stroke-width="3"/>') },
    { zin: 'Nee, nog steeds niet.', beeld: T('<rect x="56" y="56" width="8" height="58" fill="#C99A5B"/><rect x="10" y="12" width="100" height="50" rx="7" fill="#FAF6EE" stroke="#F07D1A" stroke-width="5"/><text x="60" y="50" text-anchor="middle" font-family="Alfa Slab One,Georgia,serif" font-size="34" fill="#0E1D4A">Nee.</text>') },
    { zin: 'Proost. Maar je ziet nog niks.', beeld: T(PUL(8, 12, 108)) },
    { zin: 'De blazers stemmen nog.', beeld: T('<rect x="6" y="58" width="14" height="12" rx="3" fill="#B8862B"/><path d="M18 56h44l44-28v72L62 72H18z" fill="#F2C14E"/><path d="M106 28v72" stroke="#B8862B" stroke-width="5" stroke-linecap="round"/><rect x="34" y="46" width="7" height="12" rx="2" fill="#B8862B"/><rect x="46" y="46" width="7" height="12" rx="2" fill="#B8862B"/><circle cx="30" cy="22" r="6" fill="#FAF6EE"/><path d="M36 22V4l12 4" fill="none" stroke="#FAF6EE" stroke-width="3"/>') },
    { zin: 'De discobal hangt al.', beeld: T('<path d="M60 0v26" stroke="#FAF6EE" stroke-width="3"/><circle cx="60" cy="66" r="40" fill="#9FB4E8"/><path d="M20 66h80M26 46h68M26 86h68M60 26v80M40 31q-14 35 0 70M80 31q14 35 0 70" fill="none" stroke="#3B66CF" stroke-width="2.5"/><path d="M44 44l10 4-4 10-10-4z" fill="#FAF6EE"/><path d="M104 22l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#F7D77A"/>') },
    { zin: 'De lichtman is nog bezig.', beeld: T('<path d="M36 116 52 22M88 116 72 22" stroke="#C99A5B" stroke-width="6" stroke-linecap="round"/><path d="M40 96h44M43 76h38M46 56h32M49 38h26" stroke="#C99A5B" stroke-width="5"/><circle cx="62" cy="14" r="11" fill="#F7D77A"/><path d="M40 8l-10-5M84 8l10-5M62-2v-8" stroke="#F7D77A" stroke-width="3" stroke-linecap="round"/>') },
    { zin: 'De confetti ligt klaar.', beeld: T('<path d="M34 56q26-14 52 0l8 56H26z" fill="#C99A5B"/><path d="M40 56q20 8 40 0" fill="none" stroke="#8A6534" stroke-width="4"/><rect x="24" y="30" width="9" height="13" rx="2" fill="#F07D1A" transform="rotate(-20 28 36)"/><rect x="52" y="14" width="9" height="13" rx="2" fill="#FAF6EE" transform="rotate(15 56 20)"/><rect x="82" y="28" width="9" height="13" rx="2" fill="#3B66CF" transform="rotate(35 86 34)"/><rect x="68" y="38" width="8" height="12" rx="2" fill="#F2C14E" transform="rotate(-30 72 44)"/><rect x="40" y="38" width="8" height="12" rx="2" fill="#D3262D" transform="rotate(25 44 44)"/><rect x="96" y="8" width="8" height="12" rx="2" fill="#F07D1A" transform="rotate(-10 100 14)"/><rect x="12" y="8" width="8" height="12" rx="2" fill="#F2C14E" transform="rotate(40 16 14)"/>') },
    { zin: 'De microfoon staat er al.', beeld: T('<path d="M60 52v56M36 112h48" stroke="#9AA3BF" stroke-width="6" stroke-linecap="round"/><rect x="50" y="40" width="20" height="18" rx="4" fill="#5B6587"/><circle cx="60" cy="26" r="20" fill="#C9CFE2"/><path d="M42 20h36M41 30h38M52 8v36M68 8v36" stroke="#5B6587" stroke-width="2.5"/>') },
    { zin: 'Tien aan tafel. De elfde viert thuis mee.', beeld: T([0, 1, 2, 3, 4].map(function(n){ return PUL(4 + n * 21, 22, 26) + PUL(4 + n * 21, 50, 26); }).join('') + PUL(41, 80, 40, '#FF9636')) },
    { zin: 'Even een worstenbroodje halen.', beeld: T('<ellipse cx="60" cy="88" rx="54" ry="14" fill="#FAF6EE"/><ellipse cx="60" cy="86" rx="40" ry="8" fill="#E7DFCF"/><rect x="18" y="52" width="84" height="34" rx="17" fill="#C98A3C"/><path d="M24 62q36-16 72 0" fill="none" stroke="#E2AE62" stroke-width="5" stroke-linecap="round"/><path d="M40 60l6 16M58 57l6 18M76 60l6 16" stroke="#9A6424" stroke-width="3" stroke-linecap="round"/>') }
  ];
  var ELF = VONDSTEN.length;

  /* --- wat je al gevonden hebt, onthouden we in deze browser --- */
  var gezien = [];
  try { gezien = (JSON.parse(localStorage.getItem('vp-doek')) || []).filter(function(n){ return n >= 0 && n < ELF; }); } catch (e) {}
  var bewaar = function(){ try { localStorage.setItem('vp-doek', JSON.stringify(gezien)); } catch (e) {} };
  var geluid = true;
  try { geluid = localStorage.getItem('vp-geluid') !== '0'; } catch (e) {}

  var toonStand = function(){
    if (!score) return;
    score.hidden = false;
    stippen.innerHTML = VONDSTEN.map(function(v, n){ return '<i' + (n < gezien.length ? ' class="aan"' : '') + '></i>'; }).join('');
    if (gezien.length >= ELF) stand.innerHTML = '<b>Alle elf gevonden.</b> Jij bent klaar voor Veurpruuve. <a href="#bestellen">Bestel je tafel</a>';
    else stand.innerHTML = '<b>' + gezien.length + ' van de 11</b> verrassingen gevonden. Tik op het gordijn en zoek met je ' + (muis ? 'muis' : 'vinger') + ', of trek aan het koord.';
    geluidKnop.textContent = geluid ? 'Geluid uit' : 'Geluid aan';
  };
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
  var open = false, raak = false, mag = false, nu = -1, vx = 0, vy = 0, klok, hintKlok;
  var dicht = function(){
    open = false; clearTimeout(klok); clearTimeout(hintKlok);
    doek.classList.remove('kier', 'gevonden', 'hint'); zet('--o', 0);
  };
  var straks = function(ms){ clearTimeout(klok); klok = setTimeout(dicht, ms); };
  var gevonden = function(){
    if (raak) return;
    raak = true; clearTimeout(hintKlok);
    zin.textContent = VONDSTEN[nu].zin; doek.classList.add('gevonden');
    var nieuw = gezien.indexOf(nu) < 0;
    if (nieuw) { gezien.push(nu); bewaar(); }
    toonStand();
    if (nieuw && gezien.length === ELF) { fanfare(); confetti(70); straks(5200); }
    else { ting(); straks(3200); }
  };
  var licht = function(x, y){
    var r = doek.getBoundingClientRect();
    zet('--mx', (x - r.left) + 'px'); zet('--my', (y - r.top) + 'px');
    if (!mag || raak) return;
    var dx = x - r.left - vx * r.width, dy = y - r.top - vy * r.height;
    if (Math.sqrt(dx * dx + dy * dy) < r.width * .2) gevonden();
  };
  var gluur = function(e){
    var r = doek.getBoundingClientRect(), vrij = [];
    for (var n = 0; n < ELF; n++) if (gezien.indexOf(n) < 0) vrij.push(n);
    var kies = vrij.length ? vrij : VONDSTEN.map(function(v, n){ return n; }).filter(function(n){ return n !== nu; });
    nu = kies[Math.floor(Math.random() * kies.length)];
    vx = .36 + Math.random() * .28; vy = .26 + Math.random() * .34;
    vondst.innerHTML = VONDSTEN[nu].beeld; zet('--vx', vx * 100 + '%'); zet('--vy', vy * 100 + '%');
    zin.textContent = ''; zet('--r', Math.round(r.width * .3) + 'px');
    open = true; raak = false; mag = false;
    doek.classList.remove('gevonden', 'hint'); doek.classList.add('kier'); zet('--o', 1);
    roffel();
    var metToetsen = !e || e.detail === 0;
    if (metToetsen || rustig) { zet('--mx', '50%'); zet('--my', '12%'); }
    else licht(e.clientX, e.clientY);
    setTimeout(function(){
      if (!open) return;
      mag = true;
      if (metToetsen || rustig) {
        // zonder muis of vinger zoekt het licht zelf
        var t0 = null, x0 = r.left + r.width * .5, y0 = r.top + r.height * .12;
        var loop = function(t){
          if (!open || raak) return;
          t0 = t0 || t; var d = Math.min(1, (t - t0) / 900), rr = doek.getBoundingClientRect();
          licht(rr.left + rr.width * (.5 + (vx - .5) * d), rr.top + rr.height * (.12 + (vy - .12) * d));
          if (d < 1) requestAnimationFrame(loop);
        };
        if (rustig) gevonden(); else requestAnimationFrame(loop);
      }
    }, 650);
    hintKlok = setTimeout(function(){ if (open && !raak) doek.classList.add('hint'); }, 4200);
    straks(9000);
  };
  kijk.addEventListener('click', function(e){ if (!open) gluur(e); });
  kijk.addEventListener('pointerdown', function(e){ if (open) { licht(e.clientX, e.clientY); if (!raak) straks(9000); } });
  kijk.addEventListener('pointermove', function(e){ if (open) { licht(e.clientX, e.clientY); } });

  /* --- het koord --- */
  var y0 = null, ver = 0, ho = false, geschud = false, kopKlok;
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
  var vanzelf = function(){
    if (open) dicht();
    ho = false; geschud = false; doek.classList.remove('veert', 'schud');
    vondst.innerHTML = '';
    trek(112); setTimeout(terug, 950);
  };
  koord.addEventListener('pointerdown', function(e){
    if (open) dicht();
    y0 = e.clientY; ver = 0; ho = false; geschud = false; clearTimeout(kopKlok);
    vondst.innerHTML = '';
    doek.classList.remove('veert', 'schud'); doek.classList.add('trekt');
    try { koord.setPointerCapture(e.pointerId); } catch (x) {}
    e.preventDefault();
  });
  koord.addEventListener('pointermove', function(e){ if (y0 === null) return; var d = e.clientY - y0; ver = Math.max(ver, d); trek(d); });
  var los = function(){ if (y0 === null) return; y0 = null; if (ver < 6) { doek.classList.remove('trekt'); vanzelf(); } else terug(); };
  koord.addEventListener('pointerup', los); koord.addEventListener('pointercancel', los);
  koord.addEventListener('click', function(e){ if (e.detail === 0) vanzelf(); });

  /* --- de klok op het bordje, en elke dag om 11.11 uur een golf --- */
  var OPEN = new Date('2026-12-15T11:11:00+01:00').getTime(), golfDag = '';
  var stuk = function(n, een, meer){ return n + ' ' + (n === 1 ? een : meer); };
  var golf = function(){
    if (rustig || open || y0 !== null) return;
    doek.classList.add('golf'); confetti(34);
    setTimeout(function(){ doek.classList.remove('golf'); }, 2700);
  };
  var tik = function(){
    var d = new Date(), dag = d.toDateString();
    if (d.getHours() === 11 && d.getMinutes() === 11 && golfDag !== dag) { golfDag = dag; golf(); }
    if (tel) {
      var rest = OPEN - d.getTime();
      if (rest <= 0) tel.textContent = 'Het is zover. De gordijnen gaan zo open.';
      else {
        var min = Math.floor(rest / 60000), dagen = Math.floor(min / 1440), uren = Math.floor(min % 1440 / 60), m = min % 60;
        tel.textContent = 'Nog ' + (dagen ? stuk(dagen, 'dag', 'dagen') + ', ' : '') + stuk(uren, 'uur', 'uur') + ' en ' + m + ' min';
      }
    }
    setTimeout(tik, 60000 - (Date.now() % 60000) + 50);
  };
  tik(); toonStand();
})();

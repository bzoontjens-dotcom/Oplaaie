/* De gastheer: hij wacht tot je zijn das afknipt, en dan doet de pagina mee met wat hij zegt.

   Hoe het werkt
   - joel.mp4 en joel-wacht.mp4 zijn bijzondere filmpjes: bovenin staat het beeld, onderin een masker (wit is Joel, zwart is lucht).
     Een canvas legt die twee op elkaar, en zo zit hij los in de pagina, zonder kader. Dat werkt op iPhone, Android en computer.
   - De knip is meteen de tik die een browser nodig heeft om geluid te mogen laten horen.
   - AANWIJZINGEN zegt van welke tot welke seconde een klasse op het blok staat. Wat die klasse doet, staat in gast.css.
   - Scrol je verder terwijl hij praat, dan loopt hij klein met je mee. Bij de ticketshop houdt hij zijn mond.
   - Lukt er iets niet (oude browser, animaties uit, geen script), dan staat er een gewoon filmpje: film.mp4. */
(function(){
  'use strict';
  var gast = document.getElementById('gastheer');
  if (!gast) return;
  var zoek = function(k){ return gast.querySelector(k); };
  var film = zoek('.gast-film'), podium = zoek('.gast-podium'), doe = zoek('.gast-doe'), zeg = zoek('.gast-zeg');
  var rustig = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- doorsturen: het deelmenu van je telefoon, of de link op het klembord ---------- */
  var stuur = zoek('.gast-stuur');
  stuur.addEventListener('click', function(){
    var link = 'https://veurpruuve.nl/#gastheer', tekst = 'Kijk even wat Zanger Hans x Jo\u00ebl Borelli over Veurpruuve zegt. Donderdag 4 februari 2027, Bavaria Bierhal Eindhoven.';
    var wa = function(){ location.href = 'https://wa.me/?text=' + encodeURIComponent(tekst + ' ' + link); };
    var kopieer = function(){
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(tekst + ' ' + link).then(function(){ var oud = stuur.textContent; stuur.textContent = 'Gekopieerd, plak hem maar'; setTimeout(function(){ stuur.textContent = oud; }, 2600); }, wa); else wa();
    };
    // wie het deelmenu zelf wegtikt (AbortError), krijgt niets anders voor zijn neus
    if (navigator.share) navigator.share({ title: 'Veurpruuve', text: tekst, url: link }).catch(function(e){ if (!e || e.name !== 'AbortError') kopieer(); }); else kopieer();
  });
  // Is hij uitgepraat, dan staat de deelknop in beeld. De ene browser laat onderin meer ruimte over dan de andere, dus meet het en schuif zo nodig een stukje op.
  var knoppenInBeeld = function(){
    var r = stuur.getBoundingClientRect(), te = r.bottom + 14 - innerHeight;
    if (r.height && te > 0) scrollBy({ top: te, behavior: rustig ? 'auto' : 'smooth' });
  };
  // het gewone filmpje: de knoppen staan eronder
  var metFilm = function(){ gast.classList.add('metfilm'); doe.hidden = false; film.addEventListener('ended', knoppenInBeeld); };
  if (rustig || !('IntersectionObserver' in window)) { metFilm(); return; }

  /* ---------- tijden, in seconden van joel.mp4 ---------- */
  var EIND = 44.57, TEL = 60 / 126;           // het begin van het slot, en de duur van een tel in de muziek
  // elk woord met het moment waarop hij het zegt
  var ZINNEN = [[["Ze",1.32],["zochten",1.72],["een",2.28],["gastheer",2.4]],
    [["voor",3.11],["carnaval,",3.45],["veurpruuve,",4.19]],
    [["in",5.34],["de",5.43],["Bavaria",5.52],["Bierhal",6.06]],
    [["in",6.54],["Eindhoven.",6.66]],
    [["Hoe",7.18],["ze",7.34],["bij",7.5],["mij",7.66],["uitgekomen",7.82],["zijn,",8.38]],
    [["dat",8.7],["mag",8.94],["Joost",9.18],["weten.",9.56]],
    [["Maar",9.78],["ik",9.9],["zal",10.08],["er",10.32],["zijn",10.48]],
    [["en",10.8],["ik",10.96],["hoop",11.08],["jullie",11.28],["allemaal",11.68],["ook,",12.08]],
    [["want",12.48],["het",12.7],["werkt",12.82],["heel",13.14],["simpel,",13.38],["hè.",13.74]],
    [["Je",13.94],["vat",14.14],["met",14.46],["tien",14.61],["een",14.98],["tafel",15.14]],
    [["en",15.64],["dan",15.81],["nodig",16.02],["je",16.3],["wat",16.4]],
    [["collega's",16.62],["uit",17.18],["en",17.42],["wat",17.82],["klanten,",17.98]],
    [["en",18.54],["dan",18.7],["komt",18.94],["er",19.18],["alle",19.42],["volk",19.74]],
    [["naar",20.14],["Eindhoven",20.3],["toe.",20.98]],
    [["Jullie",21.2],["noemen",21.52],["dat",21.76],["netwerken,",21.92]],
    [["maar",22.48],["volgens",22.64],["mij",22.88],["is",23.04],["dat",23.12],["gewoon",23.28]],
    [["bierzuipen.",23.44]],
    [["En",24.1],["dan",24.25],["moet",24.42],["je",24.53],["eigenlijk",24.65]],
    [["een",24.89],["stropdas",25.05],["om.",25.81]],
    [["Maar",26.1],["ik",26.16],["heb",26.23],["een",26.46],["schaar",26.7],["bij",27.02],["me,",27.16]],
    [["dus",27.34],["die",27.43],["knip",27.58],["ik",27.9],["gelijk",28.06],["af.",28.46]],
    [["Tot",28.6],["negen",28.74],["uur",29.1],["kan",29.36],["je",29.52],["dan",29.66]],
    [["drinken",29.9],["en",30.38],["eten",30.62],["wat",30.96],["je",31.16],["wilt,",31.28]],
    [["maar",31.63],["daarna",31.91],["moet",32.42],["je",32.52],["gewoon",32.66]],
    [["zelf",32.82],["betalen,",33.14]],
    [["want",33.7],["dat",33.81],["doe",33.94],["ik",34.09],["zelf",34.18],["ook.",34.28]],
    [["Het",34.4],["mooie",34.54],["is",35.01],["wel:",35.17]],
    [["111",35.49],["euro,",36.21]],
    [["die",36.63],["gaat",36.75],["naar",37.05],["Stichting",37.29],["Lampegat",37.85]],
    [["om",38.69],["het",38.89],["carnaval",39.0],["in",39.53],["Eindhoven",39.69]],
    [["nog",40.41],["mooier",40.59],["te",40.97],["maken.",41.11]],
    [["Ik",41.25],["zie",41.35],["jullie",41.57],["allemaal",41.83]],
    [["in",42.31],["Eindhoven",42.45],["bij",43.03],["Veurpruuve.",43.17]]];
  var STERK = /^(gastheer|veurpruuve,|Bierhal|Joost|tien|tafel|collega's|klanten,|volk|bierzuipen\.|stropdas|schaar|knip|negen|zelf|111|euro,|Lampegat|Veurpruuve\.)$/;
  var AANWIJZINGEN = [
    [5.32, 8.60, 'c-bord'],      // in de Bavaria Bierhal
    [8.90, 9.82, 'c-joost'],    // dat mag Joost weten
    [9.92, 13.75, 'c-datum'],   // ik zal er zijn, en ik hoop jullie allemaal ook
    [14.18, 999, 'c-pul'],       // je vat met tien een tafel
    [16.62, 21.30, 'c-collega'], [17.98, 21.30, 'c-klant'],
    [19.18, 999, 'c-volk'],      // alle volk
    [21.86, 24.30, 'c-net'], [22.62, 24.30, 'c-streep'],
    [22.48, 23.40, 'c-stijgt'], [23.40, 24.36, 'c-bier'], [24.02, 24.66, 'c-proost'],
    [25.00, 28.80, 'c-das'], [26.60, 28.60, 'c-schaar'], [27.94, 28.80, 'c-door'],
    [28.66, 33.40, 'c-klok'], [31.70, 35.10, 'c-bon'], [33.92, 35.10, 'c-stempel'],
    [35.49, 41.15, 'c-elf'], [37.05, 41.15, 'c-doel'], [36.30, 999, 'c-elfde'],
    [41.40, 999, 'c-datum'], [43.10, 999, 'c-naam'],
    [EIND, 999, 'c-slot']
  ];
  var STIL = [[22.40, 24.05], [27.30, 28.45]];                       // hier valt de muziek stil, dus dan springt er niemand
  var DAS0 = 24.9, DAS = [[423,489,1.07],[432,491,1.07],[442,497,1.07],[444,498,1.07],[437,486,1.07],[430,472,1.07],[431,465,1.07],[433,461,1.07],[433,459,1.07],[434,462,1.07],[433,476,1.07],[431,495,1.07],[432,521,1.07],[434,530,1.0],[436,530,1.0],[435,520,1.0],[436,505,1.0],[439,499,1.01],[442,499,1.01],[442,499,1.01],[440,500,1.01],[438,500,1.01],[436,501,1.01],[433,503,1.01],[432,504,1.01],[431,502,1.01],[432,501,1.01],[434,502,1.01],[438,502,1.02],[441,501,1.02],[444,500,1.02],[444,503,1.02],[445,510,1.02],[443,504,1.02],[438,481,1.02],[433,463,1.02],[430,452,1.02],[466,480,1.11],[467,481,1.11]];   // waar zijn hals zit terwijl hij het over de stropdas heeft: x, y en maat

  /* ---------- het beeld: kleur boven, masker onder, op een canvas ---------- */
  var schilder = function(doek){
    var gl = doek.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) return null;
    var maak = function(soort, tekst){ var s = gl.createShader(soort); gl.shaderSource(s, tekst); gl.compileShader(s); return s; };
    var p = gl.createProgram();
    gl.attachShader(p, maak(gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}'));
    gl.attachShader(p, maak(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec2 v;uniform sampler2D t;void main(){float y=clamp(v.y,.0015,.9985)*.5;vec3 c=texture2D(t,vec2(v.x,y)).rgb;float m=smoothstep(.05,.95,texture2D(t,vec2(v.x,y+.5)).g);gl_FragColor=vec4(c*m,m);}'));
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function(k){ gl.texParameteri(gl.TEXTURE_2D, k[0], k[1]); });
    return function(bron){ gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, bron); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
  };
  var doek = document.createElement('canvas'); doek.width = doek.height = 880; doek.setAttribute('aria-hidden', 'true');
  var teken = null; try { teken = schilder(doek); } catch (e) {}
  if (!teken) { metFilm(); return; }

  /* ---------- het podium opbouwen ---------- */
  var KRUIS = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg>';
  var SCHAAR = '<g class="sa"><path d="M10,-7 L-112,-3 Q-120,2 -112,5 L10,9 Z" fill="#E8ECF6" stroke="#0E1D4A" stroke-width="5" stroke-linejoin="round"/><path d="M4,0 L52,22" stroke="#0E1D4A" stroke-width="19" stroke-linecap="round"/><path d="M4,0 L52,22" stroke="#F07D1A" stroke-width="10" stroke-linecap="round"/><ellipse cx="78" cy="34" rx="30" ry="21" transform="rotate(24 78 34)" fill="none" stroke="#0E1D4A" stroke-width="20"/><ellipse cx="78" cy="34" rx="30" ry="21" transform="rotate(24 78 34)" fill="none" stroke="#F07D1A" stroke-width="11"/></g>'
    + '<g class="sb"><path d="M10,7 L-112,3 Q-120,-2 -112,-5 L10,-9 Z" fill="#FAF6EE" stroke="#0E1D4A" stroke-width="5" stroke-linejoin="round"/><path d="M4,0 L52,-22" stroke="#0E1D4A" stroke-width="19" stroke-linecap="round"/><path d="M4,0 L52,-22" stroke="#FF9636" stroke-width="10" stroke-linecap="round"/><ellipse cx="78" cy="-34" rx="30" ry="21" transform="rotate(-24 78 -34)" fill="none" stroke="#0E1D4A" stroke-width="20"/><ellipse cx="78" cy="-34" rx="30" ry="21" transform="rotate(-24 78 -34)" fill="none" stroke="#FF9636" stroke-width="11"/></g><circle r="6" fill="#0E1D4A"/>';
  var BLAD = 'M-17,16 C-24,90 -50,190 -56,262 L0,322 L56,262 C50,190 24,90 17,16 Z', KNOOP = 'M-30,-24 Q0,-34 30,-24 L19,24 Q0,31 -19,24 Z';
  var LAP = function(d){ return '<path d="' + d + '" fill="#FAF6EE" stroke="#FAF6EE" stroke-width="15" stroke-linejoin="round"/><path d="' + d + '" fill="url(#gastStreep)" stroke="#0E1D4A" stroke-width="6" stroke-linejoin="round"/>'; };
  var STICKER = function(naam, x, y, hoek, kleur, wie, maat){
    return '<g class="prop p-' + naam + '" transform="translate(' + x + ',' + y + ')"><g><g transform="rotate(' + hoek + ')"><rect x="-122" y="-80" width="244" height="160" rx="18" fill="#FAF6EE" stroke="#0E1D4A" stroke-width="6"/><path d="M-119,-30 V-62 Q-119,-77 -104,-77 H104 Q119,-77 119,-62 V-30 Z" fill="' + kleur + '"/><text y="-44" font-size="25" style="fill:' + (kleur === '#F07D1A' ? '#0E1D4A' : '#FAF6EE') + '">Hallo, ik ben</text><text class="pen" y="46" font-size="' + maat + '">' + wie + '</text></g></g></g>';
  };
  var UUR = ''; for (var u = 0; u < 12; u++) UUR += '<rect x="-3.5" y="-88" width="7" height="' + (u % 3 ? 11 : 19) + '" rx="3" fill="#0E1D4A" transform="rotate(' + u * 30 + ')"/>';

  podium.innerHTML =
    '<div class="gast-vak achter"><svg class="gast-achter" viewBox="0 0 880 880" aria-hidden="true" focusable="false">'
    +   '<g class="prop p-bord" transform="translate(694,178)"><g><path class="touw" d="M-86,-420 V-60 M86,-420 V-60" stroke="#F7D77A" stroke-width="6"/><rect x="-128" y="-70" width="256" height="146" rx="16" fill="#FAF6EE" stroke="#F07D1A" stroke-width="9"/><text class="kop" y="-14" font-size="46">Bavaria</text><text class="kop" y="33" font-size="46">Bierhal</text><text y="61" font-size="18">Stadhuisplein Eindhoven</text></g></g>'
    +   STICKER('joost', 190, 226, -8, '#F07D1A', 'Joost?', 84)
    +   '<g class="prop p-datum" transform="translate(712,196)"><g><g transform="rotate(5)"><rect x="-104" y="-104" width="208" height="222" rx="18" fill="#FAF6EE" stroke="#0E1D4A" stroke-width="6"/><path d="M-101,-48 V-86 Q-101,-101 -86,-101 H86 Q101,-101 101,-86 V-48 Z" fill="#F07D1A"/><path d="M-56,-118 V-86 M56,-118 V-86" stroke="#0E1D4A" stroke-width="11" stroke-linecap="round"/><text y="-60" font-size="29">donderdag</text><text class="kop" y="62" font-size="122">4</text><text y="98" font-size="27">februari 2027</text></g></g></g>'
    +   STICKER('collega', 184, 246, -9, '#3B66CF', 'collega', 74) + STICKER('klant', 706, 206, 8, '#F07D1A', 'klant', 80)
    +   '<g class="prop p-net" transform="translate(200,236)"><g><g transform="rotate(-5) scale(.92)"><rect x="-140" y="-80" width="280" height="160" rx="6" fill="#fff" stroke="#0E1D4A" stroke-width="4"/><rect x="-116" y="-56" width="34" height="34" rx="4" fill="#A9B6DC"/><path d="M-66,-46 H20 M-66,-32 H-10 M-116,50 H60" stroke="#C9D1E8" stroke-width="7" stroke-linecap="round"/><text x="0" y="20" font-size="40" style="font-weight:600;fill:#5B6587">netwerken</text><path class="streep" d="M-118,16 Q-20,-6 118,8" fill="none" stroke="#F07D1A" stroke-width="13" stroke-linecap="round"/></g></g></g>'
    +   '<g class="prop p-klok" transform="translate(708,196)"><g><circle r="110" fill="#FAF6EE" stroke="#F07D1A" stroke-width="13"/>' + UUR + '<g class="uur"><rect x="-7" y="-52" width="14" height="60" rx="7" fill="#0E1D4A"/></g><g class="min"><rect x="-4.5" y="-80" width="9" height="88" rx="4.5" fill="#F07D1A"/></g><circle r="10" fill="#0E1D4A"/></g></g>'
    +   '<g class="prop p-bon" transform="translate(186,40)"><g><path d="M-122,-400 V262 l20,14 20,-14 20,14 20,-14 20,14 22,-14 22,14 20,-14 20,14 20,-14 20,14 20,-14 V-400 Z" fill="#fff" stroke="#0E1D4A" stroke-width="4" stroke-linejoin="round"/><text y="66" font-size="29">Na 21.00 uur</text><path d="M-98,88 H98 M-98,188 H98" stroke="#0E1D4A" stroke-width="3" stroke-dasharray="7 7"/><text y="126" font-size="25" style="font-weight:700">drankjes voor</text><text y="160" font-size="25" style="font-weight:700">eigen rekening</text><g class="stempel"><rect x="-108" y="196" width="216" height="52" rx="8" fill="#fff" stroke="#B3261E" stroke-width="5"/><text class="pen" y="233" font-size="36" style="fill:#B3261E">ook de gastheer</text></g></g></g>'
    +   '<g class="prop p-elf" transform="translate(700,206)"><g><g transform="rotate(6)"><circle r="126" fill="#F07D1A" stroke="#0E1D4A" stroke-width="7"/><circle r="107" fill="#FF9636" stroke="#FAF6EE" stroke-width="6"/><text class="kop" y="18" font-size="56">\u20ac 111,-</text><text y="52" font-size="23">van elke tafel</text></g></g></g>'
    +   '<g class="prop p-naam" transform="translate(180,226)"><g><image href="/img/veurpruuve-medaille.svg" x="-128" y="-128" width="256" height="256"/></g></g>'
    + '</svg><p class="gast-doel" aria-hidden="true"><span class="hand">naar</span>{{DOEL}}</p></div>'
    + '<div class="gast-klip v"><svg class="gast-volk" aria-hidden="true" focusable="false"></svg></div>'
    + '<div class="gast-vak joel"><div class="gast-joel"><img src="/gastheer/joel-wacht.webp" width="880" height="880" alt="Joël Borelli zit te wachten, met zijn hand voor zijn mond"></div></div>'
    + '<div class="gast-klip b" aria-hidden="true"><div class="gast-bier"><div class="vocht"></div><div class="schuim"></div></div></div>'
    + '<div class="gast-pullen" aria-hidden="true">' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function(n){ return '<svg viewBox="-4 0 170 156" style="--i:' + n + '"' + (n === 10 ? ' class="elfde"' : '') + '><use href="#p27-pul" width="170" height="156"/></svg>'; }).join('') + '</div>'
    + '<div class="gast-vak voor"><svg class="gast-voor" viewBox="0 0 880 880" aria-hidden="true" focusable="false">'
    +   '<defs><pattern id="gastStreep" width="52" height="52" patternUnits="userSpaceOnUse" patternTransform="rotate(-36)"><rect width="52" height="52" fill="#F07D1A"/><rect y="24" width="52" height="28" fill="#16307A"/><rect y="21" width="52" height="4" fill="#FAF6EE"/><rect y="50" width="52" height="4" fill="#FAF6EE"/></pattern><clipPath id="gastBoven"><polygon/></clipPath><clipPath id="gastOnder"><polygon/></clipPath></defs>'
    +   '<g class="gast-das om"><g class="hangt"><g class="onder"><g clip-path="url(#gastOnder)">' + LAP(BLAD) + '</g></g><g class="boven"><g clip-path="url(#gastBoven)">' + LAP(BLAD) + LAP(KNOOP) + '</g></g><path class="lijn" d="M-92,0 H92" stroke="#FAF6EE" stroke-width="6" stroke-dasharray="15 11" stroke-linecap="round"/></g></g>'
    +   '<g class="gast-schaar schaar"><g class="duw">' + SCHAAR + '</g></g>'
    + '</svg></div>'
    + '<div class="gast-vak tikvak"><div class="gast-tik"></div></div>'
    + '<div class="gast-verder" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></div>';

  // de lucht ligt achter het hele blok, dus ook achter de tekst op een telefoon
  var lucht = document.createElement('div'); lucht.className = 'gast-lucht'; lucht.setAttribute('aria-hidden', 'true');
  lucht.innerHTML = '<div class="gast-gloed"></div><div class="gast-stralen"></div><div class="gast-krijt"></div><div class="gast-vlaggen"></div>'; gast.insertBefore(lucht, gast.firstChild);
  var bier = zoek('.gast-bier .vocht');
  for (var n = 0; n < 22; n++) { var bel = document.createElement('i'), m = 5 + (n * 7) % 13; bel.className = 'bel'; bel.style.cssText = 'left:' + (n * 37 % 100) + '%;width:' + m + 'px;height:' + m + 'px;animation-delay:-' + (n * .13 % .9).toFixed(2) + 's'; bier.appendChild(bel); }

  var vak = zoek('.gast-joel'), das = zoek('.gast-das'), schaar = zoek('.gast-schaar'), lijn = zoek('.gast-das .lijn'), tik = zoek('.gast-tik'), volk = zoek('.gast-volk');
  var bedien = zoek('.gast-bedien'), pauzeKnop = zoek('.gast-pauze'), geluidKnop = zoek('.gast-geluid'), spoel = zoek('.gast-spoel'), uitleg = zoek('.gast-kl');
  vak.appendChild(doek); doe.hidden = false; podium.hidden = false;
  gast.classList.add('leeft', 'wacht');

  /* ---------- alle volk: feestgangers met een hoofddeksel, over de hele breedte ---------- */
  var HOED = [
    '<path d="M-24,-20 L0,-92 L24,-20 Q0,-10 -24,-20 Z" fill="#F07D1A"/><circle cy="-94" r="9" fill="#FAF6EE"/><circle cx="-4" cy="-40" r="5" fill="#FAF6EE"/><circle cx="8" cy="-30" r="5" fill="#FAF6EE"/><circle cx="1" cy="-60" r="4" fill="#FAF6EE"/>',
    '<path d="M-31,-18 L-36,-62 L-16,-42 L0,-70 L16,-42 L36,-62 L31,-18 Q0,-8 -31,-18 Z" fill="#F7D77A"/><circle cy="-30" r="5" fill="#B3261E"/>',
    '<path d="M-52,-14 Q-34,-60 0,-62 Q34,-60 52,-14 Q0,-34 -52,-14 Z" fill="#16307A" stroke="#F7D77A" stroke-width="5"/><path d="M18,-54 Q34,-104 62,-96 Q46,-74 30,-48 Z" fill="#F07D1A"/><path d="M8,-58 Q14,-108 40,-112 Q32,-80 22,-54 Z" fill="#FAF6EE"/>',
    '<g fill="#F07D1A"><circle cx="-30" cy="-4" r="18"/><circle cx="30" cy="-4" r="18"/><circle cx="-24" cy="-24" r="18"/><circle cx="24" cy="-24" r="18"/><circle cy="-32" r="19"/></g><rect x="-15" y="-74" width="30" height="28" rx="4" fill="#3B66CF"/><rect x="-24" y="-50" width="48" height="8" rx="4" fill="#3B66CF"/>',
    '<path d="M-62,-16 Q0,-40 62,-16 Q40,-28 26,-28 Q22,-64 0,-54 Q-22,-64 -26,-28 Q-40,-28 -62,-16 Z" fill="#C99A5B"/><path d="M-27,-31 Q0,-40 27,-31" stroke="#8A6534" stroke-width="6" fill="none"/>',
    '<path d="M-31,-14 Q-32,-52 0,-52 Q32,-52 31,-14 Q0,-24 -31,-14 Z" fill="#C9CFE2"/><path d="M-28,-30 Q-62,-34 -56,-78 Q-44,-52 -22,-44 Z M28,-30 Q62,-34 56,-78 Q44,-52 22,-44 Z" fill="#FAF6EE"/>',
    '<path d="M-33,-10 Q-34,-46 0,-48 Q34,-46 33,-10 Q0,-22 -33,-10 Z" fill="#B3261E"/><path d="M-36,-10 Q-60,-6 -58,2 Q-34,-6 -20,-14 Z" fill="#B3261E"/><circle cy="-50" r="6" fill="#FAF6EE"/>',
    '<svg x="-44" y="-94" width="88" height="80" viewBox="0 0 170 156"><use href="#p27-pul" width="170" height="156"/></svg>'];
  var STROP = '<g class="strop"><g class="o"><path d="M-7,50 L-16,104 L0,120 L16,104 L7,50 Z" fill="#F07D1A" stroke="#0E1D4A" stroke-width="3.5"/><path d="M-12,82 L13,70 M-15,102 L15,88" stroke="#FAF6EE" stroke-width="5"/></g><g class="b"><path d="M-12,34 H12 L7,51 H-7 Z" fill="#F07D1A" stroke="#0E1D4A" stroke-width="3.5"/></g></g>';
  var HUID = ['#F3CBA5', '#E9B78C', '#C98F62', '#F6D5B5', '#9C6844', '#EFC29A'], KIEL = ['#3B66CF', '#FAF6EE', '#2A50B4', '#F07D1A', '#5B82DE', '#16307A'];
  var MOND = ['<path d="M-13,9 Q0,27 13,9 Z" fill="#7C1B22"/><path d="M-10,10 H10 L8,14 H-8 Z" fill="#fff"/>', '<path d="M-11,11 Q0,21 11,11" fill="none" stroke="#7C1B22" stroke-width="3.6" stroke-linecap="round"/>', '<ellipse cy="14" rx="7.5" ry="8.5" fill="#7C1B22"/>'];
  var breedte = 0;
  // een feestganger: hoofd, gezicht, kiel, hoofddeksel, soms een zakdoek om zijn nek of een pul in de lucht
  var ganger = function(k, r){
    var huid = HUID[(k * 5 + r) % HUID.length], kiel = KIEL[(k * 5 + r * 2) % KIEL.length], pul = k % 3 === 1;
    return '<path d="M-64,230 V84 Q-62,46 -24,38 H24 Q62,46 64,84 V230 Z" fill="' + kiel + '" stroke="#0E1D4A" stroke-width="4"/>'
      + (pul ? '<path d="M50,80 Q92,70 80,8" fill="none" stroke="#0E1D4A" stroke-width="34" stroke-linecap="round"/><path d="M50,80 Q92,70 80,8" fill="none" stroke="' + kiel + '" stroke-width="26" stroke-linecap="round"/><circle cx="80" cy="0" r="14" fill="' + huid + '" stroke="#0E1D4A" stroke-width="4"/><svg x="50" y="-62" width="76" height="70" viewBox="0 0 170 156"><use href="#p27-pul" width="170" height="156"/></svg>' : '')
      + '<rect x="-12" y="20" width="24" height="26" fill="' + huid + '"/>'
      + (k % 4 === 2 ? '<path d="M-28,34 Q0,52 28,34 L20,54 Q0,66 -20,54 Z" fill="#B3261E" stroke="#0E1D4A" stroke-width="3.5"/><circle cx="-10" cy="50" r="2.6" fill="#fff"/><circle cx="2" cy="54" r="2.6" fill="#fff"/><circle cx="13" cy="48" r="2.6" fill="#fff"/>' : '')
      + '<circle cx="-32" cy="2" r="8" fill="' + huid + '"/><circle cx="32" cy="2" r="8" fill="' + huid + '"/><circle r="33" fill="' + huid + '" stroke="#0E1D4A" stroke-width="4"/><circle cx="-11" cy="-3" r="3.8" fill="#0E1D4A"/><circle cx="11" cy="-3" r="3.8" fill="#0E1D4A"/><circle cx="-20" cy="8" r="5" fill="#E8705F" opacity=".45"/><circle cx="20" cy="8" r="5" fill="#E8705F" opacity=".45"/>' + MOND[/C98F62|9C6844/.test(huid) ? k % 2 : (k * 2 + r) % 3]
      + '<g transform="scale(1.12)">' + HOED[(k * 3 + r * 5) % HOED.length] + '</g>' + (r ? STROP : '');
  };
  var vulVolk = function(){
    var w = podium.offsetWidth, h = volk.clientHeight || podium.offsetHeight * .4; if (!w || Math.abs(w - breedte) < 8) return; breedte = w;
    var s = h / 232, stap = 122 * s, t = '', k = 0;
    [[.84, .98, .5], [1, .60, 0]].forEach(function(rij, r){
      t += '<g' + (r ? '' : ' opacity=".5"') + '>';
      for (var x = stap * (rij[2] + .08); x < w + stap * .5; x += stap, k++) {
        var z = s * rij[0] * (1 + ((k * 37) % 9 - 4) / 70), y = h - rij[1] * 132 * s + ((k * 53) % 7 - 3) * 2 * s;
        t += '<g transform="translate(' + x.toFixed(1) + ',' + y.toFixed(1) + ') scale(' + z.toFixed(3) + ')"><g class="m' + (k % 2 ? ' t' : '') + '" style="--i:' + (k % 9) + '">' + ganger(k, r) + '</g></g>';
      }
      t += '</g>';
    });
    volk.innerHTML = t;
  };

  /* ---------- de das: waar hij hangt en waar hij doorgaat ---------- */
  var RUST = [432, 480, 1.13], KNIP = 172, knipY = KNIP, plek = RUST;
  var zetKnip = function(y){
    knipY = Math.max(56, Math.min(250, y));
    var tand = ''; for (var x = -90, i = 0; x <= 90; x += 12, i++) tand += x + ',' + (knipY + (i % 2 ? 7 : -7)) + ' ';
    zoek('#gastBoven polygon').setAttribute('points', '-90,-80 90,-80 ' + tand.trim().split(' ').reverse().join(' '));
    zoek('#gastOnder polygon').setAttribute('points', tand + '90,420 -90,420');
    lijn.setAttribute('transform', 'translate(0,' + knipY + ')'); zetPlek(plek);
  };
  var zetPlek = function(p){
    plek = p; das.setAttribute('transform', 'translate(' + p[0].toFixed(1) + ',' + p[1].toFixed(1) + ') scale(' + p[2] + ')');
    schaar.setAttribute('transform', 'translate(' + (p[0] + 104 * p[2]).toFixed(1) + ',' + (p[1] + knipY * p[2]).toFixed(1) + ')');
  };
  zetKnip(KNIP);

  /* ---------- de twee filmpjes ---------- */
  var maakFilm = function(bron, lus){
    var v = document.createElement('video'); v.className = 'gast-bron'; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1;
    v.preload = lus ? 'auto' : 'metadata'; v.loop = lus; if (lus) { v.muted = true; v.defaultMuted = true; v.setAttribute('muted', ''); }
    v.src = bron; podium.appendChild(v); return v;
  };
  var BRON = window.gastBronnen || { wacht: '/gastheer/joel-wacht.mp4', praat: '/gastheer/joel.mp4' };
  var wacht = null, praat = null, bronNu = null, vers = false;
  var luister = function(v){
    // tekenen zodra er echt een nieuw beeld is
    if (v.requestVideoFrameCallback) { var op = function(){ if (v === bronNu) vers = true; v.requestVideoFrameCallback(op); }; v.requestVideoFrameCallback(op); }
  };

  /* ---------- standen: wacht, knipt, speelt, pauze, klaar ---------- */
  var stand = 'wacht', inBeeld = false, mee = null, loopt = false, laatste = -1, zinNu = -1, knipKlok, oudT = -1;
  var zetKlassen = function(t){
    var aan = {}; AANWIJZINGEN.forEach(function(a){ if (t >= a[0] && t < a[1]) aan[a[2]] = 1; });
    var slot = gast.classList.contains('c-slot');
    AANWIJZINGEN.forEach(function(a){ gast.classList.toggle(a[2], !!aan[a[2]]); });
    if (!slot && aan['c-slot'] && inBeeld) knoppenInBeeld();
  };
  var zetZin = function(t){
    var i = -1; for (var k = 0; k < ZINNEN.length; k++) if (t >= ZINNEN[k][0][1] - .06) i = k;
    if (i !== zinNu) {
      zinNu = i; zeg.classList.toggle('lang', i >= 0 && ZINNEN[i].reduce(function(n, w){ return n + w[0].length + 1; }, 0) > 29); zeg.innerHTML = i < 0 ? '' : ZINNEN[i].map(function(w){ return '<span class="' + (STERK.test(w[0]) ? 'sterk' : /^netwerken/.test(w[0]) ? 'net' : '') + '">' + w[0] + '</span>'; }).join(' ');
      if (mee) mee.ballon.textContent = i < 0 ? '' : ZINNEN[i].map(function(w){ return w[0]; }).join(' ');
    }
    if (i >= 0) ZINNEN[i].forEach(function(w, k){ if (t >= w[1] - .05) zeg.children[k].classList.add('nu'); });
  };
  var zetDas = function(t){
    if (t < 1.7) return;                                             // de geknipte das is nog aan het vallen
    var om = t >= DAS0 + .1 && t < 28.9;
    if (om) { var i = Math.max(0, Math.min(DAS.length - 1.001, (t - DAS0) * 10)), a = DAS[Math.floor(i)], b = DAS[Math.floor(i) + 1] || a, f = i % 1; zetPlek([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2]]); }
    var had = das.classList.contains('om');
    if (om && (!had || t < oudT)) { das.classList.remove('door'); das.classList.add('om', 'valtom'); knipY !== KNIP && zetKnip(KNIP); }
    if (om) das.classList.toggle('door', t >= 27.94); else if (had) das.classList.remove('om', 'door', 'valtom');
  };
  var maat = function(t){
    var stil = STIL.some(function(s){ return t > s[0] && t < s[1]; }), f = (t - EIND) / TEL;
    gast.style.setProperty('--hup', stil ? 0 : Math.abs(Math.sin(Math.PI * f)).toFixed(3)); gast.style.setProperty('--hap', stil ? 0 : Math.abs(Math.cos(Math.PI * f)).toFixed(3));
  };
  var beeldje = function(){
    loopt = false;
    var zichtbaar = inBeeld || (mee && mee.er);
    if (!zichtbaar && stand !== 'speelt') return;
    if (bronNu && bronNu.readyState >= 2 && (vers || !bronNu.requestVideoFrameCallback)) {
      vers = false;
      try { teken(bronNu); vak.classList.add('draait'); } catch (e) { gewoon(); return; }
    }
    if (stand === 'speelt') {
      var t = praat.currentTime; if (t !== laatste) { laatste = t; zetKlassen(t); zetZin(t); zetDas(t); maat(t); spoel.value = t; spoel.style.setProperty('--w', (t / +spoel.max * 100).toFixed(2) + '%'); oudT = t; }
    }
    draai();
  };
  var draai = function(){ if (!loopt) { loopt = true; requestAnimationFrame(beeldje); } };
  // gaat er iets mis, dan komt het gewone filmpje ervoor in de plaats
  var gewoon = function(speel){
    stand = 'gewoon'; [wacht, praat].forEach(function(v){ if (v) { v.pause(); v.removeAttribute('src'); } });
    gast.classList.remove('leeft', 'wacht', 'knipt', 'aan', 'pauze'); AANWIJZINGEN.forEach(function(a){ gast.classList.remove(a[2]); }); podium.hidden = true; lucht.remove(); metFilm();
    if (speel) { var p = film.play(); if (p) p.catch(function(){}); }
  };
  doek.addEventListener('webglcontextlost', function(e){ e.preventDefault(); if (stand !== 'gewoon') gewoon(stand === 'speelt'); });

  var toonBediening = function(){ pauzeKnop.classList.toggle('om', stand !== 'speelt'); pauzeKnop.setAttribute('aria-label', stand === 'speelt' ? 'Zet hem even stil' : 'Laat hem verder praten'); gast.classList.toggle('pauze', stand === 'pauze'); };
  var geluidStand = function(){ geluidKnop.classList.toggle('om', praat.muted); geluidKnop.setAttribute('aria-label', praat.muted ? 'Zet het geluid aan' : 'Zet het geluid uit'); };

  var naarBoven = function(){
    // zorg dat je hem helemaal ziet: het blok past net onder de menubalk
    var r = gast.getBoundingClientRect(), kop = 76, hoog = podium.offsetHeight + (innerWidth < 900 ? zoek('.gast-tekst').offsetHeight + doe.offsetHeight : 92);
    if (r.top < kop - 6 || r.top + hoog > innerHeight) scrollTo({ top: Math.max(0, pageYOffset + r.top - Math.max(kop, (innerHeight - hoog) / 2 + kop / 2)), behavior: 'smooth' });
  };
  var knip = function(){
    if (stand !== 'wacht') return;
    stand = 'knipt'; gast.classList.remove('opdas'); gast.classList.add('knipt'); das.classList.add('straks'); naarBoven(); vulVolk();
    if (!praat) { praat = maakFilm(BRON.praat, false); luister(praat); koppel(); }
    praat.preload = 'auto'; if (praat.currentTime > .05) praat.currentTime = 0;
    var p = praat.play();
    if (p) p.catch(function(e){ if (e && e.name === 'NotAllowedError' && !praat.muted) { praat.muted = true; geluidStand(); praat.play().catch(function(){ gewoon(true); }); } else if (!e || e.name !== 'AbortError') gewoon(true); });
    knipKlok = setTimeout(function(){ uitleg.textContent = 'Even geduld, de schaar is een beetje bot.'; }, 1600);
  };
  // het filmpje loopt: nu gaat de das er echt af
  var door = function(){
    clearTimeout(knipKlok); stand = 'speelt'; laatste = -1; zinNu = -1; oudT = -1; bronNu = praat; if (!praat.requestVideoFrameCallback) vers = true; if (wacht) wacht.pause();
    gast.classList.remove('wacht', 'knipt'); gast.classList.add('aan'); das.classList.remove('straks'); das.classList.add('om', 'door');
    if (window.vpConfetti) window.vpConfetti(das, 40);
    try { if (navigator.vibrate) navigator.vibrate(18); } catch (e) {}
    toonBediening(); geluidStand(); if (document.activeElement === start) pauzeKnop.focus({ preventScroll: true }); draai();
  };
  var klaar = function(){
    stand = 'klaar'; zetKlassen(EIND); toonBediening();           // ook als het beeld haperde, staat het slot er nu
    if (mee) weg(true); if (inBeeld) knoppenInBeeld();
    if (wacht) { bronNu = wacht; if (inBeeld) speelWacht(); }
  };
  var koppel = function(){
    praat.addEventListener('playing', function(){ if (stand === 'knipt') door(); else if (stand === 'pauze') { stand = 'speelt'; toonBediening(); draai(); } });
    praat.addEventListener('ended', klaar);
    praat.addEventListener('error', function(){ if (stand === 'knipt' || stand === 'speelt') gewoon(true); });
    praat.addEventListener('timeupdate', function(){ if (stand === 'speelt' && !gast.classList.contains('naamgeweest') && praat.currentTime > 43.2) { gast.classList.add('naamgeweest'); if (window.vpConfetti) window.vpConfetti(mee && mee.er ? mee.el : zoek('.gast-pullen'), 130); } });
  };
  var pauzeer = function(){ if (stand !== 'speelt') return; stand = 'pauze'; praat.pause(); toonBediening(); };
  var verder = function(){ if (stand !== 'pauze') return; bronNu = praat; praat.play().catch(function(){}); };
  var opnieuw = function(){
    // de das gaat weer om, en dan meteen weer eraf
    AANWIJZINGEN.forEach(function(a){ gast.classList.remove(a[2]); }); gast.classList.remove('aan', 'naamgeweest', 'pauze'); gast.classList.add('wacht');
    zeg.innerHTML = ''; praat.pause(); praat.currentTime = 0; stand = 'wacht'; das.classList.remove('door', 'om'); zetPlek(RUST); zetKnip(KNIP); void doek.offsetWidth; das.classList.add('om', 'valtom');
    if (wacht) { bronNu = wacht; speelWacht(); } draai(); setTimeout(knip, 620);
  };

  /* ---------- knoppen en vingers ---------- */
  var start = zoek('.gast-start');
  start.addEventListener('click', knip);
  pauzeKnop.addEventListener('click', function(){ if (stand === 'speelt') pauzeer(); else verder(); });
  geluidKnop.addEventListener('click', function(){ praat.muted = !praat.muted; geluidStand(); });
  spoel.addEventListener('input', function(){ praat.currentTime = +spoel.value; laatste = -1; if (stand === 'pauze') { var t = +spoel.value; zetKlassen(t); zetZin(t); zetDas(t); spoel.style.setProperty('--w', (t / +spoel.max * 100).toFixed(2) + '%'); oudT = t; } });
  zoek('.gast-nogeens').addEventListener('click', opnieuw);
  var punt = function(e){ var r = tik.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 880, (e.clientY - r.top) / r.height * 880]; };
  var opDas = function(p){ var y = (p[1] - RUST[1]) / RUST[2]; return Math.abs(p[0] - RUST[0]) < 95 && y > 40 && y < 330 ? y : null; };
  var laadVast = function(){ if (!praat && stand === 'wacht') { praat = maakFilm(BRON.praat, false); luister(praat); koppel(); } if (praat) praat.preload = 'auto'; };
  [start, tik].forEach(function(el){ el.addEventListener('pointerenter', laadVast); el.addEventListener('pointerdown', laadVast); });
  // met de muis volgt de schaar je hand over de das; op een telefoon veeg of tik je
  var vanX = null;
  tik.addEventListener('pointermove', function(e){ if (stand !== 'wacht') return; var y = opDas(punt(e)); if (e.pointerType === 'mouse') { gast.classList.toggle('opdas', y !== null); zetKnip(y === null ? KNIP : y); } });
  tik.addEventListener('pointerleave', function(){ if (stand === 'wacht') { gast.classList.remove('opdas'); zetKnip(KNIP); } });
  tik.addEventListener('pointerdown', function(e){ vanX = punt(e)[0]; });
  tik.addEventListener('pointerup', function(e){
    if (stand !== 'wacht' || vanX === null) return; var p = punt(e), y = (p[1] - RUST[1]) / RUST[2];
    if ((vanX - RUST[0]) * (p[0] - RUST[0]) < 0 && Math.abs(vanX - p[0]) > 60) { if (y > 40 && y < 330) zetKnip(y); knip(); }
  });
  tik.addEventListener('click', function(e){
    if (stand === 'wacht') { var y = opDas(punt(e)); if (y !== null) zetKnip(y); knip(); }
    else if (stand === 'speelt') pauzeer(); else if (stand === 'pauze') verder();
  });

  /* ---------- meelopen: scrol je weg terwijl hij praat, dan gaat hij klein mee ---------- */
  var maakMee = function(){
    var el = document.createElement('div'); el.className = 'gast-mee'; el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'De gastheer praat verder');
    el.innerHTML = '<div class="rond"></div><div class="plek"></div><p class="ballon" aria-hidden="true"></p><button type="button" class="terug" aria-label="Terug naar de gastheer"></button><button type="button" class="dicht" aria-label="Zet hem stil">' + KRUIS + '</button>';
    document.body.appendChild(el);
    mee = { el: el, plek: el.querySelector('.plek'), ballon: el.querySelector('.ballon'), er: false };
    el.querySelector('.terug').addEventListener('click', function(){ gast.scrollIntoView({ behavior: 'smooth', block: innerWidth < 900 ? 'start' : 'center' }); });
    el.querySelector('.dicht').addEventListener('click', function(){ pauzeer(); weg(); });
  };
  var komMee = function(){ if (!mee) maakMee(); if (mee.er) return; mee.er = true; mee.plek.appendChild(doek); mee.ballon.textContent = zinNu < 0 ? '' : ZINNEN[zinNu].map(function(w){ return w[0]; }).join(' '); void mee.el.offsetWidth; mee.el.classList.add('er'); draai(); };
  var weg = function(rustigAan){ if (!mee || !mee.er) return; mee.er = false; mee.el.classList.remove('er'); setTimeout(function(){ if (!mee.er) vak.appendChild(doek); }, rustigAan && !inBeeld ? 450 : 0); };

  /* ---------- in beeld of niet ---------- */
  var speelWacht = function(){ if (!wacht) return; var p = wacht.play(); if (p) p.catch(function(){ /* energiebesparing: dan blijft de foto staan */ }); };
  new IntersectionObserver(function(items){
    inBeeld = items[items.length - 1].intersectionRatio > .12;
    if (stand === 'gewoon') return;
    if (inBeeld) {
      vulVolk();
      if (!wacht) { wacht = maakFilm(BRON.wacht, true); luister(wacht); bronNu = bronNu || wacht; }
      if (stand === 'wacht' || stand === 'knipt' || stand === 'klaar') speelWacht();
      weg(); draai();
    } else {
      if (wacht) wacht.pause();
      if (stand === 'speelt') komMee();
    }
  }, { threshold: [0, .12, .3] }).observe(podium);
  // bij het bestellen loopt hij niet in de weg
  var shop = document.getElementById('shop');
  if (shop) new IntersectionObserver(function(items){ if (items[0].isIntersecting && mee && mee.er) { pauzeer(); weg(true); } }, { threshold: .15 }).observe(shop);
  document.addEventListener('visibilitychange', function(){ if (document.hidden) pauzeer(); });
  addEventListener('resize', function(){ breedte = 0; vulVolk(); });
})();

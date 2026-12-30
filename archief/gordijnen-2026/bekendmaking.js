/* De bekendmaking van de gastheer, op dinsdag 15 december 2026 om 11.11 uur. Voor alle pagina's.
   Tot dat moment staat in de pagina's de tekst van voor de bekendmaking. Op het moment zelf wisselt de tekst
   op elke plek met data-na="..." naar de tekst hieronder, ook bij wie op dat moment al op de pagina zit.
   De naam staat bewust alleen hier en in programma-2027/blok.js, niet in de pagina's zelf: zo staat hij voor
   het moment nergens in beeld en ook niet in wat zoekmachines van de pagina lezen.
   Het tijdstip hoort gelijk te zijn aan OPEN in programma-2027/blok.js. Oefenen kan met ?generale=1 achter het adres. */
(function(){
  'use strict';
  var OPEN = new Date('2026-12-15T11:11:00+01:00').getTime();
  var GASTHEER = 'Zanger Hans x Jo\u00ebl Borelli';
  var NA = {
    kort: GASTHEER + ' is jullie gastheer. <a href="#gordijn">De gordijnen zijn open</a>',
    gordijn: '<span class="hand">Jullie gastheer</span>De gordijnen zijn open. ' + GASTHEER + ' praat en zingt de avond aan elkaar. Welke artiesten er nog meer komen, maken we later bekend.',
    trapt: GASTHEER + ' trapt af.',
    podium: GASTHEER + ' is de gastheer. Hij praat en zingt de avond aan elkaar. Welke artiesten er nog meer komen, maken we later bekend.',
    regel: '<b>De gastheer.</b> ' + GASTHEER + ' praat en zingt de avond aan elkaar. Welke artiesten er nog meer komen, maken we later bekend.'
  };
  var generale = /[?&]generale=(\d+)/.exec(location.search);
  if (generale) OPEN = Date.now() + (+generale[1] > 1 ? +generale[1] * 1000 : -1);
  function wissel(){
    document.documentElement.classList.add('onthuld');
    document.querySelectorAll('[data-na]').forEach(function(el){ var tekst = NA[el.getAttribute('data-na')]; if (tekst) el.innerHTML = tekst; });
  }
  var rest = OPEN - Date.now();
  if (rest <= 0) wissel(); else if (rest < 2e9) setTimeout(wissel, rest + 30);
})();


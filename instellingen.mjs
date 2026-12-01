// Instellingen die op veel plekken in de site terugkomen.
// Pas je hier iets aan, dan vult de bouwstap (bouw.mjs) het bij de volgende uitrol overal in.

export const INSTELLINGEN = {
  // De naam van het goede doel, opgegeven door de Federatie Eindhovens Carnaval op 25 november 2026.
  // Het is de missie van de federatie en de naam in hun aanvraag bij het Cultuurfonds. De hoofdregel
  // "Wij pruuve veur, heel Lampegat viert mee" is onze eigen slogan en blijft zoals hij is.
  // In de pagina's staat op elke plek {{DOEL}}; daar komt deze naam te staan.
  DOEL: 'Lampegat voor Iedereen',

  // Losse tickets. Bij de start verkopen we alleen tafels. In januari 2027 beslissen we of er losse tickets komen.
  // Zet dit op true en de kaart "Losse tickets" staat weer tussen de andere kaarten op de homepage.
  // In de pagina's staat de kaart tussen de regels ALS:LOSSE_TICKETS en EINDE:LOSSE_TICKETS.
  LOSSE_TICKETS: false,

  // De bedrijven die al een tafel hebben, voor de strook "Deze bedrijven pruuven al veur" bij Bestellen.
  // Zet een bedrijf er alleen in als het daar toestemming voor heeft gegeven.
  // Per bedrijf: de naam, en zo mogelijk een logo in /img/bedrijven/ (liefst een svg of een png met een doorzichtige achtergrond).
  //   { naam: 'Bedrijf B.V.', logo: '/img/bedrijven/bedrijf.svg' },
  // Zonder logo komt de naam er als tekst te staan. Zolang de lijst leeg is, staat de strook nergens op de site.
  // Oefenen kan met ?voorbeeld=1 achter het adres: dan staat de strook er met lege vakken.
  BEDRIJVEN: [
  ],
};

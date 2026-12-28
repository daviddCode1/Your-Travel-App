/* Page text in English, Spanish, French and German. window.TY = { lang, S, t, setLang, apply, names, synonyms } */
(function () {
'use strict';
const KEY = 'travel-year-lang';
const NAMES = { en: 'English', es: 'Español', fr: 'Français', de: 'Deutsch' };
const ENGLISH = { en: 'English', es: 'Spanish', fr: 'French', de: 'German' };
const NB = String.fromCharCode(160);
const one = (n, a, b) => n === 1 ? a : b;

const S = {
en: {
  title: 'Your Travel Year: your trips as a 60-second globe video',
  desc: 'Turn the places you went into a 60-second travel video on a spinning 3D globe, ready to post.',
  h1: 'Your year of travel as a [60-second] globe video',
  sub: 'Add the places you went and how you got there. The globe flies you through every trip, ready to post as a Reel or TikTok.',
  loading: 'Loading the globe…', aPreview: 'Video preview', aCanvas: 'Animated travel video preview', aScrub: 'Position in the video',
  play: 'Play', pause: 'Pause', save: 'Save video', aLang: 'Language', dark: 'Dark mode', light: 'Light mode',
  setup1: 'Trips from ', setup2: ' in ', setup3: ', with distances in ', setup4: '.',
  aHome: 'Home city', aYear: 'Year', aUnit: 'Distance unit', optMi: 'miles', optKm: 'kilometres',
  storyLab: 'Or tell Claude where you went',
  storyPh: 'In March I flew to Lisbon, took the train to Porto and flew home. In July we drove to Paris and back…',
  storyGo: 'Add these trips', passes: 'Add boarding pass photos',
  passMsg: 'Claude reads the route and date from each photo on your own account. The photos are not kept.',
  tripsH: 'Your trips', exA: 'These are example trips. Edit them, or ', exBtn: 'clear them and start your own', exB: '.',
  addTrip: 'Add a trip', clearAll: 'Clear all', showEx: 'Show the example', undoA: 'Trips cleared. ', undoBtn: 'Undo',
  credits: 'Earth imagery: NASA Blue Marble and Natural Earth. City data: GeoNames, CC BY 4.0. Flags: Twemoji, CC BY 4.0.',
  modes: { fly: 'Plane', drive: 'Car', train: 'Train', ferry: 'Ferry' },
  months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  mon: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  when: (m, y) => m + ' ' + y,
  home: 'home', homeShort: 'Home', trip: 'Trip', newTrip: 'New trip',
  unitLong: { mi: 'miles', km: 'kilometres' },
  legExact: 'The distance you entered. Tap to change it.',
  legFly: 'Shortest flight path between the two places. Tap to enter your own.',
  legEst: { drive: 'Estimated road distance. Tap to enter the exact distance.', train: 'Estimated rail distance. Tap to enter the exact distance.', ferry: 'Estimated ferry distance. Tap to enter the exact distance.' },
  needHome: 'Choose your home city to start.', needTrip: 'Add a trip with at least one stop to see it play.',
  lenLong: s => 'This many stops runs ' + s + ' seconds, even at the fastest pace. Remove a few stops to get under a minute.',
  lenFast: s => s + ' seconds long, sped up a little to fit in a minute.', len: s => s + ' seconds long.',
  recLeft: t => 'Recording… ' + t + ' left',
  noRec: 'This browser can’t record the video. Try Chrome or Safari on a computer.', noRec2: 'This browser can’t record the video.',
  recEmpty: 'The recording came out empty. Try again.', recConfirm: 'Recorded. Confirm the save when asked.',
  saveCancel: 'Save cancelled.', saveNoHost: 'This app can’t save files. Open the page in a browser to save the video.', saveFail: 'Couldn’t save the video here.',
  recPlaying: 'It plays through once while it records. Keep this page open and on screen.',
  saved: n => 'Saved as ' + n + '.', savedWebm: 'Instagram needs an MP4, so for Reels save it again in Chrome or Safari.', savedMp4: 'Add music in Instagram or TikTok when you post it.',
  findClaude: q => 'Find ' + q + ' with Claude', lookingUp: 'Looking it up…', claudeNoPlace: 'Claude couldn’t find that place', lookupDown: 'Lookup isn’t available right now',
  searching: 'Searching…', noMatch: 'No match. Try the nearest town or city.',
  stay: 'Stay', stayTitle: 'Doesn’t come home', distHint: 'Leave it empty to use the estimate.', distAria: u => 'Exact distance in ' + u,
  titlePh: 'e.g. Summer in Spain', labName: 'Trip name', labMonth: 'Month', labWhen: 'Date shown in the video',
  howStop: n => 'How you got to stop ' + n, placePh: 'City or place', stopAria: n => 'Stop ' + n, rmStop: 'Remove stop', rmStopAria: n => 'Remove stop ' + n,
  notePh: 'Shown when you arrive, e.g. 🎂 Sam’s birthday', noteAria: n => 'Note for stop ' + n, note: 'Note', stopover: 'Stopover', stopoverTitle: 'Only changing planes here',
  addStop: 'Add a stop', howHome: 'How you got home', backA: 'Back to ', backB: ' by', rmTrip: 'Remove this trip',
  addStopHint: 'Add a stop to see this trip', needHomeFirst: 'Choose your home city first',
  storyShort: 'Write a sentence or two about where you went first.', reading: 'Reading your trips…',
  added: n => 'Added ' + n + one(n, ' trip', ' trips') + '. Check them below.',
  noneFound: 'No trips found in that. Name the places and how you travelled.',
  readingPasses: n => 'Reading ' + n + one(n, ' boarding pass…', ' boarding passes…'),
  addedPasses: n => 'Added ' + n + one(n, ' trip', ' trips') + ' from your boarding passes. Check them below.',
  onlyFirst: m => ' Only the first ' + m + ' photos were read. Add the rest in another go.',
  noFlights: 'No flights could be read from those photos. Try clearer photos.',
  failAllowed: 'Claude isn’t allowed on this page, so add your trips by hand below.',
  failBusy: 'Claude is busy or you’ve hit a usage limit. Try again in a little while.',
  failImage: 'Those photos couldn’t be read. Use JPEG or PNG photos.',
  failParse: 'Claude couldn’t turn that into trips. Try naming the places and how you travelled.',
  failGeneric: 'That didn’t work. Try again.',
  webglFail: 'This browser can’t draw the 3D globe. Try a recent version of Chrome, Safari or Firefox.',
  globeFail: 'The globe couldn’t load. Reload the page to try again.',
  ex: {
    titles: ['Iceland road trip', 'Japan by rail', 'Scottish Highlands', 'Greek islands', 'Paris weekend', 'Italy road trip', 'New York', 'Cape Town'],
    whens: ['Late February 2026', 'Early April 2026', 'May 2026', 'June 2026', 'July 2026', 'August 2026', 'Late October 2026', 'December 2026'],
    notes: { black: 'Black sand beach', cherry: '🌸 Cherry blossom', storr: '⛰️ Old Man of Storr', sunset: '🌅 Sunset in Oia', halloween: '🎃 Halloween parade' },
    places: { London: 'London', Reykjavik: 'Reykjavík', Tokyo: 'Tokyo', Kyoto: 'Kyoto', Athens: 'Athens', Santorini: 'Santorini', Paris: 'Paris', Rome: 'Rome', Florence: 'Florence', Venice: 'Venice', Edinburgh: 'Edinburgh', Skye: 'Isle of Skye', NewYork: 'New York', Dubai: 'Dubai', CapeTown: 'Cape Town' },
  },
},
es: {
  title: 'Your Travel Year: tus viajes en un video de 60 segundos sobre el globo',
  desc: 'Convierte los lugares que visitaste en un video de viaje de 60 segundos sobre un globo 3D que gira, listo para publicar.',
  h1: 'Tu año de viajes en un video de [60 segundos] sobre el globo',
  sub: 'Agrega los lugares que visitaste y cómo llegaste. El globo te lleva por cada viaje, listo para publicar como Reel o TikTok.',
  loading: 'Cargando el globo…', aPreview: 'Vista previa del video', aCanvas: 'Vista previa animada del video de viaje', aScrub: 'Posición en el video',
  play: 'Reproducir', pause: 'Pausa', save: 'Guardar video', aLang: 'Idioma', dark: 'Modo oscuro', light: 'Modo claro',
  setup1: 'Viajes desde ', setup2: ' en ', setup3: ', con distancias en ', setup4: '.',
  aHome: 'Ciudad de origen', aYear: 'Año', aUnit: 'Unidad de distancia', optMi: 'millas', optKm: 'kilómetros',
  storyLab: 'O cuéntale a Claude adónde fuiste',
  storyPh: 'En marzo volé a Lisboa, tomé el tren a Oporto y volví en avión. En julio fuimos en auto a París y regresamos…',
  storyGo: 'Agregar estos viajes', passes: 'Agregar fotos de tarjetas de embarque',
  passMsg: 'Claude lee la ruta y la fecha de cada foto con tu propia cuenta. Las fotos no se guardan.',
  tripsH: 'Tus viajes', exA: 'Estos son viajes de ejemplo. Edítalos o ', exBtn: 'bórralos y empieza los tuyos', exB: '.',
  addTrip: 'Agregar un viaje', clearAll: 'Borrar todo', showEx: 'Ver el ejemplo', undoA: 'Viajes borrados. ', undoBtn: 'Deshacer',
  credits: 'Imágenes de la Tierra: NASA Blue Marble y Natural Earth. Datos de ciudades: GeoNames, CC BY 4.0. Banderas: Twemoji, CC BY 4.0.',
  modes: { fly: 'Avión', drive: 'Auto', train: 'Tren', ferry: 'Ferry' },
  months: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'],
  mon: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'],
  when: (m, y) => m + ' de ' + y,
  home: 'casa', homeShort: 'Casa', trip: 'Viaje', newTrip: 'Nuevo viaje',
  unitLong: { mi: 'millas', km: 'kilómetros' },
  legExact: 'La distancia que ingresaste. Toca para cambiarla.',
  legFly: 'Ruta de vuelo más corta entre los dos lugares. Toca para ingresar la tuya.',
  legEst: { drive: 'Distancia estimada por carretera. Toca para ingresar la distancia exacta.', train: 'Distancia estimada en tren. Toca para ingresar la distancia exacta.', ferry: 'Distancia estimada en ferry. Toca para ingresar la distancia exacta.' },
  needHome: 'Elige tu ciudad de origen para empezar.', needTrip: 'Agrega un viaje con al menos una parada para verlo.',
  lenLong: s => 'Con tantas paradas dura ' + s + ' segundos, incluso al ritmo más rápido. Quita algunas paradas para que dure menos de un minuto.',
  lenFast: s => 'Dura ' + s + ' segundos, un poco acelerado para que quepa en un minuto.', len: s => 'Dura ' + s + ' segundos.',
  recLeft: t => 'Grabando… faltan ' + t,
  noRec: 'Este navegador no puede grabar el video. Prueba con Chrome o Safari en una computadora.', noRec2: 'Este navegador no puede grabar el video.',
  recEmpty: 'La grabación salió vacía. Inténtalo de nuevo.', recConfirm: 'Grabado. Confirma el guardado cuando te lo pida.',
  saveCancel: 'Guardado cancelado.', saveNoHost: 'Esta app no puede guardar archivos. Abre la página en un navegador para guardar el video.', saveFail: 'No se pudo guardar el video aquí.',
  recPlaying: 'Se reproduce una vez mientras se graba. Mantén esta página abierta y en pantalla.',
  saved: n => 'Guardado como ' + n + '.', savedWebm: 'Instagram necesita un MP4, así que para Reels vuelve a guardarlo en Chrome o Safari.', savedMp4: 'Agrega música en Instagram o TikTok al publicarlo.',
  findClaude: q => 'Buscar ' + q + ' con Claude', lookingUp: 'Buscando…', claudeNoPlace: 'Claude no encontró ese lugar', lookupDown: 'La búsqueda no está disponible ahora',
  searching: 'Buscando…', noMatch: 'Sin resultados. Prueba con el pueblo o la ciudad más cercana.',
  stay: 'Quedarse', stayTitle: 'No regresa a casa', distHint: 'Déjalo vacío para usar la estimación.', distAria: u => 'Distancia exacta en ' + u,
  titlePh: 'p. ej. Verano en España', labName: 'Nombre del viaje', labMonth: 'Mes', labWhen: 'Fecha que se muestra en el video',
  howStop: n => 'Cómo llegaste a la parada ' + n, placePh: 'Ciudad o lugar', stopAria: n => 'Parada ' + n, rmStop: 'Quitar parada', rmStopAria: n => 'Quitar parada ' + n,
  notePh: 'Se muestra al llegar, p. ej. 🎂 Cumpleaños de Sam', noteAria: n => 'Nota de la parada ' + n, note: 'Nota', stopover: 'Escala', stopoverTitle: 'Solo cambias de avión aquí',
  addStop: 'Agregar una parada', howHome: 'Cómo volviste a casa', backA: 'De vuelta a ', backB: ' en', rmTrip: 'Quitar este viaje',
  addStopHint: 'Agrega una parada para ver este viaje', needHomeFirst: 'Primero elige tu ciudad de origen',
  storyShort: 'Primero escribe una o dos frases sobre adónde fuiste.', reading: 'Leyendo tus viajes…',
  added: n => one(n, 'Se agregó 1 viaje. Revísalo abajo.', 'Se agregaron ' + n + ' viajes. Revísalos abajo.'),
  noneFound: 'No se encontraron viajes. Nombra los lugares y cómo viajaste.',
  readingPasses: n => 'Leyendo ' + n + one(n, ' tarjeta de embarque…', ' tarjetas de embarque…'),
  addedPasses: n => one(n, 'Se agregó 1 viaje', 'Se agregaron ' + n + ' viajes') + ' de tus tarjetas de embarque. ' + one(n, 'Revísalo abajo.', 'Revísalos abajo.'),
  onlyFirst: m => ' Solo se leyeron las primeras ' + m + ' fotos. Agrega el resto en otra tanda.',
  noFlights: 'No se pudo leer ningún vuelo en esas fotos. Prueba con fotos más nítidas.',
  failAllowed: 'Claude no está permitido en esta página, así que agrega tus viajes a mano abajo.',
  failBusy: 'Claude está ocupado o alcanzaste un límite de uso. Inténtalo de nuevo en un rato.',
  failImage: 'No se pudieron leer esas fotos. Usa fotos JPEG o PNG.',
  failParse: 'Claude no pudo convertir eso en viajes. Intenta nombrar los lugares y cómo viajaste.',
  failGeneric: 'Eso no funcionó. Inténtalo de nuevo.',
  webglFail: 'Este navegador no puede dibujar el globo 3D. Prueba con una versión reciente de Chrome, Safari o Firefox.',
  globeFail: 'No se pudo cargar el globo. Recarga la página para intentarlo de nuevo.',
  ex: {
    titles: ['Islandia por carretera', 'Japón en tren', 'Tierras Altas de Escocia', 'Islas griegas', 'Fin de semana en París', 'Italia por carretera', 'Nueva York', 'Ciudad del Cabo'],
    whens: ['Finales de febrero de 2026', 'Principios de abril de 2026', 'Mayo de 2026', 'Junio de 2026', 'Julio de 2026', 'Agosto de 2026', 'Finales de octubre de 2026', 'Diciembre de 2026'],
    notes: { black: 'Playa de arena negra', cherry: '🌸 Flor de cerezo', storr: '⛰️ Old Man of Storr', sunset: '🌅 Atardecer en Oia', halloween: '🎃 Desfile de Halloween' },
    places: { London: 'Londres', Reykjavik: 'Reikiavik', Tokyo: 'Tokio', Kyoto: 'Kioto', Athens: 'Atenas', Santorini: 'Santorini', Paris: 'París', Rome: 'Roma', Florence: 'Florencia', Venice: 'Venecia', Edinburgh: 'Edimburgo', Skye: 'Isla de Skye', NewYork: 'Nueva York', Dubai: 'Dubái', CapeTown: 'Ciudad del Cabo' },
  },
},
fr: {
  title: 'Your Travel Year' + NB + ': vos voyages en une vidéo de 60 secondes sur le globe',
  desc: 'Transformez les lieux visités en une vidéo de voyage de 60 secondes sur un globe 3D qui tourne, prête à publier.',
  h1: 'Votre année de voyages en une vidéo de [60 secondes] sur le globe',
  sub: 'Ajoutez les lieux visités et vos moyens de transport. Le globe retrace chaque voyage, prêt à publier en Reel ou sur TikTok.',
  loading: 'Chargement du globe…', aPreview: 'Aperçu de la vidéo', aCanvas: 'Aperçu animé de la vidéo de voyage', aScrub: 'Position dans la vidéo',
  play: 'Lecture', pause: 'Pause', save: 'Enregistrer la vidéo', aLang: 'Langue', dark: 'Mode sombre', light: 'Mode clair',
  setup1: 'Voyages au départ de ', setup2: ' en ', setup3: ', distances en ', setup4: '.',
  aHome: 'Ville de départ', aYear: 'Année', aUnit: 'Unité de distance', optMi: 'miles', optKm: 'kilomètres',
  storyLab: 'Ou décrivez vos voyages à Claude',
  storyPh: 'En mars, j’ai pris l’avion pour Lisbonne, le train jusqu’à Porto, puis l’avion du retour. En juillet, aller-retour en voiture à Paris…',
  storyGo: 'Ajouter ces voyages', passes: 'Ajouter des photos de cartes d’embarquement',
  passMsg: 'Claude lit le trajet et la date de chaque photo avec votre propre compte. Les photos ne sont pas conservées.',
  tripsH: 'Vos voyages', exA: 'Ce sont des voyages d’exemple. Modifiez-les ou ', exBtn: 'effacez-les pour créer les vôtres', exB: '.',
  addTrip: 'Ajouter un voyage', clearAll: 'Tout effacer', showEx: 'Voir l’exemple', undoA: 'Voyages effacés. ', undoBtn: 'Annuler',
  credits: 'Images de la Terre' + NB + ': NASA Blue Marble et Natural Earth. Données des villes' + NB + ': GeoNames, CC BY 4.0. Drapeaux' + NB + ': Twemoji, CC BY 4.0.',
  modes: { fly: 'Avion', drive: 'Voiture', train: 'Train', ferry: 'Ferry' },
  months: ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'],
  mon: ['Janv', 'Févr', 'Mars', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sept', 'Oct', 'Nov', 'Déc'],
  when: (m, y) => m + ' ' + y,
  home: 'domicile', homeShort: 'Retour', trip: 'Voyage', newTrip: 'Nouveau voyage',
  unitLong: { mi: 'miles', km: 'kilomètres' },
  legExact: 'La distance que vous avez saisie. Touchez pour la modifier.',
  legFly: 'Trajet aérien le plus court entre les deux lieux. Touchez pour saisir le vôtre.',
  legEst: { drive: 'Distance routière estimée. Touchez pour saisir la distance exacte.', train: 'Distance ferroviaire estimée. Touchez pour saisir la distance exacte.', ferry: 'Distance estimée en ferry. Touchez pour saisir la distance exacte.' },
  needHome: 'Choisissez votre ville de départ pour commencer.', needTrip: 'Ajoutez un voyage avec au moins une étape pour le voir.',
  lenLong: s => 'Avec autant d’étapes, la vidéo dure ' + s + ' secondes, même au rythme le plus rapide. Retirez quelques étapes pour passer sous la minute.',
  lenFast: s => 'Durée' + NB + ': ' + s + ' secondes, un peu accélérée pour tenir en une minute.', len: s => 'Durée' + NB + ': ' + s + ' secondes.',
  recLeft: t => 'Enregistrement… encore ' + t,
  noRec: 'Ce navigateur ne peut pas enregistrer la vidéo. Essayez Chrome ou Safari sur un ordinateur.', noRec2: 'Ce navigateur ne peut pas enregistrer la vidéo.',
  recEmpty: 'L’enregistrement est vide. Réessayez.', recConfirm: 'Vidéo prête. Confirmez l’enregistrement quand on vous le demande.',
  saveCancel: 'Enregistrement annulé.', saveNoHost: 'Cette app ne peut pas enregistrer de fichiers. Ouvrez la page dans un navigateur pour enregistrer la vidéo.', saveFail: 'Impossible d’enregistrer la vidéo ici.',
  recPlaying: 'La vidéo est lue une fois pendant l’enregistrement. Gardez cette page ouverte et à l’écran.',
  saved: n => 'Enregistrée sous ' + n + '.', savedWebm: 'Instagram demande un MP4' + NB + ': pour les Reels, enregistrez-la à nouveau dans Chrome ou Safari.', savedMp4: 'Ajoutez de la musique dans Instagram ou TikTok au moment de publier.',
  findClaude: q => 'Trouver ' + q + ' avec Claude', lookingUp: 'Recherche…', claudeNoPlace: 'Claude n’a pas trouvé ce lieu', lookupDown: 'La recherche n’est pas disponible pour le moment',
  searching: 'Recherche…', noMatch: 'Aucun résultat. Essayez la ville la plus proche.',
  stay: 'Sur place', stayTitle: 'Pas de retour au domicile', distHint: 'Laissez vide pour utiliser l’estimation.', distAria: u => 'Distance exacte en ' + u,
  titlePh: 'ex. Été en Espagne', labName: 'Nom du voyage', labMonth: 'Mois', labWhen: 'Date affichée dans la vidéo',
  howStop: n => 'Moyen de transport vers l’étape ' + n, placePh: 'Ville ou lieu', stopAria: n => 'Étape ' + n, rmStop: 'Retirer l’étape', rmStopAria: n => 'Retirer l’étape ' + n,
  notePh: 'Affiché à l’arrivée, ex. 🎂 Anniversaire de Sam', noteAria: n => 'Note pour l’étape ' + n, note: 'Note', stopover: 'Escale', stopoverTitle: 'Simple changement d’avion ici',
  addStop: 'Ajouter une étape', howHome: 'Moyen de transport du retour', backA: 'Retour à ', backB: ' en', rmTrip: 'Supprimer ce voyage',
  addStopHint: 'Ajoutez une étape pour voir ce voyage', needHomeFirst: 'Choisissez d’abord votre ville de départ',
  storyShort: 'Écrivez d’abord une phrase ou deux sur vos voyages.', reading: 'Lecture de vos voyages…',
  added: n => one(n, '1 voyage ajouté. Vérifiez-le ci-dessous.', n + ' voyages ajoutés. Vérifiez-les ci-dessous.'),
  noneFound: 'Aucun voyage trouvé. Nommez les lieux et vos moyens de transport.',
  readingPasses: n => 'Lecture de ' + n + one(n, ' carte d’embarquement…', ' cartes d’embarquement…'),
  addedPasses: n => one(n, '1 voyage ajouté', n + ' voyages ajoutés') + ' depuis vos cartes d’embarquement. ' + one(n, 'Vérifiez-le ci-dessous.', 'Vérifiez-les ci-dessous.'),
  onlyFirst: m => ' Seules les ' + m + ' premières photos ont été lues. Ajoutez les autres dans un second temps.',
  noFlights: 'Aucun vol n’a pu être lu sur ces photos. Essayez des photos plus nettes.',
  failAllowed: 'Claude n’est pas autorisé sur cette page' + NB + ': ajoutez vos voyages à la main ci-dessous.',
  failBusy: 'Claude est occupé ou vous avez atteint une limite d’utilisation. Réessayez dans un moment.',
  failImage: 'Impossible de lire ces photos. Utilisez des photos JPEG ou PNG.',
  failParse: 'Claude n’a pas pu en tirer des voyages. Essayez de nommer les lieux et vos moyens de transport.',
  failGeneric: 'Cela n’a pas fonctionné. Réessayez.',
  webglFail: 'Ce navigateur ne peut pas afficher le globe 3D. Essayez une version récente de Chrome, Safari ou Firefox.',
  globeFail: 'Le globe n’a pas pu se charger. Rechargez la page pour réessayer.',
  ex: {
    titles: ['Road trip en Islande', 'Le Japon en train', 'Highlands écossaises', 'Îles grecques', 'Week-end à Paris', 'Road trip en Italie', 'New York', 'Le Cap'],
    whens: ['Fin février 2026', 'Début avril 2026', 'Mai 2026', 'Juin 2026', 'Juillet 2026', 'Août 2026', 'Fin octobre 2026', 'Décembre 2026'],
    notes: { black: 'Plage de sable noir', cherry: '🌸 Cerisiers en fleurs', storr: '⛰️ Old Man of Storr', sunset: '🌅 Coucher de soleil à Oia', halloween: '🎃 Parade d’Halloween' },
    places: { London: 'Londres', Reykjavik: 'Reykjavik', Tokyo: 'Tokyo', Kyoto: 'Kyoto', Athens: 'Athènes', Santorini: 'Santorin', Paris: 'Paris', Rome: 'Rome', Florence: 'Florence', Venice: 'Venise', Edinburgh: 'Édimbourg', Skye: 'Île de Skye', NewYork: 'New York', Dubai: 'Dubaï', CapeTown: 'Le Cap' },
  },
},
de: {
  title: 'Your Travel Year: deine Reisen als 60-Sekunden-Video auf dem Globus',
  desc: 'Mach aus den Orten, an denen du warst, ein 60-Sekunden-Reisevideo auf einem drehenden 3D-Globus – bereit zum Posten.',
  h1: 'Dein Reisejahr als [60-Sekunden-Video] auf dem Globus',
  sub: 'Füge die Orte hinzu, an denen du warst, und wie du hingekommen bist. Der Globus fliegt dich durch jede Reise – fertig zum Posten als Reel oder TikTok.',
  loading: 'Globus wird geladen…', aPreview: 'Videovorschau', aCanvas: 'Animierte Vorschau des Reisevideos', aScrub: 'Position im Video',
  play: 'Abspielen', pause: 'Pause', save: 'Video speichern', aLang: 'Sprache', dark: 'Dunkler Modus', light: 'Heller Modus',
  setup1: 'Reisen ab ', setup2: ' im' + NB + 'Jahr ', setup3: ', Entfernungen in ', setup4: '.',
  aHome: 'Heimatstadt', aYear: 'Jahr', aUnit: 'Entfernungseinheit', optMi: 'Meilen', optKm: 'Kilometern',
  storyLab: 'Oder erzähl Claude, wo du warst',
  storyPh: 'Im März bin ich nach Lissabon geflogen, mit dem Zug nach Porto gefahren und zurückgeflogen. Im Juli sind wir mit dem Auto nach Paris und zurück…',
  storyGo: 'Diese Reisen hinzufügen', passes: 'Fotos von Bordkarten hinzufügen',
  passMsg: 'Claude liest die Strecke und das Datum aus jedem Foto über dein eigenes Konto. Die Fotos werden nicht gespeichert.',
  tripsH: 'Deine Reisen', exA: 'Das sind Beispielreisen. Bearbeite sie oder ', exBtn: 'lösche sie und leg deine eigenen an', exB: '.',
  addTrip: 'Reise hinzufügen', clearAll: 'Alle löschen', showEx: 'Beispiel anzeigen', undoA: 'Reisen gelöscht. ', undoBtn: 'Rückgängig',
  credits: 'Erdbilder: NASA Blue Marble und Natural Earth. Städtedaten: GeoNames, CC BY 4.0. Flaggen: Twemoji, CC BY 4.0.',
  modes: { fly: 'Flugzeug', drive: 'Auto', train: 'Zug', ferry: 'Fähre' },
  months: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
  mon: ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'],
  when: (m, y) => m + ' ' + y,
  home: 'Zuhause', homeShort: 'Zuhause', trip: 'Reise', newTrip: 'Neue Reise',
  unitLong: { mi: 'Meilen', km: 'Kilometer' },
  legExact: 'Die Entfernung, die du eingegeben hast. Tippe, um sie zu ändern.',
  legFly: 'Kürzeste Flugstrecke zwischen den beiden Orten. Tippe, um deine eigene einzugeben.',
  legEst: { drive: 'Geschätzte Straßenentfernung. Tippe, um die genaue Entfernung einzugeben.', train: 'Geschätzte Bahnentfernung. Tippe, um die genaue Entfernung einzugeben.', ferry: 'Geschätzte Fährentfernung. Tippe, um die genaue Entfernung einzugeben.' },
  needHome: 'Wähle deine Heimatstadt, um zu starten.', needTrip: 'Füge eine Reise mit mindestens einem Stopp hinzu, um sie abzuspielen.',
  lenLong: s => 'Mit so vielen Stopps dauert das Video ' + s + ' Sekunden, selbst im schnellsten Tempo. Entferne ein paar Stopps, um unter einer Minute zu bleiben.',
  lenFast: s => s + ' Sekunden lang, etwas beschleunigt, damit es in eine Minute passt.', len: s => s + ' Sekunden lang.',
  recLeft: t => 'Aufnahme… noch ' + t,
  noRec: 'Dieser Browser kann das Video nicht aufnehmen. Versuch es mit Chrome oder Safari auf einem Computer.', noRec2: 'Dieser Browser kann das Video nicht aufnehmen.',
  recEmpty: 'Die Aufnahme ist leer. Versuch es noch einmal.', recConfirm: 'Aufgenommen. Bestätige das Speichern, wenn du gefragt wirst.',
  saveCancel: 'Speichern abgebrochen.', saveNoHost: 'Diese App kann keine Dateien speichern. Öffne die Seite in einem Browser, um das Video zu speichern.', saveFail: 'Das Video konnte hier nicht gespeichert werden.',
  recPlaying: 'Das Video läuft einmal durch, während es aufgenommen wird. Lass diese Seite geöffnet und im Vordergrund.',
  saved: n => 'Gespeichert als ' + n + '.', savedWebm: 'Instagram braucht ein MP4. Speichere es für Reels noch einmal in Chrome oder Safari.', savedMp4: 'Füge beim Posten in Instagram oder TikTok Musik hinzu.',
  findClaude: q => q + ' mit Claude suchen', lookingUp: 'Wird gesucht…', claudeNoPlace: 'Claude hat diesen Ort nicht gefunden', lookupDown: 'Die Suche ist gerade nicht verfügbar',
  searching: 'Suche läuft…', noMatch: 'Kein Treffer. Versuch es mit der nächstgelegenen Stadt.',
  stay: 'Bleiben', stayTitle: 'Keine Rückreise', distHint: 'Leer lassen, um die Schätzung zu verwenden.', distAria: u => 'Genaue Entfernung in ' + u,
  titlePh: 'z. B. Sommer in Spanien', labName: 'Name der Reise', labMonth: 'Monat', labWhen: 'Datum im Video',
  howStop: n => 'Wie du zu Stopp ' + n + ' gekommen bist', placePh: 'Stadt oder Ort', stopAria: n => 'Stopp ' + n, rmStop: 'Stopp entfernen', rmStopAria: n => 'Stopp ' + n + ' entfernen',
  notePh: 'Wird bei der Ankunft gezeigt, z. B. 🎂 Sams Geburtstag', noteAria: n => 'Notiz für Stopp ' + n, note: 'Notiz', stopover: 'Zwischenstopp', stopoverTitle: 'Hier nur umsteigen',
  addStop: 'Stopp hinzufügen', howHome: 'Wie du nach Hause gekommen bist', backA: 'Zurück nach ', backB: ' per', rmTrip: 'Diese Reise entfernen',
  addStopHint: 'Füge einen Stopp hinzu, um diese Reise zu sehen', needHomeFirst: 'Wähle zuerst deine Heimatstadt',
  storyShort: 'Schreib zuerst ein, zwei Sätze darüber, wo du warst.', reading: 'Deine Reisen werden gelesen…',
  added: n => one(n, '1 Reise hinzugefügt. Prüf sie unten.', n + ' Reisen hinzugefügt. Prüf sie unten.'),
  noneFound: 'Keine Reisen gefunden. Nenne die Orte und wie du gereist bist.',
  readingPasses: n => n + one(n, ' Bordkarte wird gelesen…', ' Bordkarten werden gelesen…'),
  addedPasses: n => one(n, '1 Reise', n + ' Reisen') + ' aus deinen Bordkarten hinzugefügt. Prüf sie unten.',
  onlyFirst: m => ' Nur die ersten ' + m + ' Fotos wurden gelesen. Füge den Rest in einem zweiten Durchgang hinzu.',
  noFlights: 'Aus diesen Fotos konnten keine Flüge gelesen werden. Versuch es mit schärferen Fotos.',
  failAllowed: 'Claude ist auf dieser Seite nicht erlaubt. Füge deine Reisen unten von Hand hinzu.',
  failBusy: 'Claude ist ausgelastet oder du hast ein Nutzungslimit erreicht. Versuch es gleich noch einmal.',
  failImage: 'Diese Fotos konnten nicht gelesen werden. Verwende JPEG- oder PNG-Fotos.',
  failParse: 'Claude konnte daraus keine Reisen machen. Nenne die Orte und wie du gereist bist.',
  failGeneric: 'Das hat nicht geklappt. Versuch es noch einmal.',
  webglFail: 'Dieser Browser kann den 3D-Globus nicht darstellen. Versuch es mit einer aktuellen Version von Chrome, Safari oder Firefox.',
  globeFail: 'Der Globus konnte nicht geladen werden. Lade die Seite neu, um es noch einmal zu versuchen.',
  ex: {
    titles: ['Roadtrip durch Island', 'Japan mit dem Zug', 'Schottische Highlands', 'Griechische Inseln', 'Wochenende in Paris', 'Roadtrip durch Italien', 'New York', 'Kapstadt'],
    whens: ['Ende Februar 2026', 'Anfang April 2026', 'Mai 2026', 'Juni 2026', 'Juli 2026', 'August 2026', 'Ende Oktober 2026', 'Dezember 2026'],
    notes: { black: 'Schwarzer Sandstrand', cherry: '🌸 Kirschblüte', storr: '⛰️ Old Man of Storr', sunset: '🌅 Sonnenuntergang in Oia', halloween: '🎃 Halloween-Parade' },
    places: { London: 'London', Reykjavik: 'Reykjavík', Tokyo: 'Tokio', Kyoto: 'Kyoto', Athens: 'Athen', Santorini: 'Santorini', Paris: 'Paris', Rome: 'Rom', Florence: 'Florenz', Venice: 'Venedig', Edinburgh: 'Edinburgh', Skye: 'Isle of Skye', NewYork: 'New York', Dubai: 'Dubai', CapeTown: 'Kapstadt' },
  },
},
};

/* names people type in Spanish, French or German, and the city they mean (as named in the city list) */
const SYN_TEXT = 'Londres=London/GB;Nueva York=New York City/US;Ciudad del Cabo,Le Cap,Kapstadt=Cape Town/ZA;Atenas,Athènes,Athen=Athens/GR;' +
  'Roma,Rom=Rome/IT;Florencia,Florenz=Florence/IT;Venecia,Venise,Venedig=Venice/IT;Milán,Mailand=Milan/IT;Nápoles,Naples,Neapel=Naples/IT;' +
  'Turín=Turin/IT;Génova,Gênes,Genua=Genoa/IT;Bolonia,Bologne=Bologna/IT;Edimburgo,Édimbourg=Edinburgh/GB;París=Paris/FR;Marsella=Marseille/FR;' +
  'Niza,Nizza=Nice/FR;Burdeos=Bordeaux/FR;Estrasburgo,Straßburg=Strasbourg/FR;Múnich,München=Munich/DE;Colonia,Köln=Cologne/DE;' +
  'Fráncfort,Francfort,Frankfurt am Main=Frankfurt/DE;Hamburgo,Hambourg=Hamburg/DE;Berlín=Berlin/DE;Núremberg,Nuremberg,Nürnberg=Nuremberg/DE;' +
  'Viena,Vienne,Wien=Vienna/AT;Salzburgo,Salzbourg=Salzburg/AT;Praga,Prague,Prag=Prague/CZ;Varsovia,Varsovie,Warschau,Warszawa=Warsaw/PL;' +
  'Cracovia,Cracovie,Krakau,Kraków=Krakow/PL;Lisboa,Lisbonne,Lissabon=Lisbon/PT;Oporto=Porto/PT;Sevilla,Séville=Seville/ES;Saragosse=Zaragoza/ES;' +
  'Barcelone=Barcelona/ES;Copenhague,Kopenhagen,København=Copenhagen/DK;Estocolmo=Stockholm/SE;Bruselas,Brüssel,Bruxelles=Brussels/BE;' +
  'Amberes,Anvers,Antwerpen=Antwerp/BE;Ginebra,Genève,Genf=Geneva/CH;Zúrich,Zürich=Zurich/CH;Lucerna,Luzern=Lucerne/CH;Basilea,Bâle=Basel/CH;' +
  'Ámsterdam=Amsterdam/NL;La Haya,La Haye,Den Haag=The Hague/NL;Dublín=Dublin/IE;Moscú,Moscou,Moskau=Moscow/RU;' +
  'Estambul=Istanbul/TR;El Cairo,Le Caire,Kairo=Cairo/EG;Marrakesch,Marrakesh=Marrakech/MA;Tokio=Tokyo/JP;Kioto=Kyoto/JP;' +
  'Pekín,Pékin,Peking=Beijing/CN;Shanghái,Schanghai=Shanghai/CN;Seúl,Séoul=Seoul/KR;Singapur,Singapour=Singapore/SG;' +
  'Nueva Delhi,Neu-Delhi=New Delhi/IN;Bombay=Mumbai/IN;Dubái,Dubaï=Dubai/AE;Abu Dabi=Abu Dhabi/AE;' +
  'Ciudad de México,Mexiko-Stadt=Mexico City/MX;Río de Janeiro=Rio de Janeiro/BR;Los Ángeles=Los Angeles/US;' +
  'Nueva Orleans,La Nouvelle-Orléans=New Orleans/US;Filadelfia,Philadelphie=Philadelphia/US;Belgrado,Belgrad=Belgrade/RS;' +
  'Bucarest,Bukarest=Bucharest/RO;Sofía=Sofia/BG;Luxemburgo=Luxembourg/LU;Mónaco=Monaco/MC;Reikiavik=Reykjavík/IS';
const SYN = [];
for (const part of SYN_TEXT.split(';')) {
  const [names, target] = part.split('='), [en, cc] = target.split('/');
  for (const local of names.split(',')) SYN.push({ local, en, cc });
}

let lang = 'en';
try {
  const q = (location.search.match(/[?&]lang=([a-z]{2})/) || [])[1];
  const saved = localStorage.getItem(KEY);
  if (q && S[q]) { lang = q; localStorage.setItem(KEY, q); } else if (saved && S[saved]) lang = saved;
} catch (e) {}

function apply() {
  const L = S[lang], root = document.documentElement;
  root.lang = lang;
  document.title = L.title;
  const md = document.querySelector('meta[name=description]'); if (md) md.content = L.desc;
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = L[e.dataset.t]; });
  document.querySelectorAll('[data-t-ph]').forEach(e => { e.placeholder = L[e.dataset.tPh]; });
  document.querySelectorAll('[data-t-aria]').forEach(e => { e.setAttribute('aria-label', L[e.dataset.tAria]); });
  document.querySelectorAll('[data-t-nw]').forEach(e => {
    const s = L[e.dataset.tNw], a = s.indexOf('['), b = s.indexOf(']');
    e.textContent = '';
    const nw = document.createElement('span'); nw.className = 'nw'; nw.textContent = s.slice(a + 1, b);
    e.append(s.slice(0, a), nw, s.slice(b + 1));
  });
  const sel = document.getElementById('lang'); if (sel) sel.value = lang;
}
function setLang(l, save) {
  if (!S[l]) return;
  lang = l; window.TY.lang = l;
  if (save) { try { localStorage.setItem(KEY, l); } catch (e) {} }
  apply();
}

window.TY = { lang, S, setLang, apply, names: NAMES, english: ENGLISH, synonyms: SYN, L: () => S[lang] };
apply();
})();

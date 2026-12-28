/* Words shared by the planner and the video maker's plans mode. window.PW */
(function () {
'use strict';
const Y = 2027;
const W = {
  en: { link: 'Plan your ' + Y + ' trips', bar: 'You’re editing your ' + Y + ' plans.', back: 'Back to the planner', recap: 'My trips video',
    video: { log: 'TRAVEL PLANS', mine: y => 'MY ' + y + ' PLANS', was: y => y + ', HERE I COME' } },
  es: { link: 'Planea tus viajes de ' + Y, bar: 'Estás editando tus planes de ' + Y + '.', back: 'Volver al planificador', recap: 'Video de mis viajes',
    video: { log: 'PLANES DE VIAJE', mine: y => 'MIS PLANES PARA ' + y, was: y => y + ', ALLÁ VOY' } },
  fr: { link: 'Planifiez vos voyages ' + Y, bar: 'Vous modifiez vos projets ' + Y + '.', back: 'Retour au planificateur', recap: 'Vidéo de mes voyages',
    video: { log: 'PROJETS DE VOYAGE', mine: y => 'MES PROJETS ' + y, was: y => y + ', J’ARRIVE' } },
  de: { link: 'Plane deine Reisen ' + Y, bar: 'Du bearbeitest deine Pläne für ' + Y + '.', back: 'Zurück zum Planer', recap: 'Video meiner Reisen',
    video: { log: 'REISEPLÄNE', mine: y => 'MEINE PLÄNE FÜR ' + y, was: y => y + ', ICH KOMME' } },
};
const L = () => W[(window.TY && window.TY.lang) || 'en'] || W.en;
function apply() { document.querySelectorAll('[data-pw]').forEach(e => { e.textContent = L()[e.dataset.pw]; }); }
/* plans videos open with plan words instead of the recap words */
function words(model) { if (model) model.w = Object.assign({}, model.w, L().video); return model; }
window.PW = { W, L, apply, words, year: Y };
apply();
})();

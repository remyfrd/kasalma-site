/* Kasalma — page d'invitation kasalma.com/r/<code>.
   GitHub Pages ne connaît pas les chemins dynamiques : toute adresse absente sert 404.html.
   Ce script, chargé par 404.html, remplace la page 404 par l'invitation quand l'adresse
   commence par /r/. Aucun appel réseau : le code est lu dans l'adresse, puis affiché
   avec textContent (jamais d'HTML injecté). */
(function () {
  'use strict';

  /* Liens des stores. Remplacer APP_STORE_URL par l'adresse de la fiche App Store
     (ex. https://apps.apple.com/fr/app/kasalma/id1234567890) une fois l'app publiée.
     Tant qu'un lien contient encore son nom de remplacement, son bouton n'est pas affiché. */
  var APP_STORE_URL = 'APP_STORE_URL';
  var PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.kasalma.app';

  var FORMAT_CODE = /^[A-Z0-9-]{6,40}$/;

  /* Renvoie null si l'adresse n'est pas une invitation, '' si c'est une invitation
     sans code valide, sinon le code en majuscules. */
  function lireInvitation(chemin) {
    var m = /^\/r(?:\/(.*))?$/i.exec(chemin || '');
    if (!m) return null;
    var brut = (m[1] || '').replace(/\/+$/, '');
    var code;
    try {
      code = decodeURIComponent(brut);
    } catch (e) {
      return '';
    }
    code = code.trim().toUpperCase();
    return FORMAT_CODE.test(code) ? code : '';
  }

  function lienStore(url) {
    return /_URL$/.test(url) ? '/' : url;
  }

  function annoncer(zone, message) {
    // Vider puis remplir : le lecteur d'écran annonce même un deuxième clic.
    zone.textContent = '';
    setTimeout(function () { zone.textContent = message; }, 50);
  }

  function copierSecours(element) {
    var selection = window.getSelection();
    var plage = document.createRange();
    plage.selectNodeContents(element);
    selection.removeAllRanges();
    selection.addRange(plage);
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    return ok;
  }

  function afficherInvitation(code) {
    var modele = document.getElementById('modele-invitation');
    var page = document.getElementById('page');
    if (!modele || !page) return;

    var invitation = modele.content.cloneNode(true);
    var avecCode = code !== '';

    invitation.querySelectorAll('[data-avec-code]').forEach(function (el) { el.hidden = !avecCode; });
    invitation.querySelectorAll('[data-sans-code]').forEach(function (el) { el.hidden = avecCode; });
    /* Un store sans adresse réelle : son bouton est retiré (jamais un lien qui ment). */
    [['ios', APP_STORE_URL], ['android', PLAY_STORE_URL]].forEach(function (store) {
      var lien = invitation.querySelector('[data-store="' + store[0] + '"]');
      var adresse = lienStore(store[1]);
      if (adresse === '/') lien.parentNode.remove();
      else lien.href = adresse;
    });

    if (avecCode) {
      var zoneCode = invitation.querySelector('[data-code]');
      var annonce = invitation.querySelector('[data-annonce]');
      zoneCode.textContent = code;
      invitation.querySelector('[data-ouvrir]').href = 'kasalma://r/' + encodeURIComponent(code);

      invitation.querySelector('[data-copier]').addEventListener('click', function () {
        var message = 'Code copié : tu peux le coller dans l\'app.';
        var echec = 'La copie n\'a pas marché : sélectionne le code pour le copier.';
        if (navigator.clipboard && window.isSecureContext) {
          navigator.clipboard.writeText(code).then(
            function () { annoncer(annonce, message); },
            function () { annoncer(annonce, copierSecours(zoneCode) ? message : echec); }
          );
        } else {
          annoncer(annonce, copierSecours(zoneCode) ? message : echec);
        }
      });
    }

    page.replaceWith(invitation);
    document.title = "Une tribu t'attend · Kasalma";
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { lireInvitation: lireInvitation };
    return;
  }

  var code = lireInvitation(location.pathname);
  if (code !== null) afficherInvitation(code);
})();

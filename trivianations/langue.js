/* L'adresse vergasta.ch/trivianations/ est en français. Qui y arrive de
   l'extérieur avec un appareil réglé dans une autre langue du jeu est mené à
   sa version (l'anglais, si le jeu ne parle pas la sienne) ; qui vient d'une page du site (le menu des langues, par exemple)
   reste où il a voulu aller. Les adresses sont celles des <link hreflang> de
   la page. Rien n'est gardé, rien n'est envoyé. */
(function () {
  'use strict';
  try {
    if (document.referrer && new URL(document.referrer).host === location.host) return;
  } catch (e) { return; }

  var versions = {};
  document.head.querySelectorAll('link[hreflang]').forEach(function (l) {
    versions[l.hreflang.toLowerCase()] = new URL(l.href).pathname;
  });

  function version(code) {
    code = code.toLowerCase();
    if (/^zh/.test(code)) return versions[/hant|tw|hk|mo/.test(code) ? 'zh-hant' : 'zh-hans'];
    var langue = code.split('-')[0];
    return versions[{ pt: 'pt-br', sr: 'sr-latn', 'in': 'id' }[langue] || langue];
  }

  var langues = navigator.languages || [navigator.language || ''];
  for (var i = 0; i < langues.length; i++) {
    var chemin = version(langues[i]);
    if (chemin) {
      if (chemin !== versions.fr) location.replace(chemin + location.hash);
      return;
    }
  }
  location.replace(versions.en + location.hash);
})();

/* Trivia Nations, bientôt disponible : le globe du jeu saute quand la carte
   entre dans le champ, et une gerbe de confettis aux couleurs des sept
   catégories part de lui, comme à la fin d'un duel gagné. Ensuite il
   sautille de temps en temps, et un clic sur lui relance la gerbe.

   Aucune requête, aucun stockage. En mouvement réduit, rien ne bouge.
   Sans JavaScript, la carte est la même, immobile. */
(function () {
  "use strict";

  var bloc = document.querySelector(".sortie-tn");
  if (!bloc) return;
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var carte = bloc.querySelector(".sortie-tn-carte");
  var globe = bloc.querySelector(".sortie-tn-globe");
  var toile = bloc.querySelector(".sortie-tn-confettis");
  if (!carte || !globe || !toile || !toile.getContext) return;
  var ctx = toile.getContext("2d");

  // Les couleurs des catégories (lib/src/theme/palette.dart) et le jaune signal.
  var COULEURS = ["#a985ff", "#3f95ff", "#f08a3c", "#ff5c9d", "#36cfe0", "#a3d93b", "#7f86ff", "#ffd21f"];

  // Un générateur à graine : la même gerbe à chaque visite.
  var etat = 20261221;
  function hasard() {
    etat = (etat * 1664525 + 1013904223) >>> 0;
    return etat / 4294967296;
  }

  var parts = [];
  var raf = 0;
  var dernier = 0;
  var echelle = 1;

  function mesurer() {
    var r = toile.getBoundingClientRect();
    echelle = window.devicePixelRatio || 1;
    toile.width = Math.round(r.width * echelle);
    toile.height = Math.round(r.height * echelle);
  }

  function gerbe() {
    mesurer();
    var t = toile.getBoundingClientRect();
    var g = globe.getBoundingClientRect();
    var x = g.left + g.width / 2 - t.left;
    var y = g.top + g.height * 0.45 - t.top;
    for (var i = 0; i < 70; i++) {
      var angle = -Math.PI / 2 + (hasard() - 0.5) * Math.PI * 1.3;
      var vitesse = 260 + hasard() * 420;
      parts.push({
        x: x, y: y,
        vx: Math.cos(angle) * vitesse,
        vy: Math.sin(angle) * vitesse,
        taille: 7 + hasard() * 7,
        rot: hasard() * Math.PI,
        vrot: (hasard() - 0.5) * 12,
        couleur: COULEURS[Math.floor(hasard() * COULEURS.length)],
        vie: 0,
        duree: 1.6 + hasard() * 0.9
      });
    }
    if (!raf) { dernier = 0; raf = requestAnimationFrame(cadre); }
  }

  function cadre(maintenant) {
    var dt = dernier ? Math.min((maintenant - dernier) / 1000, 0.05) : 0.016;
    dernier = maintenant;
    ctx.setTransform(echelle, 0, 0, echelle, 0, 0);
    ctx.clearRect(0, 0, toile.width, toile.height);
    var restent = [];
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      p.vie += dt;
      if (p.vie > p.duree) continue;
      p.vy += 900 * dt;
      p.vx *= 1 - 1.2 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
      var fin = Math.max(0, Math.min(1, (p.duree - p.vie) / 0.4));
      ctx.save();
      ctx.globalAlpha = fin;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.couleur;
      ctx.strokeStyle = "#131417";
      ctx.lineWidth = 2;
      var s = p.taille;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(-s / 2, -s / 2, s, s, 2.5);
      else ctx.rect(-s / 2, -s / 2, s, s);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      restent.push(p);
    }
    parts = restent;
    if (parts.length) raf = requestAnimationFrame(cadre);
    else { raf = 0; ctx.clearRect(0, 0, toile.width, toile.height); }
  }

  function sauter() {
    globe.classList.remove("saute");
    void globe.offsetWidth;
    globe.classList.add("saute");
  }

  var minuterie = 0;
  function prochainSaut() {
    clearTimeout(minuterie);
    minuterie = setTimeout(function () {
      sauter();
      prochainSaut();
    }, 4500 + hasard() * 2500);
  }

  globe.addEventListener("click", function () {
    sauter();
    gerbe();
    prochainSaut();
  });

  var entre = false;
  function entrer() {
    if (entre) return;
    entre = true;
    sauter();
    setTimeout(gerbe, 180);
    prochainSaut();
  }

  if (!window.IntersectionObserver) { entrer(); return; }
  new IntersectionObserver(function (entrees, obs) {
    for (var i = 0; i < entrees.length; i++) {
      if (entrees[i].isIntersecting) { entrer(); obs.disconnect(); }
    }
  }, { threshold: 0.5 }).observe(carte);

  window.addEventListener("resize", function () { if (!raf) mesurer(); });
})();

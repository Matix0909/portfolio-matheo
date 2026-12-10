/* Protection anti-« clickjacking » : un autre site ne peut pas afficher ces pages dans un cadre.
   (GitHub Pages ne permet pas d'envoyer l'en-tête frame-ancestors, donc on le fait ici.)
   Le portfolio lui-même (même adresse) a toujours le droit d'afficher ses jeux dans la page Projets. */
(function () {
  'use strict';
  if (window.top === window.self) return;
  var autorise = false;
  try { autorise = window.top.location.origin === window.location.origin; } catch (e) { autorise = false; }
  if (autorise) return;
  document.documentElement.style.visibility = 'hidden';
  document.addEventListener('DOMContentLoaded', function () {
    var p = document.createElement('p'), a = document.createElement('a');
    a.href = window.location.href.split('#')[0]; a.target = '_blank'; a.rel = 'noopener noreferrer';
    a.textContent = 'Ouvrir cette page dans un nouvel onglet';
    p.textContent = 'Cette page ne peut pas être affichée ici. ';
    p.style.cssText = 'font:16px system-ui,sans-serif;padding:30px;text-align:center';
    p.append(a);
    document.body.replaceChildren(p);
    document.documentElement.style.visibility = 'visible';
  });
})();

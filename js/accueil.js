(function () {
  'use strict';

  // Bouton "Copier" de l'adresse e-mail
  var btn = document.getElementById('copyMail');
  if (btn) btn.addEventListener('click', function () {
    var mail = 'gueantmatheo0@gmail.com', label = btn.querySelector('span');
    var done = function () {
      btn.classList.add('ok'); label.textContent = 'Copié !';
      setTimeout(function () { btn.classList.remove('ok'); label.textContent = 'Copier'; }, 1800);
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(mail).then(done, fallback);
    } else fallback();
    function fallback() {
      var t = document.createElement('textarea'); t.value = mail; t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(t); done();
    }
  });

  // Compétences : les barres se remplissent quand la section arrive à l'écran
  var skills = document.querySelector('.skills');
  if (skills) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { skills.classList.add('in'); io.disconnect(); }
      }, { threshold: 0.25 });
      io.observe(skills);
    } else skills.classList.add('in');
  }

  // Halo qui suit la souris sur les cartes.
  // Avant : mesure (getBoundingClientRect) + écriture de style à CHAQUE événement
  // pointermove (jusqu'à plusieurs fois par image).
  // Maintenant : on garde la dernière position et on fait mesure + écriture
  // une seule fois par image, dans requestAnimationFrame. Rendu identique.
  document.querySelectorAll('.project, .skill').forEach(function (card) {
    var x = 0, y = 0, queued = false;
    function apply() {
      queued = false;
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (x - r.left) + 'px');
      card.style.setProperty('--my', (y - r.top) + 'px');
    }
    card.addEventListener('pointermove', function (e) {
      x = e.clientX; y = e.clientY;
      if (!queued) { queued = true; requestAnimationFrame(apply); }
    }, { passive: true });
  });
})();

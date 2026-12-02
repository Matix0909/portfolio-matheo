function openLightbox(src, alt, isDoc) {
  var lb = document.getElementById('lightbox');
  var img = lb.querySelector('img');
  img.src = src; img.alt = alt;
  lb.classList.toggle('doc', !!isDoc);
  lb.classList.add('open');
}
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') document.getElementById('lightbox').classList.remove('open');
});

// Ouverture / fermeture de l'aperçu sans code dans le HTML (compatible avec la politique de sécurité)
document.addEventListener('click', function (e) {
  var el = e.target.closest('[data-lb-src]');
  if (el) {
    e.preventDefault();
    openLightbox(el.getAttribute('data-lb-src'), el.getAttribute('data-lb-alt') || '', el.hasAttribute('data-lb-doc'));
    return;
  }
  var lb = document.getElementById('lightbox');
  if (lb && lb.contains(e.target)) lb.classList.remove('open');
});

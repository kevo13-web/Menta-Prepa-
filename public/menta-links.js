/* Menta Prépa : relie la page d'accueil immersive au reste du site
   (le bas de page mène à l'inscription, les liens internes restent dans l'onglet). */
(() => {
  const mail = document.querySelector('.footer-mail');
  if (mail) mail.setAttribute('href', '/auth');
  document.querySelectorAll('.footer-bottom a[href^="/"]').forEach((a) => {
    a.removeAttribute('target');
    a.removeAttribute('rel');
  });
})();

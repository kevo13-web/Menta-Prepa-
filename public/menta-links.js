/* Menta Prépa : relie la page d'accueil immersive au reste du site
   (le bas de page mène à l'inscription, ou à l'espace de l'élève s'il est
   déjà connecté ; les liens internes restent dans l'onglet). */
(() => {
  // session Supabase présente dans les cookies (sb-<projet>-auth-token, éventuellement découpé en .0, .1…)
  const signedIn = document.cookie.split(';').some((c) => /^\s*sb-[^=]+-auth-token(\.\d+)?=/.test(c));
  const mail = document.querySelector('.footer-mail');
  if (mail) mail.setAttribute('href', signedIn ? '/dashboard' : '/auth');
  if (signedIn) {
    // content.js a déjà rempli les textes (il est chargé avant ce fichier)
    const apply = () => {
      const k = document.querySelector('.footer-kicker');
      const t = document.querySelector('.footer-mail-text');
      const r = document.querySelector('.footer-reassurance');
      if (k) k.textContent = 'ON S’Y REMET ?';
      if (t) t.textContent = 'Ouvrir mon tableau de bord →';
      if (r) r.textContent = 'TON PLANNING, TES FICHES ET TON COACH T’ATTENDENT';
      if (mail) mail.setAttribute('href', '/dashboard');
      document.querySelectorAll('.footer-bottom a[href="/auth"]').forEach((a) => {
        a.setAttribute('href', '/account');
        a.textContent = 'MON COMPTE ↗';
      });
      const cta = document.querySelector('.dock-cta');
      if (cta) { cta.textContent = 'MON ESPACE'; cta.setAttribute('href', '/dashboard'); cta.removeAttribute('data-nav'); }
    };
    apply();
    window.addEventListener('DOMContentLoaded', apply);
    window.addEventListener('load', apply);
  }
  document.querySelectorAll('.footer-bottom a[href^="/"]').forEach((a) => {
    a.removeAttribute('target');
    a.removeAttribute('rel');
  });
})();

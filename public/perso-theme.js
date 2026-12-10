/* Applique le thème choisi par l'élève avant le premier affichage (évite un flash
   des couleurs par défaut). Les réglages sont écrits par components/personnalisation. */
(function () {
  try {
    var raw = localStorage.getItem("menta-perso-v1");
    if (!raw) return;
    var s = JSON.parse(raw);
    var root = document.documentElement;
    if (s && s.vars) for (var k in s.vars) root.style.setProperty("--c-" + k, s.vars[k]);
    if (s && s.mode) root.setAttribute("data-mode", s.mode);
  } catch (e) {}
})();

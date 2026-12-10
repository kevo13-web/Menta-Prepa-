/* ═══════════════════════════════════════════════════════════
   MENTA PRÉPA — content.js (template « Site Immersif »)
   Seule la partie window.SITE_CONTENT est propre à Menta Prépa.
   Photos : Unsplash (licence Unsplash), recadrées par paramètres d'URL.
   ═══════════════════════════════════════════════════════════ */

const U = (id, w, h) => `https://images.unsplash.com/${id}?w=${w}&h=${h}&fit=crop&crop=entropy&q=78&fm=jpg`;
const P = {
  hall: 'photo-1722248540590-ba8b7af1d7b2',
  glasses: 'photo-1561380851-39b27c4f1626',
  reading: 'photo-1741699428220-65f37f3fbbcb',
  shelves: 'photo-1561379982-c9f0e54ff067',
  floor: 'photo-1700553440311-fe1e0cb8d6ee',
  glasses2: 'photo-1561380205-82ef080e3df7',
  lone: 'photo-1544456203-0af5a69f5789',
  candle: 'photo-1615472218847-44602a2a030e',
  lamp: 'photo-1639300505533-9921527d6a50',
  writing: 'photo-1768501324377-879ba189d346',
  postits: 'photo-1769794371055-54436b54577e',
  laptop: 'photo-1690788210614-9052cffd8a14',
  dark: 'photo-1709099317886-13dff6d5982d',
  desk: 'photo-1764096534686-68091ce5ab45',
  book: 'photo-1760840415585-ae89d94bb636',
  notes: 'photo-1641203251058-3eb0ad540780',
  room: 'photo-1718327453695-4d32b94c90a4',
  shelf2: 'photo-1595315342809-fa10945ed07c'
};

window.SITE_CONTENT = {

  brand: {
    name: 'Menta Prépa',
    title: 'Menta Prépa — Planning, fiches et coach IA pour la prépa',
    description: 'Menta Prépa organise ta prépa : planning qui s’adapte, fiches et quiz générés depuis tes cours, coach IA et minuteur Focus.',
    kicker: 'MENTA PRÉPA — LA PRÉPA, EN PLUS CLAIR',
    copyright: '© 2026 — MENTA PRÉPA',
    signature: 'FAITE POUR LES SOIRS DE KHÔLLE',
    socials: [
      { label: 'SE CONNECTER ↗', url: '/auth' },
      { label: 'TARIFS ↗', url: '/tarifs' },
      { label: 'FAQ ↗', url: '/faq' },
      { label: 'MENTIONS LÉGALES ↗', url: '/mentions-legales' }
    ]
  },

  nav: { proof: 'OUTILS', universes: 'MÉTHODE', cta: 'COMMENCER' },

  hook: {
    line1: 'Une prépa exigeante,',
    line2a: 'un esprit',
    line2b: 'clair.',
    image: U(P.hall, 1800, 1200),
    imageAlt: 'Grande salle de lecture d’une bibliothèque, des étudiants penchés sur leurs livres',
    floaters: [
      U(P.glasses, 360, 480),
      U(P.reading, 280, 360),
      U(P.desk, 340, 240),
      U(P.floor, 300, 400),
      U(P.room, 280, 220),
      U(P.lone, 360, 260),
      U(P.candle, 320, 420),
      U(P.lamp, 280, 360),
      U(P.writing, 300, 400),
      U(P.postits, 380, 270)
    ]
  },

  positioning: 'Planning, fiches, coach IA : ta prépa.',

  manifesto: {
    text: 'La prépa ne manque pas de travail : elle manque de clarté. Menta Prépa transforme ton emploi du temps en séances précises, pour que chaque soir tu saches [[quoi travailler]] — et pourquoi.'
  },

  proof: {
    layout: 'bento',
    kicker: 'LA BOÎTE À OUTILS',
    title: 'Quatre outils, une seule semaine',
    sub: 'Tout ce qu’il faut pour tenir le rythme, au même endroit.',
    meta: 'PLANNING — FICHES — COACH — FOCUS',
    features: [
      { size: 'big',  illu: 'illustrations/fe-1.svg', title: 'Planning IA', meta: 'SEMAINE RÉALISTE — RÉÉQUILIBRAGE AUTOMATIQUE' },
      { size: 'tall', illu: 'illustrations/fe-2.svg', title: 'Fiches & quiz', meta: 'FICHES PDF — RAPPEL ACTIF' },
      { size: 'tall', illu: 'illustrations/fe-3.svg', title: 'Coach IA', meta: 'DISSERTATION — KHÔLLES' },
      { size: 'big',  illu: 'illustrations/fe-4.svg', title: 'Mode Focus', meta: 'POMODORO — MINUTEUR SUR TOUT LE SITE' }
    ]
  },

  motto: {
    kicker: 'CE QUI GUIDE CHAQUE SÉANCE',
    words: [
      { word: 'Clarté', hint: 'Savoir exactement quoi travailler ce soir.' },
      { word: 'Régularité', hint: 'Un peu chaque jour plutôt que tout la veille.' },
      { word: 'Sérénité', hint: 'Un planning qui s’adapte quand la semaine déraille.' }
    ]
  },

  universes: {
    introA: 'Une',
    introB: 'semaine,',
    introC: '3 étapes.',
    cta: 'Créer mon planning →',
    image: U(P.book, 1800, 1200),
    items: [
      { name: 'Tu poses ta semaine', meta: 'ÉTAPE — 01', desc: 'Emploi du temps, matières, khôlles et DS à venir : tu renseignes ton cursus en quelques minutes.' },
      { name: 'L’IA la structure', meta: 'ÉTAPE — 02', desc: 'Menta Prépa répartit tes séances selon tes priorités et ton énergie, sans surcharger tes soirées.' },
      { name: 'Le planning s’ajuste', meta: 'ÉTAPE — 03', desc: 'Une séance sautée ? La semaine se rééquilibre, et le coach t’aide à reprendre le fil.' }
    ]
  },

  /* Pas d'avis client inventé : la scène met en avant un fait du produit. */
  testimonial: {
    kicker: 'LA MÉTHODE POMODORO, INTÉGRÉE',
    figure: '25',
    unit: 'min',
    quote: 'Vingt-cinq minutes de concentration, cinq de pause, et on recommence. Le minuteur Focus reste visible sur tout le site pendant que tu travailles.',
    author: 'MODE FOCUS — MENTA PRÉPA'
  },

  objections: {
    items: ['Pas de to-do sans fin.', 'Pas de planning irréaliste.', 'Pas de révisions la veille.'],
    finale: 'Juste une semaine',
    pill: 'tenable.'
  },

  contact: {
    kicker: 'PRÊT À COMMENCER ?',
    email: 'Créer mon compte →',
    reassurance: 'GRATUIT POUR COMMENCER — SANS CARTE BANCAIRE'
  },

  trail: [
    U(P.glasses, 220, 280), U(P.hall, 240, 300), U(P.reading, 200, 260), U(P.shelves, 230, 280),
    U(P.floor, 280, 340), U(P.glasses2, 220, 270), U(P.lone, 210, 260), U(P.candle, 230, 290),
    U(P.lamp, 230, 300), U(P.desk, 240, 200), U(P.writing, 230, 180), U(P.postits, 240, 300),
    U(P.laptop, 280, 340), U(P.dark, 230, 280), U(P.book, 220, 270), U(P.notes, 240, 290),
    U(P.room, 240, 180), U(P.shelf2, 240, 310), U(P.glasses2, 230, 290), U(P.lamp, 240, 290)
  ]
};

/* ═══════════════════════════════════════════════════════════
   INJECTION — NE PAS MODIFIER (remplit le DOM avant app.js)
   ═══════════════════════════════════════════════════════════ */
(() => {
  const C = window.SITE_CONTENT;
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const set = (sel, txt) => { const el = $(sel); if (el) el.textContent = txt; };

  document.title = C.brand.title;
  const md = document.querySelector('meta[name="description"]');
  if (md) md.setAttribute('content', C.brand.description);

  // chrome
  set('.loader-wordmark', C.brand.name);
  set('.dock-wordmark', C.brand.name);
  set('.dock-link[href="#travaux"]', C.nav.proof);
  set('.dock-link[href="#explorer"]', C.nav.universes);
  set('.dock-cta', C.nav.cta);

  // 1 · accroche
  set('#heroKicker', C.brand.kicker);
  set('#heroLine1', C.hook.line1);
  const hls = $$('#heroLine2 .hl');
  if (hls.length === 2) { hls[0].textContent = C.hook.line2a; hls[1].textContent = C.hook.line2b; }
  const g1 = $('#grow1 img');
  if (g1) { g1.src = C.hook.image; g1.alt = C.hook.imageAlt; }
  $$('.floaters .fl img').forEach((img, i) => { if (C.hook.floaters[i]) img.src = C.hook.floaters[i]; });

  // 2 · positionnement (un span par mot)
  const intro = $('#spotIntro');
  if (intro) intro.innerHTML = C.positioning.split(' ').map((w) => `<span>${w}</span>`).join(' ');

  // 3 · démarche
  const fill = $('#fillText');
  if (fill) {
    fill.innerHTML = C.manifesto.text.replace(
      /\[\[(.+?)\]\]/,
      '<span class="boxed" id="boxedPhrase">$1<svg class="box-svg" viewBox="0 0 100 100" preserveAspectRatio="none"><path id="boxPath" d="M50,6 C88,4 98,22 97,50 C96,82 76,96 49,95 C16,94 3,76 4,48 C5,18 20,7 50,6 Z"/></svg></span>'
    );
  }

  // 4 · preuve : masonry (8 photos) ou bento (4 features big/tall/tall/big)
  const head = $$('.coll-head > *');
  if (head.length === 4) {
    head[0].textContent = C.proof.kicker;
    head[1].textContent = C.proof.title;
    head[2].textContent = C.proof.sub;
    head[3].textContent = C.proof.meta;
  }
  const grid = $('#collGrid');
  if (grid && C.proof.layout === 'bento') {
    grid.className = 'bento-grid';
    grid.innerHTML = C.proof.features.map((f) =>
      `<figure class="card${f.size ? ' b-' + f.size : ''}"><div class="card-img"><img src="${f.illu}" alt="${f.title}"></div><figcaption>${f.title}<span class="mono">${f.meta}</span></figcaption></figure>`
    ).join('');
  } else if (grid) {
    grid.className = 'coll-grid';
    const SPEEDS = [-0.05, 0.06, -0.028, 0.085];
    grid.innerHTML = SPEEDS.map((s, ci) =>
      `<div class="col" data-pspeed="${s}">` +
      C.proof.projects.slice(ci * 2, ci * 2 + 2).map((p) =>
        `<figure class="card"><div class="card-img"><img src="${p.img}" alt="${p.title} — ${p.meta}"></div><figcaption>${p.title}<span class="mono">${p.meta}</span></figcaption></figure>`
      ).join('') + '</div>'
    ).join('');
  }

  // 5 · devise (train de mots-clés)
  set('#mottoKicker', C.motto.kicker);
  const mtrack = $('#mottoTrack');
  if (mtrack) mtrack.innerHTML = C.motto.words.map((w) => `<span class="mw">${w.word}</span>`).join('');

  // 6-7 · processus immersif (visuels posés un à un)
  set('#nw1', C.universes.introA);
  set('#nw2', C.universes.introB);
  set('#nw3', C.universes.introC);
  const g2 = $('#grow2 img');
  if (g2) g2.src = C.universes.image || (C.universes.items[0] || {}).img || g2.src;
  const psteps = $('#psteps');
  if (psteps) {
    psteps.innerHTML = C.universes.items.map((u) =>
      `<div class="pstep"><span class="pstep-meta mono ash">${u.meta}</span><h3>${u.name}</h3><p>${u.desc || ''}</p></div>`
    ).join('');
  }
  const sCta = $('#stepsCtaLink');
  if (sCta) sCta.childNodes[0].textContent = C.universes.cta;

  // 8 · preuve sociale — le chiffre qui frappe
  set('#figKicker', C.testimonial.kicker || '');
  const figM = String(C.testimonial.figure || '').trim().match(/^([^\d.,+-]*[+\u2212-]?)\s*(-?[\d.,]+)/);
  set('#figPre', figM ? figM[1] : '');
  set('#figVal', figM ? figM[2] : '');
  set('#figUnit', C.testimonial.unit || '');
  set('#quoteText', C.testimonial.quote);
  set('#quoteAuthor', C.testimonial.author);

  // 9 · objections
  C.objections.items.forEach((t, i) => set('#fs' + (i + 1), t));
  const fs4 = $('#fs4');
  if (fs4) {
    fs4.innerHTML = `${C.objections.finale} <span class="pill" id="pillPhrase">${C.objections.pill}<svg class="pill-svg" viewBox="0 0 100 100" preserveAspectRatio="none"><path id="pillPath" d="M50,6 C88,4 98,22 97,50 C96,82 76,96 49,95 C16,94 3,76 4,48 C5,18 20,7 50,6 Z"/></svg></span>`;
  }
  $$('#trail img').forEach((img, i) => { img.src = C.trail[i % C.trail.length]; });

  // 10 · conversion
  set('.footer-kicker', C.contact.kicker);
  const mail = $('.footer-mail');
  if (mail) { mail.href = 'mailto:' + C.contact.email; mail.querySelector('.footer-mail-text').textContent = C.contact.email; }
  set('.footer-reassurance', C.contact.reassurance);
  const fname = $('#footerName');
  if (fname) { fname.textContent = C.brand.name; fname.setAttribute('aria-label', C.brand.name); }
  const bottom = $$('.footer-bottom > p');
  if (bottom.length === 3) {
    bottom[0].textContent = C.brand.copyright;
    bottom[1].innerHTML = C.brand.socials.map((s) => `<a href="${s.url}" target="_blank" rel="noopener">${s.label}</a>`).join('&nbsp;&nbsp;&nbsp;');
    bottom[2].textContent = C.brand.signature;
  }
})();

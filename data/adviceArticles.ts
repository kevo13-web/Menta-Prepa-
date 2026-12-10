export type AdviceBlock = { heading?: string; paragraphs: string[] };

export type AdviceArticle = {
  slug: string;
  title: string;
  summary: string;
  readTime: string;
  sections: AdviceBlock[];
  keyPoints: string[];
};

export type AdviceSection = { category: string; articles: AdviceArticle[] };

export const adviceSections: AdviceSection[] = [
  {
    category: "Méthode dissertation",
    articles: [
      {
        slug: "problematique",
        title: "Construire une problématique qui tient debout",
        summary: "Transformer un sujet vague en vraie question, claire et défendable sur quatre heures.",
        readTime: "6 min",
        sections: [
          {
            paragraphs: [
              "Une problématique n’est pas le sujet reformulé avec un point d’interrogation. C’est la tension que le sujet cache : deux idées qui semblent vraies toutes les deux et qui ne peuvent pas l’être en même temps sans explication. Sans cette tension, ta copie récite ; avec elle, elle avance.",
            ],
          },
          {
            heading: "1. Décortiquer chaque mot du sujet",
            paragraphs: [
              "Prends chaque terme isolément, y compris les petits mots : « et », « ou », « peut-on », « faut-il », l’article défini ou indéfini. Écris pour chacun deux ou trois sens possibles. « La justice » n’est pas « une justice », « peut-on » ne veut pas dire « doit-on ». C’est souvent dans ce décalage de sens que la tension apparaît.",
            ],
          },
          {
            heading: "2. Chercher le paradoxe",
            paragraphs: [
              "Pose-toi la question : quelle est la réponse évidente, celle que tout le monde donnerait spontanément ? Puis : qu’est-ce qui, dans le cours ou dans un exemple précis, résiste à cette évidence ? La problématique naît de la rencontre entre les deux. Formule-la en une phrase qui oppose clairement les deux pôles, par exemple : « Si la loi prétend garantir la justice, comment expliquer qu’on puisse être juste en lui désobéissant ? »",
            ],
          },
          {
            heading: "3. Vérifier qu’elle tient",
            paragraphs: [
              "Une bonne problématique passe trois tests. Elle n’a pas de réponse en un mot. Elle oblige à utiliser tous les termes du sujet. Et elle annonce déjà ton plan : chaque partie doit pouvoir être lue comme une étape de réponse. Si tu n’arrives pas à en déduire tes grandes parties, c’est qu’elle est encore trop vague.",
              "Garde dix minutes pour ce travail au brouillon, même en temps limité. C’est le meilleur investissement de toute l’épreuve : une problématique solide fait gagner bien plus de temps qu’elle n’en coûte au moment du plan.",
            ],
          },
        ],
        keyPoints: [
          "Une problématique est une tension, pas une reformulation.",
          "Analyse chaque mot du sujet, y compris les petits mots.",
          "Oppose la réponse évidente à ce qui lui résiste.",
          "Si elle ne donne pas ton plan, elle est encore trop vague.",
        ],
      },
      {
        slug: "plan-dialectique",
        title: "Le plan dialectique sans pilotage automatique",
        summary: "Sortir du « oui / non / bof » et construire une vraie progression d’idées.",
        readTime: "8 min",
        sections: [
          {
            paragraphs: [
              "Le plan thèse, antithèse, synthèse n’est pas interdit, il est mal utilisé. Le piège classique : une première partie qui dit oui, une deuxième qui dit non, et une troisième qui dit « ça dépend ». Le correcteur y lit une absence de pensée, pas un équilibre.",
            ],
          },
          {
            heading: "Chaque partie doit dépasser la précédente",
            paragraphs: [
              "La logique d’un bon plan est la progression. La deuxième partie ne contredit pas la première au hasard : elle montre sa limite précise, ce qu’elle ne permet pas d’expliquer. La troisième ne fait pas la moyenne des deux : elle change de point de vue, ou redéfinit un terme du sujet pour résoudre la tension de départ.",
              "Teste ton plan avec cette question : « Pourquoi est-ce que je ne peux pas m’arrêter à la fin de la partie I ? » Si tu ne sais pas y répondre, ta transition sera artificielle.",
            ],
          },
          {
            heading: "Soigner les transitions",
            paragraphs: [
              "Une transition fait trois choses en deux ou trois phrases : elle résume l’acquis de la partie, elle nomme la difficulté qui reste, elle annonce comment la partie suivante va la traiter. C’est l’endroit où le correcteur vérifie que tu penses, pas seulement que tu sais.",
            ],
          },
          {
            heading: "Des alternatives utiles",
            paragraphs: [
              "Selon le sujet, d’autres structures fonctionnent mieux : un plan par sens successifs d’une notion, un plan par degrés (du plus évident au plus profond), ou un plan qui examine les conditions d’une thèse. L’important n’est pas la forme, c’est que chaque étape réponde à la précédente.",
            ],
          },
        ],
        keyPoints: [
          "Le plan progresse, il ne juxtapose pas oui et non.",
          "La partie II montre une limite précise de la partie I.",
          "La partie III change de point de vue, elle ne fait pas la moyenne.",
          "Une transition : acquis, difficulté restante, annonce.",
        ],
      },
    ],
  },
  {
    category: "Organisation des révisions",
    articles: [
      {
        slug: "semaine-en-blocs",
        title: "La semaine de prépa en blocs profonds",
        summary: "Composer une semaine qui respecte tes pics d’attention et tes vraies contraintes.",
        readTime: "7 min",
        sections: [
          {
            paragraphs: [
              "En prépa, le temps libre est rare et morcelé. La tentation est de le remplir entièrement. Le résultat est souvent l’inverse de l’effet voulu : des soirées surchargées, des séances bâclées, et une fatigue qui s’accumule jusqu’au DS.",
            ],
          },
          {
            heading: "Distinguer travail profond et travail léger",
            paragraphs: [
              "Toutes les tâches ne demandent pas la même énergie. Un DM de maths, une dissertation ou un exercice difficile exigent un bloc long et protégé, idéalement 60 à 90 minutes sans interruption. Relire une fiche, faire du vocabulaire ou recopier un plan peuvent se faire en 20 minutes, entre deux cours ou en fin de soirée.",
              "Repère tes deux ou trois créneaux de meilleure concentration dans la semaine (souvent le matin du week-end et un ou deux soirs) et réserve-les au travail profond. Le reste accueille le travail léger.",
            ],
          },
          {
            heading: "Partir des échéances",
            paragraphs: [
              "Place d’abord ce qui est daté : khôlles, DS, DM à rendre. Remonte ensuite d’un ou deux jours pour prévoir la préparation. Ce n’est qu’après que tu répartis les révisions de fond. Une semaine construite à l’envers, en commençant par ce qu’on a envie de faire, finit presque toujours en rattrapage la veille.",
            ],
          },
          {
            heading: "Prévoir de la marge",
            paragraphs: [
              "Ne planifie pas plus de 80 % de ton temps disponible. Les imprévus arrivent toujours : un cours qui déborde, une soirée de fatigue, un exercice plus long que prévu. La marge permet d’absorber ces écarts sans que toute la semaine s’effondre. C’est exactement ce que fait le Planning IA de Menta quand il rééquilibre ta semaine après une séance sautée.",
            ],
          },
        ],
        keyPoints: [
          "Réserve tes meilleurs créneaux au travail difficile.",
          "Place d’abord les échéances, puis leur préparation.",
          "Le travail léger se glisse dans les petits trous.",
          "Ne planifie jamais plus de 80 % de ton temps libre.",
        ],
      },
      {
        slug: "prioriser",
        title: "Prioriser quand tout semble urgent",
        summary: "Une méthode simple pour décider quoi travailler ce soir, sans culpabilité inutile.",
        readTime: "5 min",
        sections: [
          {
            paragraphs: [
              "En prépa, tout paraît urgent tout le temps. Quand tout est prioritaire, rien ne l’est, et l’on finit par travailler ce qui stresse le plus plutôt que ce qui compte le plus.",
            ],
          },
          {
            heading: "Trois questions pour trancher",
            paragraphs: [
              "Avant de commencer ta soirée, pose-toi trois questions dans cet ordre. Qu’est-ce qui est noté ou évalué dans les 48 heures ? Qu’est-ce qui, si je ne le fais pas maintenant, me bloquera pour la suite du cours ? Où est mon plus gros écart entre le niveau attendu et mon niveau réel ? Le premier élément qui répond à une de ces questions passe en premier.",
            ],
          },
          {
            heading: "Choisir peu, mais finir",
            paragraphs: [
              "Fixe-toi au maximum trois tâches pour la soirée, dont une principale. Il vaut mieux finir une séance complète que commencer quatre choses. Le sentiment d’avoir terminé quelque chose compte aussi pour la motivation du lendemain.",
              "Ce que tu ne fais pas ce soir n’est pas un échec : c’est un choix. Note-le pour le replacer dans la semaine, au lieu de le garder en tête comme une dette.",
            ],
          },
        ],
        keyPoints: [
          "Évalué sous 48 h, bloquant pour la suite, plus gros écart : dans cet ordre.",
          "Trois tâches maximum par soirée, dont une principale.",
          "Ce qui n’est pas fait est replanifié, pas culpabilisé.",
        ],
      },
    ],
  },
  {
    category: "Khôlles",
    articles: [
      {
        slug: "preparer-kholle",
        title: "Préparer une khôlle en 45 minutes utiles",
        summary: "Identifier le cœur du cours, prévoir les questions et arriver serein à l’oral.",
        readTime: "4 min",
        sections: [
          {
            paragraphs: [
              "Une khôlle ne vérifie pas que tu as tout lu : elle vérifie que tu sais mobiliser l’essentiel, vite et proprement, face à quelqu’un. La préparation doit donc ressembler à l’épreuve.",
            ],
          },
          {
            heading: "Les 45 minutes, étape par étape",
            paragraphs: [
              "Pendant 10 minutes, liste de mémoire les définitions, théorèmes ou notions clés du chapitre, sans regarder le cours. Pendant 10 minutes, compare avec ton cours et repère ce qui manquait ou était faux. Pendant 15 minutes, refais à voix haute une démonstration ou un exercice type, comme si quelqu’un t’écoutait. Pendant les 10 dernières minutes, prépare deux ou trois questions que le khôlleur pourrait poser et formule ta réponse.",
            ],
          },
          {
            heading: "Parler, pas seulement relire",
            paragraphs: [
              "La plus grande différence entre l’écrit et l’oral, c’est la parole. Expliquer à voix haute révèle immédiatement ce que tu crois savoir mais ne sais pas formuler. Si possible, entraîne-toi avec un camarade : chacun pose une question à l’autre, cinq minutes chacun.",
            ],
          },
        ],
        keyPoints: [
          "Commence par restituer de mémoire, puis corrige.",
          "Refais une démonstration ou un exercice type à voix haute.",
          "Anticipe deux ou trois questions du khôlleur.",
        ],
      },
      {
        slug: "questions-imprevues",
        title: "Tenir face aux questions imprévues",
        summary: "Ralentir, cadrer et reprendre la main sans réciter mécaniquement.",
        readTime: "6 min",
        sections: [
          {
            paragraphs: [
              "La question à laquelle tu ne t’attendais pas fait partie de la khôlle. Le khôlleur ne cherche pas forcément à te piéger : il veut voir comment tu raisonnes quand tu n’as pas la réponse toute prête.",
            ],
          },
          {
            heading: "Prendre le temps de comprendre",
            paragraphs: [
              "Il est tout à fait acceptable de dire « Je prends quelques secondes pour réfléchir ». Reformule la question à voix haute : cela vérifie que tu l’as bien comprise et te donne du temps. Un silence de cinq secondes paraît long à toi, pas au khôlleur.",
            ],
          },
          {
            heading: "Partir de ce que tu sais",
            paragraphs: [
              "Rattache la question à une notion du cours que tu maîtrises : une définition, un cas particulier, un exemple simple. Annonce ta démarche : « Je vais d’abord regarder le cas où… ». Même si tu n’arrives pas au bout, un raisonnement clair et honnête vaut mieux qu’une réponse improvisée et fausse.",
              "Si le khôlleur te donne une indication, saisis-la sans te décourager : savoir rebondir sur une aide fait partie de ce qui est évalué.",
            ],
          },
          {
            heading: "Après la khôlle",
            paragraphs: [
              "Note la question qui t’a déstabilisé et sa réponse correcte le soir même. Ces questions forment une banque précieuse pour les révisions de concours, car elles visent exactement tes points faibles.",
            ],
          },
        ],
        keyPoints: [
          "Reformule la question à voix haute avant de répondre.",
          "Raccroche-toi à une notion que tu maîtrises.",
          "Annonce ta démarche, même si tu n’es pas sûr d’arriver au bout.",
          "Garde une trace des questions qui t’ont déstabilisé.",
        ],
      },
    ],
  },
  {
    category: "Gestion du stress",
    articles: [
      {
        slug: "pression-avant-ds",
        title: "Faire descendre la pression avant un DS",
        summary: "Des routines courtes et des décisions concrètes pour la veille et le matin.",
        readTime: "5 min",
        sections: [
          {
            paragraphs: [
              "Un peu de stress aide à se concentrer. Trop de stress fait perdre ses moyens. L’objectif n’est pas de ne rien ressentir, mais de garder le stress à un niveau où il reste utile.",
            ],
          },
          {
            heading: "La veille : réviser léger, dormir vraiment",
            paragraphs: [
              "La veille d’un DS n’est pas le moment d’apprendre un chapitre entier. Relis tes fiches, refais un ou deux exercices que tu sais faire pour te remettre en confiance, puis arrête-toi à une heure raisonnable. Le sommeil joue un rôle important dans la consolidation de ce que tu as appris : sacrifier une nuit pour une heure de révisions est presque toujours un mauvais calcul.",
              "Prépare tes affaires le soir même : stylos, calculatrice autorisée, montre, eau. Ce sont autant de décisions que tu n’auras pas à prendre le matin.",
            ],
          },
          {
            heading: "Le jour J : une routine simple",
            paragraphs: [
              "Avant de commencer, prends une minute pour respirer lentement : inspire sur quatre temps, expire sur six. Lis tout le sujet une première fois sans écrire, puis commence par l’exercice ou la question où tu te sens le plus à l’aise. Réussir quelque chose tôt calme le reste de l’épreuve.",
            ],
          },
          {
            heading: "Quand le stress devient trop lourd",
            paragraphs: [
              "Si l’anxiété t’empêche de dormir, de manger ou de travailler pendant plusieurs jours, parles-en : à un professeur, à l’infirmerie ou au service de santé de ton établissement, ou à un médecin. Ce n’est pas une faiblesse, c’est une façon de tenir sur la durée.",
            ],
          },
        ],
        keyPoints: [
          "La veille : révisions légères et vraie nuit de sommeil.",
          "Prépare tes affaires le soir pour alléger le matin.",
          "Commence par la partie où tu te sens le plus à l’aise.",
          "Si le stress dure, parles-en à quelqu’un.",
        ],
      },
      {
        slug: "relire-erreurs",
        title: "Relire ses erreurs sans se démolir",
        summary: "Transformer une mauvaise note en plan de correction concret.",
        readTime: "7 min",
        sections: [
          {
            paragraphs: [
              "En prépa, les mauvaises notes font partie du parcours : les barèmes sont exigeants, et c’est voulu. Ce qui fait la différence, ce n’est pas la note elle-même, c’est ce que tu fais de la copie corrigée.",
            ],
          },
          {
            heading: "Laisser retomber, puis analyser",
            paragraphs: [
              "Le jour où tu récupères la copie, lis la note et les commentaires, puis range-la. L’émotion empêche d’analyser lucidement. Reprends-la le lendemain, au calme, avec un objectif clair : comprendre d’où viennent les points perdus.",
            ],
          },
          {
            heading: "Classer les erreurs",
            paragraphs: [
              "Pour chaque erreur, demande-toi de quel type elle est. Une erreur de connaissance : je ne connaissais pas le théorème ou la définition. Une erreur de méthode : je savais, mais je n’ai pas su l’appliquer. Une erreur d’exécution : calcul, inattention, gestion du temps. Chaque type appelle une réponse différente : réapprendre, refaire des exercices types, ou travailler en temps limité.",
            ],
          },
          {
            heading: "Garder une trace",
            paragraphs: [
              "Tiens un carnet d’erreurs, une page par matière. Note l’erreur, la bonne réponse et la règle à retenir en une phrase. Relu avant chaque DS, ce carnet devient l’une de tes fiches les plus utiles, parce qu’il vise précisément tes faiblesses.",
            ],
          },
        ],
        keyPoints: [
          "Attends le lendemain pour analyser une copie.",
          "Classe chaque erreur : connaissance, méthode ou exécution.",
          "Tiens un carnet d’erreurs et relis-le avant chaque DS.",
        ],
      },
    ],
  },
  {
    category: "Mémorisation",
    articles: [
      {
        slug: "repetition-espacee",
        title: "La répétition espacée pour les matières denses",
        summary: "Revoir au bon moment pour retenir définitions, formules et références.",
        readTime: "6 min",
        sections: [
          {
            paragraphs: [
              "On oublie très vite ce qu’on vient d’apprendre si on ne le revoit pas. Le principe de la répétition espacée est simple : revoir une notion juste avant de l’oublier, à des intervalles de plus en plus longs. C’est l’une des méthodes de mémorisation les mieux étayées par la recherche en psychologie cognitive.",
            ],
          },
          {
            heading: "Un calendrier simple",
            paragraphs: [
              "Un rythme qui fonctionne bien pour démarrer : revoir une notion le lendemain du cours, puis trois jours après, puis une semaine après, puis un mois après. Chaque révision est courte, quelques minutes suffisent, à condition qu’elle soit active : tu essaies de restituer avant de regarder la réponse.",
              "Si tu échoues à restituer une notion, elle revient au début du cycle. Si tu réussis facilement, l’intervalle suivant peut s’allonger.",
            ],
          },
          {
            heading: "Ce qui s’y prête le mieux",
            paragraphs: [
              "La répétition espacée est idéale pour ce qui doit être su par cœur : définitions, formules, dates, citations, vocabulaire en langues, énoncés de théorèmes. Pour la compréhension profonde d’un raisonnement, elle se combine avec les exercices : on mémorise l’énoncé, on s’entraîne à l’utiliser.",
            ],
          },
        ],
        keyPoints: [
          "Revoir juste avant d’oublier, à intervalles croissants.",
          "Rythme de départ : J+1, J+3, J+7, J+30.",
          "Chaque révision est courte et active.",
          "Idéal pour définitions, formules, citations et vocabulaire.",
        ],
      },
      {
        slug: "ficher-moins",
        title: "Ficher moins, retenir plus",
        summary: "Passer de la fiche décorative à la fiche qui fait vraiment travailler la mémoire.",
        readTime: "5 min",
        sections: [
          {
            paragraphs: [
              "Beaucoup d’étudiants passent des heures à faire de belles fiches qu’ils relisent ensuite passivement. Recopier et relire donne une impression de maîtrise, mais retient peu. Une fiche utile est d’abord un outil pour se tester.",
            ],
          },
          {
            heading: "Une fiche, c’est une sélection",
            paragraphs: [
              "Ne recopie pas ton cours. Pour chaque chapitre, garde seulement ce que tu dois pouvoir restituer sans aide : définitions, énoncés, méthodes types, deux ou trois exemples. Si ta fiche fait la même longueur que ton cours, elle ne t’apporte rien.",
            ],
          },
          {
            heading: "Écrire sous forme de questions",
            paragraphs: [
              "Plutôt que « La dérivée de ln(x) est 1/x », écris « Dérivée de ln(x) ? » d’un côté et la réponse de l’autre. Ce format t’oblige à chercher la réponse avant de la voir, ce qui renforce bien plus la mémoire que la simple relecture. C’est le principe du rappel actif, sur lequel reposent les quiz des fiches Menta.",
            ],
          },
          {
            heading: "Faire la fiche au bon moment",
            paragraphs: [
              "La fiche se fait quelques jours après le cours, une fois que tu as commencé à t’en servir en exercice. Faite trop tôt, elle reproduit le cours ; faite au bon moment, elle reflète ce qui t’a vraiment posé problème.",
            ],
          },
        ],
        keyPoints: [
          "Relire donne l’illusion de savoir ; se tester fait vraiment retenir.",
          "Une fiche est une sélection, pas une copie du cours.",
          "Écris-la sous forme de questions et réponses.",
          "Fais-la quelques jours après le cours, pas le soir même.",
        ],
      },
    ],
  },
  {
    category: "Productivité",
    articles: [
      {
        slug: "sprint-90",
        title: "Le sprint de 90 minutes",
        summary: "Une structure intense mais tenable pour avancer sur un DM ou une dissertation.",
        readTime: "4 min",
        sections: [
          {
            paragraphs: [
              "Certaines tâches, comme un DM long ou une dissertation, ne se font pas par petits morceaux. Elles demandent de rentrer dans le problème, ce qui prend du temps. Le sprint de 90 minutes est un format pensé pour ça.",
            ],
          },
          {
            heading: "Comment le structurer",
            paragraphs: [
              "Avant de commencer, écris en une phrase ce que tu veux avoir produit à la fin : « les questions 1 à 4 du DM », « le plan détaillé de la dissertation ». Coupe ton téléphone et mets-le hors de vue. Travaille ensuite en trois blocs de 25 minutes avec 5 minutes de pause entre chaque, ou d’une traite si tu es lancé. Garde les cinq dernières minutes pour noter où tu t’es arrêté et quelle est la prochaine étape.",
            ],
          },
          {
            heading: "Pas plus de deux par jour",
            paragraphs: [
              "Un sprint demande beaucoup d’énergie. Au-delà de deux par jour en plus des cours, la qualité baisse nettement. Le reste du temps sert au travail léger : relectures, fiches, vocabulaire.",
              "Le minuteur Focus de Menta peut rythmer ces blocs : il reste visible sur tout le site pendant que tu travailles.",
            ],
          },
        ],
        keyPoints: [
          "Fixe un objectif concret avant de commencer.",
          "Téléphone éteint et hors de vue.",
          "Termine en notant la prochaine étape.",
          "Deux sprints par jour au maximum.",
        ],
      },
      {
        slug: "procrastination",
        title: "Procrastination : réduire la première marche",
        summary: "Commencer sans attendre d’être prêt, puis laisser l’élan faire le reste.",
        readTime: "5 min",
        sections: [
          {
            paragraphs: [
              "On ne procrastine pas par paresse, mais souvent parce que la tâche paraît floue, énorme ou désagréable. Le cerveau évite l’inconfort du début. La solution n’est donc pas d’attendre la motivation, mais de rendre le début plus facile.",
            ],
          },
          {
            heading: "Rendre la première action ridiculement petite",
            paragraphs: [
              "« Faire le DM de physique » est trop gros pour démarrer. « Ouvrir le sujet et lire la première question » est faisable tout de suite. Une fois lancé, continuer est beaucoup plus facile que commencer. Découpe chaque tâche jusqu’à ce que la première étape prenne moins de deux minutes.",
            ],
          },
          {
            heading: "La règle des cinq minutes",
            paragraphs: [
              "Engage-toi à travailler seulement cinq minutes. Si au bout de cinq minutes tu veux vraiment arrêter, tu as le droit. Dans la plupart des cas, tu continueras : le plus dur était de commencer.",
            ],
          },
          {
            heading: "Préparer le terrain la veille",
            paragraphs: [
              "Le soir, laisse sur ton bureau ce dont tu auras besoin le lendemain, avec la première tâche écrite sur un post-it. Tu supprimes ainsi le moment d’hésitation où l’on se demande par quoi commencer, et c’est souvent là que la procrastination s’installe.",
            ],
          },
        ],
        keyPoints: [
          "La procrastination vient souvent d’une tâche floue ou trop grosse.",
          "Découpe jusqu’à une première étape de moins de deux minutes.",
          "Engage-toi pour cinq minutes seulement.",
          "Prépare la première tâche dès la veille.",
        ],
      },
    ],
  },
];

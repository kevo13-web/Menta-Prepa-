# Contribuer à Menta Prépa

Merci de vouloir améliorer Menta Prépa ! Le projet est fait par et pour des étudiants de prépa : toute aide compte, que tu codes ou non.

## Comment aider

### Sans coder
- **Signaler un bug** : ouvre une *issue* en décrivant ce qui ne marche pas, sur quelle page et sur quel appareil.
- **Proposer une idée** : une fonctionnalité qui t'aiderait dans ta prépa ? Ouvre une *issue* avec le titre `Idée : ...`.
- **Écrire du contenu** : conseils de méthode, fiches, astuces pour les khôlles ou les concours. Le contenu du site se trouve dans `data/siteData.ts`.
- **Partager le site** dans ta classe ou ta prépa.

### En codant
1. Fais un *fork* du dépôt puis clone-le.
2. Installe les dépendances et lance le site :
   ```bash
   npm install
   npm run dev
   ```
3. Crée une branche : `git checkout -b ma-modification`
4. Fais tes changements, puis vérifie que tout compile :
   ```bash
   npm run typecheck
   npm run build
   ```
5. Ouvre une *pull request* en expliquant ce que tu as changé et pourquoi.

## Par où commencer

Les *issues* marquées **good first issue** sont adaptées pour une première contribution.

## Stack

- [Next.js](https://nextjs.org/) (App Router) + React + TypeScript
- [Tailwind CSS](https://tailwindcss.com/)
- [Framer Motion](https://www.framer.com/motion/) pour les animations
- [Lucide](https://lucide.dev/) pour les icônes

## Règles simples

- Sois bienveillant : on est tous passés par la prépa.
- Une pull request = un sujet.
- Le site est en français : garde le même ton direct et motivant.

En contribuant, tu acceptes que ton code soit publié sous la [licence GNU AGPL v3](LICENSE).

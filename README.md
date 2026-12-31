# Portfolio de Younes B.

Mon CV sous forme de site : React, TypeScript et Vite. Le site existe en français et en anglais,
en thème sombre et en thème clair, et il s'adapte au téléphone.

## Lancer le site

Il faut [Node.js](https://nodejs.org) 20.19 ou plus récent (ou 22.12 et plus).

```bash
npm install        # une seule fois : installe React, Vite et les polices
npm run dev        # ouvre le site sur http://localhost:5173, et le recharge à chaque modification
npm run build      # fabrique le site final dans le dossier dist/
npm run preview    # montre le site fabriqué, pour une dernière vérification
```

## Modifier le contenu : un seul fichier

Tous les textes, en français et en anglais, sont dans **`src/content.ts`**. On n'a pas besoin de
toucher au reste pour mettre le site à jour.

| Je veux…                                 | Dans `src/content.ts`                                                         |
| ---------------------------------------- | ----------------------------------------------------------------------------- |
| ajouter une compétence                   | `skillGroups` : ajouter une ligne dans `items`                                |
| ajouter une famille de compétences       | `skillGroups` : copier un bloc `{ title, items }`                             |
| changer mes niveaux                      | `selfRatings` (de 0 à 100)                                                    |
| ajouter un projet                        | `projects` : copier un bloc. `featured: true` = grande fiche avec code        |
| ajouter une étape du parcours            | `journey` : copier un bloc                                                    |
| corriger une date                        | `journey` : chercher `TODO`, deux dates restent à confirmer                   |
| changer mon e-mail, ajouter LinkedIn     | `identity`                                                                    |
| changer les citations                    | `offChain.stoicism.quotes`                                                    |
| changer les textes de la partie Médecine | `medicine`                                                                    |
| changer le CV à télécharger              | remplacer les deux PDF de `public/cv/` (mêmes noms), ou changer `identity.cv` |
| placer un lieu sur la carte des voyages  | `travels.places` : `at: [latitude, longitude]`                                |
| ajouter des photos de voyage             | `travels.places` (voir ci-dessous)                                            |
| remplacer l'enregistrement de piano      | `offChain.piano.recording` (voir ci-dessous)                                  |

Chaque texte a deux versions :

```ts
{ fr: 'Faire mieux qu’hier', en: 'Better than yesterday' }
```

Le nombre de projets par langage (les barres de la section Compétences) est compté tout seul à
partir de la liste `projects`.

### Ajouter des photos

1. Déposer les fichiers dans `public/photos/<lieu>/` (en JPEG, environ 1100 pixels de haut).
2. Dans `travels.places`, ajouter un bloc par photo : `{ src, width, height, alt }`.
   `width` et `height` sont la taille du fichier en pixels ; `alt` décrit la photo.
3. Pour un nouveau lieu, copier un bloc entier `{ id, name, country, photos }`.

Avant de publier une photo prise avec un téléphone, penser à retirer ses métadonnées : elles
peuvent contenir le lieu exact de la prise de vue. Celles qui sont déjà dans le projet n'en ont plus.

### Remplacer l'enregistrement de piano

Déposer le nouveau fichier (MP3) dans `public/audio/`, puis écrire son nom dans
`offChain.piano.recording`, par exemple `'audio/fur-elise.mp3'`. La forme d'onde affichée est
calculée à partir du fichier : il n'y a rien d'autre à faire.

## Organisation du code

```
src/
  content.ts        tout le contenu du site (français et anglais)
  App.tsx           l'ordre des sections
  i18n.tsx          la langue en cours
  components/       une section ou un élément par fichier
    Hero.tsx          l'accueil : le prénom dont chaque lettre joue une note
    ChainDemo.tsx     la mini-blockchain (SHA-256 et preuve de travail, pour de vrai)
    Skills.tsx        les compétences
    Projects.tsx      les projets, avec CodeBlock.tsx pour les extraits de code
    Journey.tsx       le parcours
    Chess.tsx         l'échiquier qui rejoue une partie
    Calisthenics.tsx  le personnage à la barre de traction
    Piano.tsx         l'enregistrement, le clavier et la partition qui défile
    Travels.tsx       la galerie de photos
    Stoic.tsx         les citations
  hooks/            petites fonctions réutilisées (élément visible à l'écran, thème, animation)
  lib/              sha256.ts, synth.ts (le son du piano), chess.ts (la partie), score.ts (la partition)
  styles/
    tokens.css        les couleurs et les polices : c'est ici qu'on change la palette
    base.css, nav.css, hero.css, sections.css, offchain.css
public/
  audio/            l'enregistrement de piano
  photos/           les photos de voyage
```

## Changer les couleurs

Tout part de `src/styles/tokens.css`. Les couleurs y sont définies trois fois : le thème sombre en
haut, puis le thème clair deux fois (une fois pour suivre le réglage de l'appareil, une fois pour
le bouton du site). Quand on change une couleur claire, on la change aux deux endroits.

## Mettre le site en ligne

`npm run build` fabrique le dossier `dist/`. C'est ce dossier qu'on dépose chez un hébergeur.

- **Vercel ou Netlify** : relier le dépôt GitHub, commande `npm run build`, dossier `dist`.
- **GitHub Pages** : dans `vite.config.ts`, remplacer `base: './'` par `base: '/nom-du-depot/'`.

## Ce qui est vrai dans ce site

- Les projets, leurs dates et leurs extraits de code viennent de mon GitHub (github.com/xyz899).
- Les deux contrats annoncés comme vérifiés le sont sur Etherscan (réseau de test Sepolia).
- La mini-blockchain de l'accueil calcule de vrais hash SHA-256 et mine de vrais nonces.
- La partie d'échecs est la Partie de l'Opéra (Morphy, 1858), coup par coup.
- Le piano joue les huit premières mesures de Für Elise ; l'enregistrement est le mien, sans retouche.

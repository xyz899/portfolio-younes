// ─────────────────────────────────────────────────────────────────────────────
//  TOUT LE CONTENU DU SITE EST ICI.
//  Pour ajouter une compétence, un projet ou une étape du parcours, on modifie
//  ce fichier et rien d’autre. Chaque texte existe en français (fr) et en
//  anglais (en) : le bouton FR / EN du site passe de l’un à l’autre.
// ─────────────────────────────────────────────────────────────────────────────

export type Lang = 'fr' | 'en';

/** Un texte dans les deux langues. */
export interface Text {
  fr: string;
  en: string;
}

/** Raccourci pour un texte identique dans les deux langues (un nom propre, par exemple). */
const same = (value: string): Text => ({ fr: value, en: value });

// ── Identité ────────────────────────────────────────────────────────────────

export const identity = {
  /** Le prénom affiché en très grand. Six lettres : chacune joue une note. */
  firstName: 'Younes',
  fullName: 'Younes B.',
  role: {
    fr: 'Étudiant en santé, développeur autodidacte',
    en: 'Pre-med student, self-taught developer',
  },
  lede: {
    fr: 'Je prépare l’entrée en médecine. Avant cela, j’ai appris seul à programmer : des smart contracts sur Ethereum, du Rust, du TypeScript, du Python et des interfaces web.',
    en: 'I am preparing for medical school. Before that, I taught myself to code: smart contracts on Ethereum, Rust, TypeScript, Python and web interfaces.',
  },
  /** Affiche « Ouvert aux opportunités ». Mettre false pour le masquer. */
  available: true,
  githubHandle: 'xyz899',
  github: 'https://github.com/xyz899',
  email: 'frostxeth@gmail.com',
  /** Adresse complète du profil LinkedIn. Vide = le lien n’apparaît pas. */
  linkedin: '',
  /** Le CV à télécharger, un fichier par langue, rangé dans public/cv/. Vide = le bouton disparaît. */
  cv: { fr: 'cv/cv-younes-b-fr.pdf', en: 'cv/cv-younes-b-en.pdf' },
};

// ── Accueil : la mini-blockchain ────────────────────────────────────────────
// Une ligne par bloc. Le visiteur peut les modifier pour « casser » la chaîne.

export const chainBlocks: Text[] = [
  same('Younes B.'),
  same('Solidity, Rust, TypeScript, Python, C++'),
  { fr: 'Faire mieux qu’hier', en: 'Better than yesterday' },
];

// ── Mots d’ordre (ils se remplissent au défilement) ────────────────────────────────────────────────────────

export const mottos: Text[] = [
  { fr: 'Apprendre', en: 'Keep learning' },
  { fr: 'Trouver des solutions', en: 'Find solutions' },
  { fr: 'Relever les défis', en: 'Take on challenges' },
  { fr: 'Faire mieux qu’hier', en: 'Better than yesterday' },
  { fr: 'Accepter l’échec', en: 'Embrace failure' },
];

// ── Profil ──────────────────────────────────────────────────────────────────

export const profile = {
  paragraphs: [
    {
      fr: 'Après un baccalauréat en technologie mécanique, j’ai fait une première année de génie mécanique à Strasbourg. Ce n’était pas ma voie. J’ai alors appris à programmer seul.',
      en: 'After a baccalauréat in mechanical technology, I spent a first year studying mechanical engineering in Strasbourg. It wasn’t my path. So I taught myself to code.',
    },
    {
      fr: 'À partir de 2022, j’ai surtout travaillé autour d’Ethereum : des smart contracts en Solidity, une DAO à démocratie délégative, des NFT et ZephyrAssets, une place de marché pour tokeniser des actifs réels. À côté, j’ai écrit du Rust, du TypeScript, du Python et du C++.',
      en: 'From 2022 on, I worked mostly around Ethereum: smart contracts in Solidity, a delegative-democracy DAO, NFTs, and ZephyrAssets, a marketplace for tokenizing real-world assets. Alongside that, I wrote Rust, TypeScript, Python and C++.',
    },
    {
      fr: 'Aujourd’hui, je me suis réorienté : je suis en LAS, la licence accès santé, pour entrer en médecine.',
      en: 'Today I have changed direction: I am in LAS, the French health-access degree, to get into medical school.',
    },
    {
      fr: 'Je comprends vite comment un système fonctionne, et quand quelque chose casse, je cherche jusqu’à trouver la solution. J’aime apprendre, les défis ne me font pas peur, et j’essaie chaque jour de faire mieux que la veille.',
      en: 'I quickly understand how a system works, and when something breaks I keep looking until I find the fix. I love learning, challenges don’t scare me, and every day I try to do better than the day before.',
    },
  ] as Text[],
  /** La phrase de mon profil GitHub. */
  quote: {
    fr: 'La vie est faite de hauts et de bas, et chaque défi est une occasion de grandir.',
    en: 'Life is a blend of highs and lows, and each challenge is an opportunity for growth.',
  },
  /** Chiffres clés. `value` est animé à l’affichage, sauf si `plain` vaut true. */
  facts: [
    { value: 19, label: { fr: 'dépôts publics sur GitHub', en: 'public repositories on GitHub' } },
    { value: 5, label: { fr: 'langages de programmation', en: 'programming languages' } },
    { value: 2, label: { fr: 'contrats vérifiés sur Sepolia', en: 'contracts verified on Sepolia' } },
    { value: 2022, plain: true, label: { fr: 'mon arrivée sur GitHub', en: 'the year I joined GitHub' } },
  ] as Array<{ value: number; plain?: boolean; label: Text }>,
};

// ── Compétences ─────────────────────────────────────────────────────────────

/** Les langages. Le nombre de projets par langage est compté tout seul à partir de `projects`. */
export const languages = [
  { id: 'solidity', name: 'Solidity' },
  { id: 'rust', name: 'Rust' },
  { id: 'typescript', name: 'TypeScript' },
  { id: 'cpp', name: 'C++' },
  { id: 'python', name: 'Python' },
] as const;

export type LanguageId = (typeof languages)[number]['id'];

/** Niveaux auto-évalués, repris de mon CV. `value` va de 0 à 100. */
export const selfRatings: Array<{ label: Text; value: number }> = [
  { label: same('Smart contracts'), value: 87 },
  { label: { fr: 'Architecture blockchain', en: 'Blockchain architecture' }, value: 81 },
  { label: { fr: 'DeFi', en: 'DeFi' }, value: 75 },
  { label: { fr: 'Programmation système', en: 'System-level programming' }, value: 75 },
  { label: { fr: 'Apprentissage continu et adaptabilité', en: 'Continuous learning and adaptability' }, value: 94 },
];

/**
 * Les familles de compétences.
 * Pour ajouter une compétence : ajouter une ligne dans `items`.
 * Pour ajouter une famille : copier un bloc { title, items } entier.
 */
export const skillGroups: Array<{ title: Text; items: Text[] }> = [
  {
    title: { fr: 'Ethereum et smart contracts', en: 'Ethereum and smart contracts' },
    items: [
      same('Solidity'),
      same('OpenZeppelin'),
      same('ERC-20'),
      same('ERC-721'),
      { fr: 'gouvernance on-chain (Governor, Timelock)', en: 'on-chain governance (Governor, Timelock)' },
      same('Hardhat'),
      same('Foundry'),
      same('ethers.js'),
      { fr: 'tests de contrats', en: 'contract testing' },
      { fr: 'sécurité des smart contracts', en: 'smart contract security' },
      { fr: 'déploiement et vérification sur Sepolia', en: 'deployment and verification on Sepolia' },
      same('DeFi'),
      { fr: 'registres distribués', en: 'distributed ledgers' },
    ],
  },
  {
    title: { fr: 'Web et interfaces', en: 'Web and interfaces' },
    items: [
      same('React'),
      same('Next.js'),
      same('TypeScript'),
      same('Tailwind CSS'),
      { fr: 'HTML et CSS', en: 'HTML and CSS' },
      { fr: 'conception UI et UX', en: 'UI and UX design' },
    ],
  },
  {
    title: { fr: 'Systèmes et résolution de problèmes', en: 'Systems and problem solving' },
    items: [
      { fr: 'compréhension des systèmes informatiques', en: 'understanding of computer systems' },
      { fr: 'diagnostic et dépannage', en: 'troubleshooting' },
      { fr: 'programmation système (Rust, C++)', en: 'system-level programming (Rust, C++)' },
      { fr: 'automatisation (Python, Selenium)', en: 'automation (Python, Selenium)' },
      { fr: 'Git et GitHub', en: 'Git and GitHub' },
      same('GitHub Actions'),
      { fr: 'ligne de commande', en: 'command line' },
    ],
  },
  {
    title: { fr: 'Intelligence artificielle', en: 'Artificial intelligence' },
    items: [
      { fr: 'bonnes connaissances des outils d’IA', en: 'solid knowledge of AI tools' },
      {
        fr: 'je sais m’en servir pour apprendre, coder et résoudre un problème',
        en: 'I know how to use them to learn, code and solve problems',
      },
    ],
  },
  {
    title: { fr: 'Investissement', en: 'Investing' },
    items: [
      { fr: 'crypto-monnaies', en: 'cryptocurrencies' },
      { fr: 'tokenomics', en: 'tokenomics' },
    ],
  },
  {
    title: { fr: 'Langues', en: 'Languages' },
    items: [
      { fr: 'français (courant)', en: 'French (fluent)' },
      { fr: 'anglais (très bon niveau)', en: 'English (very good)' },
    ],
  },
];

// ── Projets ─────────────────────────────────────────────────────────────────

export type ProjectStatus = 'wip' | 'done';

export interface Project {
  id: string;
  name: string;
  /** Adresse du dépôt GitHub. */
  repo: string;
  /** Année ou période, telle qu’elle doit s’afficher. */
  period: string;
  /** true = grande fiche avec extrait de code ; false = ligne dans la liste. */
  featured: boolean;
  status: ProjectStatus;
  /** Langages du projet (identifiants de la liste `languages`). */
  languages: LanguageId[];
  /** Outils et bibliothèques, affichés sous la description. */
  stack: string[];
  summary: Text;
  details?: Text;
  /** Liens supplémentaires (le lien GitHub est ajouté automatiquement). */
  links?: Array<{ label: Text; url: string }>;
  /** Extrait de code tiré du dépôt, affiché sur les grandes fiches. */
  code?: { file: string; language: 'solidity' | 'rust' | 'python'; text: string };
  stars?: number;
  forks?: number;
}

const gh = (name: string) => `https://github.com/xyz899/${name}`;

export const projects: Project[] = [
  {
    id: 'zephyr',
    name: 'ZephyrAssets',
    repo: gh('Zephyr-Assets'),
    period: '2023 – 2024',
    featured: true,
    status: 'wip',
    languages: ['solidity', 'typescript'],
    stack: ['Solidity 0.8', 'Foundry', 'OpenZeppelin', 'Next.js 14', 'Tailwind CSS'],
    summary: {
      fr: 'Une place de marché sur Ethereum pour tokeniser des actifs réels : immobilier, véhicules, bijoux, œuvres d’art.',
      en: 'A marketplace on Ethereum for tokenizing real-world assets: real estate, vehicles, jewelry, art.',
    },
    details: {
      fr: 'Chaque actif devient un NFT ERC-721. Le contrat AssetManager gère l’inscription des utilisateurs, la création des actifs, la mise en vente et l’achat de pair à pair. Les contrats sont testés avec Foundry, l’interface est en Next.js.',
      en: 'Each asset becomes an ERC-721 NFT. The AssetManager contract handles user registration, asset creation, listing and peer-to-peer purchase. The contracts are tested with Foundry; the interface is built with Next.js.',
    },
    code: {
      file: 'AssetsManagerV1.sol',
      language: 'solidity',
      text: `struct Assets {
    address holderAddress;
    bytes32 assetId;
    string description;
    uint256 price;
    assetType classType;
}

enum assetType {
    realEstate,
    vehicle,
    jewelry,
    commodities,
    accessories,
    other
}`,
    },
  },
  {
    id: 'dao',
    name: 'Delegative Democracy DAO',
    repo: gh('delegativeDemocracy'),
    period: '2023 – 2024',
    featured: true,
    status: 'done',
    languages: ['solidity', 'typescript'],
    stack: ['Solidity 0.8', 'OpenZeppelin Governor', 'Hardhat', 'ethers.js 6', 'TypeScript'],
    summary: {
      fr: 'Une gouvernance on-chain où les détenteurs de jetons votent eux-mêmes ou délèguent leur voix.',
      en: 'On-chain governance where token holders vote themselves or delegate their vote.',
    },
    details: {
      fr: 'Un jeton de gouvernance ERC-20 (D4C), un contrat Governor et un Timelock. Les scripts de déploiement sont en TypeScript, et un test suit tout le cycle : proposition, vote, file d’attente, exécution. Le contrat GovernorD4C est déployé et vérifié sur Sepolia.',
      en: 'An ERC-20 governance token (D4C), a Governor contract and a Timelock. Deployment scripts are in TypeScript, and one test follows the whole cycle: propose, vote, queue, execute. The GovernorD4C contract is deployed and verified on Sepolia.',
    },
    links: [
      {
        label: { fr: 'Contrat vérifié sur Etherscan', en: 'Verified contract on Etherscan' },
        url: 'https://sepolia.etherscan.io/address/0xD867E481A3cC47F3AEBf4C188dc08e1efcC70B18#code',
      },
    ],
    code: {
      file: 'GovernorD4C.sol',
      language: 'solidity',
      text: `contract GovernorD4C is
    Governor,
    GovernorSettings,
    GovernorCountingSimple,
    GovernorStorage,
    GovernorVotes,
    GovernorVotesQuorumFraction,
    GovernorTimelockControl
{`,
    },
  },
  {
    id: 'nft',
    name: 'Sepolia NFT',
    repo: gh('deployingNFTsSP'),
    period: '2023',
    featured: true,
    status: 'done',
    languages: ['solidity', 'typescript'],
    stack: ['Solidity 0.8', 'OpenZeppelin', 'Hardhat', 'hardhat-deploy', 'TypeScript'],
    summary: {
      fr: 'Un NFT ERC-721 déployé sur le réseau de test Sepolia, avec Hardhat et TypeScript.',
      en: 'An ERC-721 NFT deployed on the Sepolia test network, with Hardhat and TypeScript.',
    },
    details: {
      fr: 'Un contrat avec des rôles (minter, pauser), la mise en pause des transferts et la destruction de jetons. Script de déploiement, script de mint et tests. Le contrat Testo (TST) est déployé et vérifié sur Sepolia.',
      en: 'A contract with roles (minter, pauser), pausable transfers and burnable tokens. Deployment script, mint script and tests. The Testo (TST) contract is deployed and verified on Sepolia.',
    },
    links: [
      {
        label: { fr: 'Contrat vérifié sur Etherscan', en: 'Verified contract on Etherscan' },
        url: 'https://sepolia.etherscan.io/address/0x01249e63092588195D4FdAfF75c68F27FF9f363a#code',
      },
    ],
    code: {
      file: 'testoNFTv0.sol',
      language: 'solidity',
      text: `function pause() public onlyRole(PAUSER_ROLE) {
    _pause();
}

function safeMint(address to) public onlyRole(MINTER_ROLE) {
    uint256 tokenId = _nextTokenId++;
    _safeMint(to, tokenId);
}`,
    },
  },
  {
    id: 'race',
    name: 'Decentralized Race Register',
    repo: gh('DecentralizedRaceRegister'),
    period: '2023 – 2024',
    featured: true,
    status: 'done',
    languages: ['solidity'],
    stack: ['Solidity 0.8', 'Foundry'],
    summary: {
      fr: 'Un contrat Solidity qui gère les inscriptions à une course à pied et leur paiement.',
      en: 'A Solidity contract that handles registrations and payments for a running race.',
    },
    details: {
      fr: 'Quatre distances (10, 12, 21 et 42 km), un tarif réduit pour les mineurs, l’annulation d’une inscription et des erreurs personnalisées. Tests et mesures de gas avec Foundry.',
      en: 'Four distances (10, 12, 21 and 42 km), a reduced fee for minors, cancellation and custom errors. Tests and gas snapshots with Foundry.',
    },
    code: {
      file: 'RaceMarathon.sol',
      language: 'solidity',
      text: `enum RaceType {
    Race10,
    Race12,
    Race21,
    Race42
}

uint256 public immutable REQUIRED_ETHER = 2 ether;
uint256 public immutable REQUIRED_ETHER_DISCOUNT = 1.5 ether;`,
    },
  },
  {
    id: 'rust-blockchain',
    name: 'Rust Blockchain',
    repo: gh('a_Rust_Blockchain'),
    period: '2023 – 2024',
    featured: false,
    status: 'wip',
    languages: ['rust'],
    stack: ['sha2', 'rand'],
    summary: {
      fr: 'Une blockchain minimale en Rust : blocs, nonce, horodatage, SHA-256.',
      en: 'A minimal blockchain in Rust: blocks, nonce, timestamp, SHA-256.',
    },
  },
  {
    id: 'dsa',
    name: 'DSA',
    repo: gh('DSA'),
    period: '2023 – 2024',
    featured: false,
    status: 'wip',
    languages: ['rust'],
    stack: [],
    summary: {
      fr: 'Structures de données et algorithmes en Rust : recherche binaire, liste chaînée, pointeurs bruts.',
      en: 'Data structures and algorithms in Rust: binary search, linked list, raw pointers.',
    },
  },
  {
    id: 'password-maker',
    name: 'Password Maker',
    repo: gh('password-maker'),
    period: '2023',
    featured: false,
    status: 'done',
    languages: ['rust'],
    stack: ['rand'],
    forks: 1,
    summary: {
      fr: 'Un générateur de mots de passe en ligne de commande, de la longueur voulue.',
      en: 'A command-line password generator, any length you ask for.',
    },
  },
  {
    id: 'guessing-game',
    name: 'Guessing Game',
    repo: gh('guessing_game'),
    period: '2023',
    featured: false,
    status: 'done',
    languages: ['rust'],
    stack: ['rand'],
    summary: {
      fr: 'Un jeu de devinette en Rust, dans le terminal.',
      en: 'A number-guessing game in Rust, in the terminal.',
    },
  },
  {
    id: 'rust-calculator',
    name: 'Rust Calculator',
    repo: gh('Rust_Calculator'),
    period: '2023',
    featured: false,
    status: 'wip',
    languages: ['rust'],
    stack: [],
    summary: {
      fr: 'Une calculatrice en ligne de commande, en Rust.',
      en: 'A command-line calculator in Rust.',
    },
  },
  {
    id: 'pinterest',
    name: 'Pinterest Image Downloader',
    repo: gh('pinterest_img_search_downloader'),
    period: '2023',
    featured: false,
    status: 'done',
    languages: ['python'],
    stack: ['Selenium', 'Pillow'],
    stars: 1,
    summary: {
      fr: 'Télécharge des images avec Selenium, puis augmente leur résolution par lot.',
      en: 'Downloads images with Selenium, then upscales them in bulk.',
    },
  },
  {
    id: 'temperature',
    name: 'Temperature Converter',
    repo: gh('temperature-converter'),
    period: '2024',
    featured: false,
    status: 'done',
    languages: ['cpp'],
    stack: [],
    summary: {
      fr: 'Un convertisseur Celsius, Fahrenheit et Kelvin en C++.',
      en: 'A Celsius, Fahrenheit and Kelvin converter in C++.',
    },
  },
  {
    id: 'cpp-blockchain',
    name: 'Blockchain Demo',
    repo: gh('Blockchain_Demo'),
    period: '2023',
    featured: false,
    status: 'wip',
    languages: ['cpp'],
    stack: [],
    summary: {
      fr: 'L’ébauche d’une blockchain en C++.',
      en: 'The first draft of a blockchain in C++.',
    },
  },
];

/** Dépôts d’autres auteurs que j’ai forkés pour les étudier. */
export const studiedRepos: Array<{ name: string; url: string }> = [
  { name: 'CryptoZombies', url: gh('cryptozombies-lesson-code') },
  { name: 'Uniswap v3-core', url: gh('v3-core') },
  { name: 'hardhat-security-fcc', url: gh('hardhat-security-fcc') },
  { name: 'dao-template', url: gh('dao-template') },
];

// ── Parcours ────────────────────────────────────────────────────────────────

export interface Step {
  /** L’année ou la période. */
  when: Text;
  /** true = date approximative : un « ≈ » s’affiche devant. */
  approximate?: boolean;
  category: Text;
  title: Text;
  place?: Text;
  text?: Text;
}

export const journey: Step[] = [
  {
    when: same('2018 – 2021'),
    category: { fr: 'Études', en: 'Education' },
    title: { fr: 'Baccalauréat en technologie mécanique', en: 'Baccalauréat in mechanical technology' },
    place: same('Lycée Albert Londres'),
  },
  {
    // TODO Younes : confirmer les années exactes.
    when: same('2021 – 2022'),
    approximate: true,
    category: { fr: 'Études', en: 'Education' },
    title: { fr: 'Première année de génie mécanique', en: 'First year of mechanical engineering studies' },
    place: same('Strasbourg'),
    text: {
      fr: 'Ce n’était pas ma voie. Je me tourne vers la programmation.',
      en: 'It wasn’t my path. I turn to programming.',
    },
  },
  {
    when: same('2022'),
    category: { fr: 'Autodidacte', en: 'Self-taught' },
    title: { fr: 'J’apprends à programmer seul', en: 'I teach myself to code' },
    text: {
      fr: 'Premiers sites web et premières interfaces : UI et UX. J’ouvre mon compte GitHub en septembre.',
      en: 'First websites and interfaces: UI and UX. I open my GitHub account in September.',
    },
  },
  {
    when: same('2023'),
    category: same('Ethereum'),
    title: { fr: 'Smart contracts sur Ethereum', en: 'Smart contracts on Ethereum' },
    place: { fr: 'Formation Cyfrin Updraft', en: 'Cyfrin Updraft course' },
    text: {
      fr: 'Sécurité et développement de smart contracts. Mes premiers contrats publiés : un registre d’inscriptions à une course en août, une DAO en octobre, un NFT déployé sur Sepolia en novembre.',
      en: 'Smart contract security and development. My first published contracts: a race registration contract in August, a DAO in October, an NFT deployed on Sepolia in November.',
    },
  },
  {
    when: same('2023'),
    category: { fr: 'Python, Rust, C++', en: 'Python, Rust, C++' },
    title: { fr: 'D’autres langages', en: 'More languages' },
    text: {
      fr: 'De l’automatisation en Python avec Selenium, puis mes premiers programmes en Rust : un générateur de mots de passe, des structures de données, le début d’une blockchain. Premiers pas en C++.',
      en: 'Automation in Python with Selenium, then my first Rust programs: a password generator, data structures, the start of a blockchain. First steps in C++.',
    },
  },
  {
    when: same('2024'),
    category: { fr: 'Ethereum et web', en: 'Ethereum and web' },
    title: same('ZephyrAssets'),
    text: {
      fr: 'Une place de marché pour tokeniser des actifs réels : des contrats Solidity testés avec Foundry, une interface en Next.js et Tailwind CSS.',
      en: 'A marketplace for tokenizing real-world assets: Solidity contracts tested with Foundry, an interface in Next.js and Tailwind CSS.',
    },
  },
  {
    // TODO Younes : remplacer « En parallèle » par l’année du projet.
    when: { fr: 'En parallèle', en: 'Alongside' },
    category: { fr: 'Entrepreneuriat', en: 'Entrepreneurship' },
    title: { fr: 'Export d’automobiles vers l’Algérie', en: 'Exporting cars to Algeria' },
    text: {
      fr: 'J’ai travaillé sur un projet d’export de véhicules vers l’Algérie. Il n’a pas abouti.',
      en: 'I worked on a project to export vehicles to Algeria. It did not go through.',
    },
  },
  {
    when: { fr: 'Aujourd’hui', en: 'Today' },
    category: { fr: 'Études', en: 'Education' },
    title: { fr: 'Licence accès santé (LAS)', en: 'Health-access degree (LAS)' },
    // TODO Younes : ajouter l’université dans un champ `place`, comme pour les autres étapes.
    text: {
      fr: 'Je me réoriente vers la médecine : première année de LAS.',
      en: 'I am changing direction towards medicine: first year of LAS.',
    },
  },
];

// ── Médecine ────────────────────────────────────────────────────────────────

export const medicine = {
  lead: {
    fr: 'Aujourd’hui, je suis en LAS, la licence accès santé : une première année pour entrer en médecine.',
    en: 'Today I am in LAS, the French health-access degree: a first year to get into medical school.',
  },
  text: {
    fr: 'Voici trois mécanismes que j’aime particulièrement, animés.',
    en: 'Here are three mechanisms I particularly like, animated.',
  },
  note: {
    fr: 'Schémas simplifiés, dessinés pour ce site.',
    en: 'Simplified diagrams, drawn for this site.',
  },
  heart: {
    title: { fr: 'Le battement du cœur', en: 'The heartbeat' },
    text: {
      fr: 'Une onde électrique parcourt le cœur à chaque battement. Elle le fait se contracter et l’électrocardiogramme en garde la trace.',
      en: 'An electrical wave runs through the heart at every beat. It makes the heart contract, and the electrocardiogram records it.',
    },
    alt: {
      fr: 'Schéma animé d’un cœur en coupe : l’onde de dépolarisation part du nœud sinusal, traverse les oreillettes puis les ventricules, qui éjectent le sang',
      en: 'Animated diagram of a heart in section: the depolarization wave starts at the sinus node, crosses the atria then the ventricles, which eject the blood',
    },
    labels: {
      rightAtrium: { fr: 'OD', en: 'RA' },
      leftAtrium: { fr: 'OG', en: 'LA' },
      rightVentricle: { fr: 'VD', en: 'RV' },
      leftVentricle: { fr: 'VG', en: 'LV' },
      venaCava: { fr: 'veine cave', en: 'vena cava' },
      aorta: { fr: 'aorte', en: 'aorta' },
      pulmonary: { fr: 'tronc pulmonaire', en: 'pulmonary trunk' },
      sinusNode: { fr: 'nœud sinusal', en: 'sinus node' },
    },
    /** Les cinq temps du battement, dans l’ordre. */
    phases: [
      {
        name: { fr: 'Oreillettes', en: 'Atria' },
        text: {
          fr: 'Le nœud sinusal donne le départ. L’onde traverse les oreillettes, qui se contractent : c’est l’onde P.',
          en: 'The sinus node fires. The wave crosses the atria, which contract: this is the P wave.',
        },
      },
      {
        name: { fr: 'Nœud auriculo-ventriculaire', en: 'Atrioventricular node' },
        text: {
          fr: 'Il retient l’onde un instant : les ventricules finissent de se remplir.',
          en: 'It holds the wave for a moment: the ventricles finish filling.',
        },
      },
      {
        name: { fr: 'Faisceau de His', en: 'Bundle of His' },
        text: {
          fr: 'L’onde descend par le faisceau de His, ses deux branches et le réseau de Purkinje : c’est le complexe QRS.',
          en: 'The wave travels down the bundle of His, its two branches and the Purkinje network: this is the QRS complex.',
        },
      },
      {
        name: { fr: 'Systole', en: 'Systole' },
        text: {
          fr: 'Les ventricules se contractent et éjectent le sang dans l’aorte et le tronc pulmonaire. Puis ils se repolarisent : c’est l’onde T.',
          en: 'The ventricles contract and eject blood into the aorta and the pulmonary trunk. Then they repolarize: this is the T wave.',
        },
      },
      {
        name: { fr: 'Diastole', en: 'Diastole' },
        text: {
          fr: 'Le cœur se relâche et les ventricules se remplissent de nouveau.',
          en: 'The heart relaxes and the ventricles fill again.',
        },
      },
    ],
  },
  willis: {
    title: { fr: 'Le polygone de Willis', en: 'The circle of Willis' },
    text: {
      fr: 'À la base du cerveau, les artères forment un cercle. Si l’une d’elles se bouche, le sang peut arriver par un autre chemin.',
      en: 'At the base of the brain, the arteries form a circle. If one of them is blocked, blood can arrive by another route.',
    },
    alt: {
      fr: 'Schéma animé du polygone de Willis vu de dessous : le sang arrive par les carotides internes et le tronc basilaire, puis part dans les artères cérébrales',
      en: 'Animated diagram of the circle of Willis seen from below: blood arrives through the internal carotids and the basilar artery, then leaves through the cerebral arteries',
    },
    front: { fr: 'avant', en: 'front' },
    back: { fr: 'arrière', en: 'back' },
    normalText: {
      fr: 'En temps normal, très peu de sang passe par les artères communicantes.',
      en: 'Normally, very little blood flows through the communicating arteries.',
    },
    blockedText: {
      fr: 'Carotide bouchée : les artères communicantes prennent le relais et alimentent ce côté.',
      en: 'Carotid blocked: the communicating arteries take over and supply that side.',
    },
    codes: {
      anterior: { fr: 'ACA', en: 'ACA' },
      anteriorComm: { fr: 'ACoA', en: 'ACoA' },
      middle: { fr: 'ACM', en: 'MCA' },
      carotid: { fr: 'ACI', en: 'ICA' },
      posteriorComm: { fr: 'ACoP', en: 'PCoA' },
      posterior: { fr: 'ACP', en: 'PCA' },
      basilar: { fr: 'TB', en: 'BA' },
      vertebral: { fr: 'AV', en: 'VA' },
    },
    legend: [
      { code: { fr: 'ACA', en: 'ACA' }, name: { fr: 'artère cérébrale antérieure', en: 'anterior cerebral artery' } },
      { code: { fr: 'ACoA', en: 'ACoA' }, name: { fr: 'artère communicante antérieure', en: 'anterior communicating artery' } },
      { code: { fr: 'ACM', en: 'MCA' }, name: { fr: 'artère cérébrale moyenne', en: 'middle cerebral artery' } },
      { code: { fr: 'ACI', en: 'ICA' }, name: { fr: 'artère carotide interne', en: 'internal carotid artery' } },
      { code: { fr: 'ACoP', en: 'PCoA' }, name: { fr: 'artère communicante postérieure', en: 'posterior communicating artery' } },
      { code: { fr: 'ACP', en: 'PCA' }, name: { fr: 'artère cérébrale postérieure', en: 'posterior cerebral artery' } },
      { code: { fr: 'TB', en: 'BA' }, name: { fr: 'tronc basilaire', en: 'basilar artery' } },
      { code: { fr: 'AV', en: 'VA' }, name: { fr: 'artères vertébrales', en: 'vertebral arteries' } },
    ],
  },
  mitochondrion: {
    title: { fr: 'La fabrication de l’ATP', en: 'Making ATP' },
    text: {
      fr: 'Dans la membrane interne de la mitochondrie, les électrons passent de complexe en complexe jusqu’à l’oxygène. Les complexes I, III et IV en profitent pour pomper des protons hors de la matrice. Les protons reviennent par l’ATP synthase, qui tourne et fabrique l’ATP.',
      en: 'In the inner membrane of the mitochondrion, electrons pass from complex to complex until they reach oxygen. Complexes I, III and IV use this to pump protons out of the matrix. The protons flow back through ATP synthase, which turns and makes ATP.',
    },
    alt: {
      fr: 'Schéma animé de la chaîne respiratoire : les électrons vont du NADH à l’oxygène, des protons sont pompés, puis reviennent par l’ATP synthase qui produit l’ATP',
      en: 'Animated diagram of the respiratory chain: electrons go from NADH to oxygen, protons are pumped, then flow back through ATP synthase, which produces ATP',
    },
    labels: {
      space: { fr: 'Espace intermembranaire', en: 'Intermembrane space' },
      matrix: { fr: 'Matrice', en: 'Matrix' },
      synthase: same('ATP synthase'),
      electrons: { fr: 'électrons', en: 'electrons' },
      protons: { fr: 'protons', en: 'protons' },
    },
  },
};

// ── Hors chaîne : échecs, calisthénie, piano, stoïcisme ─────────────────────

export const offChain = {
  intro: {
    fr: 'Loin de l’écran : les échecs, la calisthénie, le piano, les voyages et la philosophie stoïcienne.',
    en: 'Away from the screen: chess, calisthenics, piano, travel and Stoic philosophy.',
  },
  chess: {
    title: { fr: 'Échecs', en: 'Chess' },
    text: {
      fr: 'La Partie de l’Opéra : Paul Morphy contre le duc de Brunswick et le comte Isouard, Paris, 1858. Dix-sept coups, et un mat par la tour.',
      en: 'The Opera Game: Paul Morphy against the Duke of Brunswick and Count Isouard, Paris, 1858. Seventeen moves, ending in a rook checkmate.',
    },
  },
  calisthenics: {
    title: { fr: 'Calisthénie', en: 'Calisthenics' },
    text: {
      fr: 'La musculation au poids du corps. Une barre, de la régularité, et un peu plus qu’hier.',
      en: 'Bodyweight training. A bar, consistency, and a little more than yesterday.',
    },
  },
  piano: {
    title: same('Piano'),
    text: {
      fr: 'Sur le pupitre : Für Elise, de Beethoven. Voici où j’en suis aujourd’hui, sans retouche. Demain, ce sera mieux.',
      en: 'On the music stand: Beethoven’s Für Elise. This is where I am today, unedited. Tomorrow it will be better.',
    },
    /**
     * Mon enregistrement. Pour le remplacer : déposer le nouveau fichier (mp3) dans
     * public/audio/ et écrire ici son nom. Vide = le lecteur n’apparaît pas.
     */
    recording: 'audio/fur-elise.mp3',
    /** Texte au-dessus du clavier, que le site joue lui-même. */
    score: {
      fr: 'La partition, jouée par le site. Le clavier se joue aussi à la main.',
      en: 'The score, played by the site. You can also play the keyboard yourself.',
    },
  },
  stoicism: {
    title: { fr: 'Stoïcisme', en: 'Stoicism' },
    quotes: [
      {
        original: 'Non quia difficilia sunt non audemus, sed quia non audemus difficilia sunt.',
        text: {
          fr: 'Ce n’est pas parce que les choses sont difficiles que nous n’osons pas : c’est parce que nous n’osons pas qu’elles sont difficiles.',
          en: 'It is not because things are difficult that we do not dare; it is because we do not dare that they are difficult.',
        },
        source: { fr: 'Sénèque, Lettres à Lucilius, 104, 26', en: 'Seneca, Letters to Lucilius, 104.26' },
      },
      {
        text: {
          fr: 'Parmi les choses, les unes dépendent de nous, les autres n’en dépendent pas.',
          en: 'Some things are up to us, and others are not.',
        },
        source: { fr: 'Épictète, Manuel, 1', en: 'Epictetus, Enchiridion, 1' },
      },
      {
        text: {
          fr: "Ce qui entrave l'œuvre finit par la servir, et ce qui se dresse sur la route finit par faire avancer.",
          en: 'What hinders the work ends up serving it, and what stands across the road ends up carrying us along it.',
        },
        source: { fr: 'Marc Aurèle, Pensées pour moi-même, V, 20', en: 'Marcus Aurelius, Meditations, 5.20' },
      },
    ] as Array<{ original?: string; text: Text; source: Text }>,
  },
};

// ── Voyages : la galerie de photos ──────────────────────────────────────────
// Pour ajouter une photo : déposer le fichier dans public/photos/<lieu>/ puis ajouter une ligne
// { src, width, height, alt } dans le bon lieu. Pour ajouter un lieu : copier un bloc entier.
// width et height sont la taille du fichier en pixels (ils évitent que la page saute au chargement).

export interface Photo {
  src: string;
  width: number;
  height: number;
  /** Description de la photo, lue par les lecteurs d’écran. */
  alt: Text;
}

export interface Place {
  id: string;
  name: Text;
  country: Text;
  /** Position sur la carte : [latitude, longitude]. On la trouve en cherchant la ville sur une carte en ligne. */
  at: [number, number];
  /** Côté où s’écrit le nom sur la carte. Par défaut : à droite. */
  label?: 'left' | 'right';
  /** Les photos. Liste vide : le lieu apparaît sur la carte avec la mention « photos à venir ». */
  photos: Photo[];
}

export const travels = {
  title: { fr: 'Voyages', en: 'Travels' },
  text: {
    fr: 'Quelques endroits où je suis passé, photographiés en chemin. Cliquez un lieu sur la carte pour voir ses photos.',
    en: 'A few places I have been, photographed along the way. Click a place on the map to see its photos.',
  },
  /** L’ordre de cette liste est celui du trajet dessiné sur la carte. */
  places: [
    {
      // TODO Younes : remplacer par les villes de France où tu es allé, et ajouter les photos.
      id: 'france',
      name: same('France'),
      country: same('Strasbourg'),
      at: [48.573, 7.752],
      photos: [],
    },
    {
      id: 'bournemouth',
      name: same('Bournemouth'),
      country: { fr: 'Angleterre', en: 'England' },
      at: [50.72, -1.88],
      label: 'left',
      photos: [
        {
          src: 'photos/bournemouth/01-chemin-falaise.jpg',
          width: 825,
          height: 1100,
          alt: {
            fr: 'Un chemin de falaise qui descend vers la mer, le soleil dans les nuages',
            en: 'A cliff path leading down to the sea, the sun in the clouds',
          },
        },
        {
          src: 'photos/bournemouth/02-mer-falaise.jpg',
          width: 1467,
          height: 1100,
          alt: { fr: 'La mer vue du haut de la falaise, la plage en contrebas', en: 'The sea from the clifftop, the beach below' },
        },
        {
          src: 'photos/bournemouth/03-barres-front-de-mer.jpg',
          width: 825,
          height: 1100,
          alt: { fr: 'Des barres de street workout bleues sur le front de mer', en: 'Blue street-workout bars on the seafront' },
        },
        {
          src: 'photos/bournemouth/04-baie-nuages.jpg',
          width: 1467,
          height: 1100,
          alt: { fr: 'La baie sous les nuages, la jetée au loin', en: 'The bay under the clouds, the pier in the distance' },
        },
        {
          src: 'photos/bournemouth/05-plage-crepuscule.jpg',
          width: 825,
          height: 1100,
          alt: { fr: 'La plage à la tombée du jour, des traces de pas dans le sable', en: 'The beach at dusk, footprints in the sand' },
        },
        {
          src: 'photos/bournemouth/06-plage-jetee.jpg',
          width: 1467,
          height: 1100,
          alt: {
            fr: 'La plage et les immeubles du front de mer, vus depuis la jetée',
            en: 'The beach and the seafront buildings, seen from the pier',
          },
        },
        {
          src: 'photos/bournemouth/07-place-centrale.jpg',
          width: 825,
          height: 1100,
          alt: { fr: 'La place centrale de Bournemouth et ses pavés', en: 'Bournemouth’s central square and its paving' },
        },
        {
          src: 'photos/bournemouth/08-grand-ciel.jpg',
          width: 1467,
          height: 1100,
          alt: { fr: 'Un grand ciel bleu au-dessus de la mer', en: 'A wide blue sky over the sea' },
        },
        {
          src: 'photos/bournemouth/09-poste-sauveteurs.jpg',
          width: 825,
          height: 1100,
          alt: { fr: 'Un poste de sauveteurs sur la plage', en: 'A lifeguard station on the beach' },
        },
        {
          src: 'photos/bournemouth/10-maisons-front-de-mer.jpg',
          width: 1467,
          height: 1100,
          alt: {
            fr: 'Des maisons blanches au-dessus de la plage, sous un ciel sans nuage',
            en: 'White houses above the beach under a cloudless sky',
          },
        },
        {
          src: 'photos/bournemouth/11-route-bus.jpg',
          width: 825,
          height: 1100,
          alt: { fr: 'Une route bordée d’arbres, vue depuis l’étage d’un bus', en: 'A tree-lined road seen from the top deck of a bus' },
        },
      ],
    },
    {
      id: 'londres',
      name: { fr: 'Londres', en: 'London' },
      country: { fr: 'Angleterre', en: 'England' },
      at: [51.507, -0.128],
      photos: [
        {
          src: 'photos/londres/01-big-ben.jpg',
          width: 825,
          height: 1100,
          alt: { fr: 'Big Ben sous un ciel bleu', en: 'Big Ben under a blue sky' },
        },
        {
          src: 'photos/londres/02-tower-bridge.jpg',
          width: 1467,
          height: 1100,
          alt: { fr: 'Tower Bridge au soleil', en: 'Tower Bridge in the sun' },
        },
        {
          src: 'photos/londres/03-garde.jpg',
          width: 825,
          height: 1100,
          alt: {
            fr: 'Des gardes en tunique rouge alignés devant leur caserne',
            en: 'Guards in red tunics lined up outside their barracks',
          },
        },
        {
          src: 'photos/londres/04-westminster-depuis-la-roue.jpg',
          width: 1467,
          height: 1100,
          alt: {
            fr: 'Le palais de Westminster et Big Ben, vus depuis la grande roue',
            en: 'The Palace of Westminster and Big Ben, seen from the London Eye',
          },
        },
        {
          src: 'photos/londres/05-chinatown.jpg',
          width: 825,
          height: 1100,
          alt: { fr: 'Des lanternes rouges au-dessus d’une rue de Chinatown', en: 'Red lanterns over a street in Chinatown' },
        },
        {
          src: 'photos/londres/06-london-eye.jpg',
          width: 825,
          height: 1100,
          alt: { fr: 'La grande roue London Eye derrière les arbres', en: 'The London Eye behind the trees' },
        },
        {
          src: 'photos/londres/07-horse-guards.jpg',
          width: 1467,
          height: 1100,
          alt: { fr: 'Horse Guards Parade et ses dômes verts', en: 'Horse Guards Parade and its green domes' },
        },
        {
          src: 'photos/londres/08-escalier-musee.jpg',
          width: 825,
          height: 1100,
          alt: { fr: 'Un escalier de musée couvert de céramique et de dorures', en: 'A museum staircase covered in ceramics and gilding' },
        },
        {
          src: 'photos/londres/09-facade-musee.jpg',
          width: 1467,
          height: 1100,
          alt: {
            fr: 'La façade en brique rouge du Victoria and Albert Museum',
            en: 'The red-brick façade of the Victoria and Albert Museum',
          },
        },
        {
          src: 'photos/londres/10-buste-mandela.jpg',
          width: 825,
          height: 1100,
          alt: { fr: 'Le buste de Nelson Mandela sur la rive sud', en: 'The bust of Nelson Mandela on the South Bank' },
        },
        {
          src: 'photos/londres/11-escalier-statue.jpg',
          width: 825,
          height: 1100,
          alt: {
            fr: 'Une statue en haut d’un escalier, entre deux bâtiments de pierre',
            en: 'A statue at the top of a flight of steps, between two stone buildings',
          },
        },
        {
          src: 'photos/londres/12-big-ben-nuit.jpg',
          width: 1399,
          height: 1100,
          alt: { fr: 'Big Ben illuminé, la nuit', en: 'Big Ben lit up at night' },
        },
        {
          src: 'photos/londres/13-meduses.jpg',
          width: 825,
          height: 1100,
          alt: { fr: 'Des méduses dans un aquarium', en: 'Jellyfish in an aquarium' },
        },
        {
          src: 'photos/londres/16-manchot.jpg',
          width: 825,
          height: 1100,
          alt: { fr: 'Un manchot couché sur un rocher, dans un aquarium', en: 'A penguin lying on a rock in an aquarium' },
        },
        {
          src: 'photos/londres/14-whitehall.jpg',
          width: 825,
          height: 1100,
          alt: { fr: 'Une statue équestre sur Whitehall, à la tombée du jour', en: 'An equestrian statue on Whitehall at dusk' },
        },
        {
          src: 'photos/londres/15-navire-tamise.jpg',
          width: 701,
          height: 1100,
          alt: { fr: 'Un navire de guerre amarré sur la Tamise', en: 'A warship moored on the Thames' },
        },
      ],
    },
    {
      // TODO Younes : remplacer par les villes d’Algérie où tu es allé, et ajouter les photos.
      id: 'algerie',
      name: { fr: 'Algérie', en: 'Algeria' },
      country: { fr: 'Alger', en: 'Algiers' },
      at: [36.75, 3.06],
      photos: [],
    },
  ] as Place[],
};

// ── Contact ─────────────────────────────────────────────────────────────────

export const contact = {
  title: { fr: 'Écrivons la suite', en: 'Let’s write what’s next' },
  text: {
    fr: 'Un projet, une idée, une opportunité : écrivez-moi.',
    en: 'A project, an idea, an opportunity: write to me.',
  },
};

// ── Textes de l’interface ───────────────────────────────────────────────────

export const ui = {
  nav: {
    profile: { fr: 'Profil', en: 'Profile' },
    medicine: { fr: 'Médecine', en: 'Medicine' },
    skills: { fr: 'Compétences', en: 'Skills' },
    projects: { fr: 'Projets', en: 'Projects' },
    journey: { fr: 'Parcours', en: 'Journey' },
    offChain: { fr: 'Hors chaîne', en: 'Off-chain' },
    contact: same('Contact'),
    menu: same('Menu'),
    close: { fr: 'Fermer', en: 'Close' },
    theme: { fr: 'Changer de thème', en: 'Switch theme' },
    language: { fr: 'Langue du site', en: 'Site language' },
    skip: { fr: 'Aller au contenu', en: 'Skip to content' },
  },
  hero: {
    available: { fr: 'Ouvert aux opportunités', en: 'Open to opportunities' },
    seeProjects: { fr: 'Voir les projets', en: 'See the projects' },
    openGithub: { fr: 'Ouvrir GitHub', en: 'Open GitHub' },
    downloadCv: { fr: 'Télécharger mon CV', en: 'Download my CV' },
    letters: {
      fr: 'Six lettres, six notes : cliquez-les pour jouer le début de Für Elise.',
      en: 'Six letters, six notes: click them to play the opening of Für Elise.',
    },
  },
  chain: {
    label: { fr: 'Mini-blockchain interactive', en: 'Interactive mini-blockchain' },
    caption: {
      fr: 'Une vraie mini-blockchain : chaque bloc est haché en SHA-256 et miné dans votre navigateur. Modifiez une ligne, la chaîne casse. Minez-la, elle se répare.',
      en: 'A real mini-blockchain: each block is hashed with SHA-256 and mined in your browser. Edit a line and the chain breaks. Mine it and it heals.',
    },
    block: { fr: 'Bloc', en: 'Block' },
    data: { fr: 'Données du bloc', en: 'Block data' },
    nonce: same('nonce'),
    previous: { fr: 'précédent', en: 'previous' },
    hash: same('hash'),
    valid: { fr: 'valide', en: 'valid' },
    invalid: { fr: 'invalide', en: 'invalid' },
    mining: { fr: 'minage', en: 'mining' },
    mine: { fr: 'Miner la chaîne', en: 'Mine the chain' },
    reset: { fr: 'Rétablir le texte', en: 'Restore the text' },
    chainValid: { fr: 'Chaîne valide', en: 'Chain valid' },
    chainBroken: { fr: 'Chaîne cassée', en: 'Chain broken' },
    chainMining: { fr: 'Minage en cours', en: 'Mining' },
  },
  profile: {
    title: { fr: 'Profil', en: 'Profile' },
  },
  medicine: {
    title: { fr: 'Médecine', en: 'Medicine' },
    phases: { fr: 'Les temps du battement', en: 'The stages of the heartbeat' },
    block: { fr: 'Boucher une carotide', en: 'Block a carotid' },
    unblock: { fr: 'Déboucher la carotide', en: 'Unblock the carotid' },
  },
  skills: {
    title: { fr: 'Compétences', en: 'Skills' },
    languages: { fr: 'Langages', en: 'Languages' },
    languagesNote: {
      fr: 'Nombre de projets publics par langage sur GitHub. Cliquez un langage pour voir ses projets.',
      en: 'Number of public projects per language on GitHub. Click a language to see its projects.',
    },
    project: { fr: 'projet', en: 'project' },
    projects: { fr: 'projets', en: 'projects' },
    ratings: { fr: 'Auto-évaluation', en: 'Self-assessment' },
  },
  projects: {
    title: { fr: 'Projets', en: 'Projects' },
    all: { fr: 'Tous', en: 'All' },
    filter: { fr: 'Filtrer par langage', en: 'Filter by language' },
    code: { fr: 'Voir le code sur GitHub', en: 'View the code on GitHub' },
    wip: { fr: 'En cours', en: 'In progress' },
    others: { fr: 'Et aussi', en: 'Also' },
    studied: { fr: 'Dépôts forkés pour étude', en: 'Repositories forked for study' },
    empty: { fr: 'Aucun projet dans ce langage.', en: 'No project in this language.' },
    star: { fr: 'étoile', en: 'star' },
    fork: same('fork'),
  },
  journey: {
    title: { fr: 'Parcours', en: 'Journey' },
  },
  offChain: {
    title: { fr: 'Hors chaîne', en: 'Off-chain' },
    play: { fr: 'Lecture', en: 'Play' },
    pause: same('Pause'),
    previousMove: { fr: 'Coup précédent', en: 'Previous move' },
    nextMove: { fr: 'Coup suivant', en: 'Next move' },
    restart: { fr: 'Recommencer', en: 'Restart' },
    start: { fr: 'Position de départ', en: 'Starting position' },
    check: { fr: 'Échec', en: 'Check' },
    mate: { fr: 'Échec et mat', en: 'Checkmate' },
    white: { fr: 'Blancs', en: 'White' },
    black: { fr: 'Noirs', en: 'Black' },
    moves: { fr: 'Coups de la partie', en: 'Moves of the game' },
    board: { fr: 'Échiquier : la partie se rejoue coup par coup', en: 'Chessboard: the game replays move by move' },
    pullUps: { fr: 'tractions', en: 'pull-ups' },
    pullUp: { fr: 'traction', en: 'pull-up' },
    muscleUp: same('muscle-up'),
    figure: { fr: 'Animation : des tractions puis un muscle-up à la barre', en: 'Animation: pull-ups then a muscle-up on the bar' },
    listen: { fr: 'Écouter', en: 'Listen' },
    stop: { fr: 'Arrêter', en: 'Stop' },
    keyboard: { fr: 'Clavier de piano', en: 'Piano keyboard' },
    recording: { fr: 'Mon enregistrement', en: 'My recording' },
    playRecording: { fr: 'Écouter l’enregistrement', en: 'Play the recording' },
    pauseRecording: { fr: 'Mettre l’enregistrement en pause', en: 'Pause the recording' },
    seek: { fr: 'Position dans l’enregistrement', en: 'Position in the recording' },
    previousPhoto: { fr: 'Photos précédentes', en: 'Previous photos' },
    nextPhoto: { fr: 'Photos suivantes', en: 'Next photos' },
    pauseGallery: { fr: 'Mettre la galerie en pause', en: 'Pause the gallery' },
    playGallery: { fr: 'Faire défiler la galerie', en: 'Play the gallery' },
    places: { fr: 'Choisir un lieu', en: 'Choose a place' },
    gallery: { fr: 'Photos', en: 'Photos' },
    photo: { fr: 'photo', en: 'photo' },
    photos: { fr: 'photos', en: 'photos' },
    map: { fr: 'Carte de mes voyages', en: 'Map of my travels' },
    soon: { fr: 'photos à venir', en: 'photos coming' },
    previousQuote: { fr: 'Citation précédente', en: 'Previous quote' },
    nextQuote: { fr: 'Citation suivante', en: 'Next quote' },
  },
  contact: {
    copy: { fr: 'Copier l’adresse', en: 'Copy the address' },
    copied: { fr: 'Adresse copiée', en: 'Address copied' },
    copyFailed: { fr: 'Sélectionnez puis copiez', en: 'Select, then copy' },
    github: same('GitHub'),
    linkedin: same('LinkedIn'),
    email: { fr: 'E-mail', en: 'Email' },
    cv: same('CV'),
    cvFile: { fr: 'Télécharger le PDF', en: 'Download the PDF' },
  },
  footer: {
    made: {
      fr: 'Fait avec React et TypeScript. Les blocs de l’accueil sont minés dans votre navigateur.',
      en: 'Made with React and TypeScript. The blocks at the top are mined in your browser.',
    },
    top: { fr: 'Haut de page', en: 'Back to top' },
  },
};

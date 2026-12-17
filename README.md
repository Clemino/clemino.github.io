# clemino.github.io

Bibliothèque de cours en ligne : on se connecte avec Google, on ouvre les matières qui nous sont ouvertes, et la progression suit sur tous les appareils.

**Site :** https://clemino.github.io/cours/ · Domaine prévu : `clemi.me`

## Organisation

```
site/                   Publié tel quel sur https://clemino.github.io
├── index.html          Page d'accueil, volontairement blanche
├── cours/              Bibliothèque : connexion, matières, propositions, accès
├── palworld/           Palworld : parcours des objets de collection et liste des donjons. Page autonome venue
│                       de clemino/palworld, dont les coches sont communes à tous les visiteurs, sans compte
├── jeu/                Bibliothèque de jeux : une tuile par jeu, chaque jeu dans son dossier
│   ├── main-basse/     Main basse : jeu de pièces de 2 à 6 joueurs, contre des bots, en ligne (rapide ou classée)
│   │                   ou en salle privée, avec boutique, quêtes et chat
│   └── degaine/        Dégaine ! : duel de cow-boys à rôles secrets, de 4 à 7 joueurs, avec 12 héros à Super,
│                       route des niveaux, boutique, quêtes et chat ; mêmes modes que Main basse
├── admin/              Droit administratif   ┐
├── biens/              Droit des biens       │
├── contrats/           Droit des contrats    │ générés par moteur/ :
├── culture/            Culture générale      │ ne pas modifier à la main
├── finances/           Finances publiques    │
├── penal/              Droit pénal           │
└── relations/          Relations internationales ┘
moteur/                 Moteur des cours et contenu de chaque matière (courses/<id>/)
sources/<id>/           Documents d'origine de chaque matière, avec leur version texte
supabase/               Scripts SQL à lancer dans Supabase
scripts/proposals.mjs   Traitement des matières proposées depuis la bibliothèque
scripts/relecture/      Outils du relecteur : serveur local, Supabase simulé, navigateur, balayage automatique
docs/                   Consignes pour Claude, liste des choses à faire, et rapports du relecteur (relectures/)
.claude/skills/         Skill creer-une-matiere, pour Claude Code
.claude/agents/         Agent relecteur-site, pour Claude Code
.claude/settings.json   Réglages de Claude Code : commits au nom de Clément, sans mention de Claude
.github/workflows/      Publication du site et réveil de Supabase
```

## Commandes

Depuis `moteur/` :

```bash
pnpm install
COURSE=<id> pnpm dev              # ouvre une matière en local
COURSE=<id> pnpm check:content    # chaque solution passe son correcteur
COURSE=<id> pnpm check:quality    # la matière atteint le niveau d'Admin et de Contrats
COURSE=<id> pnpm test
COURSE=<id> pnpm snapshot:unlocks # avant d'enrichir une matière publiée : garde les chapitres ouverts
pnpm publish:course <id>          # écrit la matière dans site/<id>/
```

## Publication

- Chaque push sur `main` publie `site/` avec `.github/workflows/deploy.yml` ; le reste du dépôt n'est pas mis en ligne. Si une publication expire (« Timeout reached »), la relancer avec `gh workflow run deploy.yml --ref main`.
- Une matière se rédige dans `moteur/courses/<id>/`, se publie avec `pnpm publish:course <id>`, puis s'ajoute à `LIBRARY` dans `site/cours/index.html`, avec sa catégorie, la couleur de sa carte et son icône. Le skill `creer-une-matiere` mène tout le parcours, sur le PC comme dans claude.ai/code.
- Ne jamais changer l'`id` d'une matière : les matières suivies, les accès et la progression pointent dessus.
- À chaque modification des fichiers d'un jeu (`site/jeu/main-basse/`, `site/jeu/degaine/`), changer le numéro `?v=` de ses scripts et de sa feuille de style dans son `index.html` : GitHub Pages laisse les fichiers 10 minutes en cache, et une page récente avec un ancien script ne démarrerait pas.

## Cours

| Dossier | Matière |
|---|---|
| `site/admin/` | Droit administratif, L2 semestre 1 : service public, police administrative, sources de la légalité, limites et contrôle. Les corrigés types et les sujets de dissertation servent à s'entraîner : ils ne sont pas officiels. |
| `site/biens/` | Droit des biens : chose, bien et patrimoine, meubles et immeubles, classifications des choses, biens incorporels et monnaie, droit réel et propriété, possession et usucapion, acquisition et preuve de la propriété, indivision, copropriété et fiducie, usufruit et autres droits sur la chose d'autrui, voisinage et servitudes. Les plans de dissertation servent à s'entraîner : ils ne sont pas officiels. |
| `site/contrats/` | Droit des contrats, L2 semestre 3 : sources de l'obligation, réforme de 2016, conclusion du contrat, vices du consentement, capacité, contenu et clauses déséquilibrantes, nullité et caducité, force obligatoire, interprétation et imprévision, sanctions de l'inexécution. Les corrigés types servent à s'entraîner : ils ne sont pas officiels. |
| `site/culture/` | Culture générale, thème « Crises et critiques des démocraties » : populisme, définition du peuple, critiques de la démocratie de Platon à Schmitt, délibération et démocratie libérale, démocratie représentative, partis et civisme. Les plans de dissertation servent à s'entraîner : ils ne sont pas officiels. |
| `site/finances/` | Finances publiques : dépense publique et APU, histoire des finances, État libéral et État providence, principes budgétaires, économie de marché européenne, déficits excessifs, LOLF, structure du budget de l'État, relations financières avec les collectivités. Les plans de dissertation servent à s'entraîner : ils ne sont pas officiels. |
| `site/penal/` | Droit pénal général : histoire et place du droit pénal, sources et hiérarchie des sources, nécessité, prédétermination et interprétation stricte de la loi pénale, application dans le temps et dans l'espace, définition, classifications et qualification de l'infraction, éléments constitutifs : acte, résultat et tentative, intention et fautes non intentionnelles. Les corrigés types et plans servent à s'entraîner : ils ne sont pas officiels. |
| `site/relations/` | Relations internationales : vocabulaire et discipline, histoire du XXe siècle jusqu'à l'ère post-américaine, théories réaliste, libérale et marxiste, État, puissance, conflits et frontières, responsabilité internationale, règlement des différends, recours à la force, organisations internationales, États-Unis, Europe et Russie. Les plans de dissertation servent à s'entraîner : ils ne sont pas officiels. |

## Bibliothèque

- Chaque matière est une carte : « Mes cours » pour celles qu'on suit, « À découvrir » pour les autres, et une carte « + » pour proposer une matière en envoyant ses PDF. « Mes propositions » montre l'état de chaque proposition.
- Chacun ne voit que les matières qui lui sont ouvertes : celles qu'il a proposées et qui ont été créées, et celles que l'administrateur lui a données. L'administrateur voit tout, et donne ou retire les matières dans la section « Accès », visible de lui seul.
- Un cours renvoie vers `/cours/` si on n'est pas connecté ou si on ne suit pas la matière. C'est un contrôle dans le navigateur : les fichiers publiés sur GitHub Pages restent lisibles par qui connaît leur adresse.
- La page reprend la direction artistique des cours : mêmes couleurs, polices Geist dans `site/cours/fonts/`, même thème clair ou sombre. Les animations s'arrêtent si l'appareil demande moins de mouvements. supabase-js 2.119.0 est copié dans `site/cours/vendor/`.

## Supabase

Projet `cours`, connexion par Google uniquement.

| Table | Contenu |
|---|---|
| `followed_courses` | Matières suivies par chacun |
| `course_access` | Qui peut voir quelle matière |
| `people` | Comptes inscrits, pour la section « Accès » |
| `admins` | Administrateurs |
| `course_proposals` | Matières proposées, avec leurs PDF dans l'espace de stockage privé `proposals` |
| `palworld_items` | Coches de la page Palworld, communes à tous les visiteurs |

- La page Palworld n'a pas de compte : tout visiteur lit les coches et en change avec la fonction `palworld_set`, qui n'accepte que des objets du parcours et des entrées de donjon. Table et fonction sont créées par `supabase/palworld.sql`.
- Les jeux n'utilisent ni compte ni table. Dans Main basse, les joueurs d'une salle s'échangent l'état de la partie par un canal Supabase Realtime (diffusion et présence), `main-basse:<code>` ; le premier joueur de la salle fait tourner la partie et ses bots, et s'il part, le suivant reprend avec le dernier état reçu. Les parties rapides et classées passent par une file d'attente, `main-basse:file:normal` ou `main-basse:file:ranked` : le joueur qui attend depuis le plus longtemps forme la table avec les joueurs de son niveau, puis la complète par des bots de ce niveau, présentés comme des joueurs. Pièces, achats, niveau, Elo et quêtes sont gardés dans le navigateur (`localStorage`). Les anciens liens `/jeu/?salle=<code>` mènent toujours au jeu. Pour essayer le jeu en ligne sans Supabase, entre onglets d'un même navigateur : `/jeu/main-basse/?reseau=local`.
- Dégaine ! fonctionne de la même façon, avec ses propres canaux (`degaine:<code>`, `degaine:file:normal`, `degaine:file:ranked`) et son propre profil dans le navigateur (clés `dg-…`). L'hôte fait tourner les règles et les bots, et envoie à tous l'état complet de la partie, mains et rôles compris : l'écran ne montre à chacun que ce qu'il a le droit de voir, mais un joueur qui fouille la console peut les lire. Ses polices western (Rye, Lilita One, licence OFL) sont dans `site/jeu/degaine/fonts/`. Sans Supabase : `/jeu/degaine/?reseau=local`.
- Les règles de Supabase empêchent de suivre une matière sans y avoir accès, et cachent celles dont l'accès a été retiré ; la progression reste enregistrée. Elles sont dans `supabase/acces-par-personne.sql`.
- La clé secrète, qui sert à `scripts/proposals.mjs`, est dans `.env.local` sur le PC (ignoré par git), et dans un secret réseau de l'environnement claude.ai/code. Elle ne doit apparaître nulle part ailleurs.
- `.github/workflows/supabase-keepalive.yml` réveille le projet deux fois par semaine : sans activité, l'offre gratuite le met en pause.

## Claude Code

- `CLAUDE.md` renvoie Claude vers `docs/questions-de-cours.md` pour répondre à une question de cours, vers `docs/a-faire.md` pour ce qui reste à faire, et vers le skill `creer-une-matiere` pour créer une matière proposée.
- `sources/<id>/` garde les documents d'origine de chaque matière et une version texte de chacun, avec des repères `[page N]` pour citer la page.
- L'agent `relecteur-site` parcourt tout le site comme un visiteur, un élève et l'administrateur, sur téléphone, tablette et ordinateur. Il teste chaque fonction et compte les clics des tâches fréquentes, puis écrit son rapport dans `docs/relectures/` et met à jour `docs/a-faire.md`. Il travaille sur le dossier `site/` servi en local, avec un Supabase simulé : il ne touche jamais aux vraies données. Pour le lancer : « passe le relecteur sur le site », ou sur une partie seulement.
- Le balayage automatique se lance aussi seul : `cd scripts/relecture && npm install && cd ../.. && node scripts/relecture/scan.mjs`. Son résumé est dans `.relecture/<date>/scan/resume.md`, qui n'est pas versionné.

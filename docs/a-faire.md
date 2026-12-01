# Ce qui reste à faire sur le site

État au 14 novembre 2026. Retirer un point une fois fait : l'historique git en garde la trace.

## En attente d'une réponse de Clément

- [ ] **Ajouter des proches à la liste de test Google.** L'appli Google reste en mode Test, comme Clément l'a décidé le 9 novembre 2026 : seuls les comptes de sa liste peuvent se connecter, donc ouvrir un cours. Il faut leurs adresses Gmail exactes, à ajouter dans la [console Google, page Audience](https://console.cloud.google.com/auth/audience?project=cours-513918), bouton **Add users** (100 personnes maximum). À la première connexion, Google affiche « Google n'a pas validé cette application » : il faut cliquer sur **Continuer**.

## Site

- [ ] **Compléter Trading :** 18 sections de théorie rédigées sur 83 prévues ; les modules 4 à 15 sont presque vides. Le contenu se trouve dans `moteur/courses/trd/`, puis se publie avec `cd moteur && pnpm publish:course trd`.
- [ ] **Ajouter les ateliers d'IA responsable** (diapositives 18, 27 et 34), si leurs documents sont disponibles : le PDF ne contient que leurs titres.

## Jeux (`site/jeu/`)

Main basse a reçu le 1er décembre 2026 la table ronde, la boutique, les quêtes, le bonus du jour, les parties rapides et classées, le chat et les émotes. Dégaine !, un duel de cow-boys à rôles secrets inspiré du genre de Bang!, mais avec ses propres nom, héros, cartes et dessins, est arrivé le même jour.

- [ ] **Vérifier Dégaine ! en ligne entre deux appareils**, comme pour Main basse : testé entre onglets (`?reseau=local`) et contre des bots seulement.
- [ ] **Cacher les cartes des autres dans les messages de Dégaine !** L'hôte envoie à tous l'état complet de la partie : un joueur qui ouvre la console voit les mains et les rôles secrets. Il faudrait chiffrer la part privée de chaque joueur (une clé par joueur, échangée par la présence), sachant que l'hôte, lui, verra toujours tout tant qu'il n'y a pas de serveur.
- [ ] **Faire relire l'équilibre de Dégaine ! par de vrais joueurs.** Il a été réglé sur 8 000 parties de bots : la loi et les Bandits gagnent chacun entre 30 et 60 % des parties selon le nombre de joueurs, l'Étranger, seul contre tous, de 4 à 28 %, et chaque héros entre 34 et 43 %. Les vraies parties diront si un héros ou un rôle domine.

- [ ] **Vérifier le jeu en ligne entre deux appareils.** Il n'a été testé qu'entre onglets d'un même navigateur (`?reseau=local`) : la connexion à Supabase Realtime n'a pas pu être essayée depuis claude.ai/code.
- [ ] **Un profil qui suit sur tous les appareils.** Pièces, achats, niveau et Elo sont gardés dans le navigateur (`localStorage`) : ils ne suivent pas d'un appareil à l'autre, et un joueur habile peut les modifier. Il faudrait une table Supabase par joueur, écrite par une fonction qui vérifie les gains.
- [ ] **Un classement de tous les joueurs** (meilleur Elo, plus de victoires), qui demande la même table.
- [ ] **Saisons classées** : remise à niveau de l'Elo chaque mois, avec une récompense selon le rang atteint.
- [ ] **Partager un résultat** (« j'ai volé 12 pièces à Léa ») avec le lien du jeu, pour faire venir de nouveaux joueurs.
- [ ] **Gagner de l'argent avec le jeu gratuit**, si Clément le décide : pubs récompensées (« regarde une pub pour doubler tes gains »), publication sur un portail de jeux web qui gère les pubs, objets de boutique payants ou passe de saison. Tout achat réel demande d'abord le profil côté serveur. À éviter : les coffres au contenu aléatoire payés en argent réel (risque de régulation comme jeu d'argent) et tout avantage payant en partie classée.
- [ ] **Les bots des parties en ligne ne sont pas signalés**, comme demandé par Clément le 1er décembre 2026 : à revoir si des joueurs s'en plaignent (une phrase dans les règles suffirait).

## Bibliothèque (`site/cours/index.html`)

Relevé le 10 novembre 2026 en parcourant le site comme un étudiant.

- [ ] **Dire que l'accès se fait sur invitation.** La page de connexion promet « choisis tes cours dans la bibliothèque », mais un nouveau compte n'a accès à rien et lit « Aucune matière ne t'est encore ouverte ». Une personne absente de la liste de test Google est bloquée par Google, sans explication sur le site. Le dire avant la connexion, avec à qui demander l'accès.
- [ ] **Afficher le titre de la matière créée dans « Mes propositions ».** La liste reprend le titre et la catégorie tels qu'ils ont été saisis (« IA-responsable · informatique »), à côté de la carte « IA responsable · Informatique ».
- [ ] **Ne pas couper les descriptions des cartes.** Celle d'IA responsable s'arrête à « explicabilité,… ». Les titres des cartes ne sont pas non plus à la même hauteur : celui de Trading est plus bas que celui d'IA responsable.
- [ ] **Ajouter une icône d'onglet et une description** à `/cours/` et à la racine : pas de favicon (erreur 404), pas de `<meta name="description">` pour le partage d'un lien.
- [ ] **Ajouter une page 404 au site** (`site/404.html`) : une adresse inconnue affiche celle de GitHub, en anglais.
- [ ] **Dire qui fait le site et comment le contacter.** Ni la bibliothèque ni les « À propos » des cours ne donnent d'auteur ou de contact. La page de confidentialité est déjà prévue dans « Ouvrir le site à tout le monde ».

## Propositions de matières

Demandé par Clément le 10 novembre 2026.

- [ ] **Voir et trier toutes les propositions dans la bibliothèque.** Aujourd'hui, Clément ne voit que ses propres propositions : celles des autres n'apparaissent nulle part sur le site. Ajouter une section visible de lui seul, avec toutes les propositions (titre, catégorie, auteur, date, PDF à consulter) et deux boutons :
  - **Accepter** : la proposition passe « En attente de Claude ». Claude ne traite plus que celles-là : `scripts/proposals.mjs list` n'affiche que les propositions acceptées ;
  - **Refuser** : la proposition et ses PDF sont supprimés de Supabase.

  À prévoir : des règles Supabase pour que l'administrateur lise et modifie toutes les propositions et efface leurs fichiers, le nouveau statut et son libellé dans « Mes propositions », et ce que voit l'auteur d'une proposition refusée.

## Moteur des cours (`moteur/`)

Relevé le 10 novembre 2026. Le moteur est commun aux cours : corriger dans `moteur/`, puis republier chaque cours avec `pnpm publish:course <id>`. Le contenu des cours n'est pas concerné : il vient des documents de chaque matière.

- [ ] **Un bouton pour changer de thème.** Le thème ne se change qu'avec la touche d (« Appuie sur d » dans Réglages), impossible sans clavier. Le bouton flottant « ⌘ K » affiche un raccourci Mac (Ctrl+K ailleurs) et cache du texte sur téléphone.
- [ ] **Traduire ce qui reste en anglais et retirer le jargon** : « toggle theme », « Press d to toggle theme », « gate » (« débloquer le gate », « gate — » dans Statistiques), « done », « SM-2 spaced repetition », « ease 2.50 · int 0j », « 1 exos ».
- [ ] **Un chapitre vide ne doit pas paraître terminé.** Un chapitre sans théorie ni exercice s'affiche « done », car 0 sur 0 compte comme fini, et le quiz de validation demande de finir des exercices qui n'existent pas (Trading, modules 4 à 15). L'afficher « à venir ».
- [ ] **Décider si le parcours est vraiment verrouillé.** L'accueil promet un « parcours strictement linéaire et verrouillé », mais « Sauter ce module » valide tout sans rien faire, chaque exercice a « Passer et valider », et la page des examens dit « Accès libre » quand l'accueil affiche « Examens blancs : Verrouillé ».
- [ ] **La révision ne doit proposer que ce qui a été vu.** Après une seule section lue, elle affiche 30 notions « à réviser » et 1 « en retard », dont des notions de modules encore verrouillés.
- [ ] **Chercher dans le contenu.** La recherche (Ctrl+K) ne trouve que les titres des modules, chapitres et examens : « Blanco » ne donne rien, alors que l'arrêt est une notion du cours.
- [ ] **Expliquer le renvoi vers `/cours/`.** Ouvrir un cours qu'on ne suit pas l'affiche un instant, puis renvoie à la bibliothèque sans message. Vérifier l'accès avant d'afficher le cours, et dire pourquoi on est renvoyé.
- [ ] **Un titre d'onglet par page.** Les 634 pages de Droit administratif s'appellent toutes « admin.app — Réviser le droit administratif » : l'historique et les favoris sont illisibles. Le nom affiché « admin.app » vient de l'identifiant `admin`, qui ne doit pas changer, et fait penser à une page d'administration.
- [ ] **Ne pas couper la carte « Module courant »** de l'accueil d'un cours : elle affiche « Introduction au ».
- [ ] **Masquer l'identifiant technique des exercices** (« #885fabb1 »), et donner une idée du sujet dans la liste des exercices, qui n'affiche que « Q01 QCM ★1 ».
- [ ] **Pouvoir avancer sans valider.** Le seul bouton en bas d'une théorie est « Compris, suivant », qui marque la section comme comprise. Ajouter « précédent » et « suivant ».

## Entretien

- [ ] **Tester sur un second appareil** (téléphone, iPad) : se connecter, retrouver ses matières et sa progression.

## Idées pour plus tard

- [ ] **Un chatbot sur le site** qui répond uniquement à partir du cours. En attendant, Claude Code le fait déjà avec [questions-de-cours.md](questions-de-cours.md). Une version en ligne demanderait un service d'IA gratuit à tester (Cloudflare Workers AI, par exemple).
- [ ] **Ouvrir le site à tout le monde :** rédiger une page de règles de confidentialité, compléter la page Branding de Google (page d'accueil : `https://clemino.github.io/cours/`, puisque la racine est une page blanche ; confidentialité, domaine `clemino.github.io`), puis publier l'appli Google.
- [ ] **Le nom de domaine `clemi.me`.**
- [ ] **Ne plus envoyer les réponses au navigateur.** La solution de chaque exercice et de chaque examen est dans la page (champ `solution` des fichiers `index.txt`), lisible par qui affiche la source. Peu grave pour s'entraîner ; sans serveur, on peut seulement la rendre moins lisible.
- [ ] **Publier les cinq cours en réserve** dans `moteur/courses/` : C++, IA, programmation fonctionnelle, système et réseau, TAD. Leurs exercices de code se corrigent soi-même, faute de serveur pour compiler. TAD ne passe pas encore `check:content` : 3 solutions de son examen `partiel-2024-25` ne passent pas leur correcteur.

## Bon à savoir

- Le site est servi par GitHub Pages depuis le dossier `site/` de `main`. Si un déploiement expire (« Timeout reached »), le relancer avec `gh workflow run deploy.yml --ref main`, et non « Re-run ».
- Supabase est réveillé deux fois par semaine par `.github/workflows/supabase-keepalive.yml`. GitHub désactive les tâches planifiées après 60 jours sans activité sur le dépôt : il suffit alors de la réactiver dans l'onglet Actions.

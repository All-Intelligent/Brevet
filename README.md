# Objectif brevet

Application web de révision du brevet 2027 (DNB, série générale), pour un usage familial.

- **Matières** : tout le programme est coché au départ ; décocher les chapitres pas encore vus en classe, voir la part du programme vue, puis faire une courte évaluation de départ. Un bouton ajoute les nouveaux chapitres.
- **Réviser** : Flash (5 ou 10 min), séance (30 min ou 1 h), chapitres.
- **Réviser autrement** (onglet « Autrement ») : « Mes erreurs », automatismes, maths intensif, calendrier, méthode, schémas, oral, bilan de la semaine. Quatre mini-jeux non notés : le compte est bon, l’intrus, dans l’ordre, schéma muet (`js/jeux.js`). « Schéma muet » fait placer toutes les légendes avant de vérifier, par thème : anatomie, sciences, histoire, géographie. L’intrus se joue avec 112 dessins faits pour l’application (`content/intrus.js`). Soixante-quatre de ces cartes et treize schémas sont des illustrations Gemini fournies pour le projet, retouchées (`img/i-*.webp`, `img/s-*.webp`).
- **Le labo** (`js/labo.js`, dans « Autrement ») : onze expériences à modéliser (loi d’Ohm, poids et masse, vitesse, mesure d’une force, énergie cinétique, son, masse volumique, photosynthèse, amylase, effort, sélection naturelle) et une enquête (`js/seisme.js` : trouver un épicentre avec trois stations, sur une carte imaginaire, avec un séisme différent à chaque fois). L’élève prévoit, change un réglage, note ses mesures, lit son graphique, puis conclut. Rien n’est noté. Les sept expériences de physique suivent les formules du cours ; les quatre de SVT sont des modèles aux valeurs inventées, et l’application le dit. Trois animations (`js/films.js`) montrent la phagocytose, les anticorps et les lymphocytes T, étape par étape : chaque dessin est calculé à partir de l’avancement, de 0 à 100.
- **Valider** : un appui choisit une réponse, « Valider » la compte. Après une erreur, un rappel du cours s’affiche avec la fiche, qui s’ouvre par-dessus la question. Pendant une évaluation, ces rappels attendent le bilan ; dans un brevet blanc, la correction.
- **Pas encore vu en classe** (`js/nonvu.js`) : au-dessus d’une question ou d’un exercice, ce bouton change seulement la question, ou retire tout le chapitre pour l’instant. Les questions du chapitre retiré sont alors remplacées par d’autres, prises dans les chapitres cochés (même matière d’abord). Rien n’est compté comme une erreur. `S.seen` et `S.non` gardent la date de chaque choix.
- **Plusieurs bonnes réponses** (`content/multi-*.js`, 198 questions) : cinq cases, deux ou trois justes, et une explication pour chacune. Score : (cases justes cochées − cases fausses cochées) ÷ nombre de réponses justes, jamais sous zéro (`pointsMulti`, `js/moteur.js`). Une réponse incomplète va dans « Mes erreurs » et « Mes révisions ».
- **Mes révisions** (`js/revisions.js`, dans « Autrement ») : ces rappels, par matière et par chapitre, sans doublon. Ils sont choisis d’après les mots communs entre la question et la fiche (`cleRappel`, `js/moteur.js`) et enregistrés dans `S.rev`. Ne pas changer l’ordre des lignes d’une fiche : les rappels pointent vers leur numéro.
- **Activités en pause** (`js/reprise.js`) : séries, évaluations, exercices, schémas, mini-jeux, séance et brevets blancs se reprennent, même après la fermeture de l’application. Une carte « En pause » le propose.
- **Balayer** à gauche ou à droite change d’onglet, sauf pendant une activité (`js/onglets.js`).
- **Vidéos** : les vidéos et les cours gratuits, par matière et par chapitre. Ces médias sont indépendants, proposés en complément, ni relus ni validés sur le plan pédagogique.
- **Brevet blanc** : quatre marches de difficulté croissante, chronométrées et corrigées, notées au barème de l’examen.
- **Aides** : tutoriel (à relire à chaque nouveauté), aide sur chaque page (désactivable), lecture à voix haute, réponse orale après accord (le navigateur peut envoyer la voix à son éditeur).
- **Baghera**, la mascotte : image générée avec Gemini et fournie pour le projet, découpée puis animée dans `js/baghera.js`. Elle s'endort après 30 secondes sans activité, sauf pendant un chronomètre. Cinq petits films (`img/anim-*.webp`, tirés de GIF Gemini fournis pour le projet, fond retiré) : elle s’endort, se réveille, se lèche la patte, ronronne quand on la touche, et félicite après une série réussie.
- **Réglages** (dernier onglet) : place de la barre d'onglets (haut, bas, gauche, droite, masquée), installation, version et mises à jour, transfert des progrès par fichier (réunir ou remplacer, avec confirmation), calendrier vers Google Agenda (.ics).
- **Progrès** : radar et courbe dans le temps par matière, repère « Je suis prête » calculé sur les résultats, axes à travailler, repère face au brevet.

Les fiches, les quiz et le radar couvrent les sept matières (99 chapitres). Chaque chapitre renvoie vers des vidéos et des cours gratuits. 24 questions ou plus et 5 exercices par chapitre en maths, français et SVT (les séries ne répètent pas une question tant qu’il en reste de nouvelles), 20 questions et 4 exercices en histoire-géographie et en physique-chimie, 16 questions et 4 exercices en EMC et en technologie, grilles de relecture pour les réponses rédigées, causes des erreurs, schémas à compléter, bilan de la semaine et dernière ligne droite.

## Lancer l’application

Ouvrir `index.html` dans un navigateur suffit pour l’essayer. Pour l’installer sur un téléphone et l’utiliser sans connexion, il faut la servir en HTTPS, par exemple avec GitHub Pages. Il n’y a rien à compiler.

En local : `python3 -m http.server`, puis http://localhost:8000.

## Données

Les réponses et les moyennes restent dans le navigateur de l’appareil, sauf choix contraire de la famille : une fois « Autoriser la synchronisation » activé dans Réglages (désactivé par défaut), et avec un **code propre à cette appli et à chaque famille**, créé grâce au code d’autorisation que donne le créateur de l’appli, sans lien avec les comptes de l’appli Piano ni des autres applis, les réponses et la progression se retrouvent sur un autre appareil (`js/serveur.js`, carte « Mes progrès sur un autre appareil » dans Réglages). Elles vont dans un carnet numéroté par élève, sur son serveur, dans un espace séparé par famille. N’y vont jamais : moyennes du bulletin, textes rédigés, notes de l’oral, signalements. Si un seul appareil a changé, il fait foi ; si les deux ont changé, leurs réponses sont réunies. Un bulletin PDF est lu sur place, puis oublié. **Ce dépôt est public : n’y déposer ni bulletin, ni photo, ni nom.**

## Modifier

- `content/` : chapitres, fiches, quiz, brevets blancs et sources.
- `content/liens.js` : vidéos et cours gratuits par chapitre (titre, chaîne et accès vérifiés en décembre 2026).
- `content/figures.js` et `js/images.js` : figures affichées avec les questions de maths, de SVT et d’histoire-géographie, dessinées pour l’application. `content/cartes.js` : fonds de carte Natural Earth (domaine public), frontières actuelles.
- `content/schemas.js` et `content/schemas-plus.js` : schémas à compléter. Le second (21 schémas d’anatomie, de physique-chimie et d’histoire-géographie) est dessiné en SVG dans le style des illustrations. Ajouter les nouveaux à la fin : les activités en pause pointent vers leur numéro.
- `js/calcul.js` : calculatrice de type collège, angles en degrés. Le brouillon des questions n’est jamais noté.
- `content/indices.js` : un indice par question scientifique, dans l’ordre des questions (`node tests/valider.js` vérifie le compte et que l’indice ne donne pas la réponse). `content/resumes.js` : fiches résumés, faites de renvois vers les lignes des fiches, et matériel autorisé au brevet.
- `js/tenues.js` : tenues de Baghera par matière et par onglet. Les images viennent d’14 vignettes faites avec Gemini et fournies pour le projet, agrandies deux fois.
- `js/` : `moteur.js` (niveaux, calendrier, notes), `vues.js` et `examen.js` (écrans), `app.js` (navigation).
- `sw.js` : changer `VERSION` à chaque modification, et ajouter les nouveaux fichiers à la liste.
- `node tests/valider.js` vérifie les contenus et les calculs. Les questions s’ajoutent toujours à la fin d’un chapitre (`tests/ordre.json`, mis à jour avec `--ordre`), pour que les anciennes réponses retrouvent leur question.
- Ce test refuse aussi qu’une bonne réponse se devine à sa longueur : elle ne peut pas être la plus longue, ni la plus courte, dans plus de 27 % des questions d’une matière, ni dépasser nettement les autres. La mesure par matière s’affiche à chaque lancement.
- `node tests/interface.js` joue dans Chrome tous les QCM, les exercices et les brevets blancs, ouvre toutes les pages, et vérifie que les progrès d’une ancienne version (`tests/sauvegarde.json`, élève fictive) sont conservés.

## Mettre en ligne une version

GitHub lance ces tests à chaque envoi (`.github/workflows/tests.yml`). Une nouvelle version part d’abord sur la branche `prochaine-version`. Elle rejoint `main`, donc le site, seulement quand tous les tests sont verts.

## Sources et licences

Les contenus s’appuient sur les programmes et attendus officiels (Éduscol). Les marches 3 et 4 reprennent les sujets de référence 2027 du ministère, avec des corrections rédigées pour l’application. Toutes les sources sont listées dans `content/sources.js` et dans l’application (« Aide »). Les documents officiels restent la propriété de leurs auteurs.

Polices Atkinson Hyperlegible et Bricolage Grotesque, et bibliothèque pdf.js : licences dans `fonts/` et `vendor/`.

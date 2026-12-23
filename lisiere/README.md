# Lisière

Application Web Mobile qui répond à deux questions de promeneur : **quelles espèces vivent autour de moi en ce moment ?** et **qu'ai-je déjà observé ?** Elle affiche les animaux, plantes et champignons signalés près d'un lieu, puis permet de noter ses propres rencontres dans un carnet de terrain, avec photo et position.

Angular 21, Ionic 8, Capacitor 8, TypeScript.

![Écrans de l'application](docs/apercu.jpg)

## Installer et lancer

Il faut [Node.js](https://nodejs.org) 22.12 ou plus récent (ou 24).

```bash
npm ci
```

```bash
npm start
```

Ouvrir ensuite <http://localhost:4200>. Pour voir le rendu mobile : outils de développement du navigateur (F12), puis mode appareil mobile.

Une connexion Internet est nécessaire pour les espèces. Le carnet fonctionne sans connexion une fois l'application chargée.

| Commande | Rôle |
|---|---|
| `npm start` | Serveur de développement |
| `npm run build` | Version de production dans `www/` |
| `npm test -- --watch=false` | Tests unitaires |

## Fonctionnalités

- **Autour** : espèces signalées près de sa position ou d'une commune. Réglage du rayon et de la période, filtre par groupe, défilement infini.
- **Fiche espèce** : photo créditée, famille, histogramme des mois favorables dans la zone, derniers signalements avec leur distance.
- **Rechercher** : recherche par nom français ou latin.
- **Carnet** : ajout, consultation, modification et suppression d'observations, avec photo, position et note.

## Les API

### iNaturalist (API principale)

Base mondiale d'observations naturalistes. Gratuite, sans clé, documentée sur <https://api.inaturalist.org/v1/docs/>. Usage demandé : pas plus de 60 requêtes par minute environ. Tous les appels passent par `core/services/inaturalist.service.ts`.

| Requête | Utilisation |
|---|---|
| `GET /observations/species_counts` | Liste des espèces autour d'un point (`lat`, `lng`, `radius`, `month`, `iconic_taxa`, `page`) |
| `GET /taxa/autocomplete` | Recherche d'une espèce par son nom |
| `GET /taxa/{id}` | Fiche : nom, photo, famille |
| `GET /observations/histogram` | Nombre d'observations par mois |
| `GET /observations` | Cinq derniers signalements |

Seules les observations validées par la communauté sont demandées (`quality_grade=research`). iNaturalist masque la position exacte des espèces menacées : l'application affiche alors « lieu masqué » au lieu d'une fausse distance.

### Open-Meteo Geocoding (API secondaire)

`GET https://geocoding-api.open-meteo.com/v1/search` transforme un nom de commune en coordonnées. C'est la solution de repli quand la géolocalisation est refusée ou indisponible. Gratuite, sans clé : <https://open-meteo.com/en/docs/geocoding-api>.

### Erreurs prévues

`core/utils/chargement.ts` transforme chaque requête en états `chargement`, `pret`, `vide` ou `erreur`. Le message dépend de la cause : absence de réseau, délai de 15 s dépassé, trop de requêtes (429), ressource absente (404), panne du service.

## Fonctionnalités natives et comment les tester

| Fonction | Plugin Capacitor | Service |
|---|---|---|
| Géolocalisation | `@capacitor/geolocation` | `position.service.ts` |
| Appareil photo et galerie | `@capacitor/camera` | `photo.service.ts` |
| Fichiers photo | `@capacitor/filesystem` | `photo.service.ts` |
| Stockage du carnet | `@capacitor/preferences` | `stockage.service.ts` |

### Dans un navigateur

Capacitor utilise alors les API équivalentes du navigateur.

1. **Position accordée** : « Utiliser ma position », puis accepter. La liste s'affiche.
2. **Position refusée** : bloquer la localisation via l'icône à gauche de l'adresse, recharger, réessayer. Un message explique le refus et la recherche de commune reste disponible.
3. **Position simulée** : dans Chrome, F12, menu ⋮, *More tools*, *Sensors*, choisir une ville.
4. **Photo** : dans une nouvelle observation, « Prendre une photo » ouvre la webcam. Sans caméra, « Choisir une image » prend un fichier.
5. **Stockage** : enregistrer une observation, recharger la page. Elle est toujours là.

Le navigateur n'autorise la position et la caméra que sur `localhost` ou en HTTPS. Ouvrir `http://192.168.x.x:4200` depuis un téléphone ne permet donc pas de les tester : utiliser l'application Android.

### Sur Android

Il faut [Android Studio](https://developer.android.com/studio) et un téléphone en mode débogage USB, ou un émulateur.

```bash
npm run build
```

```bash
npx cap sync android
```

```bash
npx cap open android
```

Lancer avec le bouton *Run*. Android demande l'autorisation de localisation au premier usage. Les permissions sont déclarées dans `android/app/src/main/AndroidManifest.xml`.

Le projet iOS n'est pas inclus, car il exige un Mac. Il se génère avec `npm i @capacitor/ios@8` puis `npx cap add ios`, en ajoutant dans `Info.plist` les clés `NSLocationWhenInUseUsageDescription`, `NSCameraUsageDescription` et `NSPhotoLibraryUsageDescription`.

## Architecture

```
src/
├── theme/            variables.scss (charte), global.scss (base commune)
└── app/
    ├── core/
    │   ├── models/   interfaces et types : Espece, Observation, Lieu, Etat<T>…
    │   ├── services/ données, appareil et stockage ; aucune interface graphique complexe
    │   └── utils/    fonctions pures : distance, dates, validateurs, états de chargement
    ├── shared/
    │   ├── components/  briques réutilisées par plusieurs pages
    │   ├── directives/  appSiPret (structurelle), appPhotoSecours (attributive)
    │   └── pipes/       distance, coordonnees
    └── pages/        un dossier par écran, chargé à la demande
```

Principe : **page → service → API ou appareil**. Les pages gèrent l'affichage et les actions. Les services sont seuls à connaître HTTP et Capacitor. Les réponses de l'API sont converties dès leur arrivée vers les modèles de l'application : si l'API change, seul un service est touché.

Choix à pouvoir défendre :

- **Composants autonomes et signaux** partout (`input()`, `output()`, `model()`, `computed()`), avec `@if` et `@for`. C'est la syntaxe recommandée d'Angular 21. Aucun mélange avec les `NgModule` ou `@Input()`.
- **RxJS pour les requêtes, signaux pour l'état.** `switchMap` annule la requête précédente quand un filtre change, ce qui évite d'afficher une réponse périmée.
- **Capacitor 8 et non 9**, car la version 9 impose Node 24.
- **Photos dans des fichiers**, pas dans Preferences, dont la capacité est limitée. Elles sont réduites à 1600 px.

## Conception UX/UI

**Public** : promeneurs, étudiants et familles, curieux mais non spécialistes, souvent dehors, d'une seule main.

**Parcours principal** : ouvrir, autoriser la position, repérer une espèce, lire sa fiche, noter l'observation. L'onglet Carnet permet d'y revenir.

**Navigation** : trois onglets (Autour, Rechercher, Carnet). Chacun garde son historique. La saisie est en plein écran, et demande confirmation si on la quitte sans enregistrer.

**Identité** : l'application reprend le code des guides d'identification, dont la tranche porte un onglet de couleur par groupe. Cette couleur suit l'espèce partout : filtre, photo, fiche. Un nom de groupe l'accompagne dans le filtre et la fiche, et pour les lecteurs d'écran sur les photos.

| Couleur | Usage |
|---|---|
| Encre `#14322c` | Texte |
| Brume `#f3f6f4` | Fond |
| Sapin `#1c5c4c` | Actions et liens |
| Lichen `#f2b705` | Ce qui est à l'utilisateur : son carnet, son onglet courant |

**Typographie** : Atkinson Hyperlegible Next, dessinée pour la lisibilité par le Braille Institute. L'italique est réservé aux noms scientifiques, selon l'usage.

**Responsive** : deux colonnes sur téléphone, grille fluide ensuite. À partir de 900 px, la barre d'onglets passe à gauche et la fiche s'affiche en deux colonnes.

**Accessibilité** : contrastes de texte d'au moins 4,5:1, zones tactiles principales de 44 à 48 px, focus visible, libellés pour lecteurs d'écran, respect de la réduction des animations.

## Matrice de conformité

Chemins relatifs à `src/app/`.

| Critère | Où | Mécanisme | Tester et montrer |
|---|---|---|---|
| **Ergonomie, 4 pts** | `pages/onglets`, `pages/autour`, `shared/components/message-etat`, `theme/` | Onglets Ionic, squelettes de chargement, messages avec action, toasts, confirmation d'abandon | Redimensionner la fenêtre ; passer hors ligne (F12, *Network*, *Offline*), changer de filtre, puis « Réessayer » |
| **API, 4 pts** | `core/services/inaturalist.service.ts`, `geocodage.service.ts`, `core/utils/chargement.ts` | `HttpClient`, `HttpParams`, `switchMap`, `catchError`, `timeout` | F12, onglet *Network* : chaque filtre déclenche une requête réelle |
| **Natif, 4 pts** | `core/services/position.service.ts`, `photo.service.ts`, `android/` | Capacitor Geolocation, Camera, Filesystem, Preferences ; permissions et codes d'erreur | Accorder puis refuser la position ; prendre une photo ; recharger |
| **Gestion des données, 2 pts** | `core/services/carnet.service.ts`, `stockage.service.ts`, `lieu.service.ts` | Services injectables, CRUD complet, persistance, état partagé en lecture seule | Ajouter, modifier, supprimer ; la mention « Dans votre carnet » apparaît dans Autour |
| **Concepts Angular, 2 pts** | Tableau ci-dessous | | |
| **CSS et composants, 2 pts** | `theme/variables.scss`, `*.scss` des composants, composants `ion-*` | Variables CSS, Grid, Flexbox, `position: sticky`, transitions, requêtes média | Comparer la fiche à 390 px et à 1280 px |

### Concepts Angular

| Concept | Exemple |
|---|---|
| Interpolation | `pages/observation/observation.page.html` : `{{ o.espece.nom }}` |
| Property binding | `shared/components/saison/saison.component.html` : `[style.height.%]="barre.hauteur"` |
| Event binding | `pages/autour/autour.page.html` : `(ionInfinite)="chargerSuite($event)"` |
| Two-way binding | `pages/autour/autour.page.html` : `[(ngModel)]="periode"` et `[(groupe)]="groupe"` |
| Directive structurelle | `shared/directives/si-pret.directive.ts` : `*appSiPret="etat(); let page"` ; blocs `@if`, `@for`, `@switch` |
| Directive attributive | `shared/directives/photo-secours.directive.ts` |
| Parent vers enfant | `input()` dans `photo-espece.component.ts` |
| Enfant vers parent | `output()` dans `recherche-espece.component.ts`, réutilisé par la page Rechercher et par le formulaire |
| Services et injection | `inject()` ; `CarnetService` dépend de `StockageService` et `PhotoService` |
| Pipes personnalisés | `distance`, `coordonnees` |
| Pipes natifs | `date`, `number`, `i18nPlural`, `titlecase` |
| Formulaire et validation | `pages/saisie/` : formulaire réactif, validateurs natifs et personnalisés (`pasDansLeFutur`, `nombreEntier`) |
| Routing | `app.routes.ts` : chargement différé, paramètres liés aux `input()`, garde `canDeactivate` |
| Typage | `core/models/`, mode `strict` ; `Etat<T>` est une union discriminée |

## Démonstration en cinq minutes

1. Premier lancement : refuser la position, montrer le message, chercher « Metz ».
2. Changer de lieu avec « Utiliser ma position », puis filtrer sur Oiseaux, réseau ouvert dans F12.
3. Ouvrir une fiche, toucher les mois de l'histogramme.
4. « Noter une observation » : saisir une date future pour montrer la validation, corriger, ajouter position et photo, enregistrer.
5. Recharger la page : l'observation est conservée. Revenir sur Autour : « Dans votre carnet ».
6. Passer hors ligne, changer de filtre, montrer l'erreur puis « Réessayer ».

## Limites connues

- Les données dépendent des contributeurs : une zone peu fréquentée affiche peu d'espèces.
- Certains noms n'existent pas en français dans iNaturalist ; le nom latin est alors affiché.
- Le carnet est local à l'appareil, sans synchronisation ni export.

## Crédits

Données et photos : [iNaturalist](https://www.inaturalist.org) et ses contributeurs, crédités sur chaque fiche. Géocodage : [Open-Meteo](https://open-meteo.com) et GeoNames. Police : Atkinson Hyperlegible Next, licence OFL. Icônes : Ionicons, licence MIT.

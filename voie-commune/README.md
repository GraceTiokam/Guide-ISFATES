# Voie commune

Covoiturage étudiant entre Metz, Nancy, Sarrebruck, Luxembourg et Belval.
Projet du module **WEB3 – Framework Web et API**, réalisé avec **Angular 22**.

## Installation et lancement

Prérequis : Node.js 22.22.3 ou plus (branche 22), 24.15 ou plus (branche 24), ou 26 et plus.

```bash
npm ci
```

```bash
npm start
```

L'application est alors sur <http://localhost:4200>.

| Commande | Effet |
|---|---|
| `npm test -- --watch=false` | Tests unitaires |
| `npm run build` | Version de production dans `dist/` |

## Fonctionnalités

- Trajets à venir groupés par jour, filtrés par destination, départ, mot-clé ou places libres.
- Réservation et annulation, avec plan des places.
- Publication, modification et suppression de ses propres trajets.
- Récapitulatif personnel et montants à recevoir ou à payer.

Les données d'exemple sont lues dans `public/data/rides.json`, puis conservées dans le navigateur.
Le lien « Rétablir les données d'exemple », en bas de page, remet tout à zéro.

La démarche de conception est décrite dans [docs/CONCEPTION.md](docs/CONCEPTION.md).

## Concepts Angular utilisés

**Composants autonomes.** Chaque composant déclare ses dépendances dans `imports`, sans `NgModule`.
C'est le fonctionnement standard d'Angular depuis la version 19.

**Signaux.** `signal()` contient une valeur, `computed()` en dérive une autre. Quand `RideService`
remplace la liste, seuls les affichages qui en dépendent sont recalculés.

**Signal Forms.** `form(model, schema)` construit le formulaire autour d'un signal, qui reste la seule
source de vérité : pas de copie des valeurs à synchroniser. L'API vient de `@angular/forms/signals`.
Expérimentale en version 21, elle est **stable depuis Angular 22** et n'exige aucune configuration.

- Règles : `ride-form.schema.ts` (`required`, `min`, `max`, `maxLength`, `validate`, `disabled`).
  Certaines dépendent d'autres champs, comme le prix maximal qui suit le parcours.
- Liaison : `[formField]` sur les champs, `[formRoot]` sur le formulaire.
- Contrôle personnalisé : `SeatPicker` implémente `FormValueControl<number>`.

**Directives et blocs de contrôle.** `@if`, `@for` et `@switch` remplacent `*ngIf`, `*ngFor` et
`ngSwitch`, dépréciés depuis Angular 20. Ce sont des blocs du langage de gabarit, pas des directives
au sens strict. Les vraies directives du projet sont `routerLink`, `routerLinkActive`, `formField`,
`formRoot`, et deux créées ici : `appConfirmClick` (confirmation en deux clics) et
`FieldAriaDirective` (accessibilité des champs).

**Pipes.** Natifs : `date`, `currency`, `number`, `i18nPlural`, `async`. Personnalisés : `timeUntil`
(« dans 3 jours ») et `duration` (« 1 h 15 »).

**RxJS.** Employé là où le temps ou l'asynchrone interviennent : chargement HTTP, recherche avec
`debounceTime`, horloge avec `timer`, disparition des messages avec `switchMap`. Le reste est en signaux.

**Routing.** `app.routes.ts` déclare les routes, chargées à la demande avec `loadComponent`.
`withComponentInputBinding()` transmet les paramètres d'URL aux `input()` des pages.

## Correspondance avec les critères

| Exigence | Implémentation | Fichier (dans `src/app/`) | À montrer |
|---|---|---|---|
| 5 components minimum | 17 composants, dont un formulaire | `features/`, `shared/components/`, `layout/` | Liste dans `docs/CONCEPTION.md` |
| Routing | 7 routes, chargement à la demande | `app.routes.ts` | Parcourir le menu ; ouvrir `/abc` |
| Service | `RideService` et trois services spécialisés | `core/services/` | Réserver : liste et menu changent ensemble |
| Signal Forms | `form()`, schéma, `[formField]`, `[formRoot]` | `features/ride-form/` | Envoyer `/publier` vide : 6 erreurs, focus sur la première |
| Data binding | Interpolation, `[propriété]`, `(événement)`, liaison bidirectionnelle par `[formField]` | `ride-row.html`, `ride-form-page.html` | Changer la destination : l'aperçu suit |
| Input / Output | `input()`, `output()`, `model()` | `ride-row.ts`, `destination-gantry.ts`, `seat-picker.ts` | Cliquer un panneau du portique |
| Directives | `@if`, `@for`, `@switch` ; directives natives et personnalisées | `ride-row.html`, `confirm-click.directive.ts` | *Annuler* demande *Confirmer* |
| Model | Interfaces en lecture seule | `core/models/` | `RideDraft` dérivé de `Ride` |
| Pipes natifs | `date`, `currency`, `number`, `i18nPlural`, `async` | `ride-row.html`, `route-sign.html`, `toast.html` | « 1 place libre », « 3 places libres » |
| Custom pipe | `timeUntil`, `duration` | `shared/pipes/` | « demain », « 55 min » |
| CSS | Variables, Grid, Flexbox, transitions, un fichier par composant | `src/styles/`, `*.css` | Réduire la fenêtre |
| Actualisation après envoi | `RideService.publish()` et signaux dérivés | `ride-form-page.ts`, `ride.service.ts` | Publier : trajet et compteur à jour sans rechargement |
| Observables (bonus) | `HttpClient`, `debounceTime`, `timer`, `switchMap` | `ride.repository.ts`, `ride-filter-bar.ts`, `clock.service.ts`, `notification.service.ts` | Taper vite dans la recherche |

## Limites

- Pas de serveur ni d'authentification : la personne connectée, « Camille Roth », est simulée
  (`core/data/current-user.ts`) et les données ne quittent pas le navigateur.
- Distances et durées approximatives, sans trafic en temps réel.
- Le format des champs date et heure (jj/mm ou mm/jj) dépend de la langue du navigateur.

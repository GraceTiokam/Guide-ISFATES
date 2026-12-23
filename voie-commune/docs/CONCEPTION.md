# Conception de « Voie commune »

## 1. Trois idées étudiées

| | A. Voie commune | B. Caisse de coloc | C. Compas ECTS |
|---|---|---|---|
| Besoin | Se déplacer entre les campus de Metz, Nancy, Sarrebruck, Luxembourg et Belval | Savoir qui doit combien dans une colocation | Suivre ses crédits et simuler sa moyenne |
| Fonctions | Chercher, réserver, publier, modifier un trajet | Saisir une dépense, répartir, calculer les remboursements | Saisir des notes, simuler, visualiser un semestre |
| Intérêt technique | Règles qui dépendent les unes des autres (parcours, prix, places, date), heure qui avance, filtres croisés | Algorithme de simplification des dettes | Calculs dérivés, graphiques |
| Interface | Univers visuel fort : la signalisation routière | Proche des applications existantes | Risque de tableau de bord générique |
| Limite | Pas de vrais échanges sans serveur | Un seul type de donnée | Peu d'interactions en dehors du formulaire |

**Choix : A.** Le formulaire y est naturellement riche en validations, chaque action a un effet
visible à plusieurs endroits de l'écran, et le sujet apporte sa propre identité graphique.

## 2. Fonctionnalités

- Consulter les trajets à venir, groupés par jour.
- Filtrer par destination (portique), départ, mot-clé et places libres. Les filtres sont dans l'URL.
- Consulter le détail d'un trajet, réserver une place, annuler.
- Publier un trajet avec aperçu en direct ; modifier ou supprimer les siens.
- Retrouver ses trajets et les montants à recevoir ou à payer.

## 3. Parcours utilisateur

1. **Passager** : `/trajets` → panneau « Sarrebruck » → *Réserver* → le plan de la voiture, le nombre
   de places et le compteur du menu changent → `/mes-trajets`.
2. **Conducteur** : `/publier` → saisie, le panneau d'aperçu suit → *Publier le trajet* →
   `/mes-trajets`, où le trajet figure déjà → *Modifier* ou *Supprimer*.

## 4. Arborescence

```
src/
├── styles.css, styles/       variables, base, boutons, champs, panneaux
└── app/
    ├── app.ts, app.config.ts, app.routes.ts
    ├── core/                 tout ce qui n'affiche rien
    │   ├── models/           City, RoadLink, Ride, RideDraft, RideFilters…
    │   ├── data/             villes, liaisons, utilisateur simulé
    │   ├── services/         RideService, RideRepository, ClockService, NotificationService
    │   └── utils/            règles métier et dates (fonctions pures)
    ├── layout/               en-tête, notification
    ├── shared/               composants, pipes et directive réutilisés
    └── features/             une page (ou plus) par dossier
        ├── rides/            liste et détail
        ├── ride-form/        publication et modification
        ├── my-rides/
        └── not-found/
public/data/rides.json        données d'exemple, chargées par HttpClient
```

## 5. Composants (17)

| Composant | Responsabilité |
|---|---|
| `App` | Structure générale ; chargement, erreur ou page |
| `SiteHeader` | Navigation et compteur de trajets |
| `Toast` | Message de confirmation temporaire |
| `RideListPage` | Relie filtres, URL et résultats |
| `DestinationGantry` | Choix de la destination |
| `RideFilterBar` | Départ, mot-clé, places libres |
| `RideDetailPage` | Un trajet et les actions possibles |
| `MyRidesPage` | Trajets en tant que conducteur et passager |
| `RideFormPage` | Formulaire Signal Forms |
| `FormRow` | Libellé, aide et erreur d'un champ |
| `SeatPicker` | Contrôle personnalisé du nombre de places |
| `RideRow` | Une ligne de trajet, commune à deux pages |
| `RouteSign` | Panneau récapitulatif, aussi utilisé en aperçu |
| `SeatMap` | Plan des places |
| `CityLabel` | Ville et ovale de nationalité |
| `EmptyState` | Message d'orientation avec contenu projeté |
| `NotFoundPage` | Adresse inconnue |

## 6. Models

- `Ride` : un trajet complet. `RideDraft` en dérive avec `Omit` : uniquement ce que saisit le conducteur.
- `RideSeed` : trajet du fichier JSON, daté relativement au jour courant.
- `RideFormModel` : valeurs des champs, qui peuvent être vides (`price: number | null`).
- `City`, `RoadLink`, `RideFilters`, `RideDay`, `BookingStatus`.

## 7. Services

| Service | Rôle |
|---|---|
| `RideService` | Source unique des trajets : lecture par signaux, modification par méthodes |
| `RideRepository` | Provenance des données : `localStorage`, sinon JSON par HTTP |
| `ClockService` | Heure courante, rafraîchie toutes les 30 s |
| `NotificationService` | Flux du message à afficher |

## 8. Routing

| Adresse | Page |
|---|---|
| `/` | redirige vers `/trajets` |
| `/trajets?vers=&de=&q=&libres=` | `RideListPage` |
| `/trajets/:id` | `RideDetailPage` |
| `/trajets/:id/modifier` | `RideFormPage` |
| `/publier` | `RideFormPage` |
| `/mes-trajets` | `MyRidesPage` |
| toute autre | `NotFoundPage` |

## 9. Interactions

```
RideListPage ──[rides] [selected]──► DestinationGantry ──(selectedChange)──► URL
             ──[filters]───────────► RideFilterBar ─────(textChange…)──────► URL
             ◄──────── de, vers, q, libres (paramètres d'URL reçus en input) ─┘
             ──[ride]──────────────► RideRow ───────────(book)─────────────► RideService
                                                                                 │
        liste, compteur du menu, « Mes trajets », détail ◄── signaux computed ◄──┘
```

Les données descendent par `input()`, les intentions remontent par `output()`. Seul `RideService`
modifie les trajets.

## 10. Identité visuelle

- **Bleu panneau** `#0a4da2` : panneaux et actions. **Rouge autoroute** `#b8101d` : cartouches et
  suppression. **Jaune** `#ffc800` : sélection. **Vert** `#006b45` : confirmation.
- **Overpass**, dérivée de l'écriture des panneaux américains, embarquée dans le projet (licence OFL).
- Le portique est l'élément fort ; le reste est volontairement sobre.

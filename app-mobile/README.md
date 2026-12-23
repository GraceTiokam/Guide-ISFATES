# Guide ISFATES

Application mobile Ionic / Angular pour les étudiants de l’ISFATES-DFHI, qui étudient entre Metz,
Sarrebruck et le Luxembourg. Elle rassemble les démarches, les lieux utiles et les échéances des
trois pays.

## Lancer l’application

Prérequis : Node.js 20.19 ou plus récent.

```bash
npm install
```

```bash
npm start
```

L’application s’ouvre sur http://localhost:4200. Dans Chrome, le mode appareil mobile (F12, puis
Ctrl+Maj+M) donne le rendu téléphone.

Sur Android, avec Android Studio installé :

```bash
npm run android
```

```bash
npx cap open android
```

Tests unitaires (Chrome requis) :

```bash
npm test
```

## Fonctionnalités

- **Accueil** : prochaine échéance, prochain jour férié et avancement des démarches.
- **Démarches** : 15 fiches avec étapes et documents à cocher, recherche, suivi enregistré.
- **Lieux** : 25 adresses, triées par distance grâce au GPS, avec itinéraire.
- **Agenda** : échéances du guide, échéances personnelles et jours fériés. Une échéance qui tombe
  un jour férié est signalée.
- **Aide** : contacts, questions fréquentes et glossaire.

Le pays choisi en haut de l’écran filtre tous les onglets.

## Contraintes du projet

| Contrainte | Réalisation |
| --- | --- |
| Ergonomie mobile | Barre d’onglets, zones tactiles de 44 px ou plus, états de chargement, d’erreur et hors connexion, annulation d’une suppression, affichage vérifié à partir de 320 px |
| API | [Nager.Date](https://date.nager.at/Api) pour les jours fériés, dans `services/jours-feries.service.ts`. Gratuite et sans clé. La dernière réponse est gardée pour le mode hors connexion |
| Fonctionnalité native | GPS avec `@capacitor/geolocation`, dans `services/geolocalisation.service.ts`. L’autorisation est demandée au moment où l’utilisateur touche « Trier autour de moi » |
| Service de données | `services/donnees.service.ts` charge le contenu, `services/stockage.service.ts` enregistre les données de l’utilisateur avec `@capacitor/preferences` |
| Règles Angular | Bindings (dont `[(ngModel)]`), directive `appCouleurPays`, modèles dans `models/`, pipes `distance` et `joursRestants`, composants réutilisables, chargement différé des pages |
| Styles | Composants Ionic, thème dans `src/theme/variables.scss`, styles communs dans `src/global.scss`, un fichier SCSS par page |

## Organisation

```
public/data/        Contenu du guide (JSON)
src/theme/          Couleurs, polices et variables Ionic
src/app/components/ Composants réutilisables
src/app/directives/ Directive de couleur par pays
src/app/models/     Interfaces TypeScript
src/app/pages/      Une page par dossier
src/app/pipes/      Pipes d’affichage
src/app/services/   Données, stockage, API et GPS
src/app/utils/      Fonctions de calcul (dates, distances, recherche)
android/            Projet Android généré par Capacitor
```

## Sources

Contenu : Guide de l’Isfatessien·ne. Jours fériés : Nager.Date. Coordonnées des lieux : Overture
Maps Foundation (décembre 2026). Polices : League Spartan et Jost (licence OFL).

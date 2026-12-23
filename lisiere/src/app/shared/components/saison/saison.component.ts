import { DecimalPipe, TitleCasePipe } from '@angular/common';
import { Component, computed, input, signal } from '@angular/core';
import { Saisonnalite } from '../../../core/models/espece.model';

const MOIS = [
  'janvier',
  'février',
  'mars',
  'avril',
  'mai',
  'juin',
  'juillet',
  'août',
  'septembre',
  'octobre',
  'novembre',
  'décembre',
];

/** Histogramme des observations mois par mois. Toucher un mois affiche sa valeur. */
@Component({
  selector: 'app-saison',
  imports: [DecimalPipe, TitleCasePipe],
  templateUrl: './saison.component.html',
  styleUrl: './saison.component.scss',
})
export class SaisonComponent {
  readonly valeurs = input.required<Saisonnalite>();

  readonly choisi = signal(new Date().getMonth());
  private readonly maximum = computed(() => Math.max(1, ...this.valeurs()));
  readonly barres = computed(() =>
    this.valeurs().map((valeur, i) => ({
      nom: MOIS[i],
      valeur,
      hauteur: (valeur / this.maximum()) * 100,
    })),
  );
  readonly moisChoisi = computed(() => this.barres()[this.choisi()]);
}

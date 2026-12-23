import { Directive, TemplateRef, ViewContainerRef, effect, inject, input } from '@angular/core';
import { Etat } from '../../core/models/etat.model';

interface Contexte<T> {
  $implicit: T;
}

/**
 * Directive structurelle : n'affiche le contenu que si la donnée est prête, et la fournit typée.
 * Usage : `<ul *appSiPret="etat(); let especes">`.
 */
@Directive({ selector: '[appSiPret]' })
export class SiPretDirective<T> {
  readonly appSiPret = input.required<Etat<T>>();

  private readonly gabarit = inject<TemplateRef<Contexte<T>>>(TemplateRef);
  private readonly conteneur = inject(ViewContainerRef);
  private contexte: Contexte<T> | null = null;

  constructor() {
    effect(() => {
      const etat = this.appSiPret();
      if (etat.statut !== 'pret') {
        this.conteneur.clear();
        this.contexte = null;
      } else if (this.contexte) {
        this.contexte.$implicit = etat.donnees;
      } else {
        this.contexte = { $implicit: etat.donnees };
        this.conteneur.createEmbeddedView(this.gabarit, this.contexte);
      }
    });
  }

  static ngTemplateContextGuard<T>(
    _directive: SiPretDirective<T>,
    _contexte: unknown,
  ): _contexte is Contexte<T> {
    return true;
  }
}

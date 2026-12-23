import { DestroyRef, Directive, inject, output, signal } from '@angular/core';

const DISARM_MS = 4_000;

/**
 * Protège une action destructive : le premier clic arme le bouton, le second
 * confirme. Le gabarit adapte le libellé grâce à `armed()` :
 *
 *   <button appConfirmClick #c="confirmClick" (confirmed)="remove()">
 *     {{ c.armed() ? 'Confirmer' : 'Supprimer' }}
 *   </button>
 */
@Directive({
  selector: 'button[appConfirmClick]',
  exportAs: 'confirmClick',
  host: {
    '[class.is-armed]': 'armed()',
    '(click)': 'onClick()',
    '(blur)': 'disarm()',
    '(keydown.escape)': 'disarm()',
  },
})
export class ConfirmClickDirective {
  readonly confirmed = output<void>();
  readonly armed = signal(false);

  private timeoutId?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timeoutId));
  }

  protected onClick(): void {
    if (this.armed()) {
      this.disarm();
      this.confirmed.emit();
      return;
    }
    this.armed.set(true);
    this.timeoutId = setTimeout(() => this.disarm(), DISARM_MS);
  }

  protected disarm(): void {
    clearTimeout(this.timeoutId);
    this.armed.set(false);
  }
}

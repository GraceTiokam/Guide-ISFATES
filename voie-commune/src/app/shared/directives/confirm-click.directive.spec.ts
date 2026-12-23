import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ConfirmClickDirective } from './confirm-click.directive';

@Component({
  imports: [ConfirmClickDirective],
  template: `<button appConfirmClick #c="confirmClick" (confirmed)="count = count + 1">
    {{ c.armed() ? 'Confirmer' : 'Supprimer' }}
  </button>`,
})
class Host {
  count = 0;
}

describe('ConfirmClickDirective', () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    return { fixture, button };
  }

  it('n’agit qu’au second clic', async () => {
    const { fixture, button } = await setup();
    button.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.count).toBe(0);
    expect(button.textContent).toContain('Confirmer');
    button.click();
    expect(fixture.componentInstance.count).toBe(1);
  });

  it('se désarme quand le bouton perd le focus', async () => {
    const { fixture, button } = await setup();
    button.click();
    button.dispatchEvent(new Event('blur'));
    button.click();
    expect(fixture.componentInstance.count).toBe(0);
  });
});

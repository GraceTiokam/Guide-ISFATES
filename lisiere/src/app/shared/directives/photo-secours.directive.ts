import { Directive, ElementRef, HostListener, inject } from '@angular/core';

/** Directive attributive : retire une image qui ne charge pas ; le fond coloré du cadre prend le relais. */
@Directive({ selector: 'img[appPhotoSecours]' })
export class PhotoSecoursDirective {
  private readonly image = inject<ElementRef<HTMLImageElement>>(ElementRef).nativeElement;

  @HostListener('error')
  masquer(): void {
    this.image.hidden = true;
  }

  @HostListener('load')
  afficher(): void {
    this.image.hidden = false;
  }
}

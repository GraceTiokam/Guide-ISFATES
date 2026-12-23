import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { RideService } from './core/services/ride.service';
import { SiteHeader } from './layout/site-header';
import { Toast } from './layout/toast';
import { EmptyState } from './shared/components/empty-state';

@Component({
  selector: 'app-root',
  imports: [EmptyState, RouterOutlet, SiteHeader, Toast],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly rideService = inject(RideService);

  protected skipToContent(main: HTMLElement): void {
    main.focus();
  }
}

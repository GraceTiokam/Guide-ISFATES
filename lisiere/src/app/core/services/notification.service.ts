import { Injectable, inject } from '@angular/core';
import { ToastController } from '@ionic/angular/standalone';

/** Messages brefs confirmant une action ou signalant son échec. */
@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly toasts = inject(ToastController);

  async annoncer(message: string): Promise<void> {
    const toast = await this.toasts.create({ message, duration: 3000 });
    await toast.present();
  }
}

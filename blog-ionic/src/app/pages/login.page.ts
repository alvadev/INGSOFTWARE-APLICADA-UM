import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { IonButton, IonContent, IonHeader, IonInput, IonItem, IonList, IonText, IonTitle, IonToolbar } from '@ionic/angular';
import { ApiService } from '../services/api.service';

/** Pantalla de login: manda usuario y contraseña a /api/authenticate. */
@Component({
  selector: 'app-login',
  imports: [FormsModule, IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonInput, IonButton, IonText],
  template: `
    <ion-header>
      <ion-toolbar color="primary"><ion-title>Blog - Ingresar</ion-title></ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <ion-list>
        <ion-item>
          <ion-input label="Usuario" labelPlacement="stacked" [(ngModel)]="usuario" name="usuario" data-cy="usuario"></ion-input>
        </ion-item>
        <ion-item>
          <ion-input label="Contraseña" labelPlacement="stacked" type="password" [(ngModel)]="clave" name="clave" data-cy="clave"></ion-input>
        </ion-item>
      </ion-list>
      @if (error()) {
        <ion-text color="danger"><p>{{ error() }}</p></ion-text>
      }
      <ion-button expand="block" (click)="ingresar()" data-cy="ingresar">Ingresar</ion-button>
    </ion-content>
  `,
})
export class LoginPage {
  private api = inject(ApiService);
  private router = inject(Router);

  usuario = 'admin';
  clave = '';
  error = signal('');

  ingresar(): void {
    this.error.set('');
    this.api.login(this.usuario, this.clave).subscribe({
      next: () => this.router.navigateByUrl('/posts'),
      error: () => this.error.set(navigator.onLine ? 'Usuario o contraseña incorrectos' : 'Sin conexión: no se puede ingresar'),
    });
  }
}

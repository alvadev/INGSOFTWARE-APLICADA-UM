import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import {
  IonBadge, IonButton, IonButtons, IonContent, IonFab, IonFabButton, IonHeader, IonIcon, IonItem, IonLabel,
  IonList, IonNote, IonRefresher, IonRefresherContent, IonTitle, IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, cloudOfflineOutline, logOutOutline } from 'ionicons/icons';
import { ApiService, Post } from '../services/api.service';

/** Lista de posts: GET /api/posts. Sin conexión, el service worker devuelve la última respuesta guardada. */
@Component({
  selector: 'app-posts',
  imports: [
    DatePipe, RouterLink, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonIcon, IonContent, IonList,
    IonItem, IonLabel, IonNote, IonBadge, IonRefresher, IonRefresherContent, IonFab, IonFabButton,
  ],
  template: `
    <ion-header>
      <ion-toolbar color="primary">
        <ion-title>Posts</ion-title>
        <ion-buttons slot="end">
          <ion-button (click)="salir()" aria-label="Salir"><ion-icon slot="icon-only" name="log-out-outline"></ion-icon></ion-button>
        </ion-buttons>
      </ion-toolbar>
      @if (sinConexion()) {
        <ion-toolbar color="warning" data-cy="sin-conexion">
          <ion-title size="small"><ion-icon name="cloud-offline-outline"></ion-icon> Sin conexión: mostrando datos guardados</ion-title>
        </ion-toolbar>
      }
    </ion-header>
    <ion-content>
      <ion-refresher slot="fixed" (ionRefresh)="cargar($event)">
        <ion-refresher-content></ion-refresher-content>
      </ion-refresher>
      <ion-list data-cy="lista-posts">
        @for (post of posts(); track post.id) {
          <ion-item>
            <ion-label>
              <h2>{{ post.title }}</h2>
              <p>{{ post.content }}</p>
              <p>
                @for (tag of post.tags; track tag.id) {
                  <ion-badge color="medium">{{ tag.name }}</ion-badge>&nbsp;
                }
              </p>
            </ion-label>
            <ion-note slot="end">{{ post.blog?.name }}<br />{{ post.date | date: 'dd/MM/yyyy' }}</ion-note>
          </ion-item>
        } @empty {
          <ion-item><ion-label>{{ mensaje() }}</ion-label></ion-item>
        }
      </ion-list>
      <ion-fab slot="fixed" vertical="bottom" horizontal="end">
        <ion-fab-button routerLink="/posts/nuevo" [disabled]="sinConexion()" aria-label="Nuevo post">
          <ion-icon name="add"></ion-icon>
        </ion-fab-button>
      </ion-fab>
    </ion-content>
  `,
})
export class PostsPage implements OnInit, OnDestroy {
  private api = inject(ApiService);
  private router = inject(Router);

  posts = signal<Post[]>([]);
  mensaje = signal('Cargando...');
  sinConexion = signal(!navigator.onLine);

  // El navegador avisa cuando se corta o vuelve la conexión
  private alCambiarConexion = () => this.sinConexion.set(!navigator.onLine);

  constructor() {
    addIcons({ add, cloudOfflineOutline, logOutOutline });
  }

  ngOnInit(): void {
    window.addEventListener('online', this.alCambiarConexion);
    window.addEventListener('offline', this.alCambiarConexion);
  }

  ngOnDestroy(): void {
    window.removeEventListener('online', this.alCambiarConexion);
    window.removeEventListener('offline', this.alCambiarConexion);
  }

  /** Ionic llama a esto cada vez que la página se muestra (por ejemplo al volver de "nuevo post"). */
  ionViewWillEnter(): void {
    this.cargar();
  }

  cargar(evento?: CustomEvent): void {
    this.api.getPosts().subscribe({
      next: posts => {
        this.posts.set(posts);
        this.mensaje.set('Todavía no hay posts');
        (evento?.target as HTMLIonRefresherElement | undefined)?.complete();
      },
      error: err => {
        if (err.status === 401) {
          this.salir();
        }
        this.mensaje.set('No se pudieron cargar los posts');
        (evento?.target as HTMLIonRefresherElement | undefined)?.complete();
      },
    });
  }

  salir(): void {
    this.api.logout();
    this.router.navigateByUrl('/login');
  }
}

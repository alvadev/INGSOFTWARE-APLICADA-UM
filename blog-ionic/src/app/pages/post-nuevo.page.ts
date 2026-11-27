import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NavController } from '@ionic/angular';
import {
  IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonInput, IonItem, IonList, IonSelect,
  IonSelectOption, IonText, IonTextarea, IonTitle, IonToolbar,
} from '@ionic/angular';
import { ApiService, Blog } from '../services/api.service';

/** Formulario para crear un post: POST /api/posts. */
@Component({
  selector: 'app-post-nuevo',
  imports: [
    FormsModule, IonHeader, IonToolbar, IonButtons, IonBackButton, IonTitle, IonContent, IonList, IonItem,
    IonInput, IonTextarea, IonSelect, IonSelectOption, IonButton, IonText,
  ],
  template: `
    <ion-header>
      <ion-toolbar color="primary">
        <ion-buttons slot="start"><ion-back-button defaultHref="/posts"></ion-back-button></ion-buttons>
        <ion-title>Nuevo post</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <ion-list>
        <ion-item>
          <ion-input label="Título" labelPlacement="stacked" [(ngModel)]="titulo" name="titulo"></ion-input>
        </ion-item>
        <ion-item>
          <ion-textarea label="Contenido" labelPlacement="stacked" [(ngModel)]="contenido" name="contenido" [autoGrow]="true"></ion-textarea>
        </ion-item>
        <ion-item>
          <ion-select label="Blog" labelPlacement="stacked" [(ngModel)]="blogId" name="blog" interface="popover">
            @for (blog of blogs(); track blog.id) {
              <ion-select-option [value]="blog.id">{{ blog.name }}</ion-select-option>
            }
          </ion-select>
        </ion-item>
      </ion-list>
      @if (error()) {
        <ion-text color="danger"><p>{{ error() }}</p></ion-text>
      }
      <ion-button expand="block" (click)="guardar()" [disabled]="!titulo || !contenido || !blogId">Guardar</ion-button>
    </ion-content>
  `,
})
export class PostNuevoPage implements OnInit {
  private api = inject(ApiService);
  private nav = inject(NavController);

  titulo = '';
  contenido = '';
  blogId: number | null = null;
  blogs = signal<Blog[]>([]);
  error = signal('');

  ngOnInit(): void {
    this.api.getBlogs().subscribe(blogs => this.blogs.set(blogs));
  }

  guardar(): void {
    const blog = this.blogs().find(b => b.id === this.blogId) ?? null;
    this.api
      .crearPost({ title: this.titulo, content: this.contenido, date: new Date().toISOString(), blog })
      .subscribe({
        next: () => this.nav.navigateBack('/posts'),
        error: () => this.error.set('No se pudo guardar el post (¿hay conexión?)'),
      });
  }
}

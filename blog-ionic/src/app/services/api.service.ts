import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

/** Modelos: los mismos campos que las entidades del JDL. */
export interface Blog {
  id: number;
  name: string;
  handle: string;
}

export interface Tag {
  id: number;
  name: string;
}

export interface Post {
  id?: number;
  title: string;
  content: string;
  date: string;
  blog?: Blog | null;
  tags?: Tag[];
}

/** Clave donde guardamos el token JWT en el navegador. */
export const TOKEN_KEY = 'blog-token';

/**
 * Todas las llamadas a la API REST de la app JHipster.
 * Las URLs empiezan con /api: en desarrollo las redirige proxy.conf.json
 * y en Docker las redirige nginx al contenedor de la app.
 */
@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);

  /** Login: POST /api/authenticate devuelve { id_token: '...' } */
  login(username: string, password: string): Observable<{ id_token: string }> {
    return this.http
      .post<{ id_token: string }>('/api/authenticate', { username, password })
      .pipe(tap(respuesta => localStorage.setItem(TOKEN_KEY, respuesta.id_token)));
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
  }

  estaLogueado(): boolean {
    return localStorage.getItem(TOKEN_KEY) !== null;
  }

  /** GET /api/posts: los últimos 50 posts, del más nuevo al más viejo */
  getPosts(): Observable<Post[]> {
    return this.http.get<Post[]>('/api/posts', { params: { sort: 'date,desc', size: 50, eagerload: true } });
  }

  /** GET /api/blogs: para elegir a qué blog pertenece un post nuevo */
  getBlogs(): Observable<Blog[]> {
    return this.http.get<Blog[]>('/api/blogs');
  }

  /** POST /api/posts: crea un post */
  crearPost(post: Post): Observable<Post> {
    return this.http.post<Post>('/api/posts', post);
  }
}

import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of, map, catchError } from 'rxjs';
import { API_URL } from '../config/api.config';

export interface Opcion {
  id: number;
  nombre: string;
  sw?: number;        // solo tipos: 1 = requiere documento digital
  ci?: number | null; // solo estudiantes
}

/** Listas para los combos. Lee la lista completa de cada catálogo (activos). */
@Injectable({ providedIn: 'root' })
export class CatalogosService {
  constructor(private http: HttpClient) {}

  private lista(ruta: string): Observable<any[]> {
    const params = new HttpParams().set('q', '').set('estado', 1).set('page', 0).set('size', 500);
    return this.http.get<any>(`${API_URL}/${ruta}`, { params }).pipe(
      map((r) => (Array.isArray(r) ? r : r?.content ?? r?.contenido ?? [])),
      catchError(() => of([]))
    );
  }

  private nombreCompleto(x: any): string {
    return x.nombreCompleto ?? [x.ap, x.am, x.nombre].filter((s: string) => s && s.trim()).join(' ');
  }

  areas(): Observable<Opcion[]> {
    return this.lista('areas').pipe(map((l) => l.map((x) => ({ id: x.codar ?? x.coda ?? x.id, nombre: x.nombre }))));
  }

  editoriales(): Observable<Opcion[]> {
    return this.lista('editoriales').pipe(map((l) => l.map((x) => ({ id: x.code ?? x.id, nombre: x.nombre }))));
  }

  tipos(): Observable<Opcion[]> {
    return this.lista('tipos').pipe(
      map((l) => l.map((x) => ({ id: x.codtipo ?? x.id, nombre: x.nombre, sw: x.sw ?? x.swDigital ?? 0 })))
    );
  }

  autores(): Observable<Opcion[]> {
    return this.lista('autores').pipe(map((l) => l.map((x) => ({ id: x.coda, nombre: this.nombreCompleto(x) }))));
  }

  /** Personas de tipo Público (estudiantes) con cédula. */
  estudiantes(): Observable<Opcion[]> {
    return this.lista('personas').pipe(
      map((l) =>
        l
          .filter((x) => {
            const t = x.tipoper ?? x.tipo;
            return t == null || String(t).toUpperCase().startsWith('P');
          })
          .map((x) => ({ id: x.codper ?? x.id, nombre: this.nombreCompleto(x), ci: x.ci ?? x.cedula ?? null }))
          .filter((x) => x.ci != null)
      )
    );
  }
}

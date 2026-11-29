import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { API_URL } from '../../core/config/api.config';

export interface ItemIzq {
  id: string | number;
  nombre: string;
}

export interface ItemDer {
  id: number;
  nombre: string;
  asignado: boolean;
}

export interface PaginaIzq {
  items: ItemIzq[];
  page: number;
  totalPages: number;
  total: number;
}

@Injectable({ providedIn: 'root' })
export class AsignacionesService {
  constructor(private http: HttpClient) {}

  /** Lista izquierda (menús, roles o usuarios), paginada en el servidor. */
  listarIzq(path: string, key: string, q: string, page: number, size: number): Observable<PaginaIzq> {
    const params = new HttpParams().set('q', q.trim()).set('estado', 1).set('page', page).set('size', size);
    return this.http.get<any>(`${API_URL}${path}`, { params }).pipe(
      map((r) => ({
        items: (r.content ?? []).map((x: any) => ({
          id: x[key],
          nombre: key === 'login' ? `${x.nombre} (${x.login})` : x.nombre,
        })),
        page: r.page ?? r.number ?? 0,
        totalPages: r.totalPages ?? 0,
        total: r.totalElements ?? 0,
      }))
    );
  }

  /** Lista derecha: todos los elementos con la bandera "asignado". */
  listarDer(path: string, key: string): Observable<ItemDer[]> {
    return this.http.get<any[]>(`${API_URL}${path}`).pipe(
      map((lista) => lista.map((x) => ({ id: x[key], nombre: x.nombre, asignado: !!x.asignado })))
    );
  }

  /** Marca o desmarca una asignación (se guarda al instante). */
  cambiar(path: string, asignado: boolean): Observable<void> {
    return this.http.post<void>(`${API_URL}${path}`, null, { params: { asignado } });
  }
}

import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { API_URL } from '../../core/config/api.config';
import { AutorDto, AutorRequest, RespuestaMensaje } from './autor.model';
import { PageResponse } from '../../core/models/persona.model';

@Injectable({ providedIn: 'root' })
export class AutorService {
  private base = `${API_URL}/autores`;

  constructor(private http: HttpClient) {}

  listar(q: string, estado: number | null, page: number, size: number): Observable<PageResponse<AutorDto>> {
    let params = new HttpParams().set('q', q.trim()).set('page', page).set('size', size);
    if (estado !== null) params = params.set('estado', estado);

    return this.http.get<any>(this.base, { params }).pipe(
      map((r) => ({
        content: r.content ?? r.contenido ?? [],
        page: r.page ?? r.number ?? 0,
        size: r.size ?? size,
        totalElements: r.totalElements ?? r.total ?? 0,
        totalPages: r.totalPages ?? 0,
      }))
    );
  }

  crear(req: AutorRequest): Observable<RespuestaMensaje<AutorDto>> {
    return this.http.post<RespuestaMensaje<AutorDto>>(this.base, req);
  }

  modificar(coda: number, req: AutorRequest): Observable<RespuestaMensaje<AutorDto>> {
    return this.http.put<RespuestaMensaje<AutorDto>>(`${this.base}/${coda}`, req);
  }

  darDeBaja(coda: number): Observable<RespuestaMensaje<AutorDto>> {
    return this.http.delete<RespuestaMensaje<AutorDto>>(`${this.base}/${coda}`);
  }

  habilitar(coda: number): Observable<RespuestaMensaje<AutorDto>> {
    return this.http.put<RespuestaMensaje<AutorDto>>(`${this.base}/${coda}/habilitar`, {});
  }
}
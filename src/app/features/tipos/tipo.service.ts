import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { API_URL } from '../../core/config/api.config';
import { TipoDto, TipoRequest } from './tipo.model';
import { PageResponse } from '../../core/models/persona.model';

@Injectable({ providedIn: 'root' })
export class TipoService {
  private base = `${API_URL}/tipos`;

  constructor(private http: HttpClient) {}

  listar(q: string, estado: number | null, page: number, size: number): Observable<PageResponse<TipoDto>> {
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

  crear(req: TipoRequest): Observable<TipoDto> {
    return this.http.post<TipoDto>(this.base, req);
  }

  modificar(codtipo: number, req: TipoRequest): Observable<TipoDto> {
    return this.http.put<TipoDto>(`${this.base}/${codtipo}`, req);
  }

  darDeBaja(codtipo: number): Observable<TipoDto> {
    return this.http.delete<TipoDto>(`${this.base}/${codtipo}`);
  }

  habilitar(codtipo: number): Observable<TipoDto> {
    return this.http.put<TipoDto>(`${this.base}/${codtipo}/habilitar`, {});
  }
}
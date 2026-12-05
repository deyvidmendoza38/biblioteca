import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { API_URL } from '../../core/config/api.config';
import { AreaDto, AreaRequest, RespuestaMensaje } from './area.model';
import { PageResponse } from '../../core/models/persona.model';

@Injectable({ providedIn: 'root' })
export class AreaService {
  private base = `${API_URL}/areas`;

  constructor(private http: HttpClient) {}

  listar(q: string, estado: number | null, page: number, size: number): Observable<PageResponse<AreaDto>> {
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

  crear(req: AreaRequest): Observable<RespuestaMensaje<AreaDto>> {
    return this.http.post<RespuestaMensaje<AreaDto>>(this.base, req);
  }

  modificar(codar: number, req: AreaRequest): Observable<RespuestaMensaje<AreaDto>> {
    return this.http.put<RespuestaMensaje<AreaDto>>(`${this.base}/${codar}`, req);
  }

  darDeBaja(codar: number): Observable<RespuestaMensaje<AreaDto>> {
    return this.http.delete<RespuestaMensaje<AreaDto>>(`${this.base}/${codar}`);
  }

  habilitar(codar: number): Observable<RespuestaMensaje<AreaDto>> {
    return this.http.put<RespuestaMensaje<AreaDto>>(`${this.base}/${codar}/habilitar`, {});
  }
}
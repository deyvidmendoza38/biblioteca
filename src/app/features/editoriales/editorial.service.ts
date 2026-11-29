import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { API_URL } from '../../core/config/api.config';
import { EditorialDto, EditorialRequest } from './editorial.model';
import { PageResponse } from '../../core/models/persona.model';

@Injectable({ providedIn: 'root' })
export class EditorialService {
  private base = `${API_URL}/editoriales`;

  constructor(private http: HttpClient) {}

  listar(q: string, estado: number | null, page: number, size: number): Observable<PageResponse<EditorialDto>> {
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

  crear(req: EditorialRequest): Observable<EditorialDto> {
    return this.http.post<EditorialDto>(this.base, req);
  }

  modificar(code: number, req: EditorialRequest): Observable<EditorialDto> {
    return this.http.put<EditorialDto>(`${this.base}/${code}`, req);
  }

  darDeBaja(code: number): Observable<EditorialDto> {
    return this.http.delete<EditorialDto>(`${this.base}/${code}`);
  }

  habilitar(code: number): Observable<EditorialDto> {
    return this.http.put<EditorialDto>(`${this.base}/${code}/habilitar`, {});
  }
}
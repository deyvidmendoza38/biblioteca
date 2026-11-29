import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { API_URL } from '../../core/config/api.config';
import { MenuAdminDto, MenuAdminRequest } from './menu-admin.model';
import { PageResponse } from '../../core/models/persona.model';

@Injectable({ providedIn: 'root' })
export class MenuAdminService {
  private base = `${API_URL}/gestion-menus`;

  constructor(private http: HttpClient) {}

  listar(q: string, estado: number | null, page: number, size: number): Observable<PageResponse<MenuAdminDto>> {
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

  crear(req: MenuAdminRequest): Observable<MenuAdminDto> {
    return this.http.post<MenuAdminDto>(this.base, req);
  }

  modificar(id: number, req: MenuAdminRequest): Observable<MenuAdminDto> {
    return this.http.put<MenuAdminDto>(`${this.base}/${id}`, req);
  }

  darDeBaja(id: number): Observable<MenuAdminDto> {
    return this.http.delete<MenuAdminDto>(`${this.base}/${id}`);
  }

  habilitar(id: number): Observable<MenuAdminDto> {
    return this.http.put<MenuAdminDto>(`${this.base}/${id}/habilitar`, {});
  }
}

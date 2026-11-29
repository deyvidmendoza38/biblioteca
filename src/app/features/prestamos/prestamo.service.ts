import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '../../core/config/api.config';
import { PageResponse } from '../../core/models/persona.model';
import { DevolucionDto, DevolucionRequest, PrestamoDto, PrestamoRequest } from './prestamo.model';

/** Préstamos (B-12) y devoluciones (B-13, B-14): los dos viven en PrestamoController. */
@Injectable({ providedIn: 'root' })
export class PrestamoService {
  constructor(private http: HttpClient) {}

  private filtros(fini: string, ffin: string, estudiante: string, estado: number | null, page: number, size: number): HttpParams {
    let p = new HttpParams().set('estudiante', estudiante.trim()).set('page', page).set('size', size);
    if (fini) p = p.set('fini', fini);
    if (ffin) p = p.set('ffin', ffin);
    if (estado !== null) p = p.set('estado', estado);
    return p;
  }

  listarPrestamos(
    fini: string, ffin: string, estudiante: string, codp: number | null,
    estado: number | null, page: number, size: number
  ): Observable<PageResponse<PrestamoDto>> {
    let params = this.filtros(fini, ffin, estudiante, estado, page, size);
    if (codp) params = params.set('codp', codp);
    return this.http.get<PageResponse<PrestamoDto>>(`${API_URL}/prestamos`, { params });
  }

  crearPrestamo(req: PrestamoRequest): Observable<PrestamoDto> {
    return this.http.post<PrestamoDto>(`${API_URL}/prestamos`, req);
  }

  anularPrestamo(codp: number): Observable<PrestamoDto> {
    return this.http.delete<PrestamoDto>(`${API_URL}/prestamos/${codp}`);
  }

  registrarDevolucion(req: DevolucionRequest): Observable<DevolucionDto> {
    return this.http.post<DevolucionDto>(`${API_URL}/devoluciones`, req);
  }

  listarDevoluciones(
    fini: string, ffin: string, estudiante: string, estado: number | null, page: number, size: number
  ): Observable<PageResponse<DevolucionDto>> {
    const params = this.filtros(fini, ffin, estudiante, estado, page, size);
    return this.http.get<PageResponse<DevolucionDto>>(`${API_URL}/devoluciones`, { params });
  }

  anularDevolucion(codd: number): Observable<DevolucionDto> {
    return this.http.delete<DevolucionDto>(`${API_URL}/devoluciones/${codd}`);
  }
}

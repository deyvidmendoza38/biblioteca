import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '../../core/config/api.config';
import { PageResponse } from '../../core/models/persona.model';
import { EjemplarDto } from './ejemplar.model';

@Injectable({ providedIn: 'root' })
export class EjemplarService {
  private base = `${API_URL}/ejemplares`;

  constructor(private http: HttpClient) {}

  listarPorTexto(codt: number, estado: number, page: number, size: number): Observable<PageResponse<EjemplarDto>> {
    const params = new HttpParams().set('estado', estado).set('page', page).set('size', size);
    return this.http.get<PageResponse<EjemplarDto>>(`${this.base}/texto/${codt}`, { params });
  }

  disponibles(): Observable<EjemplarDto[]> {
    return this.http.get<EjemplarDto[]>(`${this.base}/disponibles`);
  }

  crear(codinv: number, codt: number): Observable<EjemplarDto> {
    return this.http.post<EjemplarDto>(this.base, { codinv, codt });
  }

  modificar(codinvAnterior: number, codinvNuevo: number): Observable<EjemplarDto> {
    return this.http.put<EjemplarDto>(`${this.base}/${codinvAnterior}`, { codinvNuevo });
  }

  darDeBaja(codinv: number): Observable<EjemplarDto> {
    return this.http.delete<EjemplarDto>(`${this.base}/${codinv}`);
  }

  habilitar(codinv: number): Observable<EjemplarDto> {
    return this.http.put<EjemplarDto>(`${this.base}/${codinv}/habilitar`, {});
  }
}

import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '../../core/config/api.config';
import { PageResponse } from '../../core/models/persona.model';
import { EjemplarDigital } from './busqueda-digital.model';

@Injectable({ providedIn: 'root' })
export class BusquedaDigitalService {
  private base = `${API_URL}/digitales`;

  constructor(private http: HttpClient) {}

  buscar(
    titulo: string, autor: string, codar: number | null, code: number | null, codtipo: number | null,
    page: number, size: number
  ): Observable<PageResponse<EjemplarDigital>> {
    let params = new HttpParams().set('titulo', titulo.trim()).set('autor', autor.trim()).set('page', page).set('size', size);
    if (codar) params = params.set('codar', codar);
    if (code) params = params.set('code', code);
    if (codtipo) params = params.set('codtipo', codtipo);
    return this.http.get<PageResponse<EjemplarDigital>>(this.base, { params });
  }

  urlDocumento(e: EjemplarDigital): string {
    if (e.documUrl.startsWith('http')) return e.documUrl;
    return encodeURI(`${API_URL}${e.documUrl.startsWith('/') ? '' : '/'}${e.documUrl}`);
  }

  /** Se baja como blob para mostrarlo en el visor sin problemas de cabeceras entre orígenes. */
  documento(e: EjemplarDigital): Observable<Blob> {
    return this.http.get(this.urlDocumento(e), { responseType: 'blob' });
  }
}

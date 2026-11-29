import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '../../core/config/api.config';
import { PageResponse } from '../../core/models/persona.model';
import { TextoDto, TextoRequest } from './texto.model';

@Injectable({ providedIn: 'root' })
export class TextoService {
  private base = `${API_URL}/textos`;

  constructor(private http: HttpClient) {}

  listar(
    q: string, codar: number | null, code: number | null, codtipo: number | null,
    estado: number | null, page: number, size: number
  ): Observable<PageResponse<TextoDto>> {
    let params = new HttpParams().set('q', q.trim()).set('page', page).set('size', size);
    if (codar) params = params.set('codar', codar);
    if (code) params = params.set('code', code);
    if (codtipo) params = params.set('codtipo', codtipo);
    if (estado !== null) params = params.set('estado', estado);
    return this.http.get<PageResponse<TextoDto>>(this.base, { params });
  }

  obtener(codt: number): Observable<TextoDto> {
    return this.http.get<TextoDto>(`${this.base}/${codt}`);
  }

  private formData(req: TextoRequest, archivo: File | null): FormData {
    const fd = new FormData();
    fd.append('datos', new Blob([JSON.stringify(req)], { type: 'application/json' }));
    if (archivo) fd.append('archivo', archivo);
    return fd;
  }

  crear(req: TextoRequest, archivo: File | null): Observable<TextoDto> {
    return this.http.post<TextoDto>(this.base, this.formData(req, archivo));
  }

  modificar(codt: number, req: TextoRequest, archivo: File | null): Observable<TextoDto> {
    return this.http.put<TextoDto>(`${this.base}/${codt}`, this.formData(req, archivo));
  }

  darDeBaja(codt: number): Observable<TextoDto> {
    return this.http.delete<TextoDto>(`${this.base}/${codt}`);
  }

  habilitar(codt: number): Observable<TextoDto> {
    return this.http.put<TextoDto>(`${this.base}/${codt}/habilitar`, {});
  }

  docUrl(t: TextoDto): string | null {
    if (!t.documUrl) return null;
    if (t.documUrl.startsWith('http')) return t.documUrl;
    return `${API_URL}${t.documUrl.startsWith('/') ? '' : '/'}${t.documUrl}`;
  }
}

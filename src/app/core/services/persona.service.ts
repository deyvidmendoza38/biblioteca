import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { API_URL } from '../config/api.config';
import { AccesoRequest, PageResponse, PersonaDto, PersonaRequest } from '../models/persona.model';

@Injectable({ providedIn: 'root' })
export class PersonaService {
  private base = `${API_URL}/personas`;

  constructor(private http: HttpClient) {}

  listar(q: string, estado: number | null, tipo: string, page: number, size: number)
    : Observable<PageResponse<PersonaDto>> {
    let params = new HttpParams()
      .set('q', q.trim())
      .set('tipo', tipo)
      .set('page', page)
      .set('size', size);
    if (estado !== null) {
      params = params.set('estado', estado);
    }
    return this.http.get<any>(this.base, { params }).pipe(
      map((r) => ({
        content: r.content ?? r.contenido ?? [],
        page: r.page ?? r.number ?? r.pagina ?? 0,
        size: r.size ?? size,
        totalElements: r.totalElements ?? r.total ?? 0,
        totalPages: r.totalPages ?? r.totalPaginas ?? 0,
      }))
    );
  }

  obtener(codper: number): Observable<PersonaDto> {
    return this.http.get<PersonaDto>(`${this.base}/${codper}`);
  }

  crear(req: PersonaRequest): Observable<PersonaDto> {
    return this.http.post<PersonaDto>(this.base, req);
  }

  modificar(codper: number, req: PersonaRequest): Observable<PersonaDto> {
    return this.http.put<PersonaDto>(`${this.base}/${codper}`, req);
  }

  darDeBaja(codper: number): Observable<PersonaDto> {
    return this.http.delete<PersonaDto>(`${this.base}/${codper}`);
  }

  habilitar(codper: number): Observable<PersonaDto> {
    return this.http.put<PersonaDto>(`${this.base}/${codper}/habilitar`, {});
  }

  actualizarFoto(codper: number, archivo: File): Observable<PersonaDto> {
    const fd = new FormData();
    fd.append('archivo', archivo);
    return this.http.post<PersonaDto>(`${this.base}/${codper}/foto`, fd);
  }

  asignarAcceso(codper: number, req: AccesoRequest): Observable<PersonaDto> {
    return this.http.post<PersonaDto>(`${this.base}/${codper}/acceso`, req);
  }

  modificarAcceso(codper: number, req: AccesoRequest): Observable<PersonaDto> {
    return this.http.put<PersonaDto>(`${this.base}/${codper}/acceso`, req);
  }

  // Usuario conectado (B-3)
  me(): Observable<PersonaDto> {
    return this.http.get<PersonaDto>(`${this.base}/me`);
  }

  actualizarMiFoto(archivo: File): Observable<PersonaDto> {
    const fd = new FormData();
    fd.append('foto', archivo);
    return this.http.post<PersonaDto>(`${this.base}/me/foto`, fd);
  }

  
  fotoSrc(p: { fotoUrl: string | null } | null): string | null {
    return p && p.fotoUrl ? `${API_URL}${p.fotoUrl}` : null;
  }
}
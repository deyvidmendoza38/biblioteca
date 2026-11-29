import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { MenuDto, RolDto } from '../models/api-response.model';
import { API_URL } from '../config/api.config';
@Injectable({
  providedIn: 'root'
})
export class MenuService {
  private apiUrl = `${API_URL}/menus`;

  constructor(private http: HttpClient) {}

  // Obtener los roles asignados al usuario
  getRoles(): Observable<RolDto[]> {
    return this.http.get<RolDto[]>(`${this.apiUrl}/roles`);
  }

  // Obtener los menús autorizados para un rol específico
  getMenusPorRol(codr: number): Observable<MenuDto[]> {
    return this.http.get<MenuDto[]>(`${this.apiUrl}/rol/${codr}`);
  }
}
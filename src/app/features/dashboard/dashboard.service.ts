import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { MenuDto } from '../../core/models/api-response.model';
import { API_URL } from '../../core/config/api.config';
@Injectable({ providedIn: 'root' })
export class DashboardService {
 
  private apiUrl = `${API_URL}/menus`;

  constructor(private http: HttpClient) {}

  getMenus(): Observable<MenuDto[]> {
    return this.http.get<MenuDto[]>(this.apiUrl);
  }
}

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { API_URL } from '../config/api.config';
import { LoginResponse } from '../models/api-response.model';

export type { LoginRequest, LoginResponse } from '../models/api-response.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = `${API_URL}/auth`;

  constructor(private http: HttpClient) {}

  login(login: string, passwd: string): Observable<LoginResponse> {
  return this.http.post<LoginResponse>(`${this.apiUrl}/login`, { login, passwd }).pipe(
    tap({
      next: (response) => {
        console.log('Respuesta del backend:', response);
        if (response.status && response.jwt) {
          localStorage.setItem('token', response.jwt);
          if (response.login) {
            localStorage.setItem('username', response.login);
          }
          console.log('Conexión exitosa. Usuario:', response.login);
        }
      },
      error: (err) => {
        console.warn('Falló la conexión. Respuesta del backend:', err.error);
      },
    })
  );
}

logout(): void {
  console.log('Desconectando al usuario:', this.getLogin());
  localStorage.removeItem('token');
  localStorage.removeItem('username');
  console.log('Sesión cerrada');
}

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  getLogin(): string | null {
    return localStorage.getItem('username');
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }
}
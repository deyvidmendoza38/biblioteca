import { inject } from '@angular/core';
import { HttpInterceptorFn } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const tokenInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const token = auth.getToken();

  // Encabezados que se agregan a la petición
  const headers: Record<string, string> = {};

  // Evita la página de aviso de ngrok (solo cuando el backend está en ngrok)
  if (req.url.includes('ngrok')) {
    headers['ngrok-skip-browser-warning'] = '1';
  }

  // Token JWT (excepto en las rutas /auth/)
  if (token && !req.url.includes('/auth/')) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const peticion = Object.keys(headers).length > 0
    ? req.clone({ setHeaders: headers })
    : req;

  return next(peticion).pipe(
    catchError((err) => {
      // Token vencido o inválido: cerrar la sesión local
      if (err.status === 401 && token) {
        auth.logout();
        router.navigate(['/']);
      }
      return throwError(() => err);
    })
  );
};
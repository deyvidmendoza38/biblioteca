import { inject } from '@angular/core';
import { HttpInterceptorFn } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const tokenInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const token = auth.getToken();

  const peticion =
    token && !req.url.includes('/auth/')
      ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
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
import { Routes } from '@angular/router';
import { PrestamosComponent } from './prestamos.component';
import { authGuard } from '../../core/guards/auth.guard';

export const prestamosRoutes: Routes = [
  { path: 'prestamos', component: PrestamosComponent, canActivate: [authGuard] },
];

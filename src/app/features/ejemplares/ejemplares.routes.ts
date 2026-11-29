import { Routes } from '@angular/router';
import { EjemplaresComponent } from './ejemplares.component';
import { authGuard } from '../../core/guards/auth.guard';

export const ejemplaresRoutes: Routes = [
  { path: 'ejemplares', component: EjemplaresComponent, canActivate: [authGuard] },
];

import { Routes } from '@angular/router';
import { AutoresComponent } from './autores.component';
import { authGuard } from '../../core/guards/auth.guard';

export const autoresRoutes: Routes = [
  { path: 'autores', component: AutoresComponent, canActivate: [authGuard] },
];
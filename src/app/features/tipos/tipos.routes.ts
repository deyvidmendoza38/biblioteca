import { Routes } from '@angular/router';
import { TiposComponent } from './tipos.component';
import { authGuard } from '../../core/guards/auth.guard';

export const tiposRoutes: Routes = [
  { path: 'tipos', component: TiposComponent, canActivate: [authGuard] },
];
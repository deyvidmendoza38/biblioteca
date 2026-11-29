import { Routes } from '@angular/router';
import { RolesComponent } from './roles.component';
import { authGuard } from '../../core/guards/auth.guard';

export const rolesRoutes: Routes = [
  { path: 'roles', component: RolesComponent, canActivate: [authGuard] },
];

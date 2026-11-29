import { Routes } from '@angular/router';
import { MenusComponent } from './menus.component';
import { authGuard } from '../../core/guards/auth.guard';

export const menusRoutes: Routes = [
  { path: 'menus', component: MenusComponent, canActivate: [authGuard] },
];

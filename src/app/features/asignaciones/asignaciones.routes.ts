import { Routes } from '@angular/router';
import { AsignacionesComponent } from './asignaciones.component';
import { authGuard } from '../../core/guards/auth.guard';

// Un solo componente para B-17, B-18 y B-19; la ruta indica cuál mostrar.
export const asignacionesRoutes: Routes = [
  { path: 'asignar-procesos', component: AsignacionesComponent, data: { tipo: 'procesos' }, canActivate: [authGuard] },
  { path: 'asignar-menus', component: AsignacionesComponent, data: { tipo: 'menus' }, canActivate: [authGuard] },
  { path: 'asignar-roles', component: AsignacionesComponent, data: { tipo: 'roles' }, canActivate: [authGuard] },
];

import { Routes } from '@angular/router';
import { DevolucionesComponent } from './devoluciones.component';
import { AnularDevolucionesComponent } from './anular-devoluciones.component';
import { authGuard } from '../../core/guards/auth.guard';

export const devolucionesRoutes: Routes = [
  { path: 'devoluciones', component: DevolucionesComponent, canActivate: [authGuard] },
  { path: 'anular-devoluciones', component: AnularDevolucionesComponent, canActivate: [authGuard] },
];

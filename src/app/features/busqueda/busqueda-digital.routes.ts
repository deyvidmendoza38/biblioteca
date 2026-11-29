import { Routes } from '@angular/router';
import { BusquedaDigitalComponent } from './busqueda-digital.component';
import { authGuard } from '../../core/guards/auth.guard';

export const busquedaDigitalRoutes: Routes = [
  { path: 'busqueda-digital', component: BusquedaDigitalComponent, canActivate: [authGuard] },
];

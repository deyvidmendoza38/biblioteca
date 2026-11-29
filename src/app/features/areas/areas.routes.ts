import { Routes } from '@angular/router';
import { AreasComponent } from './areas.component';
import { authGuard } from '../../core/guards/auth.guard';

export const areasRoutes: Routes = [
  { path: 'areas', component: AreasComponent, canActivate: [authGuard] },
];
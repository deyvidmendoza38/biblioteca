import { Routes } from '@angular/router';
import { PersonasComponent } from './personas.component';
import { authGuard } from '../../core/guards/auth.guard';

export const personasRoutes: Routes = [
  { path: 'personas', component: PersonasComponent, canActivate: [authGuard] },
];
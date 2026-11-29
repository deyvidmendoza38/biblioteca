import { Routes } from '@angular/router';
import { TextosComponent } from './textos.component';
import { authGuard } from '../../core/guards/auth.guard';

export const textosRoutes: Routes = [
  { path: 'textos', component: TextosComponent, canActivate: [authGuard] },
];

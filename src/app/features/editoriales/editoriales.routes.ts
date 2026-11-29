import { Routes } from '@angular/router';
import { EditorialesComponent } from './editoriales.component';
import { authGuard } from '../../core/guards/auth.guard';

export const editorialesRoutes: Routes = [
  { path: 'editoriales', component: EditorialesComponent, canActivate: [authGuard] },
];
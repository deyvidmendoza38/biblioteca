import { Routes } from '@angular/router';
import { DashboardComponent } from './dashboard.component';
import { authGuard } from '../../core/guards/auth.guard';
import { EditorialesComponent } from '../editoriales/editoriales.component';
import { TiposComponent } from '../tipos/tipos.component';
import { AutoresComponent } from '../autores/autores.component';
import { PersonasComponent } from '../personas/personas.component';
import { areasRoutes } from '../areas/areas.routes'; // Importa las rutas

export const dashboardRoutes: Routes = [
  {
    path: 'dashboard',
    component: DashboardComponent,
    children: [
      { path: 'editoriales', component: EditorialesComponent },
      { path: 'tipos', component: TiposComponent },
      { path: 'autores', component: AutoresComponent },
      { path: 'personas', component: PersonasComponent },
      ...areasRoutes, // Agrega esta línea
    ]
  }
];
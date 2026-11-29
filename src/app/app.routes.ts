import { Routes } from '@angular/router';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';
import { dashboardRoutes } from './features/dashboard/dashboard.routes';
import { personasRoutes } from './features/personas/personas.routes';
import { editorialesRoutes } from './features/editoriales/editoriales.routes';
import { tiposRoutes } from './features/tipos/tipos.routes';
import { autoresRoutes } from './features/autores/autores.routes';
import { areasRoutes } from './features/areas/areas.routes';
import { textosRoutes } from './features/textos/textos.routes';
import { ejemplaresRoutes } from './features/ejemplares/ejemplares.routes';
import { prestamosRoutes } from './features/prestamos/prestamos.routes';
import { devolucionesRoutes } from './features/devoluciones/devoluciones.routes';
import { rolesRoutes } from './features/roles/roles.routes';
import { menusRoutes } from './features/menus/menus.routes';
import { asignacionesRoutes } from './features/asignaciones/asignaciones.routes';
import { busquedaDigitalRoutes } from './features/busqueda/busqueda-digital.routes';

export const routes: Routes = [
  {
    path: '',
    component: MainLayoutComponent,
    children: [
      // B-20 es la pantalla por defecto del sitio (para volver al dashboard, cambia 'busqueda' por 'dashboard')
      { path: '', redirectTo: 'busqueda', pathMatch: 'full' },
      ...areasRoutes,
      ...dashboardRoutes,
      ...personasRoutes,
      ...editorialesRoutes,
      ...tiposRoutes,
      ...autoresRoutes,
      ...textosRoutes,
      ...ejemplaresRoutes,
      ...prestamosRoutes,
      ...devolucionesRoutes,
      ...rolesRoutes,
      ...menusRoutes,
      ...asignacionesRoutes,
      ...busquedaDigitalRoutes,
    ]
  },
  { path: '**', redirectTo: '' }
];

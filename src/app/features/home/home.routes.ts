import { Routes } from '@angular/router';
import { InicioComponent, QuienesSomosComponent, ContactosComponent } from './home.pages';

export const homeRoutes: Routes = [
  { path: 'inicio', component: InicioComponent },
  { path: 'quienes-somos', component: QuienesSomosComponent },
  { path: 'contactos', component: ContactosComponent },
];
import { Component } from '@angular/core';

@Component({
  selector: 'app-inicio',
  standalone: true,
  template: `
    <div class="p-4">
      <h5 class="mb-2">Bienvenido a mi biblioteca</h5>
      <p class="text-muted mb-0">Sistema de Control e Inventario Bibliotecario</p>
    </div>
  `,
})
export class InicioComponent {}

@Component({
  selector: 'app-quienes-somos',
  standalone: true,
  template: `
    <div class="p-4">
      <h5 class="mb-3">Quienes somos</h5>
      <p>
        Somos la biblioteca de la UAJMS. Este sistema permite gestionar libros, ejemplares,
        préstamos, devoluciones, personas y la seguridad de acceso, todo desde la web.
      </p>
    </div>
  `,
})
export class QuienesSomosComponent {}

@Component({
  selector: 'app-contactos',
  standalone: true,
  template: `
    <div class="p-4">
      <h5 class="mb-3">Contactos</h5>
      <p class="text-muted">Escriba aquí los datos de contacto de la biblioteca (teléfono, correo, dirección).</p>
    </div>
  `,
})
export class ContactosComponent {}
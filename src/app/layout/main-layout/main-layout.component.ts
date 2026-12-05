import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { MenuService } from '../../core/services/menu.service';
import { PersonaService } from '../../core/services/persona.service';
import { MenuDto, RolDto } from '../../core/models/api-response.model';
import { FotoDirective } from '../../shared/foto/foto.directive';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, FormsModule, FotoDirective],
  templateUrl: './main-layout.component.html',
  styleUrls: ['./main-layout.component.css']
})
export class MainLayoutComponent implements OnInit {
  roles = signal<RolDto[]>([]);
  menus = signal<MenuDto[]>([]);
  selectedRolId = signal<number | null>(null);
  menuAbiertoId = signal<number | null>(null);
  fotoUsuarioUrl = signal<string | null>(null);
  nombreCompleto = signal<string | null>(null);
  lugar = signal<string | null>(null);
  fechaBackend = signal<string | null>(null);
  cantidadPrestamos = signal<number>(0);

  panelUsuarioAbierto = signal<boolean>(false);
  modalLoginAbierto = signal<boolean>(false);
  modalFotoAbierto = signal<boolean>(false);

  // Menú lateral desplegable (solo se usa en celular)
  sidebarAbierto = signal<boolean>(false);

  loginInput = '';
  passwdInput = '';
  loginError = '';
  loginCargando = false;

  archivoFotoSeleccionado: File | null = null;
  nombreArchivoFoto = '';
  fotoCargando = false;

  constructor(
    public authService: AuthService,
    private menuService: MenuService,
    private personaService: PersonaService,
    private router: Router
  ) {}

  ngOnInit(): void {
    if (this.authService.isLoggedIn()) {
      this.cargarRoles();
      this.cargarPerfil();
    }
  }

  today(): string {
    const opciones: Intl.DateTimeFormatOptions = {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    };
    return new Date().toLocaleDateString('es-ES', opciones);
  }

  /** B-3 [1]: nombre y apellidos; "Invitado" si no hay sesión */
  get usuarioConectado(): string {
    if (!this.authService.isLoggedIn()) return 'Invitado';
    return this.nombreCompleto() ?? this.authService.getLogin() ?? 'Invitado';
  }

  /** Enlace siempre absoluto: "personas" y "/personas" funcionan igual */
  enlace(e: string): string {
    return e.startsWith('/') ? e : '/' + e;
  }

  cargarPerfil(): void {
    this.personaService.me().subscribe({
      next: (p: any) => {
        this.nombreCompleto.set(p.nombreCompleto);
        this.fotoUsuarioUrl.set(this.personaService.fotoSrc(p));
        this.lugar.set(p.lugar);
        this.fechaBackend.set(p.fecha);
        this.cantidadPrestamos.set(p.cantidadPrestamos ?? 0);
      },
      error: () => { }
    });
  }

  cargarRoles(): void {
    this.menuService.getRoles().subscribe({
      next: (data: any) => {
        this.roles.set(data);
        if (data.length > 0) {
          const primerRol = data[0].codr;
          this.selectedRolId.set(primerRol);
          this.cargarMenus(primerRol);
        }
      },
      error: () => {
        this.roles.set([]);
        this.menus.set([]);
      }
    });
  }

  onRolChange(event: Event): void {
    const codr = Number((event.target as HTMLSelectElement).value);
    if (codr) {
      this.selectedRolId.set(codr);
      this.cargarMenus(codr);
    }
  }

  cargarMenus(codr: number): void {
    this.menuAbiertoId.set(null);
    this.menuService.getMenusPorRol(codr).subscribe({
      next: (data: any) => this.menus.set(data),
      error: () => this.menus.set([])
    });
  }

  toggleSubmenu(menuId: number): void {
    this.menuAbiertoId.set(this.menuAbiertoId() === menuId ? null : menuId);
  }

  toggleSidebar(): void {
    this.sidebarAbierto.update(v => !v);
  }

  cerrarSidebar(): void {
    this.sidebarAbierto.set(false);
  }

  toggleUsuario(): void {
    this.panelUsuarioAbierto.update(v => !v);
  }

  // --- B-3.1 Autenticación
  abrirModalLogin(): void {
    console.log('Se abrió la ventana de conexión al sistema');
    this.panelUsuarioAbierto.set(false);
    this.modalLoginAbierto.set(true);
    this.loginError = '';
  }

  cerrarModalLogin(): void {
    this.modalLoginAbierto.set(false);
    this.loginInput = '';
    this.passwdInput = '';
    this.loginError = '';
  }

  onSubmitLogin(): void {
    if (!this.loginInput.trim() || !this.passwdInput) {
      this.loginError = 'Ingrese usuario y contraseña.';
      return;
    }
    this.loginCargando = true;
    this.loginError = '';

    this.authService.login(this.loginInput.trim(), this.passwdInput).subscribe({
      next: (res: any) => {
        this.loginCargando = false;
        if (res.status) {
          this.cerrarModalLogin();
          this.cargarRoles();
          this.cargarPerfil();
        } else {
          this.loginError = res.message || 'Error de autenticación';
        }
      },
      error: () => {
        this.loginCargando = false;
        this.loginError = 'Error de conexión con el servidor.';
      }
    });
  }

  // --- B-3.2 Modificar foto 
  abrirModalFoto(): void {
    console.log('Se abrió la ventana de cambiar foto');
    this.panelUsuarioAbierto.set(false);
    this.modalFotoAbierto.set(true);
    this.archivoFotoSeleccionado = null;
    this.nombreArchivoFoto = '';
  }

  cerrarModalFoto(): void {
    this.modalFotoAbierto.set(false);
  }

  onFotoSeleccionada(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('El archivo debe ser una imagen.');
      input.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert('La imagen no puede superar los 5 MB.');
      input.value = '';
      return;
    }
    console.log('Foto seleccionada:', file.name, file.type, file.size + ' bytes');
    this.archivoFotoSeleccionado = file;
    this.nombreArchivoFoto = file.name;
  }

  guardarFoto(): void {
    if (!this.archivoFotoSeleccionado) {
      alert('Seleccione una imagen primero.');
      return;
    }
    this.fotoCargando = true;
    this.personaService.actualizarMiFoto(this.archivoFotoSeleccionado).subscribe({
      next: (p: any) => {
        this.fotoCargando = false;
        console.log('Respuesta del backend:', p);
        const src = this.personaService.fotoSrc(p);
        this.fotoUsuarioUrl.set(src);
        this.cerrarModalFoto();
      },
      error: (err: any) => {
        this.fotoCargando = false;
        console.error('No se pudo guardar la foto:', err);
        alert('No se pudo guardar la foto. Intente nuevamente.');
      }
    });
  }

  desconectar(): void {
    this.authService.logout();
    this.panelUsuarioAbierto.set(false);
    this.sidebarAbierto.set(false);
    this.roles.set([]);
    this.menus.set([]);
    this.selectedRolId.set(null);
    this.fotoUsuarioUrl.set(null);
    this.nombreCompleto.set(null);
    this.lugar.set(null);
    this.fechaBackend.set(null);
    this.cantidadPrestamos.set(0);
    this.router.navigate(['/']);
  }
}
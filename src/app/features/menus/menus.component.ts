import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MenuAdminService } from './menu-admin.service';
import { MenuAdminDto, MenuAdminRequest } from './menu-admin.model';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-menus',
  standalone: true,
  imports: [FormsModule, ConfirmDialogComponent],
  templateUrl: './menus.component.html',
  styleUrl: './menus.component.css',
})
export class MenusComponent implements OnInit {
  readonly TAM = 10;
  items = signal<MenuAdminDto[]>([]);
  pagina = signal(0);
  totalPaginas = signal(0);
  total = signal(0);
  cargando = signal(false);
  mensaje = signal<{ tipo: 'ok' | 'err'; texto: string } | null>(null);

  filtro = '';
  estado: 'T' | '1' | '0' = '1';

  modal = signal<'form' | null>(null);
  esNuevo = true;
  seleccionado: MenuAdminDto | null = null;
  form = { nombre: '' };
  errorForm = signal('');
  guardando = signal(false);
  confirmacion = signal<{ mensaje: string; accion: () => void } | null>(null);

  constructor(private svc: MenuAdminService) {}

  ngOnInit(): void { this.cargar(0); }

  cargar(pagina = 0): void {
    this.cargando.set(true);
    const est = this.estado === 'T' ? null : Number(this.estado);
    this.svc.listar(this.filtro, est, pagina, this.TAM).subscribe({
      next: (r) => {
        if (r.content.length === 0 && r.page > 0) { this.cargar(r.page - 1); return; }
        this.items.set(r.content);
        this.pagina.set(r.page);
        this.totalPaginas.set(r.totalPages);
        this.total.set(r.totalElements);
        this.cargando.set(false);
      },
      error: (e) => { this.cargando.set(false); this.avisar('err', this.msg(e, 'Error al cargar menús')); }
    });
  }

  buscar(): void { this.cargar(0); }
  irPagina(n: number): void { if (n >= 0 && n < this.totalPaginas()) this.cargar(n); }

  paginas(): number[] {
    const total = this.totalPaginas();
    const inicio = Math.max(0, Math.min(this.pagina() - 2, total - 5));
    return Array.from({ length: Math.min(total, 5) - inicio }, (_, i) => inicio + i);
  }

  nuevo(): void {
    this.esNuevo = true;
    this.seleccionado = null;
    this.form = { nombre: '' };
    this.errorForm.set('');
    this.modal.set('form');
  }

  editar(x: MenuAdminDto): void {
    this.esNuevo = false;
    this.seleccionado = x;
    this.form = { nombre: x.nombre ?? '' };
    this.errorForm.set('');
    this.modal.set('form');
  }

  guardarClick(): void {
    if (!this.form.nombre.trim()) { this.errorForm.set('Ingrese el nombre del menú.'); return; }
    this.pedirConfirmacion(
      this.esNuevo ? '¿Seguro de guardar el menú?' : '¿Seguro de modificar el menú?',
      () => this.guardar()
    );
  }

  private guardar(): void {
    this.guardando.set(true);
    const req: MenuAdminRequest = { nombre: this.form.nombre.trim() };

    const op$ = this.esNuevo ? this.svc.crear(req) : this.svc.modificar(this.seleccionado!.codm, req);
    op$.subscribe({
      next: () => {
        this.guardando.set(false);
        this.cerrar();
        this.avisar('ok', this.esNuevo ? 'Menú registrado.' : 'Menú modificado.');
        this.cargar(this.esNuevo ? 0 : this.pagina());
      },
      error: (e) => { this.guardando.set(false); this.errorForm.set(this.msg(e, 'Error al guardar')); }
    });
  }

  pedirBaja(x: MenuAdminDto): void {
    this.pedirConfirmacion('¿Seguro de dar de baja el menú?', () => {
      this.svc.darDeBaja(x.codm).subscribe({
        next: () => { this.avisar('ok', 'Menú dado de baja.'); this.cargar(this.pagina()); },
        error: (err) => this.avisar('err', this.msg(err, 'Error'))
      });
    });
  }

  pedirHabilitar(x: MenuAdminDto): void {
    this.pedirConfirmacion('¿Seguro de habilitar el menú?', () => {
      this.svc.habilitar(x.codm).subscribe({
        next: () => { this.avisar('ok', 'Menú habilitado.'); this.cargar(this.pagina()); },
        error: (err) => this.avisar('err', this.msg(err, 'Error'))
      });
    });
  }

  cerrar(): void { this.modal.set(null); }
  pedirConfirmacion(mensaje: string, accion: () => void): void { this.confirmacion.set({ mensaje, accion }); }
  confirmarAceptar(): void { const c = this.confirmacion(); this.confirmacion.set(null); c?.accion(); }
  private avisar(tipo: 'ok' | 'err', texto: string): void { this.mensaje.set({ tipo, texto }); setTimeout(() => this.mensaje.set(null), 4000); }

  private msg(e: any, defecto: string): string {
    const body = e?.error;
    if (typeof body === 'string' && body) return body;
    return body?.message ?? body?.mensaje ?? defecto;
  }
}

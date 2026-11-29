import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TipoService } from './tipo.service';
import { TipoDto } from './tipo.model';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-tipos',
  standalone: true,
  imports: [FormsModule, ConfirmDialogComponent],
  templateUrl: './tipos.component.html',
  styleUrl: './tipos.component.css',
})
export class TiposComponent implements OnInit {
  readonly TAM = 10;
  tipos = signal<TipoDto[]>([]);
  pagina = signal(0);
  totalPaginas = signal(0);
  total = signal(0);
  cargando = signal(false);
  mensaje = signal<{ tipo: 'ok' | 'err'; texto: string } | null>(null);

  filtro = '';
  estado: 'T' | '1' | '0' = '1';

  modal = signal<'form' | null>(null);
  esNuevo = true;
  seleccionada: TipoDto | null = null;
  form = { nombre: '', sw: 0 };
  errorForm = signal('');
  guardando = signal(false);
  confirmacion = signal<{ mensaje: string; accion: () => void } | null>(null);

  constructor(private svc: TipoService) {}

  ngOnInit(): void {
    this.cargar(0);
  }

  cargar(pagina = 0): void {
    this.cargando.set(true);
    const est = this.estado === 'T' ? null : Number(this.estado);
    this.svc.listar(this.filtro, est, pagina, this.TAM).subscribe({
      next: (r) => {
        if (r.content.length === 0 && r.page > 0) {
          this.cargar(r.page - 1);
          return;
        }
        this.tipos.set(r.content);
        this.pagina.set(r.page);
        this.totalPaginas.set(r.totalPages);
        this.total.set(r.totalElements);
        this.cargando.set(false);
      },
      error: (e) => {
        this.cargando.set(false);
        this.avisar('err', e?.error ?? 'Error al cargar tipos');
      },
    });
  }

  buscar(): void {
    this.cargar(0);
  }

  irPagina(n: number): void {
    if (n >= 0 && n < this.totalPaginas()) this.cargar(n);
  }

  paginas(): number[] {
    const total = this.totalPaginas();
    const inicio = Math.max(0, Math.min(this.pagina() - 2, total - 5));
    return Array.from({ length: Math.min(total, 5) - inicio }, (_, i) => inicio + i);
  }

  nuevo(): void {
    this.esNuevo = true;
    this.seleccionada = null;
    this.form = { nombre: '', sw: 0 };
    this.errorForm.set('');
    this.modal.set('form');
  }

  editar(t: TipoDto): void {
    this.esNuevo = false;
    this.seleccionada = t;
    this.form = { nombre: t.nombre, sw: t.sw ?? 0 };
    this.errorForm.set('');
    this.modal.set('form');
  }

  onSwChange(ev: Event): void {
    const chk = ev.target as HTMLInputElement;
    this.form.sw = chk.checked ? 1 : 0;
  }

  guardarClick(): void {
    if (!this.form.nombre.trim()) {
      this.errorForm.set('Ingrese el nombre del tipo.');
      return;
    }
    this.pedirConfirmacion(
      this.esNuevo ? '¿Seguro de guardar el tipo de material?' : '¿Seguro de modificar el tipo de material?',
      () => this.guardar()
    );
  }

  private guardar(): void {
    this.guardando.set(true);
    const op$ = this.esNuevo ? this.svc.crear(this.form) : this.svc.modificar(this.seleccionada!.codtipo, this.form);
    op$.subscribe({
      next: () => {
        this.guardando.set(false);
        this.cerrar();
        this.avisar('ok', this.esNuevo ? 'Tipo registrado.' : 'Tipo modificado.');
        this.cargar(this.esNuevo ? 0 : this.pagina());
      },
      error: (e) => {
        this.guardando.set(false);
        this.errorForm.set(e?.error ?? 'Error al guardar');
      },
    });
  }

  pedirBaja(t: TipoDto): void {
    this.pedirConfirmacion('¿Seguro de Eliminar el Tipo?', () => {
      this.svc.darDeBaja(t.codtipo).subscribe({
        next: () => {
          this.avisar('ok', 'Tipo dado de baja.');
          this.cargar(this.pagina());
        },
        error: (err) => this.avisar('err', err?.error ?? 'Error'),
      });
    });
  }

  pedirHabilitar(t: TipoDto): void {
    this.pedirConfirmacion('¿Seguro de Habilitar el Tipo?', () => {
      this.svc.habilitar(t.codtipo).subscribe({
        next: () => {
          this.avisar('ok', 'Tipo habilitado.');
          this.cargar(this.pagina());
        },
        error: (err) => this.avisar('err', err?.error ?? 'Error'),
      });
    });
  }

  cerrar(): void {
    this.modal.set(null);
  }

  pedirConfirmacion(mensaje: string, accion: () => void): void {
    this.confirmacion.set({ mensaje, accion });
  }

  confirmarAceptar(): void {
    const c = this.confirmacion();
    this.confirmacion.set(null);
    c?.accion();
  }

  private avisar(tipo: 'ok' | 'err', texto: string): void {
    this.mensaje.set({ tipo, texto });
    setTimeout(() => this.mensaje.set(null), 4000);
  }
}
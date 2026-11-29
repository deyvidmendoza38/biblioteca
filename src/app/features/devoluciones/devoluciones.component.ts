import { Component, OnInit, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PrestamoService } from '../prestamos/prestamo.service';
import { PrestamoDto } from '../prestamos/prestamo.model';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';
import { hoy, msgError, rangoPaginas } from '../../shared/utils';

@Component({
  selector: 'app-devoluciones',
  standalone: true,
  imports: [FormsModule, ConfirmDialogComponent],
  templateUrl: './devoluciones.component.html',
  styleUrl: '../../shared/crud.css',
})
export class DevolucionesComponent implements OnInit {
  readonly TAM = 15;

  /** Préstamos activos traídos del servidor (el filtro Prestados/Devueltos se aplica aquí). */
  todos = signal<PrestamoDto[]>([]);
  pagina = signal(0);
  seleccionado = signal<PrestamoDto | null>(null);
  marcados = signal<Set<number>>(new Set());
  mensaje = signal<{ tipo: 'ok' | 'err'; texto: string } | null>(null);
  guardando = signal(false);
  confirmacion = signal<{ mensaje: string; accion: () => void } | null>(null);

  fini = '';
  ffin = '';
  estudiante = '';
  nroPrestamo: number | null = null;
  modo = signal<'P' | 'D'>('P'); // P = prestados, D = devueltos

  private pendiente = (p: PrestamoDto) => (p.detalles ?? []).some((d) => d.estado === 1);

  filtrados = computed(() =>
    this.todos().filter((p) => (this.modo() === 'P' ? this.pendiente(p) : !this.pendiente(p) && (p.detalles ?? []).length > 0))
  );
  totalPaginas = computed(() => Math.ceil(this.filtrados().length / this.TAM));
  visibles = computed(() => this.filtrados().slice(this.pagina() * this.TAM, (this.pagina() + 1) * this.TAM));

  constructor(private svc: PrestamoService) {}

  ngOnInit(): void { this.cargar(); }

  cargar(): void {
    this.svc.listarPrestamos(this.fini, this.ffin, this.estudiante, this.nroPrestamo, 1, 0, 500).subscribe({
      next: (r) => {
        this.todos.set(r.content);
        this.pagina.set(0);
        const sel = this.seleccionado();
        this.seleccionado.set(sel ? r.content.find((p) => p.codp === sel.codp) ?? null : null);
        this.marcados.set(new Set());
      },
      error: (e) => this.avisar('err', msgError(e)),
    });
  }

  cambiarModo(m: 'P' | 'D'): void {
    this.modo.set(m);
    this.pagina.set(0);
    this.seleccionado.set(null);
    this.marcados.set(new Set());
  }

  irPagina(n: number): void { if (n >= 0 && n < this.totalPaginas()) this.pagina.set(n); }
  paginas(): number[] { return rangoPaginas(this.pagina(), this.totalPaginas()); }

  seleccionar(p: PrestamoDto): void {
    this.seleccionado.set(p);
    this.marcados.set(new Set());
  }

  toggle(codinv: number): void {
    const s = new Set(this.marcados());
    if (s.has(codinv)) s.delete(codinv); else s.add(codinv);
    this.marcados.set(s);
  }

  guardarClick(): void {
    if (!this.seleccionado()) { this.avisar('err', 'Seleccione un préstamo.'); return; }
    if (this.marcados().size === 0) { this.avisar('err', 'Marque al menos un ejemplar a devolver.'); return; }
    this.pedirConfirmacion('¿Seguro de guardar la devolución?', () => this.guardar());
  }

  private guardar(): void {
    const p = this.seleccionado()!;
    this.guardando.set(true);
    this.svc.registrarDevolucion({ codp: p.codp, fecha: hoy(), codinvs: [...this.marcados()] }).subscribe({
      next: () => { this.guardando.set(false); this.avisar('ok', 'Devolución registrada.'); this.cargar(); },
      error: (e) => { this.guardando.set(false); this.avisar('err', msgError(e)); },
    });
  }

  pedirConfirmacion(mensaje: string, accion: () => void): void { this.confirmacion.set({ mensaje, accion }); }
  confirmarAceptar(): void { const c = this.confirmacion(); this.confirmacion.set(null); c?.accion(); }
  private avisar(tipo: 'ok' | 'err', texto: string): void {
    this.mensaje.set({ tipo, texto });
    setTimeout(() => this.mensaje.set(null), 4000);
  }
}

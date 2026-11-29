import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PrestamoService } from '../prestamos/prestamo.service';
import { DevolucionDto } from '../prestamos/prestamo.model';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';
import { msgError, rangoPaginas } from '../../shared/utils';

@Component({
  selector: 'app-anular-devoluciones',
  standalone: true,
  imports: [FormsModule, ConfirmDialogComponent],
  templateUrl: './anular-devoluciones.component.html',
  styleUrl: '../../shared/crud.css',
})
export class AnularDevolucionesComponent implements OnInit {
  readonly TAM = 15;

  devoluciones = signal<DevolucionDto[]>([]);
  pagina = signal(0);
  totalPaginas = signal(0);
  total = signal(0);
  seleccionada = signal<DevolucionDto | null>(null);
  mensaje = signal<{ tipo: 'ok' | 'err'; texto: string } | null>(null);
  confirmacion = signal<{ mensaje: string; accion: () => void } | null>(null);

  fini = '';
  ffin = '';
  estudiante = '';
  estado: 'T' | '1' | '0' = '1';

  constructor(private svc: PrestamoService) {}

  ngOnInit(): void { this.cargar(0); }

  cargar(pagina = 0): void {
    const est = this.estado === 'T' ? null : Number(this.estado);
    this.svc.listarDevoluciones(this.fini, this.ffin, this.estudiante, est, pagina, this.TAM).subscribe({
      next: (r) => {
        if (r.content.length === 0 && r.page > 0) { this.cargar(r.page - 1); return; }
        this.devoluciones.set(r.content);
        this.pagina.set(r.page);
        this.totalPaginas.set(r.totalPages);
        this.total.set(r.totalElements);
        const sel = this.seleccionada();
        this.seleccionada.set(sel ? r.content.find((d) => d.codd === sel.codd) ?? null : null);
      },
      error: (e) => this.avisar('err', msgError(e)),
    });
  }
  buscar(): void { this.cargar(0); }
  irPagina(n: number): void { if (n >= 0 && n < this.totalPaginas() && n !== this.pagina()) this.cargar(n); }
  paginas(): number[] { return rangoPaginas(this.pagina(), this.totalPaginas()); }
  seleccionar(d: DevolucionDto): void { this.seleccionada.set(d); }

  pedirAnular(d: DevolucionDto): void {
    this.pedirConfirmacion('¿Seguro de anular la devolución? Los ejemplares volverán a figurar como prestados.', () => {
      this.svc.anularDevolucion(d.codd).subscribe({
        next: () => { this.avisar('ok', 'Devolución anulada.'); this.cargar(this.pagina()); },
        error: (e) => this.avisar('err', msgError(e)),
      });
    });
  }

  pedirConfirmacion(mensaje: string, accion: () => void): void { this.confirmacion.set({ mensaje, accion }); }
  confirmarAceptar(): void { const c = this.confirmacion(); this.confirmacion.set(null); c?.accion(); }
  private avisar(tipo: 'ok' | 'err', texto: string): void {
    this.mensaje.set({ tipo, texto });
    setTimeout(() => this.mensaje.set(null), 4000);
  }
}

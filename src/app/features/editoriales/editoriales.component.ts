import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EditorialService } from './editorial.service';
import { EditorialDto } from './editorial.model';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-editoriales',
  standalone: true,
  imports: [FormsModule, ConfirmDialogComponent],
  templateUrl: './editoriales.component.html',
  styleUrl: './editoriales.component.css',
})
export class EditorialesComponent implements OnInit {
  readonly TAM = 10;
  editoriales = signal<EditorialDto[]>([]);
  pagina = signal(0);
  totalPaginas = signal(0);
  total = signal(0);
  cargando = signal(false);
  mensaje = signal<{ tipo: 'ok' | 'err'; texto: string } | null>(null);

  filtro = '';
  estado: 'T' | '1' | '0' = '1';

  modal = signal<'form' | null>(null);
  esNuevo = true;
  seleccionada: EditorialDto | null = null;
  form = { nombre: '' };
  errorForm = signal('');
  guardando = signal(false);
  confirmacion = signal<{ mensaje: string; accion: () => void } | null>(null);

  constructor(private svc: EditorialService) {}

  ngOnInit(): void { this.cargar(0); }

  cargar(pagina = 0): void {
    this.cargando.set(true);
    const est = this.estado === 'T' ? null : Number(this.estado);
    this.svc.listar(this.filtro, est, pagina, this.TAM).subscribe({
      next: (r) => {
        if (r.content.length === 0 && r.page > 0) { this.cargar(r.page - 1); return; }
        this.editoriales.set(r.content);
        this.pagina.set(r.page);
        this.totalPaginas.set(r.totalPages);
        this.total.set(r.totalElements);
        this.cargando.set(false);
      },
      error: (e) => { this.cargando.set(false); this.avisar('err', e?.error ?? 'Error al cargar editoriales'); }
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
    this.seleccionada = null;
    this.form = { nombre: '' };
    this.errorForm.set('');
    this.modal.set('form');
  }

  editar(e: EditorialDto): void {
    this.esNuevo = false;
    this.seleccionada = e;
    this.form = { nombre: e.nombre };
    this.errorForm.set('');
    this.modal.set('form');
  }

  guardarClick(): void {
    if (!this.form.nombre.trim()) { this.errorForm.set('Ingrese el nombre de la editorial.'); return; }
    this.pedirConfirmacion(this.esNuevo ? '¿Seguro de guardar la editorial?' : '¿Seguro de modificar la editorial?', () => this.guardar());
  }

  private guardar(): void {
    this.guardando.set(true);
    const op$ = this.esNuevo ? this.svc.crear(this.form) : this.svc.modificar(this.seleccionada!.code, this.form);
    op$.subscribe({
      next: () => {
        this.guardando.set(false);
        this.cerrar();
        this.avisar('ok', this.esNuevo ? 'Editorial registrada.' : 'Editorial modificada.');
        this.cargar(this.esNuevo ? 0 : this.pagina());
      },
      error: (e) => { this.guardando.set(false); this.errorForm.set(e?.error ?? 'Error al guardar'); }
    });
  }

  pedirBaja(e: EditorialDto): void {
    this.pedirConfirmacion('¿Seguro de Eliminar la Editorial?', () => {
      this.svc.darDeBaja(e.code).subscribe({
        next: () => { this.avisar('ok', 'Editorial dada de baja.'); this.cargar(this.pagina()); },
        error: (err) => this.avisar('err', err?.error ?? 'Error')
      });
    });
  }

  pedirHabilitar(e: EditorialDto): void {
    this.pedirConfirmacion('¿Seguro de Habilitar la Editorial?', () => {
      this.svc.habilitar(e.code).subscribe({
        next: () => { this.avisar('ok', 'Editorial habilitada.'); this.cargar(this.pagina()); },
        error: (err) => this.avisar('err', err?.error ?? 'Error')
      });
    });
  }

  cerrar(): void { this.modal.set(null); }
  pedirConfirmacion(mensaje: string, accion: () => void): void { this.confirmacion.set({ mensaje, accion }); }
  confirmarAceptar(): void { const c = this.confirmacion(); this.confirmacion.set(null); c?.accion(); }
  private avisar(tipo: 'ok' | 'err', texto: string): void { this.mensaje.set({ tipo, texto }); setTimeout(() => this.mensaje.set(null), 4000); }
}
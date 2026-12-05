import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AutorService } from './autor.service';
import { AutorDto, AutorRequest } from './autor.model';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-autores',
  standalone: true,
  imports: [FormsModule, ConfirmDialogComponent],
  templateUrl: './autores.component.html',
  styleUrl: './autores.component.css',
})
export class AutoresComponent implements OnInit {
  readonly TAM = 15; // Tamaño estándar para autores
  autores = signal<AutorDto[]>([]);
  pagina = signal(0);
  totalPaginas = signal(0);
  total = signal(0);
  cargando = signal(false);
  mensaje = signal<{ tipo: 'ok' | 'err'; texto: string } | null>(null);

  filtro = '';
  estado: 'T' | '1' | '0' = '1';

  modal = signal<'form' | null>(null);
  esNuevo = true;
  seleccionada: AutorDto | null = null;
  form = { nombre: '', ap: '', am: '', genero: '' };
  errorForm = signal('');
  guardando = signal(false);
  confirmacion = signal<{ mensaje: string; accion: () => void } | null>(null);

  constructor(private svc: AutorService) {}

  ngOnInit(): void { this.cargar(0); }

  cargar(pagina = 0): void {
    this.cargando.set(true);
    const est = this.estado === 'T' ? null : Number(this.estado);
    this.svc.listar(this.filtro, est, pagina, this.TAM).subscribe({
      next: (r) => {
        if (r.content.length === 0 && r.page > 0) { this.cargar(r.page - 1); return; }
        this.autores.set(r.content);
        this.pagina.set(r.page);
        this.totalPaginas.set(r.totalPages);
        this.total.set(r.totalElements);
        this.cargando.set(false);
      },
      error: (e) => { this.cargando.set(false); this.avisar('err', this.textoError(e, 'Error al cargar autores')); }
    });
  }

  buscar(): void { this.cargar(0); }
  irPagina(n: number): void { if (n >= 0 && n < this.totalPaginas()) this.cargar(n); }

  paginas(): number[] {
    const total = this.totalPaginas();
    const inicio = Math.max(0, Math.min(this.pagina() - 2, total - 5));
    return Array.from({ length: Math.min(total, 5) - inicio }, (_, i) => inicio + i);
  }

  apellidosNombres(a: AutorDto): string {
    return [a.ap, a.am, a.nombre].filter((s) => s && s.trim()).join(' ');
  }

  nuevo(): void {
    this.esNuevo = true;
    this.seleccionada = null;
    this.form = { nombre: '', ap: '', am: '', genero: '' };
    this.errorForm.set('');
    this.modal.set('form');
  }

  editar(a: AutorDto): void {
    this.esNuevo = false;
    this.seleccionada = a;
    this.form = {
      nombre: a.nombre ?? '',
      ap: a.ap ?? '',
      am: a.am ?? '',
      genero: a.genero ?? ''
    };
    this.errorForm.set('');
    this.modal.set('form');
  }

  guardarClick(): void {
    if (!this.form.nombre.trim()) { this.errorForm.set('Ingrese el nombre del autor.'); return; }
    if (!this.form.genero) { this.errorForm.set('Seleccione el género.'); return; }

    this.pedirConfirmacion(this.esNuevo ? '¿Seguro de guardar el autor?' : '¿Seguro de modificar el autor?', () => this.guardar());
  }

  private guardar(): void {
    this.guardando.set(true);
    const nuevo = this.esNuevo;
    const req: AutorRequest = {
      nombre: this.form.nombre.trim(),
      ap: this.form.ap.trim() || null,
      am: this.form.am.trim() || null,
      genero: this.form.genero
    };

    const op$ = nuevo ? this.svc.crear(req) : this.svc.modificar(this.seleccionada!.coda, req);
    op$.subscribe({
      next: (r) => {
        this.guardando.set(false);
        this.cerrar();
        this.avisar('ok', r.mensaje);              // mensaje que viene del backend
        this.cargar(nuevo ? 0 : this.pagina());
      },
      error: (e) => { this.guardando.set(false); this.errorForm.set(this.textoError(e, 'Error al guardar')); }
    });
  }

  pedirBaja(a: AutorDto): void {
    this.pedirConfirmacion('¿Seguro de dar de baja al Autor?', () => {
      this.svc.darDeBaja(a.coda).subscribe({
        next: (r) => { this.avisar('ok', r.mensaje); this.cargar(this.pagina()); },
        error: (err) => this.avisar('err', this.textoError(err, 'Error'))
      });
    });
  }

  pedirHabilitar(a: AutorDto): void {
    this.pedirConfirmacion('¿Seguro de Habilitar al Autor?', () => {
      this.svc.habilitar(a.coda).subscribe({
        next: (r) => { this.avisar('ok', r.mensaje); this.cargar(this.pagina()); },
        error: (err) => this.avisar('err', this.textoError(err, 'Error'))
      });
    });
  }

  cerrar(): void { this.modal.set(null); }
  pedirConfirmacion(mensaje: string, accion: () => void): void { this.confirmacion.set({ mensaje, accion }); }
  confirmarAceptar(): void { const c = this.confirmacion(); this.confirmacion.set(null); c?.accion(); }
  private avisar(tipo: 'ok' | 'err', texto: string): void { this.mensaje.set({ tipo, texto }); setTimeout(() => this.mensaje.set(null), 4000); }

  private textoError(e: any, porDefecto: string): string {
    const cuerpo = e?.error;
    if (typeof cuerpo === 'string' && cuerpo.trim()) return cuerpo;
    return cuerpo?.message ?? cuerpo?.mensaje ?? porDefecto;
  }
}
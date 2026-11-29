import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TextoService } from '../textos/texto.service';
import { TextoDto } from '../textos/texto.model';
import { EjemplarService } from './ejemplar.service';
import { EjemplarDto } from './ejemplar.model';
import { CatalogosService, Opcion } from '../../core/services/catalogos.service';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';
import { msgError, rangoPaginas } from '../../shared/utils';

@Component({
  selector: 'app-ejemplares',
  standalone: true,
  imports: [FormsModule, ConfirmDialogComponent],
  templateUrl: './ejemplares.component.html',
  styleUrl: './ejemplares.component.css',
})
export class EjemplaresComponent implements OnInit {
  readonly TAM = 10;

  // ---- textos (lista superior) ----
  textos = signal<TextoDto[]>([]);
  pagina = signal(0);
  totalPaginas = signal(0);
  total = signal(0);
  areas = signal<Opcion[]>([]);
  editoriales = signal<Opcion[]>([]);
  tipos = signal<Opcion[]>([]);
  filtro = '';
  fEditorial: number | null = null;
  fArea: number | null = null;
  fTipo: number | null = null;
  seleccionado = signal<TextoDto | null>(null);

  // ---- ejemplares (detalle) ----
  ejemplares = signal<EjemplarDto[]>([]);
  ePagina = signal(0);
  eTotalPaginas = signal(0);
  eTotal = signal(0);
  eEstado: '1' | '0' = '1';

  mensaje = signal<{ tipo: 'ok' | 'err'; texto: string } | null>(null);
  modal = signal<'form' | null>(null);
  esNuevo = true;
  anterior = 0;
  form = { codinv: null as number | null };
  errorForm = signal('');
  guardando = signal(false);
  confirmacion = signal<{ mensaje: string; accion: () => void } | null>(null);

  constructor(
    private textoSvc: TextoService,
    private svc: EjemplarService,
    private cat: CatalogosService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.cat.areas().subscribe((v) => this.areas.set(v));
    this.cat.editoriales().subscribe((v) => this.editoriales.set(v));
    this.cat.tipos().subscribe((v) => this.tipos.set(v));
    this.cargarTextos(0);

    const codt = Number(this.route.snapshot.queryParamMap.get('codt'));
    if (codt) {
      this.textoSvc.obtener(codt).subscribe({
        next: (t) => this.seleccionar(t),
        error: (e) => this.avisar('err', msgError(e)),
      });
    }
  }

  // ---- textos ----
  cargarTextos(pagina = 0): void {
    this.textoSvc.listar(this.filtro, this.fArea, this.fEditorial, this.fTipo, 1, pagina, this.TAM).subscribe({
      next: (r) => {
        this.textos.set(r.content);
        this.pagina.set(r.page);
        this.totalPaginas.set(r.totalPages);
        this.total.set(r.totalElements);
      },
      error: (e) => this.avisar('err', msgError(e)),
    });
  }
  buscar(): void { this.cargarTextos(0); }
  irPagina(n: number): void { if (n >= 0 && n < this.totalPaginas() && n !== this.pagina()) this.cargarTextos(n); }
  paginas(): number[] { return rangoPaginas(this.pagina(), this.totalPaginas()); }

  seleccionar(t: TextoDto): void {
    this.seleccionado.set(t);
    this.cargarEjemplares(0);
  }

  // ---- ejemplares ----
  cargarEjemplares(pagina = 0): void {
    const t = this.seleccionado();
    if (!t) return;
    this.svc.listarPorTexto(t.codt, Number(this.eEstado), pagina, this.TAM).subscribe({
      next: (r) => {
        if (r.content.length === 0 && r.page > 0) { this.cargarEjemplares(r.page - 1); return; }
        this.ejemplares.set(r.content);
        this.ePagina.set(r.page);
        this.eTotalPaginas.set(r.totalPages);
        this.eTotal.set(r.totalElements);
      },
      error: (e) => this.avisar('err', msgError(e)),
    });
  }
  cambiarEstado(): void { this.cargarEjemplares(0); }
  irEPagina(n: number): void { if (n >= 0 && n < this.eTotalPaginas() && n !== this.ePagina()) this.cargarEjemplares(n); }
  ePaginas(): number[] { return rangoPaginas(this.ePagina(), this.eTotalPaginas()); }

  nuevo(): void {
    if (!this.seleccionado()) { this.avisar('err', 'Seleccione un texto para gestionar sus ejemplares.'); return; }
    this.esNuevo = true;
    this.form = { codinv: null };
    this.errorForm.set('');
    this.modal.set('form');
  }

  editar(e: EjemplarDto): void {
    this.esNuevo = false;
    this.anterior = e.codinv;
    this.form = { codinv: e.codinv };
    this.errorForm.set('');
    this.modal.set('form');
  }

  guardarClick(): void {
    const n = this.form.codinv;
    if (n == null || !Number.isInteger(n) || n <= 0) { this.errorForm.set('Ingrese un número de inventario válido.'); return; }
    this.errorForm.set('');
    this.pedirConfirmacion(
      this.esNuevo ? '¿Seguro de guardar el ejemplar?' : '¿Seguro de modificar el ejemplar?',
      () => this.guardar()
    );
  }

  private guardar(): void {
    this.guardando.set(true);
    const codinv = this.form.codinv!;
    const op$ = this.esNuevo
      ? this.svc.crear(codinv, this.seleccionado()!.codt)
      : this.svc.modificar(this.anterior, codinv);
    op$.subscribe({
      next: () => {
        this.guardando.set(false);
        this.cerrar();
        this.avisar('ok', this.esNuevo ? 'Ejemplar registrado.' : 'Ejemplar modificado.');
        this.cargarEjemplares(this.esNuevo ? 0 : this.ePagina());
      },
      error: (e) => { this.guardando.set(false); this.errorForm.set(msgError(e)); }, // incluye "inventario repetido"
    });
  }

  pedirBaja(e: EjemplarDto): void {
    this.pedirConfirmacion('¿Seguro de Eliminar el Ejemplar?', () => {
      this.svc.darDeBaja(e.codinv).subscribe({
        next: () => { this.avisar('ok', 'Ejemplar dado de baja.'); this.cargarEjemplares(this.ePagina()); },
        error: (er) => this.avisar('err', msgError(er)),
      });
    });
  }

  pedirHabilitar(e: EjemplarDto): void {
    this.pedirConfirmacion('¿Seguro de Habilitar el Ejemplar?', () => {
      this.svc.habilitar(e.codinv).subscribe({
        next: () => { this.avisar('ok', 'Ejemplar habilitado.'); this.cargarEjemplares(this.ePagina()); },
        error: (er) => this.avisar('err', msgError(er)),
      });
    });
  }

  cerrar(): void { this.modal.set(null); this.errorForm.set(''); }
  pedirConfirmacion(mensaje: string, accion: () => void): void { this.confirmacion.set({ mensaje, accion }); }
  confirmarAceptar(): void { const c = this.confirmacion(); this.confirmacion.set(null); c?.accion(); }
  private avisar(tipo: 'ok' | 'err', texto: string): void {
    this.mensaje.set({ tipo, texto });
    setTimeout(() => this.mensaje.set(null), 4000);
  }
}

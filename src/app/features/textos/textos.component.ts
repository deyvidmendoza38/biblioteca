import { Component, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TextoService } from './texto.service';
import { TextoDto, TextoRequest } from './texto.model';
import { CatalogosService, Opcion } from '../../core/services/catalogos.service';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';
import { msgError, rangoPaginas } from '../../shared/utils';

@Component({
  selector: 'app-textos',
  standalone: true,
  imports: [FormsModule, ConfirmDialogComponent],
  templateUrl: './textos.component.html',
  styleUrl: './textos.component.css',
})
export class TextosComponent implements OnInit {
  readonly TAM = 15;

  textos = signal<TextoDto[]>([]);
  pagina = signal(0);
  totalPaginas = signal(0);
  total = signal(0);
  cargando = signal(false);
  mensaje = signal<{ tipo: 'ok' | 'err'; texto: string } | null>(null);

  areas = signal<Opcion[]>([]);
  editoriales = signal<Opcion[]>([]);
  tipos = signal<Opcion[]>([]);
  autoresCat = signal<Opcion[]>([]);

  filtro = '';
  fEditorial: number | null = null;
  fArea: number | null = null;
  fTipo: number | null = null;
  estado: 'T' | '1' | '0' = '1';

  modal = signal<'form' | null>(null);
  esNuevo = true;
  seleccionado: TextoDto | null = null;
  form = this.formVacio();
  autorSel: number | null = null;
  archivoFile: File | null = null;
  errorForm = signal('');
  guardando = signal(false);
  confirmacion = signal<{ mensaje: string; accion: () => void } | null>(null);

  constructor(
    private svc: TextoService,
    private cat: CatalogosService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.cat.areas().subscribe((v) => this.areas.set(v));
    this.cat.editoriales().subscribe((v) => this.editoriales.set(v));
    this.cat.tipos().subscribe((v) => this.tipos.set(v));
    this.cat.autores().subscribe((v) => this.autoresCat.set(v));
    this.cargar(0);
  }

  cargar(pagina = 0): void {
    this.cargando.set(true);
    const est = this.estado === 'T' ? null : Number(this.estado);
    this.svc.listar(this.filtro, this.fArea, this.fEditorial, this.fTipo, est, pagina, this.TAM).subscribe({
      next: (r) => {
        if (r.content.length === 0 && r.page > 0) { this.cargar(r.page - 1); return; }
        this.textos.set(r.content);
        this.pagina.set(r.page);
        this.totalPaginas.set(r.totalPages);
        this.total.set(r.totalElements);
        this.cargando.set(false);
      },
      error: (e) => { this.cargando.set(false); this.avisar('err', msgError(e)); },
    });
  }

  buscar(): void { this.cargar(0); }
  irPagina(n: number): void { if (n >= 0 && n < this.totalPaginas() && n !== this.pagina()) this.cargar(n); }
  paginas(): number[] { return rangoPaginas(this.pagina(), this.totalPaginas()); }

  autoresTexto(t: TextoDto): string {
    return t.autores?.length ? t.autores.map((a) => a.nombreCompleto).join(', ') : '-';
  }

  documentoUrl(t: TextoDto): string | null { return this.svc.docUrl(t); }

  verEjemplares(t: TextoDto): void {
    this.router.navigate(['/ejemplares'], { queryParams: { codt: t.codt } });
  }

  // ---- formulario ----
  esDigital(): boolean {
    const t = this.tipos().find((x) => x.id === this.form.codtipo);
    return !!t && t.sw === 1;
  }

  nuevo(): void {
    this.esNuevo = true;
    this.seleccionado = null;
    this.form = this.formVacio();
    this.autorSel = null;
    this.archivoFile = null;
    this.errorForm.set('');
    this.modal.set('form');
  }

  editar(t: TextoDto): void {
    this.esNuevo = false;
    this.seleccionado = t;
    this.form = {
      titulo: t.titulo,
      resumen: t.resumen ?? '',
      isbn: t.isbn ?? '',
      edicion: t.edicion ?? null,
      fechapub: t.fechapub ?? '',
      codar: t.codar ?? null,
      code: t.code ?? null,
      codtipo: t.codtipo ?? null,
      autores: (t.autores ?? []).map((a) => ({ id: a.coda, nombre: a.nombreCompleto })),
    };
    this.autorSel = null;
    this.archivoFile = null;
    this.errorForm.set('');
    this.modal.set('form');
  }

  agregarAutor(): void {
    if (this.autorSel == null) return;
    if (this.form.autores.some((a) => a.id === this.autorSel)) { this.autorSel = null; return; }
    const a = this.autoresCat().find((x) => x.id === this.autorSel);
    if (a) this.form.autores = [...this.form.autores, a];
    this.autorSel = null;
  }

  quitarAutor(id: number): void {
    this.form.autores = this.form.autores.filter((a) => a.id !== id);
  }

  onArchivoSeleccionado(ev: Event): void {
    const file = (ev.target as HTMLInputElement).files?.[0];
    if (!file) return;
    this.archivoFile = file;
    this.errorForm.set('');
  }

  guardarClick(): void {
    const f = this.form;
    if (!f.titulo.trim()) { this.errorForm.set('Ingrese el título del texto.'); return; }
    if (f.codar == null) { this.errorForm.set('Seleccione el área.'); return; }
    if (f.code == null) { this.errorForm.set('Seleccione la editorial.'); return; }
    if (f.codtipo == null) { this.errorForm.set('Seleccione el tipo.'); return; }
    if (f.autores.length === 0) { this.errorForm.set('Agregue al menos un autor.'); return; }
    if (this.esDigital() && !this.archivoFile && (this.esNuevo || !this.seleccionado?.docum)) {
      this.errorForm.set('Seleccione el documento digital.');
      return;
    }
    this.errorForm.set('');
    this.pedirConfirmacion(
      this.esNuevo ? '¿Seguro de guardar el texto?' : '¿Seguro de modificar el texto?',
      () => this.guardar()
    );
  }

  private guardar(): void {
    this.guardando.set(true);
    const f = this.form;
    const req: TextoRequest = {
      titulo: f.titulo.trim(),
      resumen: f.resumen.trim(),
      isbn: f.isbn.trim(),
      edicion: f.edicion,
      fechapub: f.fechapub || null,
      codar: f.codar!,
      code: f.code!,
      codtipo: f.codtipo!,
      autores: f.autores.map((a) => a.id),
    };
    const archivo = this.esDigital() ? this.archivoFile : null;
    const op$ = this.esNuevo
      ? this.svc.crear(req, archivo)
      : this.svc.modificar(this.seleccionado!.codt, req, archivo);

    op$.subscribe({
      next: () => {
        this.guardando.set(false);
        this.cerrar();
        this.avisar('ok', this.esNuevo ? 'Texto registrado.' : 'Texto modificado.');
        this.cargar(this.esNuevo ? 0 : this.pagina());
      },
      error: (e) => { this.guardando.set(false); this.errorForm.set(msgError(e)); },
    });
  }

  pedirBaja(t: TextoDto): void {
    this.pedirConfirmacion('¿Seguro de Eliminar Datos del Texto?', () => {
      this.svc.darDeBaja(t.codt).subscribe({
        next: () => { this.avisar('ok', 'Texto dado de baja.'); this.cargar(this.pagina()); },
        error: (e) => this.avisar('err', msgError(e)),
      });
    });
  }

  pedirHabilitar(t: TextoDto): void {
    this.pedirConfirmacion('¿Seguro de Habilitar el Texto?', () => {
      this.svc.habilitar(t.codt).subscribe({
        next: () => { this.avisar('ok', 'Texto habilitado.'); this.cargar(this.pagina()); },
        error: (e) => this.avisar('err', msgError(e)),
      });
    });
  }

  cerrar(): void { this.modal.set(null); this.archivoFile = null; this.errorForm.set(''); }
  pedirConfirmacion(mensaje: string, accion: () => void): void { this.confirmacion.set({ mensaje, accion }); }
  confirmarAceptar(): void { const c = this.confirmacion(); this.confirmacion.set(null); c?.accion(); }
  private avisar(tipo: 'ok' | 'err', texto: string): void {
    this.mensaje.set({ tipo, texto });
    setTimeout(() => this.mensaje.set(null), 4000);
  }

  private formVacio() {
    return {
      titulo: '',
      resumen: '',
      isbn: '',
      edicion: null as number | null,
      fechapub: '',
      codar: null as number | null,
      code: null as number | null,
      codtipo: null as number | null,
      autores: [] as Opcion[],
    };
  }
}

import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { PrestamoService } from './prestamo.service';
import { PrestamoDto, PrestamoRequest } from './prestamo.model';
import { EjemplarService } from '../ejemplares/ejemplar.service';
import { TextoService } from '../textos/texto.service';
import { CatalogosService, Opcion } from '../../core/services/catalogos.service';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';
import { esc, hoy, msgError, rangoPaginas } from '../../shared/utils';

@Component({
  selector: 'app-prestamos',
  standalone: true,
  imports: [FormsModule, ConfirmDialogComponent],
  templateUrl: './prestamos.component.html',
  styleUrl: './prestamos.component.css',
})
export class PrestamosComponent implements OnInit {
  readonly TAM = 15;

  prestamos = signal<PrestamoDto[]>([]);
  pagina = signal(0);
  totalPaginas = signal(0);
  total = signal(0);
  seleccionado = signal<PrestamoDto | null>(null);
  mensaje = signal<{ tipo: 'ok' | 'err'; texto: string } | null>(null);

  fini = '';
  ffin = '';
  estudianteFiltro = '';
  estado: 'T' | '1' | '0' = '1';

  // ---- modal nuevo préstamo ----
  modal = signal<'form' | null>(null);
  estudiantes = signal<Opcion[]>([]);
  disponibles = signal<{ codinv: number; titulo: string }[]>([]);
  form = this.formVacio();
  errorForm = signal('');
  guardando = signal(false);
  confirmacion = signal<{ mensaje: string; accion: () => void } | null>(null);

  constructor(
    private svc: PrestamoService,
    private ejemplarSvc: EjemplarService,
    private textoSvc: TextoService,
    private cat: CatalogosService
  ) {}

  ngOnInit(): void { this.cargar(0); }

  cargar(pagina = 0): void {
    const est = this.estado === 'T' ? null : Number(this.estado);
    this.svc.listarPrestamos(this.fini, this.ffin, this.estudianteFiltro, null, est, pagina, this.TAM).subscribe({
      next: (r) => {
        if (r.content.length === 0 && r.page > 0) { this.cargar(r.page - 1); return; }
        this.prestamos.set(r.content);
        this.pagina.set(r.page);
        this.totalPaginas.set(r.totalPages);
        this.total.set(r.totalElements);
        const sel = this.seleccionado();
        this.seleccionado.set(sel ? r.content.find((p) => p.codp === sel.codp) ?? null : null);
      },
      error: (e) => this.avisar('err', msgError(e)),
    });
  }
  buscar(): void { this.cargar(0); }
  irPagina(n: number): void { if (n >= 0 && n < this.totalPaginas() && n !== this.pagina()) this.cargar(n); }
  paginas(): number[] { return rangoPaginas(this.pagina(), this.totalPaginas()); }
  seleccionar(p: PrestamoDto): void { this.seleccionado.set(p); }

  // ---- nuevo préstamo ----
  nuevo(): void {
    this.form = this.formVacio();
    this.errorForm.set('');
    forkJoin({
      est: this.cat.estudiantes(),
      ejs: this.ejemplarSvc.disponibles(),
      txs: this.textoSvc.listar('', null, null, null, 1, 0, 1000),
    }).subscribe({
      next: ({ est, ejs, txs }) => {
        const titulos = new Map(txs.content.map((t) => [t.codt, t.titulo]));
        this.estudiantes.set(est);
        this.disponibles.set(ejs.map((e) => ({ codinv: e.codinv, titulo: titulos.get(e.codt) ?? `Texto ${e.codt}` })));
        this.modal.set('form');
      },
      error: (e) => this.avisar('err', msgError(e)),
    });
  }

  agregarFila(): void { this.form.filas = [...this.form.filas, null]; }
  quitarFila(i: number): void { this.form.filas = this.form.filas.filter((_, k) => k !== i); }

  /** Ejemplares libres que no estén elegidos en otra fila. */
  opcionesFila(i: number) {
    const usados = new Set(this.form.filas.filter((v, k) => v != null && k !== i));
    return this.disponibles().filter((d) => !usados.has(d.codinv));
  }

  guardarClick(): void {
    const f = this.form;
    if (!f.fecha || !f.fini || !f.ffin) { this.errorForm.set('Complete las fechas del préstamo.'); return; }
    if (f.ffin < f.fini) { this.errorForm.set('La fecha fin no puede ser anterior a la fecha de inicio.'); return; }
    if (f.tipopres == null) { this.errorForm.set('Seleccione el tipo de préstamo.'); return; }
    if (f.ci == null) { this.errorForm.set('Seleccione el estudiante.'); return; }
    if (this.codinvsElegidos().length === 0) { this.errorForm.set('Agregue al menos un ejemplar.'); return; }
    this.errorForm.set('');
    this.pedirConfirmacion('¿Seguro de guardar el préstamo?', () => this.guardar());
  }

  private codinvsElegidos(): number[] {
    return this.form.filas.filter((v): v is number => v != null);
  }

  private guardar(): void {
    this.guardando.set(true);
    const f = this.form;
    const req: PrestamoRequest = {
      fecha: f.fecha, fini: f.fini, ffin: f.ffin,
      tipopres: f.tipopres!, ci: f.ci!, codinvs: this.codinvsElegidos(),
    };
    this.svc.crearPrestamo(req).subscribe({
      next: () => {
        this.guardando.set(false);
        this.cerrar();
        this.avisar('ok', 'Préstamo registrado.');
        this.cargar(0);
      },
      error: (e) => { this.guardando.set(false); this.errorForm.set(msgError(e)); },
    });
  }

  pedirAnular(p: PrestamoDto): void {
    this.pedirConfirmacion('¿Seguro de Eliminar el Préstamo?', () => {
      this.svc.anularPrestamo(p.codp).subscribe({
        next: () => { this.avisar('ok', 'Préstamo anulado.'); this.cargar(this.pagina()); },
        error: (e) => this.avisar('err', msgError(e)),
      });
    });
  }

  /** Comprobante de préstamo (V). */
  imprimir(p: PrestamoDto): void {
    const w = window.open('', '_blank', 'width=820,height=640');
    if (!w) { this.avisar('err', 'El navegador bloqueó la ventana del comprobante.'); return; }
    const filas = (p.detalles ?? [])
      .map((d) => `<tr><td>${esc(d.codinv)}</td><td>${esc(d.titulo)}</td><td>${d.estado === 1 ? 'Prestado' : 'Devuelto'}</td></tr>`)
      .join('');
    w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Comprobante de préstamo ${esc(p.codp)}</title>
      <style>body{font-family:Arial,sans-serif;padding:28px;color:#1e293b}h2{margin:0 0 14px}
      table{border-collapse:collapse;width:100%;margin-top:14px}th,td{border:1px solid #94a3b8;padding:6px 10px;text-align:left}
      th{background:#f1f5f9}p{margin:4px 0}</style></head><body>
      <h2>Comprobante de Préstamo Nro. ${esc(p.codp)}</h2>
      <p><b>Estudiante:</b> ${esc(p.estudiante)} (CI ${esc(p.ci)})</p>
      <p><b>Fecha:</b> ${esc(p.fecha)} &nbsp; <b>Inicio:</b> ${esc(p.fini)} &nbsp; <b>Fin:</b> ${esc(p.ffin)}</p>
      <p><b>Tipo:</b> ${esc(p.tipoPresTexto)} &nbsp; <b>Registrado por:</b> ${esc(p.bibliotecario)}</p>
      <table><thead><tr><th>Cod. Inv.</th><th>Título</th><th>Estado</th></tr></thead><tbody>${filas}</tbody></table>
      </body></html>`);
    w.document.close();
    w.focus();
    w.print();
  }

  cerrar(): void { this.modal.set(null); this.errorForm.set(''); }
  pedirConfirmacion(mensaje: string, accion: () => void): void { this.confirmacion.set({ mensaje, accion }); }
  confirmarAceptar(): void { const c = this.confirmacion(); this.confirmacion.set(null); c?.accion(); }
  private avisar(tipo: 'ok' | 'err', texto: string): void {
    this.mensaje.set({ tipo, texto });
    setTimeout(() => this.mensaje.set(null), 4000);
  }

  private formVacio() {
    const h = hoy();
    return {
      fecha: h,
      fini: h,
      ffin: h,
      tipopres: null as number | null,
      ci: null as number | null,
      filas: [null] as (number | null)[],
    };
  }
}

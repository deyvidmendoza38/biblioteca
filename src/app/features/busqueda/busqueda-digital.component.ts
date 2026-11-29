import { Component, OnDestroy, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { BusquedaDigitalService } from './busqueda-digital.service';
import { EjemplarDigital } from './busqueda-digital.model';
import { CatalogosService, Opcion } from '../../core/services/catalogos.service';
import { msgError, rangoPaginas } from '../../shared/utils';

/** Formatos que el navegador puede mostrar dentro del visor. */
const MIMES: Record<string, string> = {
  pdf: 'application/pdf',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  txt: 'text/plain',
};

@Component({
  selector: 'app-busqueda-digital',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './busqueda-digital.component.html',
  styleUrl: './busqueda-digital.component.css',
})
export class BusquedaDigitalComponent implements OnInit, OnDestroy {
  readonly TAM = 10;

  // ---- B-20: búsqueda ----
  resultados = signal<EjemplarDigital[]>([]);
  pagina = signal(0);
  totalPaginas = signal(0);
  total = signal(0);
  buscando = signal(false);

  areas = signal<Opcion[]>([]);
  editoriales = signal<Opcion[]>([]);
  tipos = signal<Opcion[]>([]);

  titulo = '';
  autor = '';
  fArea: number | null = null;
  fEditorial: number | null = null;
  fTipo: number | null = null;

  mensaje = signal<{ tipo: 'ok' | 'err'; texto: string } | null>(null);

  // ---- B-20.1: visor ----
  seleccionado = signal<EjemplarDigital | null>(null);
  visor = signal<SafeResourceUrl | null>(null);
  cargandoVisor = signal(false);
  previsualizable = signal(true);
  private blobUrl: string | null = null;

  constructor(
    private svc: BusquedaDigitalService,
    private cat: CatalogosService,
    private san: DomSanitizer
  ) {}

  ngOnInit(): void {
    this.cat.areas().subscribe((v) => this.areas.set(v));
    this.cat.editoriales().subscribe((v) => this.editoriales.set(v));
    this.cat.tipos().subscribe((v) => this.tipos.set(v.filter((t) => t.sw === 1))); // solo tipos digitales
    this.buscar(0);
  }

  ngOnDestroy(): void { this.liberar(); }

  // ---- búsqueda ----
  buscar(pagina = 0): void {
    this.buscando.set(true);
    this.svc.buscar(this.titulo, this.autor, this.fArea, this.fEditorial, this.fTipo, pagina, this.TAM).subscribe({
      next: (r) => {
        this.resultados.set(r.content);
        this.pagina.set(r.page);
        this.totalPaginas.set(r.totalPages);
        this.total.set(r.totalElements);
        this.buscando.set(false);
      },
      error: (e) => { this.buscando.set(false); this.avisar('err', msgError(e)); },
    });
  }
  limpiar(): void {
    this.titulo = ''; this.autor = ''; this.fArea = null; this.fEditorial = null; this.fTipo = null;
    this.buscar(0);
  }
  irPagina(n: number): void { if (n >= 0 && n < this.totalPaginas() && n !== this.pagina()) this.buscar(n); }
  paginas(): number[] { return rangoPaginas(this.pagina(), this.totalPaginas()); }

  /** Detalle del resultado: "Autor, Editorial, fecha, Área, tipo". */
  detalle(e: EjemplarDigital): string {
    return [e.autores, e.editorial, e.fechapub, e.area, e.tipo].filter((x) => !!x).join(' · ');
  }

  // ---- visor ----
  ver(e: EjemplarDigital): void {
    this.liberar();
    this.seleccionado.set(e);
    this.cargandoVisor.set(true);
    const ext = (e.docum.split('.').pop() ?? '').toLowerCase();
    const mime = MIMES[ext];
    this.previsualizable.set(!!mime);

    this.svc.documento(e).subscribe({
      next: (blob) => {
        this.blobUrl = URL.createObjectURL(new Blob([blob], { type: mime ?? (blob.type || 'application/octet-stream') }));
        this.visor.set(this.san.bypassSecurityTrustResourceUrl(this.blobUrl));
        this.cargandoVisor.set(false);
      },
      error: (er) => {
        this.cargandoVisor.set(false);
        this.seleccionado.set(null);
        this.avisar('err', er?.status === 404 ? 'El documento no se encuentra en el servidor.' : msgError(er));
      },
    });
  }

  volver(): void {
    this.liberar();
    this.seleccionado.set(null);
  }

  abrirEnPestana(): void { if (this.blobUrl) window.open(this.blobUrl, '_blank'); }

  descargar(): void {
    const e = this.seleccionado();
    if (!this.blobUrl || !e) return;
    const a = document.createElement('a');
    a.href = this.blobUrl;
    a.download = e.docum;
    a.click();
  }

  private liberar(): void {
    if (this.blobUrl) { URL.revokeObjectURL(this.blobUrl); this.blobUrl = null; }
    this.visor.set(null);
  }

  private avisar(tipo: 'ok' | 'err', texto: string): void {
    this.mensaje.set({ tipo, texto });
    setTimeout(() => this.mensaje.set(null), 4000);
  }
}
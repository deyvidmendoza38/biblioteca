import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { AsignacionesService, ItemDer, ItemIzq } from './asignaciones.service';

type Tipo = 'procesos' | 'menus' | 'roles';

interface Config {
  titulo: string;
  izqTitulo: string;
  derTitulo: string;
  izqCol: string;
  derCol: string;
  izqPath: string; // endpoint de la lista izquierda
  izqKey: string; // campo id en la lista izquierda
  derKey: string; // campo id en la lista derecha
  derPath: (id: string | number) => string; // endpoint de la lista derecha y de los cambios
}

const CONFIGS: Record<Tipo, Config> = {
  // B-17
  procesos: {
    titulo: 'ASIGNACION PROCESOS A MENU',
    izqTitulo: 'Lista de Menús',
    derTitulo: 'Lista de Procesos',
    izqCol: 'LISTA DE MENUS',
    derCol: 'LISTA DE PROCESOS',
    izqPath: '/gestion-menus',
    izqKey: 'codm',
    derKey: 'codp',
    derPath: (id) => `/asignaciones/menu/${id}/procesos`,
  },
  // B-18
  menus: {
    titulo: 'ASIGNACION MENUS A ROL',
    izqTitulo: 'Lista de Roles',
    derTitulo: 'Lista de Menús',
    izqCol: 'LISTA DE ROLES',
    derCol: 'LISTA DE MENUS',
    izqPath: '/roles',
    izqKey: 'codr',
    derKey: 'codm',
    derPath: (id) => `/asignaciones/rol/${id}/menus`,
  },
  // B-19
  roles: {
    titulo: 'ASIGNACION ROLES A USUARIO',
    izqTitulo: 'Lista de Usuarios',
    derTitulo: 'Lista de Roles',
    izqCol: 'LISTA DE USUARIOS',
    derCol: 'LISTA DE ROLES',
    izqPath: '/asignaciones/usuarios',
    izqKey: 'login',
    derKey: 'codr',
    derPath: (id) => `/asignaciones/usuario/${encodeURIComponent(String(id))}/roles`,
  },
};

@Component({
  selector: 'app-asignaciones',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './asignaciones.component.html',
  styleUrl: './asignaciones.component.css',
})
export class AsignacionesComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private svc = inject(AsignacionesService);

  readonly TAM = 10;
  cfg!: Config;

  // Lista izquierda (paginada en el servidor)
  izq = signal<ItemIzq[]>([]);
  paginaIzq = signal(0);
  totalPagIzq = signal(0);
  filtroIzq = '';
  sel = signal<ItemIzq | null>(null);

  // Lista derecha (filtrada y paginada en el cliente)
  der = signal<ItemDer[]>([]);
  filtroDerTxt = '';
  filtroDer = signal('');
  modo = signal<'S' | 'T' | 'N'>('T');
  paginaDer = signal(0);

  mensaje = signal<{ tipo: 'ok' | 'err'; texto: string } | null>(null);

  derFiltrado = computed(() => {
    const q = this.filtroDer().trim().toLowerCase();
    const m = this.modo();
    return this.der().filter(
      (d) => (m === 'T' || (m === 'S') === d.asignado) && d.nombre.toLowerCase().includes(q)
    );
  });
  totalPagDer = computed(() => Math.max(1, Math.ceil(this.derFiltrado().length / this.TAM)));
  paginaDerActual = computed(() => Math.min(this.paginaDer(), this.totalPagDer() - 1));
  derPagina = computed(() => {
    const p = this.paginaDerActual();
    return this.derFiltrado().slice(p * this.TAM, (p + 1) * this.TAM);
  });

  ngOnInit(): void {
    const tipo = (this.route.snapshot.data['tipo'] ?? 'procesos') as Tipo;
    this.cfg = CONFIGS[tipo];
    this.cargarIzq(0);
  }

  // ---- lista izquierda ----
  cargarIzq(pagina = 0): void {
    this.svc.listarIzq(this.cfg.izqPath, this.cfg.izqKey, this.filtroIzq, pagina, this.TAM).subscribe({
      next: (r) => {
        this.izq.set(r.items);
        this.paginaIzq.set(r.page);
        this.totalPagIzq.set(r.totalPages);
      },
      error: () => this.avisar('err', 'No se pudo cargar la lista.'),
    });
  }

  irPaginaIzq(n: number): void {
    if (n >= 0 && n < this.totalPagIzq()) this.cargarIzq(n);
  }

  seleccionar(item: ItemIzq): void {
    this.sel.set(item);
    this.paginaDer.set(0);
    this.der.set([]);
    this.svc.listarDer(this.cfg.derPath(item.id), this.cfg.derKey).subscribe({
      next: (lista) => this.der.set(lista),
      error: () => this.avisar('err', 'No se pudo cargar las asignaciones.'),
    });
  }

  // ---- lista derecha ----
  aplicarFiltroDer(): void {
    this.filtroDer.set(this.filtroDerTxt);
    this.paginaDer.set(0);
  }

  cambiarModo(m: 'S' | 'T' | 'N'): void {
    this.modo.set(m);
    this.paginaDer.set(0);
  }

  irPaginaDer(n: number): void {
    if (n >= 0 && n < this.totalPagDer()) this.paginaDer.set(n);
  }

  /** Check marcado o desmarcado: se guarda en el servidor al instante. */
  alternar(d: ItemDer, marcado: boolean): void {
    const s = this.sel();
    if (!s) return;
    this.fijarAsignado(d.id, marcado);
    this.svc.cambiar(`${this.cfg.derPath(s.id)}/${d.id}`, marcado).subscribe({
      error: () => {
        this.fijarAsignado(d.id, !marcado);
        this.avisar('err', 'No se pudo guardar el cambio.');
      },
    });
  }

  private fijarAsignado(id: number, valor: boolean): void {
    this.der.update((lista) => lista.map((x) => (x.id === id ? { ...x, asignado: valor } : x)));
  }

  rango(actual: number, total: number): number[] {
    const inicio = Math.max(0, Math.min(actual - 2, total - 5));
    return Array.from({ length: Math.min(total, 5) }, (_, i) => inicio + i);
  }

  private avisar(tipo: 'ok' | 'err', texto: string): void {
    this.mensaje.set({ tipo, texto });
    setTimeout(() => this.mensaje.set(null), 4000);
  }
}

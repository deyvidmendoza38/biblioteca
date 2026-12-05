import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { of, switchMap } from 'rxjs';
import { PersonaService } from '../../core/services/persona.service';
import { PersonaDto, PersonaRequest } from '../../core/models/persona.model';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';
import { FotoDirective } from '../../shared/foto/foto.directive';

type Modal = 'form' | 'acceso' | 'ver' | null;

@Component({
  selector: 'app-personas',
  standalone: true,
  imports: [FormsModule, ConfirmDialogComponent, FotoDirective],
  templateUrl: './personas.component.html',
  styleUrl: './personas.component.css',
})
export class PersonasComponent implements OnInit {
  readonly TAM = 5; 

  //  listado
  personas = signal<PersonaDto[]>([]);
  pagina = signal(0);
  totalPaginas = signal(0);
  total = signal(0);
  cargando = signal(false);
  mensaje = signal<{ tipo: 'ok' | 'err'; texto: string } | null>(null);

  // filtros
  filtro = '';
  estado: 'T' | '1' | '0' = '1';
  tipo = 'T';

  //  modales
  modal = signal<Modal>(null);
  seleccionada: PersonaDto | null = null;
  errorForm = signal('');
  guardando = signal(false);
  confirmacion = signal<{ mensaje: string; accion: () => void } | null>(null);

  // formulario persona (B-4.1 / B-4.2)
  esNuevo = true;
  form = this.formVacio();
  nuevoTel = '';
  fotoFile: File | null = null;
  fotoPreview: string | null = null;

  // formulario acceso (B-4.5 / B-4.6)
  accesoNuevo = true;
  acceso = { login: '', passwd: '', repetirPasswd: '' };

  constructor(private svc: PersonaService) {}

  ngOnInit(): void {
    this.cargar(0);
  }

  // listado

  cargar(pagina = 0): void {
    this.cargando.set(true);
    const estado = this.estado === 'T' ? null : Number(this.estado);
    this.svc.listar(this.filtro, estado, this.tipo, pagina, this.TAM).subscribe({
      next: (r) => {
        // si se borró la última fila de la última página, retroceder
        if (r.content.length === 0 && r.page > 0) {
          this.cargar(r.page - 1);
          return;
        }
        this.personas.set(r.content);
        this.pagina.set(r.page);
        this.totalPaginas.set(r.totalPages);
        this.total.set(r.totalElements);
        this.cargando.set(false);
      },
      error: (e) => {
        this.cargando.set(false);
        this.avisar('err', this.msg(e));
      },
    });
  }

  buscar(): void {
    this.cargar(0);
  }

  irPagina(n: number): void {
    if (n < 0 || n >= this.totalPaginas() || n === this.pagina()) return;
    this.cargar(n);
  }

  /**Ventana de hasta 5 números de página alrededor de la actual */
  paginas(): number[] {
    const total = this.totalPaginas();
    const inicio = Math.max(0, Math.min(this.pagina() - 2, total - 5));
    const fin = Math.min(total, inicio + 5);
    return Array.from({ length: fin - inicio }, (_, i) => inicio + i);
  }

  apellidosNombres(p: PersonaDto): string {
    return [p.ap, p.am, p.nombre].filter((s) => s && s.trim()).join(' ');
  }

  /** Letra inicial que se muestra en el círculo de la foto del formulario */
  inicial(): string {
    return (this.form.nombre.trim().charAt(0) || '').toUpperCase();
  }

  foto(p: PersonaDto | null): string | null {
    return this.svc.fotoSrc(p);
  }

  //  B-4.1 / B-4.2

  nuevo(): void {
    this.esNuevo = true;
    this.seleccionada = null;
    this.form = this.formVacio();
    this.resetFormExtras();
    this.modal.set('form');
  }

  editar(p: PersonaDto): void {
    this.esNuevo = false;
    this.seleccionada = p;
    this.form = {
      ci: p.ci != null ? String(p.ci) : '',
      nombre: p.nombre ?? '',
      ap: p.ap ?? '',
      am: p.am ?? '',
      genero: p.genero ?? '',
      tipoper: p.tipoper ?? '',
      telefonos: [...(p.telefonos ?? [])],
    };
    this.resetFormExtras();
    this.fotoPreview = this.foto(p);
    this.modal.set('form');
  }

  onFotoSeleccionada(ev: Event): void {
    const input = ev.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      this.errorForm.set('El archivo debe ser una imagen (JPG, PNG, GIF o WEBP).');
      input.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      this.errorForm.set('La imagen no puede superar los 5 MB.');
      input.value = '';
      return;
    }
    this.errorForm.set('');
    this.revocarPreview();
    this.fotoFile = file;
    this.fotoPreview = URL.createObjectURL(file);
  }

  agregarTelefono(): void {
    const t = this.nuevoTel.trim();
    if (!t) return;
    if (t.length > 8) {
      this.errorForm.set('Un teléfono no puede superar 8 caracteres.');
      return;
    }
    if (!this.form.telefonos.includes(t)) {
      this.form.telefonos.push(t);
    }
    this.nuevoTel = '';
    this.errorForm.set('');
  }

  quitarTelefono(i: number): void {
    this.form.telefonos.splice(i, 1);
  }

  guardarClick(): void {
    this.agregarTelefonoPendiente();
    const err = this.validarForm();
    if (err) {
      this.errorForm.set(err);
      return;
    }
    this.errorForm.set('');
    this.pedirConfirmacion(
      this.esNuevo
        ? '¿Seguro de guardar los datos de la persona?'
        : '¿Seguro de modificar los datos de la persona?',
      () => this.guardar()
    );
  }

  private guardar(): void {
    const req: PersonaRequest = {
      ci: this.form.ci.trim() ? Number(this.form.ci.trim()) : null,
      nombre: this.form.nombre.trim(),
      ap: this.form.ap.trim() || null,
      am: this.form.am.trim() || null,
      genero: this.form.genero,
      tipoper: this.form.tipoper,
      telefonos: this.form.telefonos,
    };
    const op$ = this.esNuevo
      ? this.svc.crear(req)
      : this.svc.modificar(this.seleccionada!.codper, req);

    this.guardando.set(true);
    op$
      .pipe(switchMap((p) => (this.fotoFile ? this.svc.actualizarFoto(p.codper, this.fotoFile) : of(p))))
      .subscribe({
        next: () => {
          this.guardando.set(false);
          this.cerrar();
          this.avisar('ok', this.esNuevo ? 'Persona registrada.' : 'Datos modificados.');
          this.cargar(this.esNuevo ? 0 : this.pagina());
        },
        error: (e) => {
          this.guardando.set(false);
          this.errorForm.set(this.msg(e));
        },
      });
  }

  private validarForm(): string {
    const f = this.form;
    if (!f.nombre.trim()) return 'Ingrese el nombre.';
    if (f.nombre.trim().length > 60) return 'El nombre no puede superar 60 caracteres.';
    if (f.ap.trim().length > 40) return 'El apellido paterno no puede superar 40 caracteres.';
    if (f.am.trim().length > 40) return 'El apellido materno no puede superar 40 caracteres.';
    if (!f.genero) return 'Seleccione el género.';
    if (!f.tipoper) return 'Seleccione el tipo de personal.';
    const ci = f.ci.trim();
    if (ci && (!/^\d+$/.test(ci) || Number(ci) > 2147483647)) {
      return 'La cédula debe ser numérica (máximo 10 dígitos).';
    }
    return '';
  }

  private agregarTelefonoPendiente(): void {
    if (this.nuevoTel.trim()) this.agregarTelefono();
  }

  //  B-4.3 / B-4.4

  pedirBaja(p: PersonaDto): void {
    this.pedirConfirmacion('¿Seguro de que qieres dar de baja a la Persona?', () =>
      this.svc.darDeBaja(p.codper).subscribe({
        next: () => {
          this.avisar('ok', 'Persona dada de baja.');
          this.cargar(this.pagina());
        },
        error: (e) => this.avisar('err', this.msg(e)),
      })
    );
  }

  pedirHabilitar(p: PersonaDto): void {
    this.pedirConfirmacion('¿Seguro de Habilitar a la Persona?', () =>
      this.svc.habilitar(p.codper).subscribe({
        next: () => {
          this.avisar('ok', 'Persona habilitada.');
          this.cargar(this.pagina());
        },
        error: (e) => this.avisar('err', this.msg(e)),
      })
    );
  }

  //  B-4.5 / B-4.6

  abrirAcceso(p: PersonaDto): void {
    this.seleccionada = p;
    this.accesoNuevo = !p.tieneAcceso;
    this.acceso = { login: p.login ?? '', passwd: '', repetirPasswd: '' };
    this.errorForm.set('');
    this.modal.set('acceso');
  }

  guardarAccesoClick(): void {
    const a = this.acceso;
    if (this.accesoNuevo) {
      const login = a.login.trim();
      if (!login) return this.errorForm.set('Ingrese el nombre de usuario.');
      if (login.length > 15) return this.errorForm.set('El usuario no puede superar 15 caracteres.');
    }
    if (!a.passwd.trim()) return this.errorForm.set('Ingrese el password.');
    if (a.passwd.length < 4) return this.errorForm.set('El password debe tener al menos 4 caracteres.');
    if (a.passwd !== a.repetirPasswd) return this.errorForm.set('Los passwords no coinciden.');
    this.errorForm.set('');

    this.pedirConfirmacion(
      this.accesoNuevo
        ? '¿Seguro de guardar los datos de acceso?'
        : '¿Seguro de modificar el password?',
      () => this.guardarAcceso()
    );
  }

  private guardarAcceso(): void {
    const req = {
      login: this.acceso.login.trim(),
      passwd: this.acceso.passwd,
      repetirPasswd: this.acceso.repetirPasswd,
    };
    const codper = this.seleccionada!.codper;
    const op$ = this.accesoNuevo
      ? this.svc.asignarAcceso(codper, req)
      : this.svc.modificarAcceso(codper, req);

    this.guardando.set(true);
    op$.subscribe({
      next: () => {
        this.guardando.set(false);
        this.cerrar();
        this.avisar('ok', this.accesoNuevo ? 'Datos de acceso asignados.' : 'Password modificado.');
        this.cargar(this.pagina());
      },
      error: (e) => {
        this.guardando.set(false);
        this.errorForm.set(this.msg(e));
      },
    });
  }

  // = V: ver / imprimir

  ver(p: PersonaDto): void {
    this.seleccionada = p;
    this.modal.set('ver');
  }

  imprimir(): void {
    const p = this.seleccionada;
    if (!p) return;
    const w = window.open('', '_blank', 'width=720,height=640');
    if (!w) {
      this.avisar('err', 'El navegador bloqueó la ventana de impresión.');
      return;
    }
    const fila = (k: string, v: string) =>
      `<tr><th style="text-align:left;padding:6px 14px 6px 0">${k}</th><td>${this.esc(v)}</td></tr>`;
    const src = this.foto(p);
    w.document.write(`<html><head><title>Datos de la persona</title></head>
      <body style="font-family:Arial,sans-serif;padding:24px">
      <h2>Datos de la persona</h2>
      ${src ? `<img src="${this.esc(src)}" style="width:120px;height:120px;object-fit:cover;border-radius:6px">` : ''}
      <table>
        ${fila('Código', String(p.codper))}
        ${fila('Cédula', p.ci != null ? String(p.ci) : '-')}
        ${fila('Nombre', p.nombre)}
        ${fila('Apellido paterno', p.ap ?? '-')}
        ${fila('Apellido materno', p.am ?? '-')}
        ${fila('Género', p.genero === 'M' ? 'Masculino' : 'Femenino')}
        ${fila('Tipo de personal', p.tipoper === 'A' ? 'Administrativo' : 'Público')}
        ${fila('Estado', p.estado === 1 ? 'Activo' : 'Baja')}
        ${fila('Teléfonos', p.telefonos.length ? p.telefonos.join(', ') : '-')}
        ${fila('Usuario', p.login ?? 'Sin acceso')}
      </table></body></html>`);
    w.document.close();
    w.focus();
    w.print();
  }

  //  comunes

  cerrar(): void {
    this.modal.set(null);
    this.errorForm.set('');
    this.revocarPreview();
    this.fotoFile = null;
    this.fotoPreview = null;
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

  private msg(e: any): string {
    if (e?.status === 0) return 'No hay conexión con el servidor.';
    const b = e?.error;
    if (typeof b === 'string' && b) return b;
    return b?.message ?? b?.mensaje ?? b?.error ?? 'Ocurrió un error al procesar la solicitud.';
  }

  private formVacio() {
    return { ci: '', nombre: '', ap: '', am: '', genero: '', tipoper: '', telefonos: [] as string[] };
  }

  private resetFormExtras(): void {
    this.nuevoTel = '';
    this.errorForm.set('');
    this.revocarPreview();
    this.fotoFile = null;
    this.fotoPreview = null;
  }

  private revocarPreview(): void {
    if (this.fotoPreview?.startsWith('blob:')) URL.revokeObjectURL(this.fotoPreview);
  }

  private esc(s: string): string {
    return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
  }
}
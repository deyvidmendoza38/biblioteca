import { Component, EventEmitter, Input, Output } from '@angular/core';

/** B-5. Ventana de diálogo de confirmación reutilizable */
@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  template: `
    <div class="ov" (click)="cancelar.emit()">
      <div class="caja" (click)="$event.stopPropagation()" role="alertdialog" aria-modal="true">
        <p>{{ mensaje }}</p>
        <div class="botones">
          <button type="button" class="btn btn-primary" (click)="aceptar.emit()">Aceptar</button>
          <button type="button" class="btn btn-outline-secondary" (click)="cancelar.emit()">Cancelar</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .ov { position: fixed; inset: 0; background: rgba(15,23,42,.5); z-index: 2000;
          display: flex; align-items: center; justify-content: center; }
    .caja { background: #f4f6f8; border: 1px solid #b9c4d0; border-radius: 12px;
            padding: 28px 36px; min-width: 320px; max-width: 90vw; text-align: center;
            box-shadow: 0 8px 24px rgba(0,0,0,.25); }
    p { font-weight: 600; margin-bottom: 22px; }
    .botones { display: flex; gap: 12px; justify-content: center; }
  `],
})
export class ConfirmDialogComponent {
  @Input() mensaje = '¿Está seguro?';
  @Output() aceptar = new EventEmitter<void>();
  @Output() cancelar = new EventEmitter<void>();
}
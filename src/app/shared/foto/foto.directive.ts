import { Directive, ElementRef, Input, OnChanges, OnDestroy, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Subscription } from 'rxjs';

/**
 * Carga la foto con HttpClient (manda el header de ngrok y el token)
 * y la muestra como imagen local. Uso: <img [appFoto]="url">
 */
@Directive({ selector: 'img[appFoto]', standalone: true })
export class FotoDirective implements OnChanges, OnDestroy {
  @Input('appFoto') url: string | null = null;

  private el = inject<ElementRef<HTMLImageElement>>(ElementRef);
  private http = inject(HttpClient);
  private sub?: Subscription;
  private objectUrl?: string;

  ngOnChanges(): void {
    this.sub?.unsubscribe();
    this.liberar();
    const img = this.el.nativeElement;

    if (!this.url) {
      img.removeAttribute('src');
      return;
    }
    // vista previa local o imagen embebida: se muestra directo
    if (this.url.startsWith('blob:') || this.url.startsWith('data:')) {
      img.src = this.url;
      return;
    }

    this.sub = this.http
      .get(this.url, { responseType: 'blob', headers: { 'ngrok-skip-browser-warning': 'true' } })
      .subscribe({
        next: (blob) => {
          this.objectUrl = URL.createObjectURL(blob);
          img.src = this.objectUrl;
        },
        error: () => img.removeAttribute('src'),
      });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
    this.liberar();
  }

  private liberar(): void {
    if (this.objectUrl) {
      URL.revokeObjectURL(this.objectUrl);
      this.objectUrl = undefined;
    }
  }
}
export function hoy(): string {
  return new Date().toLocaleDateString('en-CA'); // yyyy-MM-dd en hora local
}

export function msgError(e: any): string {
  if (e?.status === 0) return 'No hay conexión con el servidor.';
  const b = e?.error;
  if (typeof b === 'string' && b) return b;
  return b?.message ?? b?.mensaje ?? b?.error ?? 'Ocurrió un error al procesar la solicitud.';
}

export function rangoPaginas(actual: number, total: number): number[] {
  const inicio = Math.max(0, Math.min(actual - 2, total - 5));
  const fin = Math.min(total, inicio + 5);
  return Array.from({ length: fin - inicio }, (_, i) => inicio + i);
}

export function esc(s: unknown): string {
  return String(s ?? '').replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));
}

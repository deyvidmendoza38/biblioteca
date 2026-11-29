/** Ejemplar digital encontrado en la búsqueda (B-20). */
export interface EjemplarDigital {
  codt: number;
  titulo: string;
  autores: string | null;
  editorial: string;
  area: string;
  tipo: string;
  fechapub: string | null;
  docum: string;     // nombre del archivo
  documUrl: string;  // ruta en el backend, ej. /documentos/libro.pdf
}

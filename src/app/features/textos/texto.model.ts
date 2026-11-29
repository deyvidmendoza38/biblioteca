export interface AutorResumenDto {
  coda: number;
  nombreCompleto: string;
}

export interface TextoDto {
  codt: number;
  titulo: string;
  resumen: string | null;
  isbn: string | null;
  edicion: number | null;
  fechapub: string | null;
  estado: number;
  codar: number;
  areaNombre: string;
  code: number;
  editorialNombre: string;
  codtipo: number;
  tipoNombre: string;
  swDigital: number;
  docum: string | null;
  documUrl: string | null;
  autores: AutorResumenDto[];
}

export interface TextoRequest {
  titulo: string;
  resumen: string;
  isbn: string;
  edicion: number | null;
  fechapub: string | null;
  codar: number;
  code: number;
  codtipo: number;
  autores: number[];
}

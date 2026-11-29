export interface DetalleEjemplarDto {
  codinv: number;
  titulo: string;
  estado: number; // 1 = prestado, 0 = devuelto
}

export interface PrestamoDto {
  codp: number;
  fecha: string;
  fini: string;
  ffin: string;
  tipopres: number;
  tipoPresTexto: string;
  estado: number;
  ci: number;
  estudiante: string;
  bibliotecario: string;
  detalles: DetalleEjemplarDto[];
}

export interface PrestamoRequest {
  fecha: string;
  fini: string;
  ffin: string;
  tipopres: number; // 1 = Domicilio, 2 = En Sala
  ci: number;
  codinvs: number[];
}

export interface DevolucionDto {
  codd: number;
  fecha: string;
  estado: number;
  codp: number;
  estudiante: string;
  login: string;
  detalles: DetalleEjemplarDto[];
}

export interface DevolucionRequest {
  codp: number;
  fecha: string;
  codinvs: number[];
}

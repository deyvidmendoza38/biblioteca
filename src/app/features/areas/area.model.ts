export interface AreaDto {
  codar: number;
  nombre: string;
  observacion: string | null;
  estado: number;
}

export interface AreaRequest {
  nombre: string;
  observacion: string | null;
}
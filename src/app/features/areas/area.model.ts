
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

export interface RespuestaMensaje<T> {
  mensaje: string;
  datos: T;
}
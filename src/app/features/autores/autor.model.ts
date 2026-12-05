export interface AutorDto {
  coda: number;
  nombre: string;
  ap: string | null;
  am: string | null;
  genero: string;
  estado: number;
}

export interface AutorRequest {
  nombre: string;
  ap: string | null;
  am: string | null;
  genero: string;
}

export interface RespuestaMensaje<T> {
  mensaje: string;
  datos: T;
}
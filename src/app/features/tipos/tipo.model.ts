export interface TipoDto {
  codtipo: number;
  nombre: string;
  estado: number;
  sw: number;
}

export interface TipoRequest {
  nombre: string;
  sw: number;
}
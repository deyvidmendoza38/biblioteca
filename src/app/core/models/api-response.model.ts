export interface LoginRequest {
  login: string;
  passwd: string;
}

export interface LoginResponse {
  login?: string;
  message: string;
  jwt?: string;
  status: boolean;
}

export interface RolDto {
  codr: number;
  nombre: string;
}

export interface OpcionDto {
  id: number;
  nombre: string;
  enlace: string;
}

export interface MenuDto {
  id: number;
  nombre: string;
  logo?: string;
  opciones: OpcionDto[];
}
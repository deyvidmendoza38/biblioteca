export interface PersonaDto {
  codper: number;
  ci: number | null;
  nombre: string;
  ap: string | null;
  am: string | null;
  nombreCompleto: string;
  genero: string;       
  tipoper: string;        
  estado: number;         
  foto: string | null;
  fotoUrl: string | null;  
  telefonos: string[];
  tieneAcceso: boolean;
  login: string | null;
}

export interface PersonaRequest {
  ci: number | null;
  nombre: string;
  ap: string | null;
  am: string | null;
  genero: string;
  tipoper: string;
  telefonos: string[];
}

export interface AccesoRequest {
  login?: string;
  passwd: string;
  repetirPasswd: string;
  codr?: number | null;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}
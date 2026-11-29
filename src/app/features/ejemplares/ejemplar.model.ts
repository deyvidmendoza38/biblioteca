export interface EjemplarDto {
  codinv: number;
  codt: number;
  disponible: number; // 1 = libre, 0 = prestado
  estado: number;     // 1 = activo, 0 = baja
  perResp: string | null;
  perAnula: string | null;
}

/**
 * Respuesta genérica del backend.
 * Uso: ApiResponse<Catalogo[]>, ApiResponse<Item>, etc.
 */
export interface ApiResponse<T> {
  message?: string;
  data: T;
  status?: number;
}

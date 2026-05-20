export interface OrdenItem {
  idorden: number;
  strtipo?: string;
  strestado?: string;
  strcontratista?: string;
  strsubcontratista?: string;
  strsitio?: string;
  strcalificacion?: 'A' | 'B' | 'C' | '';
  strobservacionevaluacion?: string;
  [key: string]: unknown;
}

export interface FotoEquipoItem {
  idfotoequipo: number;
  strtipoequipo?: string;
  dbllatitud?: number | null;
  dbllongitud?: number | null;
  stretiqueta?: string;
  boolobligatoria?: boolean;
  [key: string]: unknown;
}

export interface ReporteEquipoItem {
  strtipoequipo?: string;
  strestadogeneral?: string;
  dtfechaenvio?: string;
  strpotencia?: string;
  strserial?: string;
  strmarca?: string;
  strcaf?: string;
  stractividades?: string;
  strdesviaciones?: string;
  [key: string]: unknown;
}

export interface ReporteTecnicoDetalle {
  reportesOrden?: Array<Record<string, unknown>>;
  reportesEquipo?: ReporteEquipoItem[];
  fotosEquipo?: FotoEquipoItem[];
  [key: string]: unknown;
}

export interface OrdenDetalleResponse {
  success?: boolean;
  dato?: OrdenItem;
  mensaje?: string;
  [key: string]: unknown;
}

export interface ReporteDetalleResponse {
  success?: boolean;
  dato?: ReporteTecnicoDetalle;
  mensaje?: string;
  [key: string]: unknown;
}

export interface FotoEquipoResponse {
  success?: boolean;
  mimetype?: string;
  base64?: string;
  [key: string]: unknown;
}

export interface RolListadoItem {
  idrol: number;
  rol_strcodigo: string;
  rol_strnombre: string;
  rol_strdescripcion: string;
  rol_blestado: number | boolean;
}

export interface RolForm {
  idrol: number | null;
  rol_strcodigo: string;
  rol_strnombre: string;
  rol_strdescripcion: string;
  rol_blestado: boolean;
}

export interface RolGuardarPayload {
  idrol?: number;
  rol_strcodigo: string;
  rol_strnombre: string;
  rol_strdescripcion: string;
  rol_blestado: boolean;
}

export interface LegacyListResponse<T> {
  datos?: T;
  message?: string;
  status?: number;
}

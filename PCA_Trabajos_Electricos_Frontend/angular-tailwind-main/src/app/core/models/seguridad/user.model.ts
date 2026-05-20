export interface UserRoleItem {
  idrol?: number;
  ouidrol?: number;
  rol_strnombre?: string;
  ourol_strnombre?: string;
}

export interface UserListadoItem {
  idusuario?: number;
  ouidusuario?: number;
  idusuarios?: number;
  usuario_strnombre?: string;
  ouusuario_strnombre?: string;
  usuario_blestado?: boolean;
  ouusuario_blestado?: boolean;
  estado?: boolean;
  usuario_idpersona?: number;
  ouusuario_idpersona?: number;
  idpersona?: number;
  ouidpersona?: number;
  strnombres?: string;
  oustrnombres?: string;
  strapellidos?: string;
  oustrapellidos?: string;
  strcedula?: string;
  cedula?: string;
  oustrcedula?: string;
  strcorreo1?: string;
  oustrcorreo1?: string;
  strcelular1?: string;
  oustrcelular1?: string;
  strtiposangre?: string;
  oustrtiposangre?: string;
  blestado?: boolean;
  activo?: boolean;
  rol?: string;
  roles?: UserRoleItem[];
  strfoto?: string;
}

export interface PersonaBasica {
  idpersona?: number | null;
  ouidpersona?: number | null;
  strnombres?: string;
  nombres?: string;
  strapellidos?: string;
  apellidos?: string;
  strcedula?: string;
  cedula?: string;
  strcorreo1?: string;
  strcelular1?: string;
  strtiposangre?: string;
}

export interface PersonaForm extends PersonaBasica {
  idpersona?: number | null;
  strnombres: string;
  strapellidos: string;
  strcedula: string;
  strcorreo1: string;
  strcelular1: string;
  strtiposangre: string;
}

export interface UserSaveResponse {
  success?: boolean;
  mensaje?: string;
  error?: string;
  token?: string;
  datos?: unknown[];
}

export interface LegacyListResponse<T> {
  datos?: T;
  dato?: T;
  data?: T;
  success?: boolean;
  mensaje?: string;
  error?: string;
}

export interface CambiarPasswordPayload {
  idusuario: string | number;
  usuario: string;
  passwordActual: string;
  passwordNueva: string;
}

export interface PerfilUsuario {
  strnombres?: string;
  strapellidos?: string;
  strcorreo1?: string;
  usuario_strnombre?: string;
  strfoto?: string;
}

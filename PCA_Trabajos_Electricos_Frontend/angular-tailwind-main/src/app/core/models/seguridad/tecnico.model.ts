import { UserListadoItem } from './user.model';

export type TipoTurno = 'TRABAJO' | 'DESCANSO';

export interface TurnoTecnicoItem {
  idusuario: number;
  dtfecha: string;
  strtipo: TipoTurno | string;
}

export interface TecnicoForm {
  idpersona: number | null;
  strnombres: string;
  strapellidos: string;
  strcedula: string;
  strcelular1: string;
  strcorreo1: string;
  strtiposangre: string;
}

export interface TurnoDiaPayload {
  fecha: string;
  tipo: TipoTurno;
}

export type TecnicoListadoItem = UserListadoItem;

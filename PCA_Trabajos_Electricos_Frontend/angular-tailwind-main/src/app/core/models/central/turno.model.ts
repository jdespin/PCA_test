export interface TurnoItem {
  idturno: number;
  strturno: string;
  strdescripcion: string;
  strhorainicio: string;
  strhorafin: string;
  bllunes: boolean;
  blmartes: boolean;
  blmiercoles: boolean;
  bljueves: boolean;
  blviernes: boolean;
  blsabado: boolean;
  bldomingo: boolean;
  blestado: boolean;
}

export interface TurnoPayload extends Omit<TurnoItem, 'idturno'> {
  idturno?: number | null;
}

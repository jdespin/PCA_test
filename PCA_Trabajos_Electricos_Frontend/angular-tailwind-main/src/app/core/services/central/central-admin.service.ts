import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpService } from '../http.service';
import { LegacyListResponse } from '../../models/seguridad/user.model';
import { TurnoItem, TurnoPayload } from '../../models/central/turno.model';
import { PersonaItem } from '../../models/central/persona.model';

@Injectable({ providedIn: 'root' })
export class CentralAdminService {
  private readonly PERSONA_BASE_URL = '/rutapersonas';
  private readonly TURNO_BASE_URL = '/rutaturno';

  constructor(private readonly http: HttpService) {}

  listadoTurnoTodos(): Observable<LegacyListResponse<TurnoItem[]>> {
    return this.http.get<LegacyListResponse<TurnoItem[]>>(`${this.TURNO_BASE_URL}/ListadoTurnoTodos`);
  }

  crearTurno(payload: TurnoPayload): Observable<LegacyListResponse<unknown>> {
    return this.http.post<LegacyListResponse<unknown>>(`${this.TURNO_BASE_URL}/CrearTurno`, { objTurno: payload });
  }

  actualizarTurno(payload: TurnoPayload): Observable<LegacyListResponse<unknown>> {
    return this.http.put<LegacyListResponse<unknown>>(`${this.TURNO_BASE_URL}/ActualizarTurno`, { objTurno: payload });
  }

  actualizarTurnoEstado(idTurno: number, estado: boolean): Observable<LegacyListResponse<unknown>> {
    return this.http.put<LegacyListResponse<unknown>>(`${this.TURNO_BASE_URL}/ActualizarTurnoEstado/${idTurno}/${estado}`, {});
  }

  listadoPersonaTodos(): Observable<LegacyListResponse<PersonaItem[]>> {
    return this.http.get<LegacyListResponse<PersonaItem[]>>(`${this.PERSONA_BASE_URL}/ListadoPersonaTodos`);
  }

  encontrarPersonaDadoCedula(cedula: string): Observable<LegacyListResponse<PersonaItem[]>> {
    return this.http.get<LegacyListResponse<PersonaItem[]>>(`${this.PERSONA_BASE_URL}/EncontrarPersonaDadoCedula/${cedula}`);
  }

  obtenerPersonaFoto(idpersona: number): Observable<LegacyListResponse<Array<Record<string, unknown>>>> {
    return this.http.get<LegacyListResponse<Array<Record<string, unknown>>>>(`${this.PERSONA_BASE_URL}/ObtenerPersonaFoto/${idpersona}`);
  }

  ingresarPersonaFoto(payload: Record<string, unknown>): Observable<LegacyListResponse<unknown>> {
    return this.http.post<LegacyListResponse<unknown>>(`${this.PERSONA_BASE_URL}/IngresarPersonaFoto`, { objPersona: payload });
  }

  actualizarPersonaFoto(payload: Record<string, unknown>): Observable<LegacyListResponse<unknown>> {
    return this.http.put<LegacyListResponse<unknown>>(`${this.PERSONA_BASE_URL}/ActualizarPersonaFoto`, { objPersona: payload });
  }

  actualizarPersona(payload: Record<string, unknown>): Observable<LegacyListResponse<unknown>> {
    return this.http.put<LegacyListResponse<unknown>>(`${this.PERSONA_BASE_URL}/ActualizarPersona`, { objPersona: payload });
  }

  actualizarPersonaEstado(idPersona: number, estado: boolean): Observable<LegacyListResponse<unknown>> {
    return this.http.get<LegacyListResponse<unknown>>(`${this.PERSONA_BASE_URL}/ActualizarPersonaEstado/${idPersona}/${estado}`);
  }
}

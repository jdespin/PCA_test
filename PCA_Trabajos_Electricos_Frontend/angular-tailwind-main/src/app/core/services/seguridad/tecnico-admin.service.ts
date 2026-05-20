import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpService } from '../http.service';
import { LegacyListResponse, UserListadoItem } from '../../models/seguridad/user.model';
import { TecnicoForm, TurnoDiaPayload, TurnoTecnicoItem } from '../../models/seguridad/tecnico.model';

@Injectable({
  providedIn: 'root',
})
export class TecnicoAdminService {
  private readonly USER_BASE_URL = '/rutausuario';
  private readonly TURNO_TECNICO_BASE_URL = '/rutatecnicoturno';
  private readonly PERSONA_BASE_URL = '/rutapersonas';

  constructor(private readonly http: HttpService) {}

  listarUsuariosPersonaTodos(): Observable<LegacyListResponse<UserListadoItem[]>> {
    return this.http.get<LegacyListResponse<UserListadoItem[]>>(`${this.USER_BASE_URL}/ListadoUsuarioPersonaTodos`);
  }

  obtenerTurnosTecnicosHoy(): Observable<LegacyListResponse<TurnoTecnicoItem[]>> {
    return this.http.get<LegacyListResponse<TurnoTecnicoItem[]>>(`${this.TURNO_TECNICO_BASE_URL}/ObtenerTurnosTecnicosHoy`);
  }

  obtenerTurnosTecnico(idusuario: number): Observable<LegacyListResponse<TurnoTecnicoItem[]>> {
    return this.http.get<LegacyListResponse<TurnoTecnicoItem[]>>(`${this.TURNO_TECNICO_BASE_URL}/ObtenerTurnosTecnico/${idusuario}`);
  }

  guardarTurnosTecnico(idusuario: number, dias: TurnoDiaPayload[]): Observable<LegacyListResponse<unknown>> {
    return this.http.post<LegacyListResponse<unknown>>(`${this.TURNO_TECNICO_BASE_URL}/GuardarTurnosTecnico`, { idusuario, dias });
  }

  actualizarPersona(payload: TecnicoForm): Observable<LegacyListResponse<unknown>> {
    return this.http.put<LegacyListResponse<unknown>>(`${this.PERSONA_BASE_URL}/ActualizarPersona`, { objPersona: payload });
  }

  actualizarUsuarioEstado(idUsuario: number, estado: boolean): Observable<LegacyListResponse<unknown>> {
    return this.http.put<LegacyListResponse<unknown>>(`${this.USER_BASE_URL}/ActualizarUsuarioEstado/${idUsuario}/${estado}`, {});
  }
}

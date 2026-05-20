import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpService } from '../http.service';
import { LegacyListResponse } from '../../models/seguridad/user.model';

@Injectable({ providedIn: 'root' })
export class EquipoService {
  private readonly EQUIPO_INTERNO_BASE_URL = '/rutaequipointerno';
  private readonly EQUIPO_EXTERNO_BASE_URL = '/rutaequipoexterno';
  private readonly TIPO_EQUIPO_BASE_URL = '/rutatipoequipo';
  private readonly TIPO_PRUEBA_BASE_URL = '/rutatipoprueba';

  constructor(private readonly http: HttpService) {}

  listadoEquiposInternos(): Observable<LegacyListResponse<unknown[]>> {
    return this.http.get<LegacyListResponse<unknown[]>>(`${this.EQUIPO_INTERNO_BASE_URL}/ListadoEquiposInternos`);
  }

  ingresarEquipoInternoCertificado(objEquipo: unknown, objCertificado: unknown): Observable<LegacyListResponse<unknown>> {
    return this.http.post<LegacyListResponse<unknown>>(`${this.EQUIPO_INTERNO_BASE_URL}/IngresarEquipoInternoCertificado`, {
      objEquipo,
      objCertificado,
    });
  }

  toggleEstadoEquipo(idequipointerno: number, blestado: boolean): Observable<LegacyListResponse<unknown>> {
    return this.http.post<LegacyListResponse<unknown>>(`${this.EQUIPO_INTERNO_BASE_URL}/ToggleEstadoEquipo`, { idequipointerno, blestado });
  }

  cambiarDisponibilidadEquipo(idequipointerno: number, strdisponibilidad: string): Observable<LegacyListResponse<unknown>> {
    return this.http.post<LegacyListResponse<unknown>>(`${this.EQUIPO_INTERNO_BASE_URL}/CambiarDisponibilidad`, {
      idequipointerno,
      strdisponibilidad,
    });
  }

  listadoEquiposExternos(): Observable<LegacyListResponse<unknown[]>> {
    return this.http.get<LegacyListResponse<unknown[]>>(`${this.EQUIPO_EXTERNO_BASE_URL}/ListadoEquiposExternos`);
  }

  listadoTipoEquipoActivo(): Observable<LegacyListResponse<unknown[]>> {
    return this.http.get<LegacyListResponse<unknown[]>>(`${this.TIPO_EQUIPO_BASE_URL}/ListadoTipoEquipoActivo`);
  }

  verificarIdentificadorEquipoExterno(stridentificador: string): Observable<LegacyListResponse<Record<string, unknown>>> {
    return this.http.post<LegacyListResponse<Record<string, unknown>>>(
      `${this.EQUIPO_EXTERNO_BASE_URL}/VerificarIdentificadorEquipoExterno`,
      { stridentificador },
    );
  }

  toggleEstadoEquipoExterno(idequipoext: number, blestado: boolean): Observable<LegacyListResponse<unknown>> {
    return this.http.put<LegacyListResponse<unknown>>(
      `${this.EQUIPO_EXTERNO_BASE_URL}/ToggleEstadoEquipoExterno/${idequipoext}`,
      { blestado },
    );
  }

  ingresarEquipoExterno(objEquipo: unknown): Observable<LegacyListResponse<unknown>> {
    return this.http.post<LegacyListResponse<unknown>>(`${this.EQUIPO_EXTERNO_BASE_URL}/IngresarEquipoExterno`, { objEquipo });
  }

  equipoExternoIdentificador(identificador: string): Observable<LegacyListResponse<unknown[]>> {
    return this.http.get<LegacyListResponse<unknown[]>>(
      `${this.EQUIPO_EXTERNO_BASE_URL}/EquipoExternoIdentificador/${encodeURIComponent(identificador)}`,
    );
  }

  listadoTiposPruebaActivos(): Observable<LegacyListResponse<unknown[]>> {
    return this.http.get<LegacyListResponse<unknown[]>>(`${this.TIPO_PRUEBA_BASE_URL}/ListadoTipoPruebaActivos`);
  }

  equipoInternoPorPrueba(idtipoprueba: number): Observable<LegacyListResponse<unknown[]>> {
    return this.http.get<LegacyListResponse<unknown[]>>(
      `${this.EQUIPO_INTERNO_BASE_URL}/ListadoEquipoPorPrueba/${encodeURIComponent(idtipoprueba)}`,
    );
  }
}

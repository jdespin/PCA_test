import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpService } from '../http.service';
import { CambiarPasswordPayload, LegacyListResponse, PerfilUsuario, PersonaBasica, UserListadoItem } from '../../models/seguridad/user.model';
import { RolListadoItem } from '../../models/seguridad/rol.model';

@Injectable({
  providedIn: 'root',
})
export class UserAdminService {
  private readonly USER_BASE_URL = '/rutausuario';
  private readonly AUTH_BASE_URL = '/rutalogin';
  private readonly ROL_BASE_URL = '/rutarol';

  constructor(private readonly http: HttpService) {}

  listarUsuariosPersonaTodos(): Observable<LegacyListResponse<UserListadoItem[]>> {
    return this.http.get<LegacyListResponse<UserListadoItem[]>>(`${this.USER_BASE_URL}/ListadoUsuarioPersonaTodos`);
  }

  listarRolesActivos(): Observable<LegacyListResponse<RolListadoItem[]>> {
    return this.http.get<LegacyListResponse<RolListadoItem[]>>(`${this.ROL_BASE_URL}/ListadoRolActivos`);
  }

  obtenerUsuarioDadoNombreUsuario(nombreUsuario: string): Observable<LegacyListResponse<UserListadoItem[]>> {
    return this.http.get<LegacyListResponse<UserListadoItem[]>>(
      `${this.USER_BASE_URL}/ObtenerUsuarioDadoNombreUsuario/${nombreUsuario}`,
    );
  }

  encriptarToken(token: string): Observable<LegacyListResponse<string[]>> {
    return this.http.get<LegacyListResponse<string[]>>(`${this.AUTH_BASE_URL}/EncriptarToken/${token}`);
  }

  guardarUsuarioPersona(payload: unknown): Observable<LegacyListResponse<unknown>> {
    return this.http.post<LegacyListResponse<unknown>>(`${this.USER_BASE_URL}/CrearUsuario`, payload);
  }

  actualizarUsuarioCompleto(payload: unknown): Observable<LegacyListResponse<unknown>> {
    return this.http.put<LegacyListResponse<unknown>>(`${this.USER_BASE_URL}/ActualizarUsuarioCompleto`, payload);
  }

  actualizarUsuario(payload: unknown): Observable<LegacyListResponse<unknown>> {
    return this.http.put<LegacyListResponse<unknown>>(`${this.USER_BASE_URL}/ActualizarUsuario`, payload);
  }

  actualizarUsuarioEstado(idUsuario: number, estado: boolean): Observable<LegacyListResponse<unknown>> {
    return this.http.put<LegacyListResponse<unknown>>(
      `${this.USER_BASE_URL}/ActualizarUsuarioEstado/${idUsuario}/${estado}`,
      {},
    );
  }

  cambiarPassword(payload: CambiarPasswordPayload): Observable<LegacyListResponse<unknown>> {
    return this.http.post<LegacyListResponse<unknown>>(`${this.USER_BASE_URL}/CambiarPassword`, payload);
  }

  perfilUsuario(idUsuario: number | string): Observable<LegacyListResponse<PerfilUsuario>> {
    return this.http.get<LegacyListResponse<PerfilUsuario>>(`${this.USER_BASE_URL}/PerfilUsuario/${idUsuario}`);
  }
}

@Injectable({
  providedIn: 'root',
})
export class PersonaService {
  private readonly PERSONA_BASE_URL = '/rutapersonas';

  constructor(private readonly http: HttpService) {}

  encontrarPersonaDadoCedula(cedula: string): Observable<LegacyListResponse<PersonaBasica[]>> {
    return this.http.get<LegacyListResponse<PersonaBasica[]>>(
      `${this.PERSONA_BASE_URL}/EncontrarPersonaDadoCedula/${cedula}`,
    );
  }
}

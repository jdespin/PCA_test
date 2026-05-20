import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpService } from '../http.service';
import { LegacyListResponse, RolGuardarPayload, RolListadoItem } from '../../models/seguridad/rol.model';

@Injectable({
  providedIn: 'root',
})
export class RolService {
  private readonly BASE_URL = '/rutarol';

  constructor(private readonly http: HttpService) {}

  listarTodos(): Observable<LegacyListResponse<RolListadoItem[]>> {
    return this.http.get<LegacyListResponse<RolListadoItem[]>>(`${this.BASE_URL}/ListadoRolTodos`);
  }

  crear(payload: RolGuardarPayload): Observable<unknown> {
    return this.http.post<unknown>(`${this.BASE_URL}/CrearRol`, { objRol: payload });
  }

  actualizar(payload: RolGuardarPayload & { idrol: number }): Observable<unknown> {
    return this.http.put<unknown>(`${this.BASE_URL}/ActualizarRol`, { objRol: payload });
  }

  actualizarEstado(idRol: number, estado: boolean): Observable<unknown> {
    return this.http.put<unknown>(`${this.BASE_URL}/ActualizarRolEstado/${idRol}/${estado}`, {});
  }
}

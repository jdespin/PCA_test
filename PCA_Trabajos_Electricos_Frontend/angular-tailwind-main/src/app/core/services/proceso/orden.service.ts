import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpService } from '../http.service';
import { LegacyListResponse } from '../../models/seguridad/user.model';
import { FotoEquipoResponse, OrdenDetalleResponse, OrdenItem, ReporteDetalleResponse } from '../../models/proceso/orden.model';

@Injectable({ providedIn: 'root' })
export class OrdenService {
  private readonly ORDEN_BASE_URL = '/rutaorden';
  private readonly REPORTE_BASE_URL = '/rutareportetecnico';
  private readonly EQUIPO_INTERNO_BASE_URL = '/rutaequipointerno';
  private readonly NOTIFICACION_BASE_URL = '/rutanotificacion';

  constructor(private readonly http: HttpService) {}

  listarOrdenes(estado?: string): Observable<LegacyListResponse<OrdenItem[]>> {
    const path = estado
      ? `${this.ORDEN_BASE_URL}/ListarOrdenes/${encodeURIComponent(estado)}`
      : `${this.ORDEN_BASE_URL}/ListarOrdenes`;
    return this.http.get<LegacyListResponse<OrdenItem[]>>(path);
  }

  conteoOrdenes(): Observable<{ success: boolean; datos: { en_proceso: number; finalizada: number; evaluada: number }[] }> {
    return this.http.get(`${this.ORDEN_BASE_URL}/ConteoOrdenes`);
  }

  detalleOrden(idorden: number): Observable<OrdenDetalleResponse> {
    return this.http.get<OrdenDetalleResponse>(`${this.ORDEN_BASE_URL}/DetalleOrden/${idorden}`);
  }

  cambiarEstadoOrden(idorden: number, nuevoEstado: string): Observable<Record<string, unknown>> {
    return this.http.put<Record<string, unknown>>(`${this.ORDEN_BASE_URL}/CambiarEstado/${idorden}`, { nuevoEstado });
  }

  eliminarOrden(idorden: number): Observable<Record<string, unknown>> {
    return this.http.delete<Record<string, unknown>>(`${this.ORDEN_BASE_URL}/EliminarOrden/${idorden}`);
  }

  evaluarOrden(idorden: number, calificacion: string, observacion = ''): Observable<Record<string, unknown>> {
    return this.http.put<Record<string, unknown>>(`${this.ORDEN_BASE_URL}/CambiarEstado/${idorden}`, {
      nuevoEstado: 'evaluada',
      calificacion,
      observacion,
    });
  }

  crearOrden(objOrden: unknown): Observable<Record<string, unknown>> {
    return this.http.post<Record<string, unknown>>(`${this.ORDEN_BASE_URL}/CrearOrden`, { objOrden });
  }

  actualizarOrden(idorden: number, objOrden: unknown): Observable<Record<string, unknown>> {
    return this.http.put<Record<string, unknown>>(`${this.ORDEN_BASE_URL}/ActualizarOrden/${idorden}`, { objOrden });
  }

  detalleReporteTecnico(idorden: number): Observable<ReporteDetalleResponse> {
    return this.http.get<ReporteDetalleResponse>(`${this.REPORTE_BASE_URL}/DetalleReporte/${idorden}`);
  }

  fotoEquipo(idfotoequipo: number): Observable<FotoEquipoResponse> {
    return this.http.get<FotoEquipoResponse>(`${this.REPORTE_BASE_URL}/FotoEquipo/${idfotoequipo}`);
  }

  descargarPDFReporte(idorden: number): Observable<Blob> {
    return this.http.getBlob(`${this.REPORTE_BASE_URL}/GenerarPDF/${idorden}`);
  }

  descargarFotosZIP(idorden: number): Observable<Blob> {
    return this.http.getBlob(`${this.REPORTE_BASE_URL}/DescargarFotosZIP/${idorden}`);
  }

  listarReportesTecnicos(): Observable<LegacyListResponse<unknown[]>> {
    return this.http.get<LegacyListResponse<unknown[]>>(`${this.REPORTE_BASE_URL}/ListarReportes`);
  }

  reporteUsoEquipo(desde: string | null, hasta: string | null): Observable<LegacyListResponse<unknown[]>> {
    const params: string[] = [];
    if (desde) params.push(`desde=${encodeURIComponent(desde)}`);
    if (hasta) params.push(`hasta=${encodeURIComponent(hasta)}`);
    const qs = params.length ? `?${params.join('&')}` : '';
    return this.http.get<LegacyListResponse<unknown[]>>(`${this.EQUIPO_INTERNO_BASE_URL}/ReporteUsoEquipo${qs}`);
  }

  obtenerNotificaciones(idUsuario: number): Observable<LegacyListResponse<unknown[]>> {
    return this.http.get<LegacyListResponse<unknown[]>>(`${this.NOTIFICACION_BASE_URL}/NotificacionesUsuario/${idUsuario}`);
  }

  marcarNotificacionLeida(idnotificacion: number): Observable<Record<string, unknown>> {
    return this.http.put<Record<string, unknown>>(`${this.NOTIFICACION_BASE_URL}/MarcarLeida/${idnotificacion}`, {});
  }

  marcarTodasNotificacionesLeidas(idUsuario: number): Observable<Record<string, unknown>> {
    return this.http.put<Record<string, unknown>>(`${this.NOTIFICACION_BASE_URL}/MarcarTodasLeidas/${idUsuario}`, {});
  }
}

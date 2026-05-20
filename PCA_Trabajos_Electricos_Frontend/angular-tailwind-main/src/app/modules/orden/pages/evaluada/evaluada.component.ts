import { ChangeDetectorRef, Component, HostListener, OnDestroy, OnInit, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableActionBtnComponent } from '../../../../shared/components/table-action-btn/table-action-btn.component';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription, forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { OrdenService } from '../../../../core/services/proceso/orden.service';
import { FotoEquipoItem } from '../../../../core/models/proceso/orden.model';
import { OrdenBusquedaService } from '../../orden-busqueda.service';

@Component({
  selector: 'app-evaluada',
  standalone: true,
  imports: [CommonModule, FormsModule, TableActionBtnComponent],
  templateUrl: './evaluada.component.html',
  styleUrl: './evaluada.component.css',
})
export class EvaluadaComponent implements OnInit, OnDestroy {
  ordenes: any[] = [];
  cargando = false;

  pageSize = 10;
  currentPage = 1;
  readonly pageSizes = [5, 10, 15];

  get ordenesVisibles(): any[] {
    const t = this.busquedaSrv.termino().toLowerCase().trim();
    if (!t) return this.ordenes;
    return this.ordenes.filter(o =>
      o.strcontratista?.toLowerCase().includes(t) ||
      o.strsubcontratista?.toLowerCase().includes(t) ||
      o.strsitio?.toLowerCase().includes(t)
    );
  }
  get paginatedOrdenes(): any[] {
    const s = (this.currentPage - 1) * this.pageSize;
    return this.ordenesVisibles.slice(s, s + this.pageSize);
  }
  get totalPages(): number { return Math.ceil(this.ordenesVisibles.length / this.pageSize) || 1; }
  get paginaInicio(): number { return this.ordenesVisibles.length === 0 ? 0 : (this.currentPage - 1) * this.pageSize + 1; }
  get paginaFin(): number { return Math.min(this.currentPage * this.pageSize, this.ordenesVisibles.length); }
  get paginaRango(): number[] {
    const t = this.totalPages, c = this.currentPage;
    if (t <= 7) return Array.from({ length: t }, (_, i) => i + 1);
    const set = new Set<number>([1, t, c]);
    if (c > 1) set.add(c - 1);
    if (c < t) set.add(c + 1);
    return [...set].sort((a, b) => a - b);
  }
  cambiarPagina(p: number): void { if (p >= 1 && p <= this.totalPages) this.currentPage = p; }
  cambiarPageSize(s: number): void { this.pageSize = +s; this.currentPage = 1; }

  readonly estados: Record<string, { label: string; clases: string }> = {
    proceso: { label: 'En proceso', clases: 'bg-yellow-100 text-yellow-800' },
    finalizada: { label: 'Finalizada', clases: 'bg-green-100 text-green-800' },
    evaluada: { label: 'Evaluada', clases: 'bg-blue-100 text-blue-800' },
  };
  readonly estadosLista = [
    { value: 'proceso', label: 'En proceso', activeCls: 'bg-yellow-50 border-yellow-400 text-yellow-800', dotCls: 'bg-yellow-400' },
    { value: 'finalizada', label: 'Finalizada', activeCls: 'bg-green-50 border-green-400 text-green-800', dotCls: 'bg-green-500' },
    { value: 'evaluada', label: 'Evaluada', activeCls: 'bg-blue-50 border-blue-400 text-blue-800', dotCls: 'bg-blue-500' },
  ];
  readonly tipoEquipoLabels: Record<string, string> = {
    SUT: 'Subestación (SUT)', SDT: 'Sistema de Transf. (SDT)',
    VSD: 'Variador (VSD)', CHOKE: 'Choke / Reactancia', JB: 'Junction Box (JB)',
  };


  ordenDetalle: any | null = null;
  cargandoDetalle = false;


  ordenObservacion: any | null = null;


  descargando: { id: number; formato: string } | null = null;


  ordenEstado: any | null = null;
  cambiandoEstado = false;


  ordenEliminar: any | null = null;
  eliminando = false;


  reporteTecnico: any | null = null;
  cargandoReporte = false;
  tabReporte: 'reporte' | 'equipos' = 'reporte';
  fotosCache = new Map<number, string>();
  cargandoFotos = false;
  fotoAmpliada: string | null = null;

  private _autoOpenReporte: number | null = null;
  private _querySub: Subscription | null = null;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private ordenService: OrdenService,
    private cdr: ChangeDetectorRef,
    public busquedaSrv: OrdenBusquedaService,
  ) {
    effect(() => { this.busquedaSrv.termino(); this.currentPage = 1; });
  }

  @HostListener('document:visibilitychange')
  onVisibilityChange(): void { if (!document.hidden) this.cargarOrdenes(); }

  ngOnInit(): void {
    this._querySub = this.route.queryParamMap.subscribe(params => {
      const idParam = params.get('openReporte');
      if (idParam) {
        this._autoOpenReporte = Number(idParam);
        this.router.navigate([], { replaceUrl: true, queryParams: {} });
        this.cargarOrdenes();
      }
    });
    this.cargarOrdenes();
  }

  ngOnDestroy(): void { this._querySub?.unsubscribe(); }

  cargarOrdenes(): void {
    this.cargando = true;
    this.ordenService.listarOrdenes('evaluada').subscribe({
      next: (resp) => {
        this.ordenes = resp.datos ?? [];
        this.currentPage = 1;
        this.cargando = false;
        if (this._autoOpenReporte) {
          const id = this._autoOpenReporte;
          this._autoOpenReporte = null;
          const orden = this.ordenes.find(o => o.idorden === id);
          if (orden) setTimeout(() => this.verReporteTecnico(orden), 0);
        }
        this.cdr.detectChanges();
      },
      error: () => { this.cargando = false; this.cdr.detectChanges(); },
    });
  }

  nuevaOrden(): void { this.router.navigate(['/orden/nuevo']); }
  estadoClases(e?: string): string { return e ? (this.estados[e]?.clases ?? 'bg-gray-100 text-gray-800') : 'bg-gray-100 text-gray-800'; }
  estadoLabel(e?: string): string { return e ? (this.estados[e]?.label ?? e) : '—'; }
  estadoBadge(e?: string): string {
    const m: Record<string, string> = { proceso: 'badge-warning', finalizada: 'badge-success', evaluada: 'badge-info' };
    return e ? (m[e] ?? 'badge-neutral') : 'badge-neutral';
  }
  tipoEquipoLabel(t?: string): string { return t ? (this.tipoEquipoLabels[t] ?? t) : '—'; }


  verDetalle(o: any): void {
    this.ordenDetalle = { ...o };
    this.cargandoDetalle = true;
    this.ordenService.detalleOrden(o.idorden).subscribe({
      next: (resp) => { if (resp?.success && resp.dato) this.ordenDetalle = resp.dato; this.cargandoDetalle = false; this.cdr.detectChanges(); },
      error: () => { this.cargandoDetalle = false; },
    });
  }
  cerrarDetalle(): void { this.ordenDetalle = null; }

  verObservacion(o: any): void { this.ordenObservacion = o; }
  cerrarObservacion(): void { this.ordenObservacion = null; }

  descargarPDF(o: any): void {
    this.descargando = { id: o.idorden, formato: 'pdf' };
    this.cdr.detectChanges();

    this.ordenService.descargarPDFReporte(o.idorden).subscribe({
      next: (blob: Blob) => {
        const url = URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
        const a = document.createElement('a');
        a.href = url;
        a.download = `reporte_orden_${o.idorden}.pdf`;
        a.click();
        URL.revokeObjectURL(url);
        this.descargando = null;
        this.cdr.detectChanges();
      },
      error: () => { this.descargando = null; this.cdr.detectChanges(); },
    });
  }

  descargarFotos(o: any): void {
    this.descargando = { id: o.idorden, formato: 'fotos' };
    this.cdr.detectChanges();

    this.ordenService.descargarFotosZIP(o.idorden).subscribe({
      next: (blob: Blob) => {
        const url = URL.createObjectURL(new Blob([blob], { type: 'application/zip' }));
        const a = document.createElement('a');
        a.href = url;
        a.download = `fotos_orden_${o.idorden}.zip`;
        a.click();
        URL.revokeObjectURL(url);
        this.descargando = null;
        this.cdr.detectChanges();
      },
      error: () => { this.descargando = null; this.cdr.detectChanges(); },
    });
  }


  verReporteTecnico(o: any): void {
    this.reporteTecnico = { ...o, reportesOrden: [], reportesEquipo: [], fotosEquipo: [] };
    this.cargandoReporte = true;
    this.tabReporte = 'reporte';
    this.fotoAmpliada = null;
    this.fotosCache = new Map();
    this.ordenService.detalleReporteTecnico(o.idorden).subscribe({
      next: (r) => {
        if (r?.success && r.dato) { this.reporteTecnico = r.dato; this._cargarFotos(r.dato.fotosEquipo ?? []); }
        this.cargandoReporte = false;
        this.cdr.detectChanges();
      },
      error: () => { this.cargandoReporte = false; this.cdr.detectChanges(); },
    });
  }

  private _cargarFotos(fotos: FotoEquipoItem[]): void {
    if (!fotos.length) return;
    this.cargandoFotos = true;
    forkJoin(fotos.map((f) =>
      this.ordenService.fotoEquipo(f.idfotoequipo).pipe(
        map((r) => ({ id: f.idfotoequipo, src: r?.success ? `data:${r.mimetype};base64,${r.base64}` : null })),
        catchError(() => of({ id: f.idfotoequipo, src: null })),
      )
    )).subscribe(res => {
      for (const { id, src } of res) { if (src) this.fotosCache.set(id, src); }
      this.cargandoFotos = false;
      this.cdr.detectChanges();
    });
  }

  cerrarReporteTecnico(): void { this.reporteTecnico = null; this.fotoAmpliada = null; this.fotosCache = new Map(); }

  get equiposConFotos(): { reporte: any; fotos: FotoEquipoItem[] }[] {
    if (!this.reporteTecnico) return [];
    const todas: FotoEquipoItem[] = this.reporteTecnico.fotosEquipo ?? [];
    return (this.reporteTecnico.reportesEquipo ?? []).map((eq: any) => ({
      reporte: eq, fotos: todas.filter(f => f.strtipoequipo === eq.strtipoequipo),
    }));
  }

  fotoSrc(id: number): string | null { return this.fotosCache.get(id) ?? null; }
  fotosConGps(fotos: FotoEquipoItem[]): FotoEquipoItem[] { return fotos.filter(f => Boolean(f.dbllatitud)); }
  ampliarFoto(id: number): void { const s = this.fotosCache.get(id); if (s) this.fotoAmpliada = s; }
  cerrarFoto(): void { this.fotoAmpliada = null; }


  abrirCambioEstado(o: any): void { this.ordenEstado = { ...o, nuevoEstado: o.strestado }; }
  cerrarCambioEstado(): void { this.ordenEstado = null; }
  confirmarCambioEstado(): void {
    if (!this.ordenEstado) return;
    this.cambiandoEstado = true;
    this.ordenService.cambiarEstadoOrden(this.ordenEstado.idorden, this.ordenEstado.nuevoEstado ?? '').subscribe({
      next: () => { this.cambiandoEstado = false; this.ordenEstado = null; this.cargarOrdenes(); },
      error: () => { this.cambiandoEstado = false; },
    });
  }


  modificar(o: any): void { this.router.navigate(['/orden/nueva', o.strtipo], { queryParams: { idorden: o.idorden } }); }

  abrirEliminar(o: any): void { this.ordenEliminar = o; }
  cerrarEliminar(): void { this.ordenEliminar = null; }
  confirmarEliminar(): void {
    if (!this.ordenEliminar) return;
    this.eliminando = true;
    this.ordenService.eliminarOrden(this.ordenEliminar.idorden).subscribe({
      next: () => { this.eliminando = false; this.ordenEliminar = null; this.cargarOrdenes(); },
      error: () => { this.eliminando = false; },
    });
  }
}

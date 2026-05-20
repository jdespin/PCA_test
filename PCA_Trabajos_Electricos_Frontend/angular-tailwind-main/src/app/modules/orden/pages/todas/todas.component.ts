import { Component, HostListener, OnInit, effect, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableActionBtnComponent } from '../../../../shared/components/table-action-btn/table-action-btn.component';
import { Router } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { OrdenService } from '../../../../core/services/proceso/orden.service';
import { OrdenBusquedaService } from '../../orden-busqueda.service';

@Component({
  selector: 'app-todas',
  standalone: true,
  imports: [CommonModule, FormsModule, TableActionBtnComponent],
  templateUrl: './todas.component.html',
  styleUrl: './todas.component.css',
})
export class TodasComponent implements OnInit {
  ordenes = signal<any[]>([]);
  cargando = signal(false);

  pageSize = signal(10);
  currentPage = signal(1);
  readonly pageSizes = [5, 10, 15];

  ordenesVisibles = computed(() => {
    const t = this.busquedaSrv.termino().toLowerCase().trim();
    const ords = this.ordenes();
    if (!t) return ords;
    return ords.filter(o =>
      o.strcontratista?.toLowerCase().includes(t) ||
      o.strsubcontratista?.toLowerCase().includes(t) ||
      o.strsitio?.toLowerCase().includes(t)
    );
  });

  paginatedOrdenes = computed(() => {
    const s = (this.currentPage() - 1) * this.pageSize();
    return this.ordenesVisibles().slice(s, s + this.pageSize());
  });

  totalPages = computed(() => Math.ceil(this.ordenesVisibles().length / this.pageSize()) || 1);
  paginaInicio = computed(() => this.ordenesVisibles().length === 0 ? 0 : (this.currentPage() - 1) * this.pageSize() + 1);
  paginaFin = computed(() => Math.min(this.currentPage() * this.pageSize(), this.ordenesVisibles().length));
  paginaRango = computed(() => {
    const t = this.totalPages(), c = this.currentPage();
    if (t <= 7) return Array.from({ length: t }, (_, i) => i + 1);
    const set = new Set<number>([1, t, c]);
    if (c > 1) set.add(c - 1);
    if (c < t) set.add(c + 1);
    return [...set].sort((a, b) => a - b);
  });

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
    SUT: 'Subestación (SUT)', SDT: 'Sistema de Transf. (SDT)', VSD: 'Variador (VSD)', CHOKE: 'Choke / Reactancia', JB: 'Junction Box (JB)',
  };

  ordenDetalle = signal<any>(null);
  cargandoDetalle = signal(false);
  ordenEstado = signal<any>(null);
  cambiandoEstado = signal(false);
  ordenEliminar = signal<any>(null);
  eliminando = signal(false);

  reporteTecnico = signal<any>(null);
  cargandoReporte = signal(false);
  tabReporte = signal<'reporte' | 'equipos'>('reporte');
  fotosCache = signal<Map<number, string>>(new Map());
  cargandoFotos = signal(false);
  fotoAmpliada = signal<string | null>(null);

  equiposConFotos = computed(() => {
    const reporte = this.reporteTecnico();
    if (!reporte) return [];
    const todas = reporte.fotosEquipo ?? [];
    return (reporte.reportesEquipo ?? []).map((eq: any) => ({
      reporte: eq,
      fotos: todas.filter((f: any) => f.strtipoequipo === eq.strtipoequipo),
    }));
  });

  constructor(
    private router: Router,
    private ordenService: OrdenService,
    public busquedaSrv: OrdenBusquedaService,
  ) {
    effect(() => { this.busquedaSrv.termino(); this.currentPage.set(1); });
  }

  @HostListener('document:visibilitychange')
  onVisibilityChange(): void { if (!document.hidden) this.cargarOrdenes(); }

  ngOnInit(): void { this.cargarOrdenes(); }

  cambiarPagina(p: number): void { if (p >= 1 && p <= this.totalPages()) this.currentPage.set(p); }
  cambiarPageSize(s: number): void { this.pageSize.set(+s); this.currentPage.set(1); }
  nuevaOrden(): void { this.router.navigate(['/orden/nuevo']); }
  estadoClases(e?: string): string { return this.estados[e || '']?.clases ?? 'bg-gray-100 text-gray-800'; }
  estadoLabel(e?: string): string { return this.estados[e || '']?.label ?? (e || ''); }
  estadoBadge(e?: string): string { return ({ proceso: 'badge-warning', finalizada: 'badge-success', evaluada: 'badge-info' } as Record<string, string>)[e || ''] ?? 'badge-neutral'; }
  tipoEquipoLabel(t?: string): string { return this.tipoEquipoLabels[t || ''] ?? (t || ''); }

  cargarOrdenes(): void {
    this.cargando.set(true);
    this.ordenService.listarOrdenes().subscribe({
      next: (resp) => { this.ordenes.set(resp.datos ?? []); this.currentPage.set(1); this.cargando.set(false); },
      error: () => { this.cargando.set(false); },
    });
  }

  verDetalle(o: any): void {
    this.ordenDetalle.set({ ...o });
    this.cargandoDetalle.set(true);
    this.ordenService.detalleOrden(o.idorden).subscribe({
      next: (resp) => { if (resp?.success && resp.dato) this.ordenDetalle.set(resp.dato); this.cargandoDetalle.set(false); },
      error: () => { this.cargandoDetalle.set(false); },
    });
  }
  cerrarDetalle(): void { this.ordenDetalle.set(null); }

  verReporteTecnico(o: any): void {
    this.reporteTecnico.set({ ...o, reportesOrden: [], reportesEquipo: [], fotosEquipo: [] });
    this.cargandoReporte.set(true);
    this.tabReporte.set('reporte');
    this.fotoAmpliada.set(null);
    this.fotosCache.set(new Map());
    this.ordenService.detalleReporteTecnico(o.idorden).subscribe({
      next: (r) => {
        if (r?.success && r.dato) { this.reporteTecnico.set(r.dato); this._cargarFotos(r.dato.fotosEquipo ?? []); }
        this.cargandoReporte.set(false);
      },
      error: () => { this.cargandoReporte.set(false); },
    });
  }

  private _cargarFotos(fotos: any[]): void {
    if (!fotos.length) return;
    this.cargandoFotos.set(true);
    forkJoin(fotos.map((f) =>
      this.ordenService.fotoEquipo(f.idfotoequipo).pipe(
        map((r) => ({ id: f.idfotoequipo, src: r?.success ? `data:${r.mimetype};base64,${r.base64}` : null })),
        catchError(() => of({ id: f.idfotoequipo, src: null })),
      )
    )).subscribe(res => {
      const cache = new Map(this.fotosCache());
      for (const { id, src } of res) if (src) cache.set(id, src);
      this.fotosCache.set(cache);
      this.cargandoFotos.set(false);
    });
  }

  cerrarReporteTecnico(): void { this.reporteTecnico.set(null); this.fotoAmpliada.set(null); this.fotosCache.set(new Map()); }
  fotoSrc(id: number): string | null { return this.fotosCache().get(id) ?? null; }
  fotosConGps(fotos: any[]): any[] { return fotos.filter(f => Boolean(f.dbllatitud)); }
  ampliarFoto(id: number): void { const s = this.fotosCache().get(id); if (s) this.fotoAmpliada.set(s); }
  cerrarFoto(): void { this.fotoAmpliada.set(null); }

  abrirCambioEstado(o: any): void { this.ordenEstado.set({ ...o, nuevoEstado: o.strestado }); }
  cerrarCambioEstado(): void { this.ordenEstado.set(null); }
  setNuevoEstado(val: string): void { const cur = this.ordenEstado(); if (cur) this.ordenEstado.set({ ...cur, nuevoEstado: val }); }
  confirmarCambioEstado(): void {
    const obj = this.ordenEstado();
    if (!obj) return;
    this.cambiandoEstado.set(true);
    this.ordenService.cambiarEstadoOrden(obj.idorden, obj.nuevoEstado ?? '').subscribe({
      next: () => { this.cambiandoEstado.set(false); this.ordenEstado.set(null); this.cargarOrdenes(); },
      error: () => { this.cambiandoEstado.set(false); },
    });
  }

  modificar(o: any): void { this.router.navigate(['/orden/nueva', o.strtipo], { queryParams: { idorden: o.idorden } }); }
  abrirEliminar(o: any): void { this.ordenEliminar.set(o); }
  cerrarEliminar(): void { this.ordenEliminar.set(null); }
  confirmarEliminar(): void {
    const obj = this.ordenEliminar();
    if (!obj) return;
    this.eliminando.set(true);
    this.ordenService.eliminarOrden(obj.idorden).subscribe({
      next: () => { this.eliminando.set(false); this.ordenEliminar.set(null); this.cargarOrdenes(); },
      error: () => { this.eliminando.set(false); },
    });
  }
}

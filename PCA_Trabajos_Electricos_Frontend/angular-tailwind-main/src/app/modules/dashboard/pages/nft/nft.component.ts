import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { OrdenService } from '../../../../core/services/proceso/orden.service';

@Component({
  selector: 'app-nft',
  templateUrl: './nft.component.html',
  imports: [RouterModule],
})
export class NftComponent implements OnInit, OnDestroy {
  conteos = { proceso: 0, finalizada: 0, evaluada: 0 };

  private routeSub?: Subscription;

  constructor(
    private readonly ordenService: OrdenService,
    private readonly route: ActivatedRoute,
    private readonly cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    // ActivatedRoute.url emite inmediatamente al suscribirse (carga inicial)
    // y vuelve a emitir si el componente es reutilizado por el router
    this.routeSub = this.route.url.subscribe(() => this.cargarConteos());
  }

  ngOnDestroy(): void {
    this.routeSub?.unsubscribe();
  }

  private cargarConteos(): void {
    this.ordenService.conteoOrdenes().subscribe({
      next: (resp) => {
        const d = resp?.datos?.[0];
        if (d) {
          this.conteos = {
            proceso:    d.en_proceso ?? 0,
            finalizada: d.finalizada ?? 0,
            evaluada:   d.evaluada   ?? 0,
          };
          // Fuerza re-render: necesario en componentes standalone
          // dentro de rutas NgModule lazy-loaded ya cargadas
          this.cdr.detectChanges();
        }
      },
      error: (err) => console.error('Error al cargar conteo de órdenes:', err),
    });
  }
}

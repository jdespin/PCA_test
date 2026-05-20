import { Component, inject } from '@angular/core';
import { LoadingService } from '../../../core/services/loading.service';

@Component({
  selector: 'app-barra-carga',
  standalone: true,
  imports: [],
  templateUrl: './barra-carga.component.html',
})
export class BarraCargaComponent {
  public loadingService = inject(LoadingService);
}

import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableActionBtnComponent } from '../../../../shared/components/table-action-btn/table-action-btn.component';
import { RolService } from '../../../../core/services/seguridad/rol.service';
import { RolForm, RolGuardarPayload, RolListadoItem } from '../../../../core/models/seguridad/rol.model';

type ModalModo = 'crear' | 'editar';

@Component({
  selector: 'app-rol',
  standalone: true,
  imports: [CommonModule, FormsModule, TableActionBtnComponent],
  templateUrl: './rol.component.html',
  styleUrl: './rol.component.css',
})
export class RolComponent implements OnInit {
  listaRoles: RolListadoItem[] = [];
  cargando = false;
  filtro = '';

  modalAbierto = false;
  modalModo: ModalModo = 'crear';

  
  objRol: RolForm = {
    idrol: null as number | null,
    rol_strcodigo: '',
    rol_strnombre: '',
    rol_strdescripcion: '',
    rol_blestado: true,
  };

  constructor(
    private rolService: RolService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.obtenerRoles();
  }

  obtenerRoles(): void {
    this.cargando = true;

    this.rolService.listarTodos().subscribe({
      next: (resp) => {
        this.listaRoles = resp?.datos ?? [];
        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error al listar roles', err);
        this.cargando = false;
        this.cdr.detectChanges();
      },
    });
  }

  trackByRol(index: number, item: RolListadoItem) {
    return item?.idrol ?? index;
  }

  
  crearNuevo(): void {
    this.modalModo = 'crear';
    this.objRol = {
      idrol: null,
      rol_strcodigo: '',
      rol_strnombre: '',
      rol_strdescripcion: '',
      rol_blestado: true,
    };
    this.modalAbierto = true;
  }

  editarRol(r: RolListadoItem): void {
    this.modalModo = 'editar';

    
    this.objRol = {
      idrol: r.idrol ?? null,
      rol_strcodigo: r.rol_strcodigo ?? '',
      rol_strnombre: r.rol_strnombre ?? '',
      rol_strdescripcion: r.rol_strdescripcion ?? '',
      rol_blestado: !!r.rol_blestado,
    };


    this.modalAbierto = true;
  }

  cerrarModal(): void {
    this.modalAbierto = false;
  }

  get formInvalido(): boolean {
    return (
      !this.objRol.rol_strcodigo?.trim() ||
      !this.objRol.rol_strnombre?.trim() ||
      !this.objRol.rol_strdescripcion?.trim()
    );
  }

  guardarModal(): void {
    if (this.formInvalido) return;

    this.cargando = true;

    if (this.modalModo === 'crear') {
      
      
      const payload: RolGuardarPayload = {
        rol_strcodigo: this.objRol.rol_strcodigo,
        rol_strnombre: this.objRol.rol_strnombre,
        rol_strdescripcion: this.objRol.rol_strdescripcion,
        rol_blestado: this.objRol.rol_blestado,
      };

      this.rolService.crear(payload).subscribe({
        next: () => {
          this.cargando = false;
          this.cerrarModal();
          this.obtenerRoles();
        },
        error: (err) => {
          console.error('Error CrearRol', err);
          this.cargando = false;
          this.cdr.detectChanges();
        },
      });
    } else {
      
      const payload: RolGuardarPayload & { idrol: number } = {
        idrol: this.objRol.idrol as number,
        rol_strcodigo: this.objRol.rol_strcodigo,
        rol_strnombre: this.objRol.rol_strnombre,
        rol_strdescripcion: this.objRol.rol_strdescripcion,
        rol_blestado: this.objRol.rol_blestado,
      };

      this.rolService.actualizar(payload).subscribe({
        next: () => {
          this.cargando = false;
          this.cerrarModal();
          this.obtenerRoles();
        },
        error: (err) => {
          console.error('Error ActualizarRol', err);
          this.cargando = false;
          this.cdr.detectChanges();
        },
      });
    }
  }

  toggleEstado(r: RolListadoItem): void {
    const nuevoEstado = !r.rol_blestado;

    const estadoAnterior = r.rol_blestado;
    r.rol_blestado = nuevoEstado;

    this.rolService.actualizarEstado(r.idrol, nuevoEstado).subscribe({
      next: () => { },
      error: (err) => {
        console.error('Error ActualizarRolEstado', err);
        r.rol_blestado = estadoAnterior;
      },
    });
  }
}

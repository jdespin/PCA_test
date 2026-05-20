import { animate, state, style, transition, trigger } from '@angular/animations';
import { Component, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { ThemeService } from '../../../../../core/services/theme.service';
import { ClickOutsideDirective } from '../../../../../shared/directives/click-outside.directive';
import { CommonModule } from '@angular/common';
import { UserAdminService } from '../../../../../core/services/seguridad/user-admin.service';
import { ensureImageDataUrl } from '../../../../../shared/utils/funciones_compartidas';

@Component({
  selector: 'app-profile-menu',
  templateUrl: './profile-menu.component.html',
  styleUrls: ['./profile-menu.component.css'],
  imports: [ClickOutsideDirective, RouterLink, AngularSvgIconModule, CommonModule],
  animations: [
    trigger('openClose', [
      state('open',   style({ opacity: 1, transform: 'translateY(0)',    visibility: 'visible' })),
      state('closed', style({ opacity: 0, transform: 'translateY(-20px)', visibility: 'hidden'  })),
      transition('open => closed', [animate('0.2s')]),
      transition('closed => open', [animate('0.2s')]),
    ]),
  ],
})
export class ProfileMenuComponent implements OnInit {
  public isOpen = false;
  public nombreCompleto = '';
  public correo = '';
  public iniciales = '';
  public fotoUrl = '';

  public profileMenu = [
    { title: 'Tu perfil',     icon: './assets/icons/heroicons/outline/user-circle.svg', link: '/profile'  },
    { title: 'Configuración', icon: './assets/icons/heroicons/outline/cog-6-tooth.svg', link: '/settings' },
  ];

  public themeColors = [
    { name: 'base',   code: '#023b7f' },
    { name: 'blue',   code: '#3b82f6' },
    { name: 'green',  code: '#22c55e' },
    { name: 'orange', code: '#ea580c' },
    { name: 'red',    code: '#cc0033' },
    { name: 'yellow', code: '#f59e0b' },
    { name: 'violet', code: '#7c3aed' },
  ];

  constructor(public themeService: ThemeService, private userAdminService: UserAdminService, private _router: Router) {}

  ngOnInit(): void {
    const idUsuario = localStorage.getItem('idUsuario');
    if (idUsuario) {
      this.userAdminService.perfilUsuario(idUsuario)
        .subscribe({
          next: (res) => {
            if (res.success && res.dato) {
              const nombre   = res.dato.strnombres   ?? '';
              const apellido = res.dato.strapellidos ?? '';
              this.correo    = res.dato.strcorreo1   ?? '';
              this.nombreCompleto = `${nombre} ${apellido}`.trim() || res.dato.usuario_strnombre || '';
              this.fotoUrl = res.dato.strfoto ? ensureImageDataUrl(res.dato.strfoto) : '';

              localStorage.setItem('nombre',   nombre);
              localStorage.setItem('apellido', apellido);
              localStorage.setItem('correo',   this.correo);
            } else {
              this._cargarDesdeStorage();
            }
            this._calcularIniciales();
          },
          error: () => {
            this._cargarDesdeStorage();
            this._calcularIniciales();
          }
        });
    } else {
      this._cargarDesdeStorage();
      this._calcularIniciales();
    }
  }

  private _cargarDesdeStorage(): void {
    const nombre   = localStorage.getItem('nombre')   ?? '';
    const apellido = localStorage.getItem('apellido') ?? '';
    const usuario  = localStorage.getItem('usuario')  ?? '';
    this.correo         = localStorage.getItem('correo') ?? '';
    this.nombreCompleto = (nombre || apellido) ? `${nombre} ${apellido}`.trim() : usuario;
  }

  private _calcularIniciales(): void {
    const partes = this.nombreCompleto.trim().split(' ').filter(Boolean);
    this.iniciales = partes.length >= 2
      ? (partes[0][0] + partes[1][0]).toUpperCase()
      : this.nombreCompleto.substring(0, 2).toUpperCase();
  }

  public toggleMenu(): void {
    this.isOpen = !this.isOpen;
  }

  public logout(): void {
    localStorage.clear();
    this._router.navigate(['/auth/sign-in']);
  }

  public toggleThemeMode(): void {
    this.themeService.theme.update((theme) => {
      const mode = !this.themeService.isDark ? 'dark' : 'light';
      return { ...theme, mode };
    });
  }

  public toggleThemeColor(color: string): void {
    this.themeService.theme.update((theme) => ({ ...theme, color }));
  }
}

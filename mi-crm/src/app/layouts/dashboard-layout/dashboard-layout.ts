import { Component, OnInit } from '@angular/core';
import { MenuItem, RolUsuario, Usuario } from '../../core/models/usuario.model';
import { NavigationEnd, Router, RouterModule, RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { filter } from 'rxjs';
import { AuthService } from '../../services/auth';

@Component({
  standalone: true,
  imports: [CommonModule, RouterModule, RouterOutlet],
  selector: 'app-dashboard-layout',
  styleUrl: './dashboard-layout.css',
  templateUrl: './dashboard-layout.html',
})
export class DashboardLayout implements OnInit {
  usuarioLogueado: Usuario | null = null;
  menuActual: MenuItem[] = [];

  moduloActual = 'Dashboard';
  menuColapsado = false;
  mostrarPerfil = false;

  private menus: Record<RolUsuario, MenuItem[]> = {
    ADMINISTRADOR: [
      { nombre: 'Dashboard', icono: 'bi-speedometer2', ruta: 'dashboard' },
      { nombre: 'Clientes', icono: 'bi-people-fill', ruta: 'clientes' },
      { nombre: 'Atenciones', icono: 'bi-chat-dots-fill', ruta: 'nueva-atencion' },
      { nombre: 'Seguros', icono: 'bi-shield-fill-check', ruta: 'seguros' },
      { nombre: 'Seguimientos', icono: 'bi bi-calendar-check', ruta: 'seguimientos' },
      { nombre: 'Reportes', icono: 'bi-bar-chart-fill', ruta: 'reportes' },
      { nombre: 'Usuarios', icono: 'bi-person-gear', ruta: 'usuarios' },
      { nombre: 'Configuración', icono: 'bi-gear-fill', ruta: 'configuracion' },
    ],

    SUPERVISOR: [
      { nombre: 'Dashboard', icono: 'bi-speedometer2', ruta: 'dashboard' },
      { nombre: 'Clientes', icono: 'bi-people-fill', ruta: 'clientes' },
      { nombre: 'Atenciones', icono: 'bi-chat-dots-fill', ruta: 'atenciones' },
      { nombre: 'Seguros', icono: 'bi-shield-fill-check', ruta: 'seguros' },
      { nombre: 'Reportes', icono: 'bi-bar-chart-fill', ruta: 'reportes' },
    ],

    TRABAJADOR: [
      { nombre: 'Dashboard', icono: 'bi-speedometer2', ruta: 'dashboard' },
      { nombre: 'Clientes', icono: 'bi-people-fill', ruta: 'clientes' },
      { nombre: 'Atenciones', icono: 'bi-chat-dots-fill', ruta: 'atenciones' },
      { nombre: 'Seguros', icono: 'bi-shield-fill-check', ruta: 'seguros' },
    ],
  };

  constructor(
    private router: Router,
    private authService: AuthService,
  ) {}

  ngOnInit(): void {
    // Obtener usuario desde AuthService
    this.usuarioLogueado = this.authService.obtenerUsuario() as Usuario | null;

    if (!this.usuarioLogueado) {
      this.router.navigate(['/login']);
      return;
    }

    // Cargar menú según el rol
    this.menuActual = this.menus[this.usuarioLogueado.rol] ?? [];

    this.actualizarTitulo();

    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => this.actualizarTitulo());
  }

  navegar(menu: MenuItem): void {
    const rutasPorRol: Record<RolUsuario, string> = {
      ADMINISTRADOR: 'admin',
      SUPERVISOR: 'supervisor',
      TRABAJADOR: 'trabajador',
    };

    const rutaBase = rutasPorRol[this.usuarioLogueado!.rol];

    this.router.navigate([`/${rutaBase}`, menu.ruta]);

    this.mostrarPerfil = false;
  }

  actualizarTitulo(): void {
    const rutaActual = this.router.url.split('/').pop();

    const menu = this.menuActual.find((item) => item.ruta === rutaActual);

    this.moduloActual = menu?.nombre ?? 'Dashboard';
  }

  alternarMenu(): void {
    this.menuColapsado = !this.menuColapsado;
  }

  cerrarSesion(): void {
    this.authService.cerrarSesion();
    this.router.navigate(['/login']);
  }
}

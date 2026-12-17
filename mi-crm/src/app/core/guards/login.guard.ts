import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService, RolUsuario } from '../../services/auth';

export const loginGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Si no hay sesión, permitir el acceso al login
  if (!authService.estaAutenticado()) {
    return true;
  }

  // Si ya existe sesión, redirigir según el rol
  const rol = authService.obtenerRol();

  const rutas: Record<RolUsuario, string> = {
    ADMINISTRADOR: '/admin/dashboard',
    SUPERVISOR: '/supervisor/dashboard',
    TRABAJADOR: '/trabajador/dashboard',
  };

  if (rol && rutas[rol]) {
    return router.createUrlTree([rutas[rol]]);
  }

  authService.cerrarSesion();

  return true;
};

import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService, RolUsuario } from '../../services/auth';

export const rolGuard = (rolesPermitidos: RolUsuario[]): CanActivateFn => {
  return () => {
    const authService = inject(AuthService);
    const router = inject(Router);

    console.log('¿Está autenticado?', authService.estaAutenticado());
    console.log('Token:', authService.obtenerToken());
    console.log('Usuario:', authService.obtenerUsuario());
    console.log('Rol:', authService.obtenerRol());
    console.log('Roles permitidos:', rolesPermitidos);

    if (!authService.estaAutenticado()) {
      return router.createUrlTree(['/login']);
    }

    const rol = authService.obtenerRol();

    if (!rol || !rolesPermitidos.includes(rol)) {
      return router.createUrlTree(['/acceso-denegado']);
    }

    return true;
  };
};

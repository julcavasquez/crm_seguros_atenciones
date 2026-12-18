import { Routes } from '@angular/router';
import { rolGuard } from './core/guards/rol.guard';
import { loginGuard } from './core/guards/login.guard';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [loginGuard],
    loadComponent: () => import('./pages/auth/login/login').then((m) => m.Login),
  },

  // ADMINISTRADOR
  {
    path: 'admin',
    canActivate: [rolGuard(['ADMINISTRADOR'])],
    loadComponent: () =>
      import('./layouts/dashboard-layout/dashboard-layout').then((m) => m.DashboardLayout),
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
      {
        path: 'dashboard',
        loadComponent: () => import('./pages/modulo/modulo').then((m) => m.Modulo),
      },
      {
        path: 'usuarios',
        loadComponent: () => import('./pages/usuarios/usuarios').then((m) => m.UsuariosComponent),
      },
      {
        path: 'nueva-atencion',
        loadComponent: () =>
          import('./pages/atenciones/nueva-atencion/nueva-atencion').then(
            (m) => m.NuevaAtencionComponent,
          ),
      },
    ],
  },

  // SUPERVISOR
  {
    path: 'supervisor',
    canActivate: [rolGuard(['SUPERVISOR'])],
    loadComponent: () =>
      import('./layouts/dashboard-layout/dashboard-layout').then((m) => m.DashboardLayout),

    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
      {
        path: 'dashboard',
        loadComponent: () => import('./pages/modulo/modulo').then((m) => m.Modulo),
      },
    ],
  },

  // TRABAJADOR
  {
    path: 'trabajador',
    canActivate: [rolGuard(['TRABAJADOR'])],
    loadComponent: () =>
      import('./layouts/dashboard-layout/dashboard-layout').then((m) => m.DashboardLayout),

    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
      {
        path: 'dashboard',
        loadComponent: () => import('./pages/modulo/modulo').then((m) => m.Modulo),
      },
    ],
  },

  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },

  {
    path: '**',
    redirectTo: 'login',
  },
];

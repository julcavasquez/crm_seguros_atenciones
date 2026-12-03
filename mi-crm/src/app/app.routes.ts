import { Routes } from '@angular/router';

import { Login } from './features/auth/login/login';
//import { MainLayoutComponent } from './layout/main-layout/main-layout.component';

//import { authGuard } from './core/guards/auth.guard';
//import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  // Primera pantalla: Login
  {
    path: 'login',
    component: Login,
  },

  // Área privada del sistema
  /*   {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
      },

      {
        path: 'clientes',
        canActivate: [roleGuard],
        data: {
          roles: ['ADMIN', 'SUPERVISOR', 'TRABAJADOR'],
        },
        loadComponent: () =>
          import('./features/clientes/pages/clientes-lista/clientes-lista.component').then(
            (m) => m.ClientesListaComponent,
          ),
      },

      {
        path: 'atenciones',
        canActivate: [roleGuard],
        data: {
          roles: ['ADMIN', 'SUPERVISOR', 'TRABAJADOR'],
        },
        loadComponent: () =>
          import('./features/atenciones/pages/atenciones-lista/atenciones-lista.component').then(
            (m) => m.AtencionesListaComponent,
          ),
      },

      {
        path: 'usuarios',
        canActivate: [roleGuard],
        data: {
          roles: ['ADMIN'],
        },
        loadComponent: () =>
          import('./features/usuarios/usuarios.component').then((m) => m.UsuariosComponent),
      },

      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
    ],
  }, */

  // Ruta desconocida
  {
    path: '**',
    redirectTo: 'login',
  },
];

import { Routes } from '@angular/router';

import { Login } from './pages/auth/login/login';
import { DashboardLayout } from './layouts/dashboard-layout/dashboard-layout';
import Module from 'module';
import { Modulo } from './pages/modulo/modulo';
import { RegistroUsuario } from './pages/usuarios/registro-usuario/registro-usuario';
import { UsuariosComponent } from './pages/usuarios/usuarios';
//import { MainLayoutComponent } from './layout/main-layout/main-layout.component';

//import { authGuard } from './core/guards/auth.guard';
//import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  {
    path: 'login',
    component: Login,
  },

  {
    path: 'dashboard',
    component: DashboardLayout,
    children: [
      {
        path: '',
        redirectTo: 'inicio',
        pathMatch: 'full',
      },

      {
        path: 'inicio',
        component: Modulo,
        data: { titulo: 'Dashboard' },
      },

      {
        path: 'clientes',
        component: Modulo,
        data: { titulo: 'Clientes' },
      },

      {
        path: 'atenciones',
        component: Modulo,
        data: { titulo: 'Atenciones' },
      },

      {
        path: 'seguros',
        component: Modulo,
        data: { titulo: 'Seguros' },
      },

      {
        path: 'reportes',
        component: Modulo,
        data: { titulo: 'Reportes' },
      },

      {
        path: 'usuarios',
        component: UsuariosComponent,
        data: { titulo: 'Usuarios' },
      },

      {
        path: 'configuracion',
        component: Modulo,
        data: { titulo: 'Configuración' },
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

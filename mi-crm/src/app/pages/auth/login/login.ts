import { Component, ElementRef, inject, QueryList, ViewChildren } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms'; // 1. Agrega esta importación
import { MenuItem, Usuario, RolUsuario } from '../../../core/models/usuario.model';
import { AuthService } from '../../../services/auth';
export const ROLES_USUARIO = {
  ADMINISTRADOR: 'ADMINISTRADOR',
  SUPERVISOR: 'SUPERVISOR',
  TRABAJADOR: 'TRABAJADOR',
} as const;

export const ESTADO_USUARIO = {
  ACTIVO: 'ACTIVO',
  INACTIVO: 'INACTIVO',
  BLOQUEADO: 'BLOQUEADO',
} as const;

@Component({
  imports: [FormsModule],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {
  @ViewChildren('pinInput')
  pinInputs!: QueryList<ElementRef<HTMLInputElement>>;
  // Iniciar sesión
  private authService = inject(AuthService);

  usuario = '';

  pin: string[] = ['', '', '', '', '', ''];

  mostrarPin = false;
  cargando = false;
  mensajeError = '';
  sesionIniciada = false;
  usuarioLogueado: Usuario | null = null;
  constructor(private router: Router) {}

  // Obtener PIN completo
  get pinCompleto(): string {
    return this.pin.join('');
  }

  // Escribir un dígito y avanzar
  manejarPin(event: Event, indice: number): void {
    const input = event.target as HTMLInputElement;

    const valor = input.value.replace(/\D/g, '');

    this.mensajeError = '';

    if (valor.length > 1) {
      this.distribuirPin(valor);
      return;
    }

    this.pin[indice] = valor.slice(0, 1);
    input.value = this.pin[indice];

    if (this.pin[indice] && indice < 5) {
      this.enfocarCasilla(indice + 1);
    }

    // Crear una nueva referencia para actualizar Angular
    this.pin = [...this.pin];
  }

  // Controlar Backspace y flechas
  manejarTecla(event: KeyboardEvent, indice: number): void {
    if (event.key === 'Backspace') {
      if (!this.pin[indice] && indice > 0) {
        event.preventDefault();

        this.pin[indice - 1] = '';
        this.pin = [...this.pin];

        this.enfocarCasilla(indice - 1);
      }

      return;
    }

    if (event.key === 'ArrowLeft' && indice > 0) {
      event.preventDefault();
      this.enfocarCasilla(indice - 1);
    }

    if (event.key === 'ArrowRight' && indice < 5) {
      event.preventDefault();
      this.enfocarCasilla(indice + 1);
    }
  }

  // Pegar los seis dígitos
  pegarPin(event: ClipboardEvent): void {
    event.preventDefault();

    const texto = event.clipboardData?.getData('text').replace(/\D/g, '').slice(0, 6) ?? '';

    if (texto) {
      this.distribuirPin(texto);
    }
  }

  // Distribuir los dígitos en las casillas
  distribuirPin(valor: string): void {
    const digitos = valor.replace(/\D/g, '').slice(0, 6);

    this.pin = Array.from({ length: 6 }, (_, indice) => digitos[indice] || '');

    this.mensajeError = '';

    const siguiente = Math.min(digitos.length, 5);

    this.enfocarCasilla(siguiente);
  }

  // Enfocar una casilla
  enfocarCasilla(indice: number): void {
    const casillas = this.pinInputs.toArray();

    casillas[indice]?.nativeElement.focus();
  }

  // Limpiar PIN
  limpiarPin(): void {
    this.pin = ['', '', '', '', '', ''];

    setTimeout(() => {
      this.enfocarCasilla(0);
    });
  }

  // Usuarios de prueba
  private usuarios: Usuario[] = [
    {
      id: 1,
      usuario: 'admin',
      nombres: 'Administrador',
      apellidos: 'Principal',
      pin: '123456',
      correo: null,
      telefono: null,
      rol: ROLES_USUARIO.ADMINISTRADOR,
      estado: ESTADO_USUARIO.ACTIVO,
      ultimo_acceso: null,
      fecha_creacion: null,
    },
  ];

  menuActual: MenuItem[] = [];
  moduloActual = 'Dashboard';

  error = '';

  formularioLogin = {
    usuario: '',
    pin: '',
  };

  iniciarSesion(): void {
    this.error = '';
    console.log('1. Se ejecutó iniciarSesion');
    const pinCompleto = this.pin.join('');

    if (!this.usuario.trim() || pinCompleto.length !== 6) {
      this.error = 'Ingrese su usuario y PIN de 6 dígitos.';
      return;
    }

    console.log('3. Credenciales ingresadas:', this.formularioLogin.usuario);
    this.cargando = true;
    console.log('4. Llamando al servicio AuthService');

    const credenciales = {
      usuario: this.usuario.trim(),
      pin: pinCompleto,
    };

    this.authService.login(credenciales).subscribe({
      next: (respuesta) => {
        this.cargando = false;
        console.log('5. Respuesta del backend:', respuesta);
        // Redirigir según el rol
        console.log(respuesta);
        switch (respuesta.usuario.rol) {
          case 'ADMINISTRADOR':
            this.router
              .navigate(['/admin'])
              .then((navegacionExitosa) => {
                console.log('¿Navegación exitosa?', navegacionExitosa);
                console.log('URL actual:', this.router.url);
              })
              .catch((error) => {
                console.error('Error de navegación:', error);
              });
            break;

          case 'SUPERVISOR':
            this.router.navigate(['/supervisor']);
            break;

          case 'TRABAJADOR':
            this.router.navigate(['/trabajador']);
            break;

          default:
            this.authService.cerrarSesion();
            this.error = 'El rol del usuario no es válido.';
        }
      },

      error: (error) => {
        this.cargando = false;

        this.error = error.error?.message || 'No se pudo iniciar sesión.';
      },
    });
  }
}

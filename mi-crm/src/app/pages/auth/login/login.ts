import { ChangeDetectorRef, Component, ElementRef, inject, QueryList, ViewChildren } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms'; // 1. Agrega esta importación
import { MenuItem, Usuario, RolUsuario } from '../../../core/models/usuario.model';
import { AuthService } from '../../../services/auth';
import Swal from 'sweetalert2';
import { finalize, timeout } from 'rxjs';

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
  standalone:true,
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {
  @ViewChildren('pinInput')
  pinInputs!: QueryList<ElementRef<HTMLInputElement>>;
  // Iniciar sesión
  private authService = inject(AuthService);
private cdr = inject(ChangeDetectorRef);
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
      this.cargando = false;
      this.error = 'Ingrese su usuario y PIN de 6 dígitos.';
        Swal.fire({
      icon: 'warning',
      title: 'Datos incompletos',
      text: 'Ingrese su usuario y los 6 dígitos de su PIN.',
      confirmButtonText: 'Entendido',
      confirmButtonColor: '#2563eb',
    });

      return;
    }

    console.log('3. Credenciales ingresadas:', this.formularioLogin.usuario);
  
    console.log('4. Llamando al servicio AuthService');

    const credenciales = {
      usuario: this.usuario.trim(),
      pin: pinCompleto,
    };

      this.cargando = true;
  this.cdr.detectChanges();

  const tiempoInicio = Date.now();

    this.authService.login(credenciales)
    .pipe(
       timeout(50000),
  finalize(() => {
    const tiempoTranscurrido = Date.now() - tiempoInicio;
      const tiempoRestante = Math.max(0, 800 - tiempoTranscurrido);

      setTimeout(() => {
        this.cargando = false;
        this.cdr.detectChanges();
      }, tiempoRestante);

  })
    ).subscribe({
      next: (respuesta) => {
        this.cargando = false;
        console.log('5. Respuesta del backend:', respuesta);
        // Redirigir según el rol
        console.log(respuesta);
        switch (respuesta.usuario.rol) {
          case 'ADMINISTRADOR':
             Swal.fire({
        icon: 'success',
        title: '¡Bienvenido!',
        text: `Hola, ${respuesta.usuario.nombres}. Has iniciado sesión correctamente.`,
        timer: 1800,
        timerProgressBar: true,
        showConfirmButton: false,
        allowOutsideClick: false,
      }).then(() => {
         this.router
              .navigate(['/admin'])
              .then((navegacionExitosa) => {
                console.log('¿Navegación exitosa?', navegacionExitosa);
                console.log('URL actual:', this.router.url);
              })
              .catch((error) => {
                console.error('Error de navegación:', error);
              });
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
        console.error(error);

    const mensaje = error.name === 'TimeoutError'
      ? 'El servidor está tardando demasiado en responder.'
      : error.status === 0
        ? 'No se pudo conectar con el servidor.'
        : error.error?.message || 'Error al iniciar sesión.';

    Swal.fire({
      icon: 'error',
      title: 'No se pudo iniciar sesión',
      text: mensaje,
      confirmButtonText: 'Intentar nuevamente',
    });
      
      },
    });
  }
}

import { Component, EventEmitter, inject, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { RolUsuario } from '../../../core/models/usuario.model';
import { UsuarioService } from '../../../services/usuarios';

@Component({
  selector: 'app-registro-usuario',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  styleUrl: './registro-usuario.css',
  templateUrl: './registro-usuario.html',
})
export class RegistroUsuario {
  private usuarioService = inject(UsuarioService);

  @Output() cancelar = new EventEmitter<void>();
  @Output() registrado = new EventEmitter<void>();
  formulario: FormGroup;

  mostrarPin = false;
  mostrarConfirmarPin = false;
  enviado = false;

  constructor(private fb: FormBuilder) {
    this.formulario = this.fb.group(
      {
        usuario: ['', [Validators.required, Validators.minLength(4), Validators.maxLength(50)]],

        nombres: ['', [Validators.required, Validators.maxLength(100)]],

        apellidos: ['', [Validators.required, Validators.maxLength(100)]],

        correo: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],

        telefono: ['', [Validators.maxLength(20)]],

        rol: ['TRABAJADOR' as RolUsuario, [Validators.required]],

        pin: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],

        confirmarPin: ['', [Validators.required]],

        estado: ['ACTIVO', [Validators.required]],
      },
      {
        validators: this.validarPin,
      },
    );
  }

  // Validar que ambos PIN sean iguales
  validarPin(control: AbstractControl): ValidationErrors | null {
    const pin = control.get('pin')?.value;
    const confirmarPin = control.get('confirmarPin')?.value;

    if (!pin || !confirmarPin) {
      return null;
    }

    return pin === confirmarPin ? null : { pinNoCoincide: true };
  }

  // Acceso rápido a los controles
  get f() {
    return this.formulario.controls;
  }
  cargando = false;
  registrarUsuario(): void {
    // 1. Validar formulario
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    // 2. Obtener valores del formulario
    const valores = this.formulario.getRawValue();

    // 3. Preparar datos para el backend
    const datos = {
      usuario: valores.usuario.trim(),
      nombres: valores.nombres.trim(),
      apellidos: valores.apellidos.trim(),
      correo: valores.correo?.trim() || null,
      telefono: valores.telefono?.trim() || null,
      rol: valores.rol,
      pin: valores.pin,
      estado: valores.estado,
    };

    // 4. Activar indicador de carga
    this.cargando = true;

    // 5. Enviar petición POST
    this.usuarioService.crearUsuario(datos).subscribe({
      next: (respuesta) => {
        this.cargando = false;

        if (respuesta.success) {
          alert(respuesta.message);

          // Regresar al listado de usuarios
          this.registrado.emit();
        }
      },

      error: (error) => {
        this.cargando = false;

        // Usuario o correo duplicado
        if (error.status === 409) {
          const campo = error.error?.field;

          if (campo === 'usuario' || campo === 'correo') {
            this.formulario.get(campo)?.setErrors({
              ...this.formulario.get(campo)?.errors,
              duplicado: true,
            });
          }

          alert(error.error.message);
          return;
        }

        alert(error.error?.message || 'Error al comunicarse con el servidor.');
      },
    });
  }

  limpiarFormulario(): void {
    this.formulario.reset({
      usuario: '',
      nombres: '',
      apellidos: '',
      correo: '',
      telefono: '',
      rol: 'TRABAJADOR',
      pin: '',
      confirmarPin: '',
      estado: 'ACTIVO',
    });

    this.enviado = false;
    this.mostrarPin = false;
    this.mostrarConfirmarPin = false;
  }
}

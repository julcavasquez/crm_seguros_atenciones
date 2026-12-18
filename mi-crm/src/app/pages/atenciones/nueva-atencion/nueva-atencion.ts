import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { finalize } from 'rxjs';

import {
  AtencionService,
  Contacto,
  Cliente,
  NuevaAtencionRequest,
} from '../../../services/atenciones';

import { AuthService } from '../../../services/auth';

type TipoCliente = 'PERSONA_NATURAL' | 'EMPRESA';

@Component({
  selector: 'app-nueva-atencion',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  styleUrl: './nueva-atencion.css',
  templateUrl: './nueva-atencion.html',
})
export class NuevaAtencionComponent {
  private atencionService = inject(AtencionService);
  private authService = inject(AuthService);
  mostrarModalCliente = false;

  // ==========================================
  // ESTADOS DE LA PANTALLA
  // ==========================================

  buscando = false;
  guardando = false;
  contactoEncontrado = false;
  mostrarRegistroContacto = false;
  mostrarRegistroCliente = false;

  mensajeError = '';
  mensajeExito = '';

  // ==========================================
  // CONTACTO
  // ==========================================

  telefono = '';
  contactoNombre = '';

  contactoSeleccionado: Contacto | null = null;
  simularContacto(): void {
    this.contactoSeleccionado = {
      id: 1,
      nombre: 'Carlos Ramírez',
      telefono: '999888777',
    } as Contacto;

    this.contactoEncontrado = true;
    this.telefono = '999888777';
  }
  // ==========================================
  // CLIENTES RELACIONADOS
  // ==========================================

  clientes: Cliente[] = [
    {
      id: 1,
      tipo_cliente: 'PERSONA_NATURAL',
      tipo_documento: 'DNI',
      numero_documento: '45872136',
      nombres: 'Carlos Alberto',
      apellidos: 'Ramírez López',
      razon_social: '',
      telefono: '987654321',
      correo: 'carlos@gmail.com',
      direccion: 'Pomalca, Chiclayo',
    },
    {
      id: 2,
      tipo_cliente: 'PERSONA_NATURAL',
      tipo_documento: 'DNI',
      numero_documento: '71234568',
      nombres: 'María Fernanda',
      apellidos: 'Ramírez Torres',
      razon_social: '',
      telefono: '956789123',
      correo: 'maria@gmail.com',
      direccion: 'Chiclayo',
    },
    {
      id: 3,
      tipo_cliente: 'EMPRESA',
      tipo_documento: 'RUC',
      numero_documento: '20605432109',
      nombres: '',
      apellidos: '',
      razon_social: 'Transportes del Norte S.A.C.',
      telefono: '974123456',
      correo: 'contacto@transportes.com',
      direccion: 'Lambayeque',
    },
  ];

  clienteSeleccionadoId: number | null = null;

  opcionCliente: 'EXISTENTE' | 'NUEVO' | 'PENDIENTE' | '' = '';
  // ==========================================
  // REGISTRO DE CLIENTE
  // ==========================================

  tipoCliente: TipoCliente = 'PERSONA_NATURAL';

  clienteFormulario = {
    tipo_documento: '',
    numero_documento: '',
    nombres: '',
    apellidos: '',
    razon_social: '',
  };

  // ==========================================
  // DATOS DE LA ATENCIÓN
  // ==========================================

  atencionFormulario = {
    canal: 'WHATSAPP',
    tipo_atencion: 'COTIZACION',
    tipo_seguro: '',
    motivo: '',
    prioridad: 'NORMAL',
    estado: 'EN PROCESO',
    descripcion: '',
  };

  constructor() {}

  // ==========================================
  // USUARIO AUTENTICADO
  // ==========================================

  get usuarioActual() {
    return this.authService.obtenerUsuario();
  }

  get nombreResponsable(): string {
    const usuario = this.usuarioActual;

    if (!usuario) {
      return 'Usuario no identificado';
    }

    return `${usuario.nombres} ${usuario.apellidos}`;
  }

  // ==========================================
  // BUSCAR CONTACTO POR WHATSAPP
  // ==========================================

  buscarContacto(): void {
    this.limpiarMensajes();

    const numero = this.normalizarTelefono(this.telefono);

    if (!numero) {
      this.mensajeError = 'Ingrese el número de WhatsApp.';
      return;
    }

    if (numero.length < 9 || numero.length > 15) {
      this.mensajeError = 'Ingrese un número de teléfono válido.';
      return;
    }

    this.telefono = numero;
    this.buscando = true;

    this.contactoSeleccionado = null;

    this.clienteSeleccionadoId = null;
    this.contactoEncontrado = false;
    this.mostrarRegistroContacto = false;
    this.mostrarRegistroCliente = false;
    this.contactoEncontrado = true;
    this.atencionService
      .buscarContacto(numero)
      .pipe(finalize(() => (this.buscando = false)))
      .subscribe({
        next: (respuesta) => {
          if (respuesta.encontrado && respuesta.contacto) {
            this.contactoEncontrado = true;
            this.contactoSeleccionado = respuesta.contacto;
            this.clientes = respuesta.clientes ?? [];

            this.opcionCliente = this.clientes.length > 0 ? 'EXISTENTE' : 'PENDIENTE';
          } else {
            this.contactoEncontrado = false;
            this.mostrarRegistroContacto = true;
            this.opcionCliente = 'PENDIENTE';
          }
        },

        error: (error) => {
          console.error(error);
          this.mensajeError = error.error?.message || 'No se pudo buscar el contacto.';
        },
      });

    this.clienteSeleccionadoId = null;
    this.opcionCliente = '';
    this.mostrarRegistroCliente = false;
    this.mostrarModalCliente = false;
    this.simularContacto();
  }

  // ==========================================
  // NORMALIZAR TELÉFONO
  // ==========================================

  private normalizarTelefono(valor: string): string {
    return valor.replace(/\D/g, '');
  }

  // ==========================================
  // REGISTRAR CONTACTO NUEVO
  // ==========================================

  prepararContactoNuevo(): void {
    this.limpiarMensajes();

    if (!this.contactoNombre.trim()) {
      this.contactoNombre = '';
    }

    this.contactoEncontrado = false;
    this.mostrarRegistroContacto = true;
    this.contactoSeleccionado = null;
    this.clientes = [];
  }

  // ==========================================
  // SELECCIONAR CLIENTE EXISTENTE
  // ==========================================

  seleccionarCliente(id: number): void {
    this.clienteSeleccionadoId = Number(id);
    this.opcionCliente = 'EXISTENTE';
    this.mostrarRegistroCliente = false;
  }

  // ==========================================
  // CAMBIAR OPCIÓN DE CLIENTE
  // ==========================================

  cambiarOpcionCliente(opcion: 'EXISTENTE' | 'NUEVO' | 'PENDIENTE'): void {
    this.opcionCliente = opcion;

    this.mostrarRegistroCliente = opcion === 'NUEVO';

    if (opcion !== 'EXISTENTE') {
      this.clienteSeleccionadoId = null;
    }

    if (opcion === 'NUEVO') {
      this.limpiarFormularioCliente();
    }
  }

  // ==========================================
  // CAMBIAR TIPO DE CLIENTE
  // ==========================================

  cambiarTipoCliente(tipo: TipoCliente): void {
    this.tipoCliente = tipo;
    this.limpiarFormularioCliente();
  }

  // ==========================================
  // LIMPIAR FORMULARIO CLIENTE
  // ==========================================

  private limpiarFormularioCliente(): void {
    this.clienteFormulario = {
      tipo_documento: '',
      numero_documento: '',
      nombres: '',
      apellidos: '',
      razon_social: '',
    };
  }

  // ==========================================
  // VALIDAR DATOS DEL CLIENTE
  // ==========================================

  private validarCliente(): boolean {
    if (this.opcionCliente !== 'NUEVO') {
      return true;
    }

    if (this.tipoCliente === 'PERSONA_NATURAL') {
      if (!this.clienteFormulario.nombres.trim() && !this.clienteFormulario.apellidos.trim()) {
        this.mensajeError = 'Ingrese al menos los nombres o apellidos del cliente.';
        return false;
      }
    }

    if (this.tipoCliente === 'EMPRESA') {
      if (!this.clienteFormulario.razon_social.trim()) {
        this.mensajeError = 'Ingrese la razón social de la empresa.';
        return false;
      }
    }

    return true;
  }

  // ==========================================
  // VALIDAR ATENCIÓN
  // ==========================================

  private validarAtencion(): boolean {
    if (!this.telefono.trim()) {
      this.mensajeError = 'Debe identificar el número de WhatsApp.';
      return false;
    }

    if (!this.contactoSeleccionado && !this.mostrarRegistroContacto) {
      this.mensajeError = 'Primero debe buscar el contacto.';
      return false;
    }

    if (!this.atencionFormulario.tipo_atencion) {
      this.mensajeError = 'Seleccione el tipo de atención.';
      return false;
    }

    if (!this.atencionFormulario.motivo.trim()) {
      this.mensajeError = 'Describa el motivo de la atención.';
      return false;
    }

    if (this.opcionCliente === 'EXISTENTE' && !this.clienteSeleccionadoId) {
      this.mensajeError = 'Seleccione un cliente.';
      return false;
    }

    if (this.opcionCliente === '') {
      this.mensajeError =
        'Seleccione un cliente relacionado, registre un nuevo cliente o elija Sin asignar.';
      return false;
    }

    return this.validarCliente();
  }

  // ==========================================
  // GUARDAR NUEVA ATENCIÓN
  // ==========================================

  guardarAtencion(): void {
    this.limpiarMensajes();

    if (!this.validarAtencion()) {
      return;
    }

    const usuario = this.usuarioActual;

    if (!usuario) {
      this.mensajeError = 'No se pudo identificar al usuario autenticado.';
      return;
    }

    const clienteNuevo = this.opcionCliente === 'NUEVO';

    const datos: NuevaAtencionRequest = {
      contacto: {
        id: this.contactoSeleccionado?.id ?? null,
        telefono_whatsapp: this.normalizarTelefono(this.telefono),
        nombre: this.contactoSeleccionado?.nombre ?? (this.contactoNombre.trim() || null),
      },

      cliente: clienteNuevo
        ? {
            id: null,
            tipo_cliente: this.tipoCliente,
            tipo_documento: this.clienteFormulario.tipo_documento || null,
            numero_documento: this.clienteFormulario.numero_documento || null,
            nombres:
              this.tipoCliente === 'PERSONA_NATURAL'
                ? this.clienteFormulario.nombres.trim() || null
                : null,
            apellidos:
              this.tipoCliente === 'PERSONA_NATURAL'
                ? this.clienteFormulario.apellidos.trim() || null
                : null,
            razon_social:
              this.tipoCliente === 'EMPRESA'
                ? this.clienteFormulario.razon_social.trim() || null
                : null,
          }
        : this.opcionCliente === 'EXISTENTE'
          ? {
              id: this.clienteSeleccionadoId,
              tipo_cliente: null,
              tipo_documento: null,
              numero_documento: null,
              nombres: null,
              apellidos: null,
              razon_social: null,
            }
          : null,

      atencion: {
        canal: this.atencionFormulario.canal,
        tipo_atencion: this.atencionFormulario.tipo_atencion,
        tipo_seguro: this.atencionFormulario.tipo_seguro || null,
        motivo: this.atencionFormulario.motivo.trim(),
        prioridad: this.atencionFormulario.prioridad,
        estado: 'EN PROCESO',
      },
    };

    this.guardando = true;

    this.atencionService
      .registrarAtencion(datos)
      .pipe(finalize(() => (this.guardando = false)))
      .subscribe({
        next: (respuesta) => {
          this.mensajeExito = `${respuesta.message}. Código: ${respuesta.atencion.codigo}`;

          console.log('Atención registrada:', respuesta);

          alert(`Atención registrada correctamente.\nCódigo: ${respuesta.atencion.codigo}`);

          this.limpiarFormulario();
        },

        error: (error) => {
          console.error('Error al registrar atención:', error);

          this.mensajeError =
            error.error?.message || 'No se pudo registrar la atención. Intente nuevamente.';
        },
      });
  }

  // ==========================================
  // LIMPIAR MENSAJES
  // ==========================================

  private limpiarMensajes(): void {
    this.mensajeError = '';
    this.mensajeExito = '';
  }

  // ==========================================
  // LIMPIAR FORMULARIO COMPLETO
  // ==========================================

  limpiarFormulario(): void {
    this.telefono = '';
    this.contactoNombre = '';

    this.contactoSeleccionado = null;
    this.clientes = [];
    this.clienteSeleccionadoId = null;

    this.contactoEncontrado = false;
    this.mostrarRegistroContacto = false;
    this.mostrarRegistroCliente = false;

    this.opcionCliente = 'PENDIENTE';
    this.clienteSeleccionadoId = null;
    this.opcionCliente = '';
    this.mostrarRegistroCliente = false;
    this.mostrarModalCliente = false;
    this.limpiarFormularioCliente();

    this.atencionFormulario = {
      canal: 'WHATSAPP',
      tipo_atencion: 'COTIZACION',
      tipo_seguro: '',
      motivo: '',
      prioridad: 'NORMAL',
      estado: 'EN PROCESO',
      descripcion: '',
    };
    this.mostrarModalCliente = false;
  }

  get clienteSeleccionado(): Cliente | null {
    return (
      this.clientes.find((cliente) => Number(cliente.id) === Number(this.clienteSeleccionadoId)) ??
      null
    );
  }

  quitarClienteSeleccionado(): void {
    this.clienteSeleccionadoId = null;
    this.opcionCliente = '';
    this.mostrarRegistroCliente = false;
    this.mostrarModalCliente = false;
    this.limpiarFormularioCliente();
  }

  abrirModalNuevoCliente(): void {
    if (this.clienteSeleccionadoId !== null) {
      return;
    }

    this.opcionCliente = 'NUEVO';
    this.mostrarRegistroCliente = true;
    this.limpiarMensajes();
    this.limpiarFormularioCliente();
    this.mostrarModalCliente = true;
  }
  // CERRAR MODAL
  cerrarModalCliente(): void {
    this.mostrarModalCliente = false;
  }

  // CONFIRMAR CLIENTE
  confirmarNuevoCliente(): void {
    if (this.tipoCliente === 'PERSONA_NATURAL') {
      if (!this.clienteFormulario.nombres.trim() && !this.clienteFormulario.apellidos.trim()) {
        this.mensajeError = 'Ingrese los nombres o apellidos del cliente.';
        return;
      }
    }

    if (this.tipoCliente === 'EMPRESA') {
      if (!this.clienteFormulario.razon_social.trim()) {
        this.mensajeError = 'Ingrese la razón social de la empresa.';
        return;
      }
    }

    this.mensajeError = '';
    this.mostrarModalCliente = false;
  }
}

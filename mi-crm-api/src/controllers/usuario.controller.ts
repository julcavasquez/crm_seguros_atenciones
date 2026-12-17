import { Request, Response } from "express";
import { UsuarioModel, CrearUsuarioDTO } from "../models/usuario.model.js";

export class UsuarioController {
  static async registrar(req: Request, res: Response) {
    try {
      const {
        usuario,
        nombres,
        apellidos,
        correo,
        telefono,
        rol,
        pin,
        estado,
      } = req.body;
      console.log(req.body);
      // 1. Validar campos obligatorios
      if (!usuario || !nombres || !apellidos || !rol || !pin) {
        return res.status(400).json({
          success: false,
          message: "Completa todos los campos obligatorios.",
        });
      }

      // 2. Normalizar datos
      const datosUsuario: CrearUsuarioDTO = {
        usuario: String(usuario).trim().toLowerCase(),
        nombres: String(nombres).trim(),
        apellidos: String(apellidos).trim(),
        correo: correo ? String(correo).trim().toLowerCase() : null,
        telefono: telefono ? String(telefono).trim() : null,
        rol,
        pin: String(pin),
        estado: estado || "ACTIVO",
      };

      // 3. Validar usuario
      if (datosUsuario.usuario.length < 4 || datosUsuario.usuario.length > 50) {
        return res.status(400).json({
          success: false,
          message: "El usuario debe tener entre 4 y 50 caracteres.",
        });
      }

      // 4. Validar nombres y apellidos
      if (
        !datosUsuario.nombres ||
        !datosUsuario.apellidos ||
        datosUsuario.nombres.length > 100 ||
        datosUsuario.apellidos.length > 100
      ) {
        return res.status(400).json({
          success: false,
          message: "Los nombres o apellidos no son válidos.",
        });
      }

      // 5. Validar PIN
      if (!/^\d{6}$/.test(datosUsuario.pin)) {
        return res.status(400).json({
          success: false,
          message: "El PIN debe contener exactamente 6 dígitos.",
        });
      }

      // 6. Validar rol
      const rolesValidos = ["ADMINISTRADOR", "SUPERVISOR", "TRABAJADOR"];

      if (!rolesValidos.includes(datosUsuario.rol)) {
        return res.status(400).json({
          success: false,
          message: "El rol seleccionado no es válido.",
        });
      }

      // 7. Validar estado
      const estadosValidos = ["ACTIVO", "INACTIVO", "BLOQUEADO"];

      if (!estadosValidos.includes(datosUsuario.estado)) {
        return res.status(400).json({
          success: false,
          message: "El estado seleccionado no es válido.",
        });
      }

      // 8. Validar correo
      if (
        datosUsuario.correo &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datosUsuario.correo)
      ) {
        return res.status(400).json({
          success: false,
          message: "El correo electrónico no es válido.",
        });
      }

      // 9. Registrar usuario
      const idUsuario = await UsuarioModel.crear(datosUsuario);

      // 10. Respuesta exitosa
      return res.status(201).json({
        success: true,
        message: "Usuario registrado correctamente.",
        data: {
          id: idUsuario,
          usuario: datosUsuario.usuario,
          nombres: datosUsuario.nombres,
          apellidos: datosUsuario.apellidos,
          correo: datosUsuario.correo,
          telefono: datosUsuario.telefono,
          rol: datosUsuario.rol,
          estado: datosUsuario.estado,
        },
      });
    } catch (error: any) {
      console.error("Error al registrar usuario:", error);

      // 11. Detectar UNIQUE de MySQL
      if (error.code === "ER_DUP_ENTRY") {
        const mensajeError = error.message || "";

        let mensaje = "El registro ya existe.";
        let campo = "";

        if (mensajeError.includes("uq_usuarios_usuario")) {
          mensaje = "El nombre de usuario ya está registrado.";
          campo = "usuario";
        } else if (mensajeError.includes("uq_usuarios_correo")) {
          mensaje = "El correo electrónico ya está registrado.";
          campo = "correo";
        }

        return res.status(409).json({
          success: false,
          message: mensaje,
          field: campo,
        });
      }

      // 12. Error general
      return res.status(500).json({
        success: false,
        message: "Error interno al registrar el usuario.",
      });
    }
  }

  static async listarUsuarios(req: Request, res: Response): Promise<void> {
    try {
      const usuarios = await UsuarioModel.listarUsuarios();

      res.status(200).json({
        success: true,
        message: "Usuarios obtenidos correctamente.",
        total: usuarios.length,
        usuarios,
      });
    } catch (error) {
      console.error("Error al listar usuarios:", error);

      res.status(500).json({
        success: false,
        message: "Error interno al listar los usuarios.",
      });
    }
  }
}

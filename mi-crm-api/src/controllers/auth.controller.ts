import { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { AuthModel } from "../models/auth.model.js";

export class AuthController {
  static async login(req: Request, res: Response) {
    try {
      const { usuario, pin } = req.body;
      if (!usuario || !pin) {
        return res.status(400).json({
          success: false,
          message: "Ingrese su usuario y PIN.",
        });
      }

      const usuarioEncontrado = await AuthModel.buscarPorUsuario(
        usuario.trim(),
      );

      if (!usuarioEncontrado) {
        return res.status(401).json({
          success: false,
          message: "Usuario o PIN incorrectos.",
        });
      }

      if (usuarioEncontrado.estado !== "ACTIVO") {
        return res.status(403).json({
          success: false,
          message: "El usuario no se encuentra activo.",
        });
      }

      const pinValido = await bcrypt.compare(pin, usuarioEncontrado.pin_hash);

      if (!pinValido) {
        return res.status(401).json({
          success: false,
          message: "Usuario o PIN incorrectos.",
        });
      }

      const secret = process.env.JWT_SECRET;

      if (!secret) {
        throw new Error("JWT_SECRET no está configurado.");
      }

      const token = jwt.sign(
        {
          rol: usuarioEncontrado.rol,
        },
        secret,
        {
          subject: String(usuarioEncontrado.id),
          expiresIn: "8h",
        },
      );

      return res.status(200).json({
        success: true,
        message: "Inicio de sesión exitoso.",
        token,
        usuario: {
          id: usuarioEncontrado.id,
          usuario: usuarioEncontrado.usuario,
          nombres: usuarioEncontrado.nombres,
          apellidos: usuarioEncontrado.apellidos,
          correo: usuarioEncontrado.correo,
          rol: usuarioEncontrado.rol,
        },
      });
    } catch (error) {
      console.error("Error en login:", error);

      return res.status(500).json({
        success: false,
        message: "Error interno al iniciar sesión.",
      });
    }
  }
}

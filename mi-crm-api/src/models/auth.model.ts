import pool from "../config/database.js";
import { RowDataPacket } from "mysql2";

export interface UsuarioLogin extends RowDataPacket {
  id: number;
  usuario: string;
  nombres: string;
  apellidos: string;
  correo: string | null;
  rol: "ADMINISTRADOR" | "SUPERVISOR" | "TRABAJADOR";
  pin_hash: string;
  estado: "ACTIVO" | "INACTIVO" | "BLOQUEADO";
}

export class AuthModel {
  static async buscarPorUsuario(usuario: string) {
    const [resultado] = await pool.query<UsuarioLogin[]>(
      `SELECT
        id,
        usuario,
        nombres,
        apellidos,
        correo,
        rol,
        pin_hash,
        estado
       FROM usuarios
       WHERE usuario = ?
       LIMIT 1`,
      [usuario],
    );

    return resultado[0] ?? null;
  }
}

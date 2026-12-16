import pool from "../config/database.js";
import bcrypt from "bcrypt";
import { ResultSetHeader } from "mysql2";

export interface CrearUsuarioDTO {
  usuario: string;
  nombres: string;
  apellidos: string;
  correo: string | null;
  telefono: string | null;
  rol: "ADMINISTRADOR" | "SUPERVISOR" | "TRABAJADOR";
  pin: string;
  estado: "ACTIVO" | "INACTIVO" | "BLOQUEADO";
}

export class UsuarioModel {
  static async crear(datos: CrearUsuarioDTO): Promise<number> {
    const connection = await pool.getConnection();

    try {
      // 1. Cifrar PIN
      const pinHash = await bcrypt.hash(datos.pin, 12);
      const [result] = await connection.query(
        "SELECT DATABASE() AS base_datos, @@hostname AS servidor, @@port AS puerto",
      );

      console.log("Información de conexión MySQL:");
      console.log(result);
      // 2. Consulta SQL
      const sql = `
        INSERT INTO usuarios (
          usuario,
          nombres,
          apellidos,
          correo,
          telefono,
          rol,
          pin_hash,
          estado
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `;

      // 3. Ejecutar consulta
      const [resultado] = await connection.query<ResultSetHeader>(sql, [
        datos.usuario,
        datos.nombres,
        datos.apellidos,
        datos.correo,
        datos.telefono,
        datos.rol,
        pinHash,
        datos.estado,
      ]);

      // 4. Retornar ID generado
      return resultado.insertId;
    } finally {
      // 5. Liberar conexión
      connection.release();
    }
  }
}

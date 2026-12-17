import { Request, Response, NextFunction } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";

export interface TokenPayload extends JwtPayload {
  rol: "ADMINISTRADOR" | "SUPERVISOR" | "TRABAJADOR";
}

export interface AuthRequest extends Request {
  usuario?: {
    id: number;
    rol: TokenPayload["rol"];
  };
}

export const verificarToken = (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Token no proporcionado.",
      });
    }

    const token = authorization.split(" ")[1];
    const secret = process.env.JWT_SECRET;

    if (!secret) {
      throw new Error("JWT_SECRET no configurado.");
    }

    const decoded = jwt.verify(token, secret) as TokenPayload;

    if (
      !decoded.sub ||
      !["ADMINISTRADOR", "SUPERVISOR", "TRABAJADOR"].includes(decoded.rol)
    ) {
      return res.status(401).json({
        success: false,
        message: "Token inválido.",
      });
    }

    req.usuario = {
      id: Number(decoded.sub),
      rol: decoded.rol,
    };

    next();
  } catch {
    return res.status(401).json({
      success: false,
      message: "Token inválido o expirado.",
    });
  }
};

export const permitirRoles = (...rolesPermitidos: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.usuario || !rolesPermitidos.includes(req.usuario.rol)) {
      return res.status(403).json({
        success: false,
        message: "No tienes permisos para acceder a este recurso.",
      });
    }

    next();
  };
};

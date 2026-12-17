import { Router } from "express";
import { UsuarioController } from "../controllers/usuario.controller.js";

import {
  permitirRoles,
  verificarToken,
} from "../middlewares/auth.middleware.js";

const router = Router();
// GET /api/usuarios
router.get(
  "/",
  verificarToken,
  permitirRoles("ADMINISTRADOR"),
  UsuarioController.listarUsuarios,
);
router.post("/", UsuarioController.registrar);

export default router;

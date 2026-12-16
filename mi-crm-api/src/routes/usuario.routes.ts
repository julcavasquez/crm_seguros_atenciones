import { Router } from "express";
import { UsuarioController } from "../controllers/usuario.controller.js";

// import {
//   verificarToken,
//   soloAdministrador,
// } from "../middlewares/auth.middleware.js";

const router = Router();

router.post("/", UsuarioController.registrar);

export default router;

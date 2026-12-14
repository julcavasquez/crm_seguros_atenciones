import { Router } from 'express';

const router = Router();

router.post('/login', (_req, res) => {
  res.status(501).json({
    success: false,
    message: 'Módulo de autenticación pendiente de implementación'
  });
});

export default router;
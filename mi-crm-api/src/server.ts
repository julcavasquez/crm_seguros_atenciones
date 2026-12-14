import app from './app.js';
import { env } from './config/env.js';

app.listen(env.port, '0.0.0.0', () => {
  console.log(`
  =====================================
       SEGUROS CRM API
  =====================================
       Puerto: ${env.port}
       Entorno: ${env.nodeEnv}
       Estado: Servidor iniciado
  =====================================
  `);
});
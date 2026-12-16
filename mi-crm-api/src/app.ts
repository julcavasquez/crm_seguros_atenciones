import express from "express";
import cors from "cors";
import helmet from "helmet";

import authRoutes from "./routes/auth.routes.js";
import routes from "./routes/index.js";
import { errorMiddleware } from "./middlewares/error.middleware.js";
import usuarioRoutes from "./routes/usuario.routes.js";

const app = express();

app.use(helmet());

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:4200",
  }),
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "API SEGUROS CRM funcionando correctamente",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api", routes);
app.use("/api/usuarios", usuarioRoutes);
app.use(errorMiddleware);

export default app;

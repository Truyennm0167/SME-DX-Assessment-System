import express, { Express } from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import apiRouter from "./routes/index.js";
import { errorHandler } from "./middlewares/error-handler.js";
import { ENV } from "./config/env.js";

export function createApp(): Express {
  const app = express();

  // Middleware cơ bản
  app.use(express.json());

  // Mount toàn bộ API Routes vào tiền tố /api
  app.use("/api", apiRouter);

  // Global Error Handler
  app.use(errorHandler);

  return app;
}

export async function setupFrontend(app: Express) {
  if (ENV.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }
}

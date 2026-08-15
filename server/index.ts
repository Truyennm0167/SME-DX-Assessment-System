import { createApp, setupFrontend } from "./app.js";
import { ENV } from "./config/env.js";

async function startServer() {
  const app = createApp();

  // Tích hợp Vite middleware hoặc static assets
  await setupFrontend(app);

  app.listen(ENV.PORT, "0.0.0.0", () => {
    console.log(`[READY] SME-DX System Server is running on http://localhost:${ENV.PORT}`);
  });
}

// Chạy trực tiếp nếu file này là entry point
startServer();

export { startServer };

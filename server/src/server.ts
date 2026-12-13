import app from "@/app.js";
import { config } from "@/config/env.js";
import { pool } from "@/db/index.js";

const port = config.port || 3000;

const server = app.listen(port, "0.0.0.0", () => {
  console.log(
    `server started at http://[IP_ADDRESS]:${port} environment: ${config.nodeEnv}`
  );
});

let isShuttingDown = false;

const shutdown = (signal: string) => {
  if (isShuttingDown) return;
  isShuttingDown = true;
  console.log(`${signal} received, shutting down gracefully...`);

  const forceExit = setTimeout(() => {
    console.error("Graceful shutdown timed out, forcing exit.");
    process.exit(1);
  }, 10_000);
  forceExit.unref();

  server.close(async () => {
    try {
      await pool.end();
    } catch (err) {
      console.error("Error closing DB pool:", err);
    } finally {
      process.exit(0);
    }
  });
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
process.on("unhandledRejection", (reason) => {
  console.error("Unhandled Rejection:", reason);
});
process.on("uncaughtException", (err) => {
  console.error("Uncaught Exception:", err);
  shutdown("uncaughtException");
});

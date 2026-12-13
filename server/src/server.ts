import app from "@/app.js";
import { config } from "@/config/env.js";
import { pool } from "@/db/index.js";

const port = config.port || 80;

const server = app.listen(port, "0.0.0.0", async () => {
  console.log(
    `server started at http://[IP_ADDRESS]:${port} environment: ${config.nodeEnv}`
  );
});

const shutdown = async () => {
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
};

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);

import { config } from "./src/config/env";

const migrationOutput = config.nodeEnv === "development" ? "/dev" : "/main";

export default {
  out: `./drizzle/${migrationOutput}`,
  schema: "src/db/schemas/**/*.ts",
  dialect: "postgresql",
  dbCredentials: {
    url: config.databaseUrl!,
  },
};

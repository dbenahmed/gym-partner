// POSTGRESQL CONNECTION
import pg from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { config } from "@/config/env.ts"
import * as schemas from "@/db/schemas/schema.ts"
import * as relations from "@/db/schemas/relations.ts"

export const pool = new pg.Pool({
    connectionString: config.databaseUrl,
    max: 20,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
    ssl: config.nodeEnv === "production" ? { rejectUnauthorized: true } : false,
});

pool.on("error", (err) => {
    console.error("PG pool error:", err);
});

const db = drizzle(pool, {
    schema: {
        ...schemas,
        ...relations
    },
    logger: config.isDevelopment,
});

export default db

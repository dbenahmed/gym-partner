import db, { pool } from "@/db/index.js";
import { reset } from "drizzle-seed";
import * as schema from "@/db/schemas/schema.js";

try {
    await reset(db, schema);
    console.log("reset finished");
} finally {
    await pool.end();
}

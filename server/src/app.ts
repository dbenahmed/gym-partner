import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import authRouter from "@/modules/auth/routes/auth.route.js";
import workoutRoutinesRouter from "@/modules/workout-routines/routes/workout-routines.route.js";
import workoutTemplatesRouter from "@/modules/workout-templates/routes/workout-templates.route.js";
import workoutSessionsRouter from "@/modules/workout-sessions/routes/workout-sessions.route.js";
import weightTrackingRouter from "@/modules/body-weight-tracking/routes/body-weight-tracking.route.js";
import foodDatabaseRouter from "@/modules/food-database/routes/food-database.route.js";
import foodTrackingRouter from "@/modules/food-tracking/routes/food-tracking.route.js";
import exerciseDatabaseRouter from "@/modules/exercise-search/routes/exercise-search.route.js";
import dashboardRouter from "@/modules/dashboard/routes/dashboard.route.js";
import customFoodTrackingRouter from "@/modules/custom-food-tracking/routes/custom-food-tracking.route.js";
import { config } from "@/config/env.js";
import { pool } from "@/db/index.js";
import errorHandler from "@/core/middlewares/error.middleware.js";

const app = express();

// we will configure this after using a reverse proxy
// this will make our server trust the reverse proxy received headers
// X-Forwarded-For ip2, ip1 the server takes the ip1 which is the client's IP
// ip we have two reverse proxies for example we will receive X-Forwarded-For ip3, ip2, ip1 so the ip2 and ip3 are the ips of the reverse proxies
// app.set("trust proxy", 1);

// Middleware
app.use(helmet());
app.use(express.json({ limit: "100kb" }));

app.use(
  cors({
    origin: config.allowedOrigins,
    credentials: true, // Allow credentials (cookies, authorization headers)
  })
);

app.use(cookieParser());

const apiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 200, // 200 requests per 15 minutes
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { success: false, message: "Too many requests, please try again later." },
});

app.use(apiRateLimiter);

app.use(authRouter);
app.use(workoutRoutinesRouter);
app.use(workoutTemplatesRouter);
app.use(workoutSessionsRouter);
app.use(weightTrackingRouter);
app.use(foodDatabaseRouter);
app.use(foodTrackingRouter);
app.use(exerciseDatabaseRouter);
app.use(dashboardRouter);
app.use(customFoodTrackingRouter);

app.get("/", (req, res) => {
  res.status(200).json({ success: true, message: "server is running" });
});

app.get("/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.status(200).json({ success: true, status: "ok" });
  } catch {
    res.status(503).json({ success: false, status: "error" });
  }
});

app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

app.use(errorHandler);

export default app;

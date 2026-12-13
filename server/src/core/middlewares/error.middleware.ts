import { ErrorRequestHandler } from "express";
import config from "@/config/env.js";
import Errors from "@/core/errors/errors.js";

const errorHandler: ErrorRequestHandler = (err, req, res, next) => {

  if (err instanceof Errors.HttpError) {
    if (config.isDevelopment) {
      console.error("Error", err);
      res
        .status(err.status)
        .json({ success: false, message: err.message, error: err });
      return;
    }
    res.status(err.status).json({ success: false, message: err.message });
    return;
  }

  if (err instanceof SyntaxError && "body" in err) {
    res.status(400).json({ success: false, message: "Invalid JSON payload" });
    return;
  }

  const pgCode = err?.code ?? err?.cause?.code;
  if (pgCode === "23505") {
    res.status(409).json({ success: false, message: "Resource already exists" });
    return;
  }
  if (pgCode === "22P02" || pgCode === "23514") {
    res.status(400).json({ success: false, message: "Invalid input value" });
    return;
  }

  console.error("Unhandled error:", err);
  res.status(500).json({ success: false, message: "Internal Server Error" });
  return;
};

export default errorHandler;

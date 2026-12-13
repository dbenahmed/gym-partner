import { NextFunction, Request, Response } from "express";
import { z } from "zod";
import { isYYYYMMDD } from "@/core/utils/isDate.js";

export const positiveIntParam = z
  .string()
  .regex(/^[1-9]\d*$/, "Must be a positive integer")
  .transform((val) => Number(val));

export const positiveInt = z.coerce.number().int().positive();

export const validDateString = z
  .string()
  .refine((val) => isYYYYMMDD(val).success, {
    message: "Date must be a valid calendar date in YYYY-MM-DD format",
  });

interface ValidateSchemas {
  params?: z.ZodType;
  query?: z.ZodType;
  body?: z.ZodType;
}

export const validate =
  (schemas: ValidateSchemas) =>
  (req: Request, res: Response, next: NextFunction): void => {
    const errors: { location: string; path: string; message: string }[] = [];

    if (schemas.params) {
      const parsed = schemas.params.safeParse(req.params);
      if (!parsed.success) {
        for (const issue of parsed.error.issues) {
          errors.push({
            location: "params",
            path: issue.path.join("."),
            message: issue.message,
          });
        }
      } else {
        req.params = parsed.data as any;
      }
    }

    if (schemas.query) {
      const parsed = schemas.query.safeParse(req.query);
      if (!parsed.success) {
        for (const issue of parsed.error.issues) {
          errors.push({
            location: "query",
            path: issue.path.join("."),
            message: issue.message,
          });
        }
      } else {
        req.query = parsed.data as any;
      }
    }

    if (schemas.body) {
      const parsed = schemas.body.safeParse(req.body);
      if (!parsed.success) {
        for (const issue of parsed.error.issues) {
          errors.push({
            location: "body",
            path: issue.path.join("."),
            message: issue.message,
          });
        }
      } else {
        req.body = parsed.data;
      }
    }

    if (errors.length > 0) {
      res.status(400).json({
        success: false,
        message: errors[0].message,
        errors,
      });
      return;
    }

    next();
  };

export default validate;

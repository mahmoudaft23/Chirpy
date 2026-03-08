import { Request, Response, NextFunction } from "express";
import {
  BadRequestError,
  UnauthorizedError,
  ForbiddenError,
  NotFoundError,
} from "../error.js";

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (
    err instanceof BadRequestError ||
    err instanceof UnauthorizedError ||
    err instanceof ForbiddenError ||
    err instanceof NotFoundError
  ) {
    return res.status((err as any).statusCode).json({ error: err.message });
  }

  console.log(err);
  return res.status(500).json({ error: "Something went wrong on our end" });
}
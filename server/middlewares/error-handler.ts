import { Request, Response, NextFunction } from "express";

export function errorHandler(err: any, req: Request, res: Response, next: NextFunction) {
  console.error("[GLOBAL ERROR HANDLER]", err);
  const status = err.status || 500;
  const message = err.message || "Đã xảy ra lỗi hệ thống trên máy chủ.";
  return res.status(status).json({
    error: message,
    details: process.env.NODE_ENV === "development" ? err.stack : undefined,
  });
}

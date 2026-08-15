import { Request, Response, NextFunction } from "express";

export const isUuid = (id: string): boolean =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

export function validateUuidParam(paramName = "id") {
  return (req: Request, res: Response, next: NextFunction) => {
    const id = req.params[paramName];
    if (!id || !isUuid(id)) {
      return res.status(400).json({ error: `Mã định danh ${paramName} không đúng định dạng UUID.` });
    }
    next();
  };
}

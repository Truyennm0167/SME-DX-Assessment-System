import { Request, Response } from "express";
import { INDUSTRIES, getSolutionsForIndustry } from "../constants/index.js";

// Lấy danh sách 25 ngành nghề
export function getIndustries(req: Request, res: Response) {
  return res.json({ status: "ok", industries: INDUSTRIES });
}

// Lấy danh sách giải pháp của một ngành
export function getSolutions(req: Request, res: Response) {
  const industryId = parseInt(req.params.industryId, 10);
  if (isNaN(industryId)) {
    return res.status(400).json({ error: "Mã ngành nghề không hợp lệ." });
  }
  return res.json({ solutions: getSolutionsForIndustry(industryId) });
}

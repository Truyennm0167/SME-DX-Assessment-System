import { Request, Response } from "express";
import { getAdvisorReport } from "../repositories/advisor.repo.js";

export async function getAdvisorReportHandler(req: Request, res: Response) {
  const { id } = req.params;

  try {
    const report = await getAdvisorReport(id);
    if (!report) {
      return res.json({ status: "generating", report: null });
    }
    return res.json({ status: "ready", report });
  } catch (error: any) {
    console.error("[REPORT ENDPOINT ERROR]", error);
    return res.status(500).json({ error: error.message });
  }
}

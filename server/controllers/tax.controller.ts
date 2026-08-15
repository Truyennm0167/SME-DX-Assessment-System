import { Request, Response } from "express";
import { lookupTaxCode } from "../services/tax.service.js";

export async function lookupTaxCodeHandler(req: Request, res: Response) {
  const { taxCode } = req.params;
  if (!taxCode || taxCode.trim().length < 10) {
    return res.status(400).json({ error: "Mã số thuế không hợp lệ. Vui lòng kiểm tra lại." });
  }

  try {
    const result = await lookupTaxCode(taxCode);
    return res.json(result);
  } catch (error: any) {
    console.error("Lỗi khi tra cứu mã số thuế qua VietQR:", error);
    return res.status(500).json({
      error: error.message || "Lỗi máy chủ trong quá trình tra cứu thông tin doanh nghiệp."
    });
  }
}

import { Router } from "express";
import { lookupTaxCodeHandler } from "../controllers/tax.controller.js";

const router = Router();

// Tra cứu mã số thuế doanh nghiệp
router.get("/tax-lookup/:taxCode", lookupTaxCodeHandler);

export default router;

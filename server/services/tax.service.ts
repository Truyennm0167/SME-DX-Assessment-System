export interface TaxLookupResult {
  code: string;
  desc: string;
  data?: {
    id: string;
    name: string;
    shortName: string;
    address: string;
    taxCode: string;
  };
}

export async function lookupTaxCode(taxCode: string): Promise<any> {
  const cleanCode = taxCode?.trim() || "";
  if (cleanCode.length < 10) {
    throw new Error("Mã số thuế không hợp lệ. Vui lòng kiểm tra lại.");
  }

  const response = await fetch(`https://api.vietqr.io/v2/business/${cleanCode}`);
  if (!response.ok) {
    throw new Error("Không tìm thấy dữ liệu hoặc lỗi kết nối cổng VietQR.");
  }

  return await response.json();
}

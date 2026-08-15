export interface Industry {
  id: number;
  name: string;
  description: string;
  sector?: string;
}

export interface Solution {
  code: string;
  name: string;
  group: "Quản lý vận hành" | "Quản trị điều hành" | "Marketing / Bán hàng / Phân tích";
  depends_on_code?: string;
  reason?: string;
}

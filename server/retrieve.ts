import { Reranker, type RerankResult } from "flashrank-js";
import { ai } from "./gemini.js";
import { db } from "./db.js";

// ============================================================================
// Cấu hình
// ============================================================================
const EMBEDDING_MODEL = "gemini-embedding-001";
const VECTOR_DIMENSION = 3072; // Khớp với schema: vector(3072)
const TOP_K_RETRIEVAL = 8;    // Số docs lấy từ pgvector
const TOP_N_RERANK = 8;       // Số docs sau rerank

// ============================================================================
// Singleton Reranker (chỉ load model 1 lần)
// ============================================================================
let rerankerInstance: Reranker | null = null;

async function getReranker(): Promise<Reranker> {
  if (!rerankerInstance) {
    // bge-v2-m3 (~571MB) bị lỗi tải do mạng chặn/reset, đổi sang "mini" (~23MB) để tải nhanh và ổn định hơn
    rerankerInstance = await Reranker.create({ model: "mini" });
    console.log("[RETRIEVE] Đã khởi tạo FlashRank reranker (mini).");
  }
  return rerankerInstance;
}

// ============================================================================
// Tạo embedding cho query bằng Gemini
// ============================================================================
async function embedQuery(query: string): Promise<number[]> {
  if (!ai) {
    throw new Error("Gemini AI chưa được khởi tạo (thiếu GEMINI_API_KEY).");
  }

  const response = await ai.models.embedContent({
    model: EMBEDDING_MODEL,
    contents: query,
  });

  const embedding = response.embeddings?.[0]?.values;
  if (!embedding || embedding.length === 0) {
    throw new Error("Không nhận được embedding từ Gemini API.");
  }

  return embedding;
}

// ============================================================================
// Truy vấn vector similarity từ Supabase pgvector
// ============================================================================
async function vectorSearch(
  queryEmbedding: number[],
  topK: number
): Promise<Array<{ id: string; content: string; metadata: any; similarity: number }>> {
  if (!db) {
    throw new Error("Supabase chưa được khởi tạo.");
  }

  // Sử dụng RPC function match_documents (cosine similarity)
  // Nếu chưa có RPC function, dùng truy vấn trực tiếp qua PostgREST
  const { data, error } = await db.rpc("match_documents", {
    query_embedding: JSON.stringify(queryEmbedding),
    match_count: topK,
  });

  if (error) {
    throw new Error(`Lỗi vector search: ${error.message}`);
  }

  return (data || []).map((row: any) => ({
    id: row.id,
    content: row.content,
    metadata: row.metadata || {},
    similarity: row.similarity,
  }));
}

// ============================================================================
// Kiểu dữ liệu trả về (tương thích với langgraph.ts)
// ============================================================================
export interface RetrievedDoc {
  page_content: string;
  metadata: {
    doc_title: string;
    hierarchy_path: string;
  };
}

// ============================================================================
// Hàm chính: Retrieve + Rerank
// ============================================================================
export async function retrieve(query: string): Promise<RetrievedDoc[]> {
  if (!query || query.trim().length === 0) {
    return [];
  }

  try {
    // 1. Tạo embedding cho query
    const queryEmbedding = await embedQuery(query);

    // 2. Vector search từ Supabase pgvector
    const rawDocs = await vectorSearch(queryEmbedding, TOP_K_RETRIEVAL);

    if (rawDocs.length === 0) {
      console.log("[RETRIEVE] Không tìm thấy tài liệu nào.");
      return [];
    }

    console.log(`[RETRIEVE] Đã truy xuất ${rawDocs.length} tài liệu từ pgvector.`);
    console.log(rawDocs.slice(0, 5));



    // 3. Tạm thời vô hiệu hóa Rerank bằng FlashRank
    // const reranker = await getReranker();
    // const rerankResults: RerankResult[] = await reranker.rerank({
    //   query,
    //   documents: rawDocs.map((d) => d.content),
    //   topN: TOP_N_RERANK,
    //   returnDocuments: false,
    // });

    // 4. Map kết quả trực tiếp từ pgvector về định dạng chuẩn
    const rerankedDocs: RetrievedDoc[] = rawDocs.slice(0, TOP_N_RERANK).map((originalDoc) => {
      return {
        page_content: originalDoc.content,
        metadata: {
          doc_title: originalDoc.metadata?.doc_title || "Không rõ",
          hierarchy_path: originalDoc.metadata?.hierarchy_path || "Không rõ",
        },
      };
    });

    console.log(`[RETRIEVE] Đã trả về trực tiếp ${rerankedDocs.length} tài liệu (Bỏ qua Rerank).`);
    return rerankedDocs;
  } catch (error) {
    console.error("[RETRIEVE] Lỗi trong quá trình retrieve:", error);
    return [];
  }
}

import { ai, db, ENV } from "../config/index.js";
import { RetrievedDoc } from "../types/index.js";

// ============================================================================
// Cấu hình Vector Search
// ============================================================================
const EMBEDDING_MODEL = ENV.EMBEDDING_MODEL || "gemini-embedding-001";
const TOP_K_RETRIEVAL = 8;    // Số docs lấy từ pgvector
const TOP_N_RERANK = 8;       // Số docs sau rerank / return

// ============================================================================
// Tạo embedding cho query bằng Gemini
// ============================================================================
export async function embedQuery(query: string): Promise<number[]> {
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
export async function vectorSearch(
  queryEmbedding: number[],
  topK: number
): Promise<Array<{ id: string; content: string; metadata: any; similarity: number }>> {
  if (!db) {
    throw new Error("Supabase chưa được khởi tạo.");
  }

  // Sử dụng RPC function match_documents (cosine similarity)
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
// Hàm chính: Retrieve + Format Docs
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

    // 3. Map kết quả trực tiếp từ pgvector về định dạng chuẩn
    const rerankedDocs: RetrievedDoc[] = rawDocs.slice(0, TOP_N_RERANK).map((originalDoc) => {
      return {
        page_content: originalDoc.content,
        metadata: {
          doc_title: originalDoc.metadata?.doc_title || "Không rõ",
          hierarchy_path: originalDoc.metadata?.hierarchy_path || "Không rõ",
        },
      };
    });

    console.log(`[RETRIEVE] Đã trả về trực tiếp ${rerankedDocs.length} tài liệu.`);
    return rerankedDocs;
  } catch (error: any) {
    console.error("[RETRIEVE] Lỗi trong quá trình retrieve:", error);
    const isRateLimit = error?.status === 429 || error?.message?.includes("429") || error?.message?.includes("RESOURCE_EXHAUSTED") || error?.message?.includes("Quota exceeded");
    if (isRateLimit) {
      throw error;
    }
    return [];
  }
}

import dotenv from "dotenv";
dotenv.config();

export const ENV = {
  PORT: Number(process.env.PORT) || 3000,
  NODE_ENV: process.env.NODE_ENV || "development",

  // API Keys & Credentials
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || "",
  SUPABASE_URL: process.env.SUPABASE_URL || "",
  SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY || "",

  // Model Configurations
  SUPERVISOR_LLM: process.env.SUPERVISOR_LLM || "gemini-3.1-flash-lite",
  GRADER_LLM: process.env.GRADER_LLM || "gemini-3.1-flash-lite",
  SEARCH_GROUNDING_LLM: process.env.SEARCH_GROUNDING_LLM || "gemini-3.1-flash-lite",
  RAG_LLM: process.env.RAG_LLM || "gemini-3.1-flash-lite",
  SURVEY_LLM: process.env.SURVEY_LLM || "gemini-3.1-flash-lite",
  CONFLICT_LLM: process.env.CONFLICT_LLM || "gemini-3.1-flash-lite",
  ADVISOR_LLM: process.env.ADVISOR_LLM || "gemini-3.1-flash-lite",
  REPORT_GENERATOR_LLM: process.env.REPORT_GENERATOR_LLM || "gemini-3.1-flash-lite",
  EMBEDDING_MODEL: process.env.EMBEDDING_MODEL || "gemini-embedding-001",
};

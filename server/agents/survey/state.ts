import { Annotation } from "@langchain/langgraph";

export const GraphState = Annotation.Root({
  // Legacy fields for backward compatibility
  session: Annotation<any>(),
  message: Annotation<string>(),
  reply: Annotation<string>(),
  extracted_slots: Annotation<any[]>({
    reducer: (a, b) => b ?? a,
    default: () => []
  }),
  detected_industry_id: Annotation<number | null>({
    reducer: (a, b) => b ?? a,
    default: () => null
  }),
  solutions_detected: Annotation<string[]>({
    reducer: (a, b) => b ?? a,
    default: () => []
  }),
  cross_validation_question: Annotation<string | null>({
    reducer: (a, b) => b ?? a,
    default: () => null
  }),
  conflict_items: Annotation<any[]>({
    reducer: (a, b) => b ?? a,
    default: () => []
  }),

  // Graph state fields
  question: Annotation<string>(),
  docs: Annotation<any[]>({
    reducer: (a, b) => b ?? a,
    default: () => []
  }),
  grade: Annotation<string>({
    reducer: (a, b) => b ?? a,
    default: () => ""
  }),
  answer: Annotation<string>({
    reducer: (a, b) => b ?? a,
    default: () => ""
  }),
  source: Annotation<string>({
    reducer: (a, b) => b ?? a,
    default: () => ""
  }),
  survey_responses: Annotation<Record<string, string>>({
    reducer: (a, b) => ({ ...a, ...b }),
    default: () => ({})
  }),
  next_question_id: Annotation<string>({
    reducer: (a, b) => b ?? a,
    default: () => ""
  }),
  suggested_options: Annotation<string[]>({
    reducer: (a, b) => b ?? a,
    default: () => []
  }),
  intent: Annotation<string>({
    reducer: (a, b) => b ?? a,
    default: () => ""
  }),
  context: Annotation<string>({
    reducer: (a, b) => b ?? a,
    default: () => ""
  }),
});

export type GraphStateT = typeof GraphState.State;

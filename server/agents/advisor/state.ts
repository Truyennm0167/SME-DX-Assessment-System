import { Annotation } from "@langchain/langgraph";

export const AdvisorGraphState = Annotation.Root({
  session: Annotation<any>(),
  message: Annotation<string>(),
  reply: Annotation<string>({
    reducer: (a, b) => b ?? a,
    default: () => ""
  }),
  advisor_report: Annotation<string>({
    reducer: (a, b) => b ?? a,
    default: () => ""
  }),
  docs: Annotation<any[]>({
    reducer: (a, b) => b ?? a,
    default: () => []
  }),
  intent: Annotation<string>({
    reducer: (a, b) => b ?? a,
    default: () => ""
  }),
  grade: Annotation<string>({
    reducer: (a, b) => b ?? a,
    default: () => ""
  }),
  source: Annotation<string>({
    reducer: (a, b) => b ?? a,
    default: () => ""
  }),
});

export type AdvisorGraphStateT = typeof AdvisorGraphState.State;

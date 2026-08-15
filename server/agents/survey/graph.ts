import { StateGraph, START, END } from "@langchain/langgraph";
import { GraphState } from "./state.js";
import { supervisorNode } from "./nodes/supervisor.node.js";
import { graderNode } from "./nodes/grader.node.js";
import { ragNode } from "./nodes/rag.node.js";
import { searchGroundingNode } from "./nodes/search.node.js";
import { surveyNode } from "./nodes/survey.node.js";

// Xây dựng sơ đồ điều phối với StateGraph và định tuyến dựa trên Intent
const workflow = new StateGraph(GraphState)
  .addNode("Supervisor", supervisorNode)
  .addNode("Grader", graderNode)
  .addNode("RAG", ragNode)
  .addNode("SearchGrounding", searchGroundingNode)
  .addNode("Survey", surveyNode)
  .addEdge(START, "Supervisor")
  .addConditionalEdges(
    "Supervisor",
    (state) => {
      return state.intent === "RAG_SEARCH" ? "Grader" : "Survey";
    }
  )
  .addConditionalEdges(
    "Grader",
    (state) => {
      return state.grade === "YES" ? "RAG" : "SearchGrounding";
    }
  )
  .addEdge("RAG", END)
  .addEdge("SearchGrounding", END)
  .addEdge("Survey", END);

// Biên dịch đồ thị khảo sát
export const agentGraph = workflow.compile();

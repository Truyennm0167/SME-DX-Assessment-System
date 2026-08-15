import { StateGraph, START, END } from "@langchain/langgraph";
import { AdvisorGraphState } from "./state.js";
import { advisorSupervisorNode } from "./nodes/supervisor.node.js";
import { advisorChatNode } from "./nodes/chat.node.js";
import { advisorRagNode } from "./nodes/rag.node.js";

// Xây dựng và biên dịch Advisor Graph
const advisorWorkflow = new StateGraph(AdvisorGraphState)
  .addNode("AdvisorSupervisor", advisorSupervisorNode)
  .addNode("RAG", advisorRagNode)
  .addNode("AdvisorChat", advisorChatNode)
  .addEdge(START, "AdvisorSupervisor")
  .addConditionalEdges(
    "AdvisorSupervisor",
    (state) => {
      return state.intent === "RAG" ? "RAG" : "AdvisorChat";
    }
  )
  .addEdge("RAG", END)
  .addEdge("AdvisorChat", END);

export const advisorGraph = advisorWorkflow.compile();

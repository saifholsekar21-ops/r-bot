import type { AgentDefinition } from "../../shared/agents";

export type RuntimeMessage = { role: "system" | "user" | "assistant"; content: string };
export type RuntimeRequest = { messages: RuntimeMessage[]; temperature?: number; maxTokens?: number; signal?: AbortSignal };
export type RuntimeResponse = { content: string; model: string; durationMs: number };
export interface ModelRuntime {
  readonly id: string;
  generate(request: RuntimeRequest): Promise<RuntimeResponse>;
}
export type RunEvent = {
  id: string;
  taskId: string;
  type: "task.started" | "plan.created" | "agent.started" | "agent.completed" | "agent.failed" | "task.completed" | "task.failed";
  at: string;
  agentId?: string;
  message: string;
};
export type AgentResult = { agent: AgentDefinition; status: "completed" | "failed"; output: string; durationMs: number; error?: string };
export type TaskResult = { id: string; input: string; status: "completed" | "failed"; plan: Array<{ agentId: string; objective: string }>; results: AgentResult[]; summary: string; createdAt: string; completedAt: string };
export type RuntimeConfig = { baseUrl: string; model: string; apiKey?: string };

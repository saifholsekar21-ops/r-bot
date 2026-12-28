import { randomUUID } from "node:crypto";
import { agentCatalog } from "../../shared/agents";
import type { AgentDefinition } from "../../shared/agents";
import type { AgentResult, ModelRuntime, RunEvent, TaskResult } from "./types";

type PlannedAgent = { agentId: string; objective: string };
type EventListener = (event: RunEvent) => void;

function parsePlan(content: string): PlannedAgent[] {
  const candidate = content.match(/\[[\s\S]*\]/)?.[0];
  if (!candidate) throw new Error("Rex could not produce a valid delegation plan.");
  const parsed = JSON.parse(candidate) as unknown;
  if (!Array.isArray(parsed)) throw new Error("Rex plan must be a JSON array.");
  const allowed = new Set(agentCatalog.filter(agent => agent.id !== "boss").map(agent => agent.id));
  const unique = new Map<string, PlannedAgent>();
  for (const item of parsed) {
    if (!item || typeof item !== "object") continue;
    const entry = item as Record<string, unknown>;
    if (typeof entry.agentId !== "string" || !allowed.has(entry.agentId)) continue;
    if (typeof entry.objective !== "string" || !entry.objective.trim()) continue;
    unique.set(entry.agentId, { agentId: entry.agentId, objective: entry.objective.slice(0, 1800) });
  }
  const plan = [...unique.values()].slice(0, 6);
  if (!plan.length) throw new Error("Rex's plan did not select any valid specialist agents.");
  return plan;
}

export class RexOrchestrator {
  private listeners = new Set<EventListener>();
  constructor(private readonly runtime: ModelRuntime) {}

  subscribe(listener: EventListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit(event: Omit<RunEvent, "id" | "at">) {
    const full: RunEvent = { ...event, id: randomUUID(), at: new Date().toISOString() };
    for (const listener of this.listeners) listener(full);
  }

  async run(input: string): Promise<TaskResult> {
    const cleanInput = input.trim();
    if (!cleanInput) throw new Error("Enter a task before starting Rex.");
    if (cleanInput.length > 12000) throw new Error("Task is too long (maximum 12,000 characters).");
    const id = randomUUID();
    const createdAt = new Date().toISOString();
    this.emit({ taskId: id, type: "task.started", message: "Rex received a new task." });
    try {
      const rex = agentCatalog[0];
      const planning = await this.runtime.generate({
        messages: [
          { role: "system", content: `You are ${rex.name}, the ${rex.role}. ${rex.instructions} Choose 1-6 specialist agents from this catalog: ${agentCatalog.filter(a => a.id !== "boss").map(a => `${a.id}: ${a.role}`).join("; ")}. Return ONLY a JSON array with objects shaped {"agentId":"id","objective":"specific bounded assignment"}. Do not select Rex. Do not invent agent IDs.` },
          { role: "user", content: cleanInput }
        ],
        temperature: 0.1,
        maxTokens: 900
      });
      const plan = parsePlan(planning.content);
      this.emit({ taskId: id, type: "plan.created", message: `Rex delegated work to ${plan.length} specialist agents.` });
      const results: AgentResult[] = [];
      for (let offset = 0; offset < plan.length; offset += 3) {
        const batch = plan.slice(offset, offset + 3);
        const batchResults = await Promise.all(batch.map(async assignment => {
          const agent = agentCatalog.find(item => item.id === assignment.agentId) as AgentDefinition;
          this.emit({ taskId: id, type: "agent.started", agentId: agent.id, message: `${agent.name} started: ${assignment.objective}` });
          const started = Date.now();
          try {
            const response = await this.runtime.generate({
              messages: [
                { role: "system", content: `You are ${agent.name}, specialist in ${agent.role}. ${agent.instructions} You are one member of R Bot's team. Work only on the assigned objective. Be precise, state assumptions, and never claim to have edited files or executed tools.` },
                { role: "user", content: `Overall request:\n${cleanInput}\n\nYour assignment:\n${assignment.objective}\n\nProvide your findings and concrete deliverable.` }
              ],
              temperature: 0.2,
              maxTokens: 1400
            });
            this.emit({ taskId: id, type: "agent.completed", agentId: agent.id, message: `${agent.name} completed its assignment.` });
            return { agent, status: "completed" as const, output: response.content, durationMs: Date.now() - started };
          } catch (error) {
            const message = error instanceof Error ? error.message : "Unknown runtime error";
            this.emit({ taskId: id, type: "agent.failed", agentId: agent.id, message: `${agent.name} failed: ${message}` });
            return { agent, status: "failed" as const, output: "", error: message, durationMs: Date.now() - started };
          }
        }));
        results.push(...batchResults);
      }
      const completed = results.filter(result => result.status === "completed");
      if (!completed.length) throw new Error("All delegated agents failed to return results.");
      const synthesis = await this.runtime.generate({
        messages: [
          { role: "system", content: "You are Rex, chief orchestrator of R Bot. Synthesize specialist outputs into one actionable response. Separate confirmed findings, assumptions, and next steps. Do not claim tools were run or files changed." },
          { role: "user", content: `Original task:\n${cleanInput}\n\nSpecialist outputs:\n${completed.map(result => `## ${result.agent.name} — ${result.agent.role}\n${result.output}`).join("\n\n")}` }
        ],
        temperature: 0.2,
        maxTokens: 1800
      });
      this.emit({ taskId: id, type: "task.completed", message: "Rex synthesized the team results." });
      return { id, input: cleanInput, status: "completed", plan, results, summary: synthesis.content, createdAt, completedAt: new Date().toISOString() };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown orchestration error";
      this.emit({ taskId: id, type: "task.failed", message });
      throw new Error(message);
    }
  }
}

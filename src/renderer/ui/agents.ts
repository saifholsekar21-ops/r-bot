import { agentCatalog } from "../../shared/agents";

export type AgentStatus = "working" | "idle" | "review" | "blocked";
export type Agent = { id: string; name: string; role: string; initials: string; status: AgentStatus; color: string };
const colors = ["#9b8cff", "#61b7ff", "#ff9d70", "#5ed6b0", "#b59cff", "#ff80b5", "#e6ad63", "#63c9d9", "#9acb79", "#d99bff", "#ff7777", "#83a8ff", "#6fd3a2", "#f2c66d", "#7ac8f5", "#b4a0ff", "#f39aaf", "#7bc9c1", "#e7a4e9", "#f2a76e", "#72a9e8", "#7bd8a8", "#9e9aff", "#d9b76f"];
export const agents: Agent[] = agentCatalog.map((agent, index) => ({
  ...agent,
  initials: agent.name.slice(0, 2).toUpperCase(),
  status: "idle",
  color: colors[index]
}));

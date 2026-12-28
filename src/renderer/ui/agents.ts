export type AgentStatus = "working" | "idle" | "review" | "blocked";
export type Agent = { id: string; name: string; role: string; initials: string; status: AgentStatus; color: string };
export const agents: Agent[] = [
{ id:"boss",name:"Rex",role:"Chief orchestrator",initials:"RX",status:"working",color:"#9b8cff" },
{ id:"architect",name:"Atlas",role:"System architecture",initials:"AT",status:"review",color:"#61b7ff" },
{ id:"planner",name:"Nova",role:"Project planning",initials:"NV",status:"idle",color:"#ff9d70" },
{ id:"researcher",name:"Sage",role:"Technical research",initials:"SG",status:"working",color:"#5ed6b0" },
{ id:"writer",name:"Cipher",role:"Code generation",initials:"CY",status:"idle",color:"#b59cff" },
{ id:"frontend",name:"Pixel",role:"Frontend engineering",initials:"PX",status:"working",color:"#ff80b5" },
{ id:"backend",name:"Forge",role:"Backend engineering",initials:"FG",status:"idle",color:"#e6ad63" },
{ id:"fullstack",name:"Vector",role:"Full-stack integration",initials:"VX",status:"idle",color:"#63c9d9" },
{ id:"editor",name:"Patch",role:"Code editing",initials:"PH",status:"idle",color:"#9acb79" },
{ id:"debugger",name:"Sherlock",role:"Debugging",initials:"SH",status:"review",color:"#d99bff" },
{ id:"security",name:"Sentinel",role:"Application security",initials:"ST",status:"idle",color:"#ff7777" },
{ id:"reviewer",name:"Prism",role:"Code review",initials:"PR",status:"idle",color:"#83a8ff" },
{ id:"qa",name:"Testor",role:"Quality assurance",initials:"TQ",status:"working",color:"#6fd3a2" },
{ id:"guardian",name:"Guardian",role:"Secrets and permissions",initials:"GD",status:"idle",color:"#f2c66d" },
{ id:"devops",name:"Release",role:"Deployment",initials:"RL",status:"idle",color:"#7ac8f5" },
{ id:"documentation",name:"Docsy",role:"Documentation",initials:"DC",status:"idle",color:"#b4a0ff" },
{ id:"humanizer",name:"Refine",role:"Code readability",initials:"RF",status:"idle",color:"#f39aaf" },
{ id:"monitor",name:"Monitor",role:"Reliability and performance",initials:"MN",status:"idle",color:"#7bc9c1" },
{ id:"designer",name:"Aura",role:"UX/UI design",initials:"AU",status:"review",color:"#e7a4e9" },
{ id:"visual",name:"Canvas",role:"Visual design",initials:"CV",status:"idle",color:"#f2a76e" },
{ id:"database",name:"Data",role:"Database engineering",initials:"DT",status:"idle",color:"#72a9e8" },
{ id:"integration",name:"Flow",role:"API integrations",initials:"FW",status:"idle",color:"#7bd8a8" },
{ id:"ai-engineer",name:"Brain",role:"AI engineering",initials:"BR",status:"working",color:"#9e9aff" },
{ id:"analyst",name:"Scout",role:"Requirements analysis",initials:"SC",status:"idle",color:"#d9b76f" }
];
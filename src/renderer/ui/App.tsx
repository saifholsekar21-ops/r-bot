import { For, Show, createMemo, createSignal, onCleanup, onMount } from "solid-js";
import { agents, type Agent } from "./agents";
import type { RunEvent, TaskResult } from "../../main/engine/types";
import type { RustCoreHealth } from "../../main/engine/rust-core-client";

declare global {
  interface Window {
    rbot: {
      version: string;
      platform: string;
      runTask: (input: string) => Promise<TaskResult>;
      getCoreStatus: () => Promise<RustCoreHealth>;
      onTaskEvent: (callback: (event: RunEvent) => void) => () => void;
    };
  }
}

function App() {
  const [selected,setSelected]=createSignal<Agent>(agents[0]);
  const [query,setQuery]=createSignal("");
  const [task,setTask]=createSignal("");
  const [running,setRunning]=createSignal(false);
  const [error,setError]=createSignal("");
  const [events,setEvents]=createSignal<RunEvent[]>([]);
  const [result,setResult]=createSignal<TaskResult>();
  const [coreStatus,setCoreStatus]=createSignal<RustCoreHealth>();
  const filtered=createMemo(()=>agents.filter(a=>`${a.name} ${a.role}`.toLowerCase().includes(query().toLowerCase())));
  onMount(() => {
    const unsubscribe = window.rbot.onTaskEvent(event => setEvents(items => [...items.slice(-39), event]));
    void window.rbot.getCoreStatus().then(setCoreStatus).catch(() => setCoreStatus({
      available: false, status: "unavailable", reason: "Could not query the Rust core."
    }));
    onCleanup(unsubscribe);
  });
  const submit = async () => {
    if (!task().trim() || running()) return;
    setRunning(true); setError(""); setResult(undefined); setEvents([]);
    try { setResult(await window.rbot.runTask(task())); setTask(""); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Rex could not complete this task."); }
    finally { setRunning(false); }
  };
  const statusLabel = (status: string) => status.replaceAll(".", " ").replaceAll("_", " ");
  return <div class="app">
    <aside class="sidebar">
      <div class="brand"><div class="logo">R</div><div><b>R Bot</b><small>AGENT WORKSPACE</small></div></div>
      <div class="workspace">◈ &nbsp; Personal workspace <span>⌄</span></div>
      <label>WORKSPACE</label>
      <nav><a class="active">⌂ &nbsp; Overview</a><a>♧ &nbsp; Agent team</a><a>▤ &nbsp; Tasks</a><a>◷ &nbsp; Activity</a><a>▣ &nbsp; Workspaces</a></nav>
      <div class="bottom"><label>SYSTEM</label><a>⚙ &nbsp; Settings</a><div class="user"><div>S</div><span><b>Your workspace</b><small>Local session</small></span></div></div>
    </aside>
    <main>
      <header><span>Workspace　/　<b>Overview</b></span><span class="online">● &nbsp; Local runtime　　?　　S</span></header>
      <section class="content">
        <div class="hero"><div><small>REX ORCHESTRATION</small><h1>Your team, at work.</h1><p>Rex plans the work, delegates to specialists and combines their results.</p></div><button class="primary" onClick={()=>document.getElementById("task")?.focus()}>＋ New task</button></div>
        <div class="stats">
          <div><small>AVAILABLE AGENTS</small><strong>24 <em>/ 24</em></strong><p>● Specialist profiles loaded</p></div>
          <div><small>ACTIVE RUN</small><strong>{running() ? "1" : "0"} <em>tasks</em></strong><p>{running() ? "Rex is coordinating work" : "No active task"}</p></div>
          <div><small>TEAM EVENTS</small><strong>{events().length} <em>events</em></strong><p>Live execution updates</p></div>
          <div><small>RUST CORE</small><strong class="runtime-value">{coreStatus()?.available ? "Online" : "Optional"}</strong><p>{coreStatus()?.available ? `v${coreStatus()?.version} · Rust sidecar connected` : "Sidecar not configured"}</p></div>
        </div>
        <div class="composer"><div class="spark">✦</div><div class="composebody"><b>What should your team work on?</b><p>Rex will create a delegation plan and run the selected specialist agents.</p><div class="inputrow"><input id="task" value={task()} onInput={e=>setTask(e.currentTarget.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey) void submit();}} placeholder="Describe a task for your agents..." disabled={running()}/><button disabled={!task().trim()||running()} onClick={()=>void submit()}>{running() ? "Running…" : "Run with Rex ↗"}</button></div><Show when={error()}><p class="error">{error()}</p></Show></div></div>
        <Show when={result()}>{value=><div class="result-panel"><div class="result-heading"><b>Rex's result</b><span>{value().results.filter(item=>item.status==="completed").length} / {value().results.length} agents completed</span></div><div class="result-body">{value().summary}</div><div class="result-agents"><For each={value().results}>{item=><span class={item.status}>{item.agent.name}: {item.status}</span>}</For></div></div>}</Show>
        <Show when={events().length>0}><div class="activity-panel"><div class="result-heading"><b>Live activity</b><span>{running() ? "In progress" : "Latest run"}</span></div><For each={events()}>{event=><div class="event-row"><span class="event-dot">●</span><span>{event.message}</span><small>{new Date(event.at).toLocaleTimeString()}</small></div>}</For></div></Show>
        <div class="sectionhead"><div><h2>Your agent team</h2><p>24 specialists · one coordinated team</p></div><input class="search" value={query()} onInput={e=>setQuery(e.currentTarget.value)} placeholder="⌕  Find an agent..."/></div>
        <div class="team"><div class="grid"><For each={filtered()}>{a=><button classList={{agent:true,chosen:selected().id===a.id}} onClick={()=>setSelected(a)}><div class="agenttop"><span class="avatar" style={{"--tone":a.color}}>{a.initials}</span><small class="idle">● ready</small></div><b>{a.name}</b><p>{a.role}</p></button>}</For></div>
          <aside class="profile"><small>AGENT PROFILE</small><div class="bigavatar" style={{"--tone":selected().color}}>{selected().initials}</div><h3>{selected().name}</h3><p>{selected().role}</p><span class="pill idle">● Ready for delegation</span><hr/><label>RESPONSIBILITIES</label><p class="description">{selected().name} specializes in {selected().role.toLowerCase()} and collaborates with Rex and the rest of the team.</p><label>EXECUTION</label><div class="session">● Shared model runtime · isolated role prompt</div></aside>
        </div>
        <footer>R BOT　·　LOCAL-FIRST AI WORKSPACE <span>Orchestration 0.3.0</span></footer>
      </section>
    </main>
  </div>;
}
export default App;

import { For, Show, createMemo, createSignal } from "solid-js";
import { agents, type Agent } from "./agents";

function App() {
  const [selected,setSelected]=createSignal<Agent>(agents[0]);
  const [query,setQuery]=createSignal("");
  const [task,setTask]=createSignal("");
  const filtered=createMemo(()=>agents.filter(a=>`${a.name} ${a.role}`.toLowerCase().includes(query().toLowerCase())));
  const count=(status:string)=>agents.filter(a=>a.status===status).length;
  return <div class="app">
    <aside class="sidebar">
      <div class="brand"><div class="logo">R</div><div><b>R Bot</b><small>AGENT WORKSPACE</small></div></div>
      <div class="workspace">◈ &nbsp; Personal workspace <span>⌄</span></div>
      <label>WORKSPACE</label>
      <nav><a class="active">⌂ &nbsp; Overview</a><a>♧ &nbsp; Agent team</a><a>▤ &nbsp; Tasks <i>3</i></a><a>◷ &nbsp; Activity</a><a>▣ &nbsp; Workspaces</a></nav>
      <div class="bottom"><label>SYSTEM</label><a>⚙ &nbsp; Settings</a><div class="user"><div>S</div><span><b>Your workspace</b><small>Local session</small></span></div></div>
    </aside>
    <main>
      <header><span>Workspace　/　<b>Overview</b></span><span class="online">● &nbsp; Local environment　　?　　S</span></header>
      <section class="content">
        <div class="hero"><div><small>MONDAY, DECEMBER 28</small><h1>Your team, at work.</h1><p>Coordinate your AI agents and keep every project moving.</p></div><button class="primary" onClick={()=>document.getElementById("task")?.focus()}>＋ New task</button></div>
        <div class="stats">
          <div><small>AGENTS ONLINE</small><strong>24 <em>/ 24</em></strong><p>● All agents ready</p></div>
          <div><small>WORKING NOW</small><strong>{count("working")} <em>agents</em></strong><p>Across active tasks</p></div>
          <div><small>NEEDS REVIEW</small><strong>{count("review")} <em>items</em></strong><p>Waiting for approval</p></div>
          <div><small>COMPLETED TODAY</small><strong>12 <em>tasks</em></strong><p>Sample dashboard data</p></div>
        </div>
        <div class="composer"><div class="spark">✦</div><div class="composebody"><b>What should your team work on?</b><p>Rex will break down your request and delegate it to the right agents.</p><div class="inputrow"><input id="task" value={task()} onInput={e=>setTask(e.currentTarget.value)} placeholder="Describe a task for your agents..."/><button disabled={!task().trim()} onClick={()=>setTask("")}>Create task ↗</button></div></div></div>
        <div class="sectionhead"><div><h2>Your agent team</h2><p>24 specialists · one coordinated team</p></div><input class="search" value={query()} onInput={e=>setQuery(e.currentTarget.value)} placeholder="⌕  Find an agent..."/></div>
        <div class="team"><div class="grid"><For each={filtered()}>{a=><button classList={{agent:true,chosen:selected().id===a.id}} onClick={()=>setSelected(a)}><div class="agenttop"><span class="avatar" style={{"--tone":a.color}}>{a.initials}</span><small class={a.status}>● {a.status}</small></div><b>{a.name}</b><p>{a.role}</p></button>}</For></div>
          <aside class="profile"><small>AGENT PROFILE</small><div class="bigavatar" style={{"--tone":selected().color}}>{selected().initials}</div><h3>{selected().name}</h3><p>{selected().role}</p><span class={`pill ${selected().status}`}>● {selected().status}</span><hr/><label>RESPONSIBILITIES</label><p class="description">{selected().name} specializes in {selected().role.toLowerCase()} and collaborates with Rex and the rest of the team.</p><label>CURRENT SESSION</label><div class="session">● No active session connected</div><button class="disabled" disabled>Open agent workspace</button></aside>
        </div>
        <footer>R BOT　·　LOCAL-FIRST AI WORKSPACE <span>Prototype 0.1.0</span></footer>
      </section>
    </main>
  </div>;
}
export default App;
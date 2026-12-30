"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import PdfResearchReader from "@/app/components/PdfResearchReader";
import PaperWritingStudio from "@/app/components/PaperWritingStudio";
import {
  Activity, BookOpen, Bookmark, CheckSquare, ChevronRight, Compass, ExternalLink, FileText,
  FolderKanban, GraduationCap, Library, LogOut, Menu, MessageCircle, Moon,
  Plus, Search, Send, Settings, Sparkles, Sun, StickyNote, Target, Trash2,
  Users, X
} from "lucide-react";

type Section = "Dashboard" | "Explore Research" | "My Library" | "Projects" | "Paper Writing Studio" | "Notes Studio" | "Daily Log" | "Tasks" | "Dictionary" | "Nori AI" | "PDF Research Reader" | "Collaborations" | "Settings";
type Project = {id:string;title:string;description:string|null;discipline:string|null;visibility:string};
type Note = {id:string;title:string;content:string;tags:string[];pinned:boolean;project_id:string|null};
type Task = {id:string;title:string;description:string|null;completed:boolean;due_at:string|null};
type Paper = {id:string;title:string;content:unknown;discipline:string|null;template:string|null;project_id:string|null};

const nav: {name:Section;icon:typeof Activity}[] = [
  {name:"Dashboard",icon:Activity},{name:"Explore Research",icon:Compass},{name:"My Library",icon:Library},
  {name:"Projects",icon:FolderKanban},{name:"Paper Writing Studio",icon:FileText},{name:"Notes Studio",icon:StickyNote},
  {name:"Daily Log",icon:BookOpen},{name:"Tasks",icon:CheckSquare},{name:"Dictionary",icon:GraduationCap},
  {name:"Nori AI",icon:MessageCircle},{name:"PDF Research Reader",icon:FileText},{name:"Collaborations",icon:Users},{name:"Settings",icon:Settings}
];

export default function Home() {
  const [section,setSection]=useState<Section>("Dashboard");
  const [session,setSession]=useState<any>(null);
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [username,setUsername]=useState("");
  const [authMode,setAuthMode]=useState<"in"|"up">("in");
  const [busy,setBusy]=useState(false);
  const [dark,setDark]=useState(false);
  useEffect(()=>{const saved=window.localStorage.getItem("research-hub-theme");setDark(saved==="dark");},[]);
  function toggleTheme(){setDark(current=>{const next=!current;window.localStorage.setItem("research-hub-theme",next?"dark":"light");return next;});}
  const [projects,setProjects]=useState<Project[]>([]);
  const [selectedProjectId,setSelectedProjectId]=useState("");
  const [notes,setNotes]=useState<Note[]>([]);
  const [tasks,setTasks]=useState<Task[]>([]);
  const [papers,setPapers]=useState<Paper[]>([]);
  const [activePaper,setActivePaper]=useState<Paper|null>(null);
  const [openPaperTemplate,setOpenPaperTemplate]=useState(false);
  const [notice,setNotice]=useState("");
  const [projectTitle,setProjectTitle]=useState("");
  const [discipline,setDiscipline]=useState("Theoretical Physics");
  const [noteTitle,setNoteTitle]=useState("");
  const [noteContent,setNoteContent]=useState("");
  const [taskTitle,setTaskTitle]=useState("");
  const [query,setQuery]=useState("");
  const [results,setResults]=useState<any[]>([]);
  const [wikiResults,setWikiResults]=useState<any[]>([]);
  const [chatInput,setChatInput]=useState("");
  const [chat,setChat]=useState<{role:string;content:string}[]>([{role:"assistant",content:"Hi! I'm Nori, your research companion. What are you curious about today?"}]);
  const [logText,setLogText]=useState("");
  const [term,setTerm]=useState("");
  const [definition,setDefinition]=useState("");
  const [glossary,setGlossary]=useState<any[]>([]);
  const [savedSources,setSavedSources]=useState<any[]>([]);
  const [mobileOpen,setMobileOpen]=useState(false);
  const [miniOpen,setMiniOpen]=useState(false);
  const [quickNotesOpen,setQuickNotesOpen]=useState(false);
  const [readingNoteTitle,setReadingNoteTitle]=useState("Reading note");
  const [readingNoteText,setReadingNoteText]=useState("");
  const [noriBusy,setNoriBusy]=useState(false);
  const [collabProject,setCollabProject]=useState("");
  const [collabUsername,setCollabUsername]=useState("");
  const [collabRole,setCollabRole]=useState("viewer");
  const [collaborators,setCollaborators]=useState<any[]>([]);

  useEffect(()=>{
    if(!supabase) return;
    supabase.auth.getSession().then(({data})=>setSession(data.session));
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,s)=>setSession(s));
    return ()=>subscription.unsubscribe();
  },[]);
  useEffect(()=>{
    if(session?.user) loadAll();
    else {setProjects([]);setSelectedProjectId("");setNotes([]);setTasks([]);setPapers([]);setGlossary([]);}
  },[session?.user?.id]);
  async function loadAll(){
    if(!supabase||!session?.user) return;
    const uid=session.user.id;
    const [p,n,t,d,g,s]=await Promise.all([
      supabase.from("projects").select("id,title,description,discipline,visibility").order("updated_at",{ascending:false}),
      supabase.from("notes").select("id,title,content,tags,pinned,project_id").eq("owner_id",uid).order("pinned",{ascending:false}).order("updated_at",{ascending:false}),
      supabase.from("tasks").select("id,title,description,completed,due_at").eq("owner_id",uid).order("created_at",{ascending:false}),
      supabase.from("documents").select("id,title,content,discipline,template,project_id").eq("owner_id",uid).order("updated_at",{ascending:false}),
      supabase.from("glossary_terms").select("*").eq("owner_id",uid).order("created_at",{ascending:false}),
      supabase.from("sources").select("id,title,authors,publication,doi,url,abstract,source_type,created_at,project_id").eq("owner_id",uid).order("created_at",{ascending:false})
    ]);
    if(p.data){setProjects(p.data as Project[]);if(!selectedProjectId&&p.data.length)setSelectedProjectId(p.data[0].id);}if(n.data)setNotes(n.data as Note[]);if(t.data)setTasks(t.data as Task[]);if(d.data){setPapers(d.data as Paper[]);if(!activePaper&&d.data.length)setActivePaper(d.data[0] as Paper);}if(g.data)setGlossary(g.data);if(s.data)setSavedSources(s.data);
  }
  async function authenticate(){
    if(!supabase){setNotice("Add the Supabase URL and publishable key to the Vercel environment variables.");return;}
    if(authMode==="up"&&!/^[a-zA-Z0-9_]{3,24}$/.test(username.trim())){setNotice("Choose a username with 3–24 characters: letters, numbers or underscores.");return;}
    setBusy(true);setNotice("");
    const r=authMode==="in"
      ?await supabase.auth.signInWithPassword({email,password})
      :await supabase.auth.signUp({email,password,options:{data:{username:username.trim()}}});
    setBusy(false);
    setNotice(r.error?.message||(authMode==="up"?(r.data.session?"Account created. You're signed in.":"Account created. You can now sign in."):"Signed in."));
  }
  async function signOut(){await supabase?.auth.signOut();setSession(null);}
  async function createProject(){
    if(!supabase||!session?.user||!projectTitle.trim())return;
    const {data,error}=await supabase.from("projects").insert({owner_id:session.user.id,title:projectTitle.trim(),discipline,visibility:"private"}).select("id").single();
    if(error)setNotice(error.message);else{setProjectTitle("");if(data)setSelectedProjectId(data.id);setNotice("Project created. This is now your active research space.");loadAll();}
  }
  async function createNote(){
    if(!supabase||!session?.user||!noteTitle.trim())return;
    if(!selectedProjectId){setNotice("Create or select a project before saving notes.");setSection("Projects");return;}
    const {error}=await supabase.from("notes").insert({owner_id:session.user.id,project_id:selectedProjectId,title:noteTitle.trim(),content:noteContent,tags:[],pinned:false});
    if(error)setNotice(error.message);else{setNoteTitle("");setNoteContent("");setNotice("Note saved.");loadAll();}
  }
  async function createTask(){
    if(!supabase||!session?.user||!taskTitle.trim())return;
    const {error}=await supabase.from("tasks").insert({owner_id:session.user.id,title:taskTitle.trim()});
    if(error)setNotice(error.message);else{setTaskTitle("");loadAll();}
  }
  async function toggleTask(t:Task){await supabase?.from("tasks").update({completed:!t.completed}).eq("id",t.id);loadAll();}
  async function removeNote(n:Note){await supabase?.from("notes").delete().eq("id",n.id);loadAll();}
  async function savePaper(){
    if(!supabase||!session?.user||!activePaper)return;
    if(!selectedProjectId){setNotice("Create or select a project before saving papers.");setSection("Projects");return;}
    const {error}=await supabase.from("documents").update({content:activePaper.content,title:activePaper.title,project_id:selectedProjectId}).eq("id",activePaper.id);
    setNotice(error?.message||"Paper saved.");loadAll();
  }
  function newPaper(){setSection("Paper Writing Studio");setOpenPaperTemplate(true);}
  async function createPaperFromTemplate(format:string,citation:string){
    if(!supabase||!session?.user)return;
    if(!selectedProjectId){setNotice("Create a project first, then start a paper inside its library.");setSection("Projects");return;}
    const structures:Record<string,string[]>={
      "Research Article (IMRaD)":["Abstract","Introduction","Research Question & Objectives","Methodology","Results","Discussion","Conclusion","References"],
      "Theoretical / Conceptual Paper":["Abstract","Introduction","Background & Key Concepts","Theoretical Framework","Argument / Analysis","Implications","Limitations","Conclusion","References"],
      "Literature Review":["Abstract","Introduction & Scope","Search Strategy","Thematic Review","Critical Synthesis","Research Gaps","Future Directions","Conclusion","References"],
      "Experimental / Lab Report":["Title","Abstract","Introduction","Hypothesis","Materials & Methods","Results","Discussion","Sources of Error & Limitations","Conclusion","References"],
      "Case Study / Field Study":["Abstract","Context & Background","Research Questions","Methods & Data Collection","Observations / Findings","Analysis","Limitations","Conclusion","References"],
      "Humanities / Argumentative Essay":["Introduction & Thesis","Context","Main Argument","Evidence & Analysis","Counterarguments","Discussion","Conclusion","Works Cited"]
    };
    const html=(structures[format]||structures["Research Article (IMRaD)"]).map(heading=>"<h2>"+heading+"</h2><p></p>").join("");
    const title=format+" — untitled";
    const {data,error}=await supabase.from("documents").insert({owner_id:session.user.id,project_id:selectedProjectId,title,content:{html},discipline,template:format+" | "+citation}).select("id,title,content,discipline,template,project_id").single();
    if(error)setNotice(error.message);else if(data){setPapers([data as Paper,...papers]);setActivePaper(data as Paper);setOpenPaperTemplate(false);setNotice("Your paper workspace is ready.");}
  }
  async function saveReadingNote(){
    if(!supabase||!session?.user||!readingNoteText.trim())return;
    if(!selectedProjectId){setNotice("Create or select a project before saving reading notes.");setSection("Projects");return;}
    const {error}=await supabase.from("notes").insert({owner_id:session.user.id,project_id:selectedProjectId,title:readingNoteTitle.trim()||"Reading note",content:readingNoteText,tags:["reading-note"],pinned:false});
    if(error)setNotice(error.message);else{setReadingNoteText("");setReadingNoteTitle("Reading note");setQuickNotesOpen(false);setNotice("Reading note saved to Notes Studio.");loadAll();}
  }
  async function saveSource(r:any){
    if(!supabase||!session?.user)return;
    if(!selectedProjectId){setNotice("Create or select a project before saving research.");setSection("Projects");return;}
    const authors=(r.authorships||[]).map((a:any)=>a.author?.display_name).filter(Boolean).slice(0,30);
    const {error}=await supabase.from("sources").insert({owner_id:session.user.id,project_id:selectedProjectId,title:r.title||"Untitled source",authors,publication:r.primary_location?.source?.display_name||null,doi:r.doi||null,url:r.doi||r.id,abstract:null,source_type:"article",metadata:{openalex_id:r.id,publication_year:r.publication_year}});
    if(error)setNotice(error.message);else{setNotice("Saved to My Library.");loadAll();}
  }
  async function searchResearch(){
    if(!query.trim())return;setBusy(true);setNotice("");
    try{
      const encoded=encodeURIComponent(query.trim());
      const [academicResponse,wikiResponse]=await Promise.all([
        fetch("https://api.openalex.org/works?search="+encoded+"&per-page=8&select=id,doi,title,publication_year,authorships,primary_location,biblio"),
        fetch("https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch="+encoded+"&gsrlimit=6&prop=extracts%7Cinfo&exintro=1&explaintext=1&inprop=url&format=json&origin=*")
      ]);
      if(!academicResponse.ok||!wikiResponse.ok)throw new Error("One of the research sources did not respond.");
      const [academicData,wikiData]=await Promise.all([academicResponse.json(),wikiResponse.json()]);
      setResults(academicData.results||[]);
      const pages=Object.values(wikiData.query?.pages||{}) as any[];
      setWikiResults(pages.map(page=>({
        id:String(page.pageid),title:page.title,abstract:page.extract||"Open the Wikipedia article to read the full entry.",
        url:page.fullurl||"https://en.wikipedia.org/wiki/"+encodeURIComponent(page.title.replace(/ /g,"_")),
        source_type:"wikipedia"
      })));
      if(!(academicData.results||[]).length&&!pages.length)setNotice("No matches found. Try a broader search phrase.");
    }catch(error){setNotice(error instanceof Error?error.message:"Research search is temporarily unavailable.");}
    finally{setBusy(false);}
  }
  async function saveWikipediaSource(item:any){
    if(!supabase||!session?.user)return;
    if(!selectedProjectId){setNotice("Create or select a project before saving research.");setSection("Projects");return;}
    const {error}=await supabase.from("sources").insert({
      owner_id:session.user.id,project_id:selectedProjectId,title:item.title,authors:[],publication:"Wikipedia",doi:null,url:item.url,
      abstract:item.abstract,source_type:"encyclopedia",
      metadata:{provider:"wikipedia",page_id:item.id,search_query:query}
    });
    setNotice(error?.message||"Wikipedia source saved to My Library.");
    if(!error)loadAll();
  }
  async function saveGoogleSearch(){
    if(!supabase||!session?.user||!query.trim())return;
    if(!selectedProjectId){setNotice("Create or select a project before saving research.");setSection("Projects");return;}
    const url="https://www.google.com/search?q="+encodeURIComponent(query.trim());
    const {error}=await supabase.from("sources").insert({
      owner_id:session.user.id,project_id:selectedProjectId,title:"Google search: "+query.trim(),authors:[],publication:"Google Search",doi:null,url,
      abstract:"Saved Google search link. Open it to view the latest web results in your browser.",
      source_type:"web_search",metadata:{provider:"google",query:query.trim()}
    });
    setNotice(error?.message||"Google search saved to My Library.");
    if(!error)loadAll();
  }
  async function askNori(promptOverride?:string){
    const prompt=(promptOverride??chatInput).trim();if(!prompt||noriBusy)return;
    setChatInput("");setNoriBusy(true);
    const next=[...chat,{role:"user",content:prompt}];setChat(next);
    try{
      const response=await fetch("/api/nori",{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+session.access_token},body:JSON.stringify({messages:next.map(m=>({role:m.role,content:m.content})),mode:"explain",discipline:activePaper?.discipline||discipline,context:activePaper?"Current paper: "+activePaper.title+". "+contentText(activePaper).slice(0,5000):"Research workspace"})});
      const payload=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(payload.error||payload.message||"Nori request failed ("+response.status+").");
      const answer=payload.text||payload.message;
      if(!answer)throw new Error("Nori returned an empty response. Please try again.");
      setChat([...next,{role:"assistant",content:answer}]);
    }catch(error){setChat([...next,{role:"assistant",content:error instanceof Error?"I couldn't reach the research engine just now: "+error.message:"I couldn't reach the research engine just now. Please try again."}]);}
    finally{setNoriBusy(false);}
  }
  async function saveLog(){
    if(!supabase||!session?.user||!logText.trim())return;
    const {error}=await supabase.from("daily_logs").insert({owner_id:session.user.id,title:"Research log",content:logText});
    setNotice(error?.message||"Today's log saved.");setLogText("");
  }
  async function inviteCollaborator(){
    if(!supabase||!session?.user||!collabProject||!collabUsername.trim())return;
    const {data:user,error:findError}=await supabase.from("profiles").select("id,username,display_name").eq("username",collabUsername.trim()).maybeSingle();
    if(findError||!user){setNotice(findError?.message||"No profile found with that username.");return;}
    if(user.id===session.user.id){setNotice("You already own this project.");return;}
    const {error}=await supabase.from("project_members").insert({project_id:collabProject,user_id:user.id,role:collabRole});
    setNotice(error?.message||"Collaborator added.");if(!error){setCollabUsername("");loadCollaborators(collabProject);}
  }
  async function loadCollaborators(id:string){
    if(!supabase)return;const {data,error}=await supabase.from("project_members").select("user_id,role,profiles(username,display_name)").eq("project_id",id);
    if(!error)setCollaborators(data||[]);
  }
  async function lookupTerm(){
    if(!term.trim())return;
    setBusy(true);setDefinition("");
    try{
      const response=await fetch("https://api.dictionaryapi.dev/api/v2/entries/en/"+encodeURIComponent(term.trim()));
      if(!response.ok)throw new Error("No dictionary entry found. Try checking the spelling.");
      const data=await response.json();const entry=data[0];
      const lines=(entry.meanings||[]).flatMap((meaning:any)=>(meaning.definitions||[]).slice(0,2).map((item:any)=>meaning.partOfSpeech+": "+item.definition+(item.example?" Example: "+item.example:"")));
      setDefinition([entry.phonetic||"",...lines].filter(Boolean).join("\n\n")||"No definition is available for this entry.");
    }catch(error){setDefinition(error instanceof Error?error.message:"Dictionary lookup failed.");}
    finally{setBusy(false);}
  }
  const completed=tasks.filter(t=>t.completed).length;
  const greeting=useMemo(()=>new Date().getHours()<12?"Good morning":new Date().getHours()<17?"Good afternoon":"Good evening",[]);
  const title=section==="Dashboard"?"Your research universe":section;
  const contentText=(p:Paper)=>typeof p.content==="string"?p.content:(p.content as any)?.html||(p.content as any)?.text||"";
  if(!session)return <main className={dark?"authwrap dark":"authwrap"}><div className="authcard"><div className="row"><div className="orb"/><div><div className="eyebrow">YOUR ACADEMIC SPACE</div><h1 className="heading">Research Hub</h1></div></div><p className="sub" style={{lineHeight:1.7,marginBottom:25}}>A thoughtful workspace for ideas, discoveries and research — across every discipline.</p><h2 className="cardtitle">{authMode==="in"?"Welcome back":"Create your research account"}</h2><div className="stack">{authMode==="up"&&<input className="field" type="text" placeholder="Choose a username" autoComplete="username" maxLength={24} value={username} onChange={e=>setUsername(e.target.value)} />}<input className="field" type="email" placeholder="Email address" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)}/><input className="field" type="password" placeholder="Password" autoComplete={authMode==="in"?"current-password":"new-password"} value={password} onChange={e=>setPassword(e.target.value)}/><button className="btn" disabled={busy} onClick={authenticate}>{busy?"Please wait…":authMode==="in"?"Sign in":"Create account"}</button><button className="btn secondary" onClick={()=>setAuthMode(authMode==="in"?"up":"in")}>{authMode==="in"?"New here? Create an account":"Already registered? Sign in"}</button>{notice&&<div className="toast">{notice}</div>}</div><p className="tiny muted" style={{marginTop:22}}>Your projects and notes are private by default. Sign-in is handled securely by Supabase.</p></div></main>;
  return <div className={dark?"app dark":"app"}>
    <aside className="sidebar"><div className="brand"><div className="brandmark">R</div><div><h1>Research Hub</h1><small>THINK · DISCOVER · CREATE</small></div></div><div><div className="navlabel">WORKSPACE</div><nav className="nav">{nav.map(item=>{const Icon=item.icon;return <button key={item.name} className={section===item.name?"active":""} onClick={()=>{setSection(item.name);setMobileOpen(false);}}><Icon size={17}/><span>{item.name}</span></button>;})}</nav></div><div className="sidebottom"><div className="row"><div className="orb" style={{width:28,height:28}}/><div><b style={{color:"#fff"}}>Nori is here</b><div className="tiny">Your research companion</div></div></div><div style={{marginTop:18}}>© 2026 Research Hub</div></div></aside>
    <main className="main"><header className="topbar"><div><div className="eyebrow">RESEARCH HUB / {section.toUpperCase()}</div><h1 className="heading">{section==="Dashboard"?greeting+", researcher":title}</h1><div className="sub">{section==="Dashboard"?"A little progress, every day, adds up to discovery.":"Your ideas deserve a space to grow."}</div></div><div className="row">{projects.length>0?<select className="field" style={{width:190,padding:"9px 10px",fontSize:11}} aria-label="Active research project" value={selectedProjectId} onChange={e=>setSelectedProjectId(e.target.value)}>{projects.map(p=><option key={p.id} value={p.id}>{p.title}</option>)}</select>:<button className="btn secondary" onClick={()=>setSection("Projects")}>Create your first project</button>}<button className="btn ghost" onClick={toggleTheme} title="Toggle theme">{dark?<Sun size={16}/>:<Moon size={16}/>}</button><div className="avatar">{(session.user.email||"R").slice(0,1).toUpperCase()}</div><button className="btn ghost" onClick={signOut} title="Sign out"><LogOut size={15}/></button></div></header>
    {notice&&<div className="toast" style={{marginBottom:16}}>{notice}<button onClick={()=>setNotice("")} style={{float:"right",border:0,background:"none"}}><X size={13}/></button></div>}
    {section==="Dashboard"&&<div className="grid">
      <div className="card span3"><div className="row between"><span className="metriclabel">Active projects</span><FolderKanban size={17} color="#806dce"/></div><div className="metric">{projects.length}</div><div className="metriclabel">Ideas in motion</div></div>
      <div className="card span3"><div className="row between"><span className="metriclabel">Research papers</span><FileText size={17} color="#806dce"/></div><div className="metric">{papers.length}</div><div className="metriclabel">Drafts in your studio</div></div>
      <div className="card span3"><div className="row between"><span className="metriclabel">Notes captured</span><StickyNote size={17} color="#806dce"/></div><div className="metric">{notes.length}</div><div className="metriclabel">Thoughts worth keeping</div></div>
      <div className="card span3"><div className="row between"><span className="metriclabel">Tasks completed</span><Target size={17} color="#806dce"/></div><div className="metric">{completed}/{tasks.length}</div><div className="metriclabel">Small steps count</div></div>
      <div className="card span8"><div className="row between"><h2 className="cardtitle">Continue exploring</h2><span className="pill">YOUR WORKSPACE</span></div><div className="grid"><div className="span4 quick-tile tile-paper"><FileText color="#715cc0"/><h3 className="cardtitle" style={{marginTop:12}}>Write a paper</h3><p className="tiny muted">Turn your questions into structured research.</p><button className="btn secondary" onClick={newPaper}>Open studio <ChevronRight size={13}/></button></div><div className="span4 quick-tile tile-discover"><Compass color="#398568"/><h3 className="cardtitle" style={{marginTop:12}}>Discover research</h3><p className="tiny muted">Explore scholarly literature from OpenAlex.</p><button className="btn secondary" onClick={()=>setSection("Explore Research")}>Explore <ChevronRight size={13}/></button></div><div className="span4 quick-tile tile-nori"><MessageCircle color="#bd8050"/><h3 className="cardtitle" style={{marginTop:12}}>Ask Nori</h3><p className="tiny muted">Untangle a concept or connect ideas.</p><button className="btn secondary" onClick={()=>setSection("Nori AI")}>Chat with Nori <ChevronRight size={13}/></button></div></div></div>
      <div className="card span4"><h2 className="cardtitle">Nori's corner</h2><div className="row"><div className="orb"/><div><b style={{fontFamily:"Manrope"}}>Curiosity is a method.</b><p className="tiny muted">Ask better questions. Follow the evidence.</p></div></div><button className="btn" style={{width:"100%",marginTop:18}} onClick={()=>setSection("Nori AI")}>Start a conversation</button></div>
      <div className="card span7"><div className="row between"><h2 className="cardtitle">Recent projects</h2><button className="btn ghost" onClick={()=>setSection("Projects")}>View all</button></div>{projects.slice(0,4).map(p=><div className="item row between" key={p.id}><div><b style={{fontSize:13}}>{p.title}</b><div className="tiny muted">{p.discipline||"Independent research"}</div></div><span className="pill">{p.visibility}</span></div>)}{!projects.length&&<p className="sub">Your first project starts with a question.</p>}</div>
      <div className="card span5"><div className="row between"><h2 className="cardtitle">Tasks to focus on</h2><button className="btn ghost" onClick={()=>setSection("Tasks")}>View tasks</button></div>{tasks.filter(t=>!t.completed).slice(0,4).map(t=><div className="item row" key={t.id}><button className="btn ghost" onClick={()=>toggleTask(t)}><CheckSquare size={14}/></button><span style={{fontSize:13}}>{t.title}</span></div>)}{!tasks.filter(t=>!t.completed).length&&<p className="sub">No pending tasks. Enjoy the breathing room.</p>}</div>
    </div>}
    {section==="Projects"&&<div className="stack"><div className="card"><h2 className="cardtitle">Create a project</h2><div className="grid"><div className="span5"><input className="field" placeholder="Project title" value={projectTitle} onChange={e=>setProjectTitle(e.target.value)}/></div><div className="span4"><select className="field" value={discipline} onChange={e=>setDiscipline(e.target.value)}>{["Physics & Astronomy","Mathematics","Statistics","Computer Science & AI","Data Science","Electrical Engineering","Mechanical Engineering","Aerospace Engineering","Civil Engineering","Chemical Engineering","Materials Science","Biotechnology","Genetics & Genomics","Bioinformatics","Molecular Biology","Ecology & Environmental Science","Marine Science & Oceanography","Medicine & Public Health","Neuroscience","Psychology & Cognitive Science","Economics & Finance","Political Science & International Relations","Sociology & Anthropology","History","Philosophy","Linguistics","Literature & Languages","Education","Law","Architecture & Design","Agriculture & Food Science","Interdisciplinary","Other"].map(x=><option key={x}>{x}</option>)}</select></div><div className="span3"><button className="btn" style={{width:"100%"}} onClick={createProject}><Plus size={14}/> Create project</button></div></div></div><div className="grid">{projects.map(p=><div className="card span4" key={p.id}><div className="row between"><span className="pill">{p.discipline||"Research"}</span><span className="tiny muted">{p.visibility}</span></div><h3 className="cardtitle" style={{marginTop:15}}>{p.title}</h3><p className="tiny muted">{p.description||"A space for questions, sources and discoveries."}</p></div>)}</div></div>}
    {section==="Notes Studio"&&<div className="grid"><div className="card span5"><h2 className="cardtitle">Capture a thought</h2><div className="stack"><input className="field" placeholder="Note title" value={noteTitle} onChange={e=>setNoteTitle(e.target.value)}/><textarea className="field" rows={7} placeholder="Write freely. You can organise it later…" value={noteContent} onChange={e=>setNoteContent(e.target.value)}/><button className="btn" onClick={createNote}>Save note</button></div></div><div className="span7 stack">{notes.filter(n=>n.project_id===selectedProjectId).map(n=><div className="card" key={n.id}><div className="row between"><h3 className="cardtitle">{n.title}</h3><button className="btn ghost" onClick={()=>removeNote(n)}><Trash2 size={14}/></button></div><p className="sub" style={{whiteSpace:"pre-wrap"}}>{n.content}</p></div>)}{!notes.length&&<div className="card sub">Your notes will appear here.</div>}</div></div>}
    {section==="Tasks"&&<div className="stack"><div className="card"><h2 className="cardtitle">Add a task</h2><div className="row"><input className="field" placeholder="What needs to get done?" value={taskTitle} onChange={e=>setTaskTitle(e.target.value)} onKeyDown={e=>e.key==="Enter"&&createTask()}/><button className="btn" onClick={createTask}><Plus size={14}/> Add</button></div></div><div className="card">{tasks.map(t=><div className="item row between" key={t.id}><div className="row"><input type="checkbox" checked={t.completed} onChange={()=>toggleTask(t)}/><span style={{fontSize:13,textDecoration:t.completed?"line-through":"none",color:t.completed?"var(--muted)":"var(--ink)"}}>{t.title}</span></div><span className="tiny muted">{t.completed?"Done":"In progress"}</span></div>)}</div></div>}
    {section==="Paper Writing Studio"&&<PaperWritingStudio papers={papers.filter(p=>(p as any).project_id===selectedProjectId)} activePaper={activePaper?.project_id===selectedProjectId?activePaper:null} onSelectPaper={setActivePaper} onUpdatePaper={setActivePaper} onCreatePaper={createPaperFromTemplate} onSavePaper={savePaper} discipline={discipline} setDiscipline={setDiscipline} openTemplate={openPaperTemplate} onTemplateOpened={()=>setOpenPaperTemplate(!openPaperTemplate)}/>} 
    {section==="Explore Research"&&<div className="stack">
      <div className="card">
        <div className="row between"><div><h2 className="cardtitle" style={{marginBottom:4}}>Explore the web & research</h2><p className="tiny muted">Academic papers, encyclopaedia entries and wider web searches in one place.</p></div><span className="pill">MULTI-SOURCE</span></div>
        <div className="row search-row"><Search size={17} color="#8174b5"/><input className="field" placeholder="Search a topic, question, paper or concept…" value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>e.key==="Enter"&&searchResearch()}/><button className="btn" disabled={busy} onClick={searchResearch}>{busy?"Searching…":"Search all"}</button></div>
        <div className="row search-actions"><a className="btn secondary" href={"https://www.google.com/search?q="+encodeURIComponent(query.trim())} target="_blank" rel="noreferrer" aria-label="Open Google search in a new browser tab"><ExternalLink size={13}/> Search Google</a><button className="btn ghost" onClick={saveGoogleSearch} disabled={!query.trim()}><Bookmark size={13}/> Save Google search</button><span className="tiny muted">Google opens in your default browser (including Safari).</span></div>
        <p className="tiny muted" style={{marginTop:10}}>Search all retrieves OpenAlex scholarly records and Wikipedia entries. Google opens its live results separately; save that search link to return to it later.</p>
      </div>
      {!!results.length&&<div className="row between"><h2 className="cardtitle" style={{margin:0}}>Academic research</h2><span className="pill">OPENALEX</span></div>}
      {results.map((r:any)=><div className="card" key={r.id}><div className="row between"><span className="pill">{r.publication_year||"Year unavailable"}</span><a className="tiny" href={r.doi||r.id} target="_blank" rel="noreferrer">Open paper record <ExternalLink size={12}/></a></div><h3 className="cardtitle" style={{marginTop:12}}>{r.title}</h3><p className="tiny muted">{(r.authorships||[]).slice(0,4).map((a:any)=>a.author?.display_name).filter(Boolean).join(", ")}</p><div className="row"><button className="btn secondary" onClick={()=>saveSource(r)}><Bookmark size={13}/> Save to library</button><span className="tiny muted">Scholarly record · OpenAlex</span></div></div>)}
      {!!wikiResults.length&&<div className="row between"><h2 className="cardtitle" style={{margin:0}}>Encyclopaedia & background</h2><span className="pill">WIKIPEDIA</span></div>}
      {wikiResults.map((r:any)=><div className="card" key={"wiki-"+r.id}><div className="row between"><span className="pill">Wikipedia</span><a className="tiny" href={r.url} target="_blank" rel="noreferrer">Read article <ExternalLink size={12}/></a></div><h3 className="cardtitle" style={{marginTop:12}}>{r.title}</h3><p className="sub" style={{lineHeight:1.65}}>{r.abstract}</p><div className="row"><button className="btn secondary" onClick={()=>saveWikipediaSource(r)}><Bookmark size={13}/> Save to library</button><span className="tiny muted">Use as a starting point; verify key claims with primary sources.</span></div></div>)}
      {!results.length&&!wikiResults.length&&<div className="card"><p className="sub">Search above to discover papers and background reading. Every result has a save option.</p></div>}
    </div>}
    {section==="Nori AI"&&<div className="card" style={{maxWidth:900,margin:"auto"}}><div className="row"><div className="orb"/><div><h2 className="cardtitle" style={{marginBottom:3}}>Nori AI</h2><span className="tiny muted">Explain · Analyse · Discover · Connect ideas</span></div></div><div className="stack nori-full-history" style={{margin:"25px 0",minHeight:280,maxHeight:470,overflowY:"auto"}}>{chat.map((m,i)=><div key={i} className={"chatbubble "+(m.role==="user"?"user":"")}>{m.content}</div>)}{noriBusy&&<div className="chatbubble">Let me think that through…</div>}</div><div className="row"><input className="field" placeholder="Ask Nori anything about your research…" value={chatInput} onChange={e=>setChatInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&askNori()} disabled={noriBusy}/><button className="btn" onClick={()=>askNori()} disabled={noriBusy||!chatInput.trim()}><Send size={15}/></button></div><p className="tiny muted" style={{marginTop:12}}>Verify important claims against primary sources. Nori can make mistakes.</p></div>}
    {section==="Daily Log"&&<div className="card" style={{maxWidth:850}}><h2 className="cardtitle">Today's research log</h2><p className="sub">What did you learn, question or notice today?</p><textarea className="field" rows={12} placeholder="Today I explored…" value={logText} onChange={e=>setLogText(e.target.value)}/><button className="btn" style={{marginTop:13}} onClick={saveLog}>Save today's entry</button></div>}
    {section==="Dictionary"&&<div className="grid"><div className="card span5"><h2 className="cardtitle">Look up a word</h2><p className="sub">Search an English word to get its dictionary definition. Meanings are supplied by the dictionary, not user-edited.</p><div className="stack"><input className="field" placeholder="Enter a word or research term" value={term} onChange={e=>setTerm(e.target.value)} onKeyDown={e=>e.key==="Enter"&&lookupTerm()}/><button className="btn" disabled={busy||!term.trim()} onClick={lookupTerm}>{busy?"Looking up…":"Find definition"}</button></div></div><div className="span7 stack">{definition&&<div className="card"><b>{term}</b><p className="sub" style={{whiteSpace:"pre-wrap",lineHeight:1.8}}>{definition}</p><span className="pill">Dictionary result</span></div>}</div></div>}
    {section==="My Library"&&<div className="stack"><div className="card"><div className="row between"><h2 className="cardtitle">Your saved research</h2><button className="btn secondary" onClick={()=>setSection("Explore Research")}>Find papers</button></div><p className="sub">Saved scholarly records and references.</p></div>{savedSources.filter(s=>s.project_id===selectedProjectId).map(s=><div className="card" key={s.id}><div className="row between"><span className="pill">{s.publication||s.source_type}</span><span className="tiny muted">{s.doi||""}</span></div><h3 className="cardtitle" style={{marginTop:12}}>{s.title}</h3><p className="tiny muted">{(s.authors||[]).join(", ")}</p>{s.url&&<a className="tiny" href={s.url} target="_blank" rel="noreferrer">Open source ↗</a>}</div>)}{!savedSources.some(s=>s.project_id===selectedProjectId)&&<div className="card sub">This project has no saved sources yet. Search literature and save a paper or reference into this project library.</div>}</div>}
    {section==="PDF Research Reader"&&<PdfResearchReader userId={session.user.id}/> }
    {section==="Collaborations"&&<div className="stack"><div className="card"><h2 className="cardtitle">Invite a collaborator</h2><p className="sub">Add an existing Research Hub account by username. Project owners can grant editor or viewer access.</p><div className="grid"><div className="span4"><select className="field" value={collabProject} onChange={e=>{setCollabProject(e.target.value);loadCollaborators(e.target.value);}}><option value="">Choose a project</option>{projects.map(x=><option key={x.id} value={x.id}>{x.title}</option>)}</select></div><div className="span3"><input className="field" placeholder="Research Hub username" value={collabUsername} onChange={e=>setCollabUsername(e.target.value)}/></div><div className="span2"><select className="field" value={collabRole} onChange={e=>setCollabRole(e.target.value)}><option value="viewer">Viewer</option><option value="editor">Editor</option></select></div><div className="span3"><button className="btn" style={{width:"100%"}} onClick={inviteCollaborator}>Add collaborator</button></div></div></div><div className="card"><h2 className="cardtitle">Project members</h2>{collaborators.map((c:any)=><div className="item row between" key={c.user_id}><b>{c.profiles?.display_name||c.profiles?.username||"Member"}</b><span className="pill">{c.role}</span></div>)}{!collaborators.length&&<p className="sub">Choose a project to view its members. The project owner is managed separately.</p>}</div></div>}
    {section==="Settings"&&<div className="card" style={{maxWidth:700}}><h2 className="cardtitle">Appearance & account</h2><div className="item row between"><div><b style={{fontSize:13}}>Dark mode</b><p className="tiny muted">Switch between light and midnight themes.</p></div><button className="btn secondary" onClick={toggleTheme}>{dark?"Use light mode":"Use dark mode"}</button></div><div className="item"><b style={{fontSize:13}}>Signed in as</b><p className="tiny muted">{session.user.email}</p></div><div className="item"><b style={{fontSize:13}}>Privacy</b><p className="tiny muted">Your projects default to private. Access is enforced by Supabase row-level security.</p></div><button className="btn ghost" onClick={signOut}>Sign out</button></div>}
    <div className="floating-tools">
      {quickNotesOpen&&<div className="quick-notes-popover"><div className="row between"><div><b>Quick reading note</b><div className="tiny muted">Capture a thought without leaving this page.</div></div><button className="btn ghost" onClick={()=>setQuickNotesOpen(false)}><X size={14}/></button></div><input className="field" style={{marginTop:12}} value={readingNoteTitle} onChange={e=>setReadingNoteTitle(e.target.value)} placeholder="Note title"/><textarea className="field" rows={6} style={{marginTop:8,resize:"vertical"}} value={readingNoteText} onChange={e=>setReadingNoteText(e.target.value)} placeholder="Write a question, insight, quote reference or page note…"/><button className="btn" style={{width:"100%",marginTop:8}} onClick={saveReadingNote} disabled={!readingNoteText.trim()}>Save to Notes Studio</button></div>}
      {miniOpen&&<div className="nori-popover"><div className="row between"><div><b>Nori · Quick help</b><div className="tiny muted">A little help, right where you are.</div></div><button className="btn ghost" onClick={()=>setMiniOpen(false)}><X size={14}/></button></div><div className="mini-chat-history">{chat.slice(-4).map((m,i)=><div key={i} className={"chatbubble "+(m.role==="user"?"user":"")}>{m.content}</div>)}{noriBusy&&<div className="chatbubble">Let me think that through…</div>}</div><input className="field" placeholder="Ask Nori about what you are reading…" value={chatInput} onChange={e=>setChatInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&askNori()} disabled={noriBusy}/><button className="btn" style={{width:"100%",marginTop:8}} onClick={()=>askNori()} disabled={noriBusy||!chatInput.trim()}><Send size={14}/> {noriBusy?"Thinking…":"Ask Nori"}</button><button className="btn ghost" style={{width:"100%",marginTop:4}} onClick={()=>{setSection("Nori AI");setMiniOpen(false);}}>Open full Nori chat</button></div>}
      <div className="floating-tool-buttons"><button className={"quick-note-trigger "+(quickNotesOpen?"active":"")} aria-label="Open quick reading notes" title="Quick reading notes" onClick={()=>{setQuickNotesOpen(!quickNotesOpen);setMiniOpen(false);}}><StickyNote size={19}/></button><button className="orb nori-trigger" aria-label="Open Nori mini chat" onClick={()=>{setMiniOpen(!miniOpen);setQuickNotesOpen(false);}} title="Ask Nori"><Sparkles size={22}/></button></div>
    </div>
    <footer className="tiny muted" style={{textAlign:"center",marginTop:35}}>Research Hub · Built for thoughtful research, across every discipline.</footer>
    </main></div>;
}
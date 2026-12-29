"use client";

import { useEffect, useRef, useState } from "react";
import { Bold, Italic, List, ListOrdered, Heading2, Quote, Save } from "lucide-react";

export default function ResearchEditor({initialHtml,onChange,onSave}:{initialHtml:string;onChange:(html:string)=>void;onSave:()=>Promise<void>}) {
  const ref=useRef<HTMLDivElement>(null);
  const [saving,setSaving]=useState(false);
  const [status,setStatus]=useState("Saved");
  useEffect(()=>{if(ref.current&&ref.current.innerHTML!==initialHtml)ref.current.innerHTML=initialHtml||"<h2>Abstract</h2><p></p><h2>Introduction</h2><p></p><h2>Methodology</h2><p></p><h2>Discussion</h2><p></p><h2>Conclusion</h2><p></p><h2>References</h2><p></p>";},[]);
  async function save(){setSaving(true);await onSave();setSaving(false);setStatus("Saved");}
  function command(cmd:string,value?:string){ref.current?.focus();document.execCommand(cmd,false,value);if(ref.current)onChange(ref.current.innerHTML);setStatus("Unsaved changes");}
  return <div className="research-editor"><div className="row" style={{gap:6,flexWrap:"wrap",padding:"9px 0",borderBottom:"1px solid var(--line)"}}>{[[Bold,"bold"],[Italic,"italic"],[Heading2,"formatBlock:H2"],[List,"insertUnorderedList"],[ListOrdered,"insertOrderedList"],[Quote,"formatBlock:BLOCKQUOTE"]].map(([Icon,cmd]:any,i)=><button key={i} className="btn ghost" title={String(cmd)} onClick={()=>String(cmd).startsWith("formatBlock:")?command("formatBlock",String(cmd).split(":")[1]):command(String(cmd))}><Icon size={15}/></button>)}<span className="tiny muted" style={{marginLeft:"auto"}}>{status}</span><button className="btn" onClick={save} disabled={saving}><Save size={14}/>{saving?"Saving…":"Save"}</button></div><div ref={ref} contentEditable suppressContentEditableWarning onInput={e=>{onChange(e.currentTarget.innerHTML);setStatus("Unsaved changes");}} className="field editor" style={{minHeight:560,overflowY:"auto",lineHeight:1.8,background:"var(--panel)",outline:"none"}}/></div>;
}

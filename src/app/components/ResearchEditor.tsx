"use client";

import { useEffect, useRef, useState } from "react";
import { Bold, Italic, List, ListOrdered, Heading2, Quote, Save, Underline, Undo2, Redo2, Plus, ChevronLeft, ChevronRight } from "lucide-react";

const PAGE_MARKER = "<!-- research-hub-page-break -->";
function splitPages(html:string){return html.includes(PAGE_MARKER)?html.split(PAGE_MARKER):[html||"<h2>Start writing</h2><p></p>"];}

export default function ResearchEditor({initialHtml,onChange,onSave}:{initialHtml:string;onChange:(html:string)=>void;onSave:()=>Promise<void>}) {
  const ref=useRef<HTMLDivElement>(null);
  const [pages,setPages]=useState<string[]>(()=>splitPages(initialHtml));
  const [page,setPage]=useState(0);
  const [saving,setSaving]=useState(false);
  const [status,setStatus]=useState("Ready to write");
  useEffect(()=>{const next=splitPages(initialHtml);setPages(next);setPage(p=>Math.min(p,next.length-1));},[initialHtml]);
  useEffect(()=>{if(ref.current&&ref.current.innerHTML!==pages[page])ref.current.innerHTML=pages[page]||"<p></p>";},[page,pages]);
  function publish(next:string[]){setPages(next);onChange(next.join(PAGE_MARKER));setStatus("Unsaved changes");}
  async function save(){setSaving(true);try{await onSave();setStatus("All changes saved");}finally{setSaving(false);}}
  function command(cmd:string,value?:string){ref.current?.focus();document.execCommand(cmd,false,value);if(ref.current){const next=[...pages];next[page]=ref.current.innerHTML;publish(next);}}
  function addPage(){const next=[...pages];if(ref.current)next[page]=ref.current.innerHTML;next.splice(page+1,0,"<p></p>");publish(next);setPage(page+1);}
  function removePage(){if(pages.length===1)return;const next=pages.filter((_,i)=>i!==page);publish(next);setPage(Math.max(0,page-1));}
  return <div className="research-editor">
    <div className="editor-toolbar">
      <div className="editor-tool-group">
        {[[Undo2,"undo"],[Redo2,"redo"],[Bold,"bold"],[Italic,"italic"],[Underline,"underline"],[Heading2,"formatBlock:H2"],[List,"insertUnorderedList"],[ListOrdered,"insertOrderedList"],[Quote,"formatBlock:BLOCKQUOTE"]].map(([Icon,cmd]:any,i)=><button key={i} className="editor-tool" title={String(cmd)} onClick={()=>String(cmd).startsWith("formatBlock:")?command("formatBlock",String(cmd).split(":")[1]):command(String(cmd))}><Icon size={15}/></button>)}
      </div>
      <span className="editor-status">{saving?"Saving…":status}</span>
      <button className="btn editor-save" onClick={save} disabled={saving}><Save size={14}/>{saving?"Saving…":"Save changes"}</button>
    </div>
    <div className="notebook-navigation"><button className="btn ghost" disabled={page===0} onClick={()=>setPage(page-1)}><ChevronLeft size={14}/> Previous</button><span>Page {page+1} of {pages.length}</span><button className="btn secondary" onClick={addPage}><Plus size={14}/> Add page</button><button className="btn ghost" disabled={page===pages.length-1} onClick={()=>setPage(page+1)}>Next <ChevronRight size={14}/></button>{pages.length>1&&<button className="btn ghost" onClick={removePage}>Remove page</button>}</div>
    <div className="editor-paper-wrap"><div className="editor-paper-label">NOTEBOOK · PAGE {page+1}</div><div ref={ref} contentEditable suppressContentEditableWarning onInput={e=>{const next=[...pages];next[page]=e.currentTarget.innerHTML;publish(next);}} className="field editor editor-paper notebook-page" spellCheck/></div>
  </div>;
}

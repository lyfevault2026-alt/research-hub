"use client";

import { useEffect, useRef, useState } from "react";
import { Bold, Italic, List, ListOrdered, Heading2, Quote, Save, Underline, Undo2, Redo2 } from "lucide-react";

export default function ResearchEditor({initialHtml,onChange,onSave}:{initialHtml:string;onChange:(html:string)=>void;onSave:()=>Promise<void>}) {
  const ref=useRef<HTMLDivElement>(null);
  const [saving,setSaving]=useState(false);
  const [status,setStatus]=useState("Ready to write");
  useEffect(()=>{if(ref.current&&ref.current.innerHTML!==initialHtml)ref.current.innerHTML=initialHtml||"<h2>Abstract</h2><p></p>";},[initialHtml]);
  async function save(){setSaving(true);try{await onSave();setStatus("All changes saved");}finally{setSaving(false);}}
  function command(cmd:string,value?:string){ref.current?.focus();document.execCommand(cmd,false,value);if(ref.current)onChange(ref.current.innerHTML);setStatus("Unsaved changes");}
  return <div className="research-editor">
    <div className="editor-toolbar">
      <div className="editor-tool-group">
        {[[Undo2,"undo"],[Redo2,"redo"],[Bold,"bold"],[Italic,"italic"],[Underline,"underline"],[Heading2,"formatBlock:H2"],[List,"insertUnorderedList"],[ListOrdered,"insertOrderedList"],[Quote,"formatBlock:BLOCKQUOTE"]].map(([Icon,cmd]:any,i)=><button key={i} className="editor-tool" title={String(cmd)} onClick={()=>String(cmd).startsWith("formatBlock:")?command("formatBlock",String(cmd).split(":")[1]):command(String(cmd))}><Icon size={15}/></button>)}
      </div>
      <span className="editor-status">{saving?"Saving…":status}</span>
      <button className="btn editor-save" onClick={save} disabled={saving}><Save size={14}/>{saving?"Saving…":"Save changes"}</button>
    </div>
    <div className="editor-paper-wrap"><div className="editor-paper-label">MANUSCRIPT</div><div ref={ref} contentEditable suppressContentEditableWarning onInput={e=>{onChange(e.currentTarget.innerHTML);setStatus("Unsaved changes");}} className="field editor editor-paper" spellCheck/></div>
  </div>;
}

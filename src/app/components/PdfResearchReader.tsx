"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { FileUp, StickyNote, ExternalLink } from "lucide-react";

type PdfRow = { id:string; file_name:string; storage_path:string; page_count:number|null; created_at:string };
type Annotation = { id:string; page_number:number; note:string; quote:string|null; annotation_type:string };

export default function PdfResearchReader({userId}:{userId:string}) {
  const [items,setItems]=useState<PdfRow[]>([]);
  const [active,setActive]=useState<PdfRow|null>(null);
  const [url,setUrl]=useState("");
  const [page,setPage]=useState(1);
  const [note,setNote]=useState("");
  const [annotations,setAnnotations]=useState<Annotation[]>([]);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");

  async function load(){
    const {data,error}=await supabase!.from("pdf_documents").select("id,file_name,storage_path,page_count,created_at").eq("owner_id",userId).order("created_at",{ascending:false});
    if(error){setMessage(error.message);return;}
    setItems((data||[]) as PdfRow[]);
  }
  useEffect(()=>{load();},[userId]);
  async function openPdf(item:PdfRow){
    const {data,error}=await supabase!.storage.from("research-files").createSignedUrl(item.storage_path,3600);
    if(error){setMessage(error.message);return;}
    setActive(item);setUrl(data.signedUrl);setPage(1);loadAnnotations(item.id,1);
  }
  async function upload(file?:File){
    if(!file)return;
    setBusy(true);setMessage("");
    try{
      if(file.size>50*1024*1024)throw new Error("PDFs must be 50 MB or smaller.");
      if(!file.name.toLowerCase().endsWith(".pdf"))throw new Error("Choose a PDF file.");
      const head=new Uint8Array(await file.slice(0,5).arrayBuffer());
      if(new TextDecoder().decode(head)!=="%PDF-")throw new Error("This file does not have a valid PDF signature.");
      const path=userId+"/"+crypto.randomUUID()+"-"+file.name.replace(/[^a-zA-Z0-9._-]/g,"_");
      const up=await supabase!.storage.from("research-files").upload(path,file,{contentType:"application/pdf",upsert:false});
      if(up.error)throw up.error;
      const saved=await supabase!.from("pdf_documents").insert({owner_id:userId,storage_path:path,file_name:file.name,file_size:file.size}).select("id,file_name,storage_path,page_count,created_at").single();
      if(saved.error){await supabase!.storage.from("research-files").remove([path]);throw saved.error;}
      const item=saved.data as PdfRow;setItems(v=>[item,...v]);await openPdf(item);setMessage("PDF added to your research library.");
    }catch(e){setMessage(e instanceof Error?e.message:"Unable to upload this PDF.");}
    finally{setBusy(false);}
  }
  async function loadAnnotations(id:string,p:number){
    const {data,error}=await supabase!.from("pdf_annotations").select("id,page_number,note,quote,annotation_type").eq("pdf_document_id",id).eq("page_number",p).order("created_at",{ascending:false});
    if(!error)setAnnotations((data||[]) as Annotation[]);
  }
  async function addNote(){
    if(!active||!note.trim())return;
    const {error}=await supabase!.from("pdf_annotations").insert({pdf_document_id:active.id,page_number:page,author_id:userId,annotation_type:"note",note:note.trim(),color:"lavender"});
    if(error)setMessage(error.message);else{setNote("");loadAnnotations(active.id,page);}
  }
  return <div className="stack">
    <div className="card"><div className="row between"><div><h2 className="cardtitle">PDF Research Reader</h2><p className="sub">Upload and read your papers, then keep page-linked research notes.</p></div><label className="btn"><FileUp size={15}/> {busy?"Uploading…":"Upload PDF"}<input type="file" accept="application/pdf,.pdf" disabled={busy} hidden onChange={e=>{upload(e.target.files?.[0]);e.currentTarget.value="";}}/></label></div>{message&&<p className="tiny muted">{message}</p>}<div className="stack" style={{marginTop:14}}>{items.map(x=><button key={x.id} className="item row between" style={{textAlign:"left",border:0,background:"transparent",color:"var(--ink)"}} onClick={()=>openPdf(x)}><span>{x.file_name}</span><span className="tiny muted">Open ↗</span></button>)}{!items.length&&<p className="tiny muted">Your uploaded PDFs will appear here.</p>}</div></div>
    {active&&<div className="grid"><div className="card span8"><div className="row between"><b>{active.file_name}</b><a className="tiny" href={url} target="_blank" rel="noreferrer">Open separately <ExternalLink size={12}/></a></div><iframe title={active.file_name} src={url+"#page="+page} style={{width:"100%",height:"75vh",border:"1px solid var(--line)",borderRadius:12,marginTop:12,background:"#fff"}}/><div className="row between" style={{marginTop:10}}><button className="btn secondary" disabled={page<=1} onClick={()=>{const p=Math.max(1,page-1);setPage(p);loadAnnotations(active.id,p);}}>Previous page</button><span className="tiny muted">Page {page} · Use the PDF viewer controls for exact page count</span><button className="btn secondary" onClick={()=>{const p=page+1;setPage(p);loadAnnotations(active.id,p);}}>Next page</button></div></div><div className="card span4"><h3 className="cardtitle"><StickyNote size={15}/> Page {page} notes</h3><textarea className="field" rows={5} value={note} onChange={e=>setNote(e.target.value)} placeholder="Capture an insight from this page…"/><button className="btn" style={{marginTop:9}} onClick={addNote}>Save note</button><div className="stack" style={{marginTop:15}}>{annotations.map(a=><div className="item" key={a.id}><p className="sub" style={{whiteSpace:"pre-wrap"}}>{a.note}</p></div>)}{!annotations.length&&<p className="tiny muted">No notes on this page yet.</p>}</div></div></div>}
  </div>;
}

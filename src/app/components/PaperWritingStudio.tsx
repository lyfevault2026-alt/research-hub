"use client";

import { useState } from "react";
import { ChevronRight, FileText, Plus, Save, X } from "lucide-react";
import ResearchEditor from "@/app/components/ResearchEditor";

type Paper = {id:string;title:string;content:unknown;discipline:string|null;template:string|null;project_id:string|null};

const formats = [
  {name:"Research Article (IMRaD)",description:"For empirical research with a clear method and results.",sections:["Abstract","Introduction","Research Question & Objectives","Methodology","Results","Discussion","Conclusion","References"]},
  {name:"Theoretical / Conceptual Paper",description:"For developing a theory, model or original argument.",sections:["Abstract","Introduction","Background & Key Concepts","Theoretical Framework","Argument / Analysis","Implications","Limitations","Conclusion","References"]},
  {name:"Literature Review",description:"For comparing studies, themes, disagreements and research gaps.",sections:["Abstract","Introduction & Scope","Search Strategy","Thematic Review","Critical Synthesis","Research Gaps","Future Directions","Conclusion","References"]},
  {name:"Experimental / Lab Report",description:"For documenting a hypothesis, procedure, observations and results.",sections:["Title","Abstract","Introduction","Hypothesis","Materials & Methods","Results","Discussion","Sources of Error & Limitations","Conclusion","References"]},
  {name:"Case Study / Field Study",description:"For a focused case, field observation or qualitative investigation.",sections:["Abstract","Context & Background","Research Questions","Methods & Data Collection","Observations / Findings","Analysis","Limitations","Conclusion","References"]},
  {name:"Humanities / Argumentative Essay",description:"For thesis-led analysis with evidence and counterarguments.",sections:["Introduction & Thesis","Context","Main Argument","Evidence & Analysis","Counterarguments","Discussion","Conclusion","Works Cited"]}
];
const citationStyles = ["APA 7th","IEEE","MLA 9th","Chicago Author-Date","Harvard","Vancouver"];

export default function PaperWritingStudio({papers,activePaper,onSelectPaper,onUpdatePaper,onCreatePaper,onSavePaper,discipline,setDiscipline,openTemplate,onTemplateOpened}:{papers:Paper[];activePaper:Paper|null;onSelectPaper:(paper:Paper)=>void;onUpdatePaper:(paper:Paper)=>void;onCreatePaper:(format:string,citation:string)=>Promise<void>;onSavePaper:()=>Promise<void>;discipline:string;setDiscipline:(value:string)=>void;openTemplate:boolean;onTemplateOpened:()=>void}) {
  const [format,setFormat]=useState(formats[0].name);
  const [citation,setCitation]=useState("APA 7th");
  const selectedFormat=formats.find(item=>item.name===format)||formats[0];
  const contentText=(paper:Paper)=>typeof paper.content==="string"?paper.content:(paper.content as any)?.html||(paper.content as any)?.text||"";
  return <div className="paper-studio">
    <div className="paper-studio-head"><div><div className="eyebrow">YOUR WRITING SPACE</div><h2 className="paper-welcome">Build a paper with a clear structure.</h2><p className="sub">Choose a format that fits your research, then make it your own.</p></div><button className="btn" onClick={onTemplateOpened}><Plus size={15}/> New paper</button></div>
    {openTemplate&&<div className="card template-setup">
      <div className="row between"><div><h3 className="cardtitle" style={{marginBottom:4}}>Start with a research format</h3><p className="tiny muted">We'll add these headings to your draft. You can edit, remove or rearrange them.</p></div><button className="btn ghost" onClick={onTemplateOpened}><X size={14}/></button></div>
      <div className="grid template-fields">
        <div className="span6"><label className="tiny muted">PAPER STRUCTURE</label><select className="field" value={format} onChange={e=>setFormat(e.target.value)}>{formats.map(item=><option key={item.name}>{item.name}</option>)}</select><p className="tiny muted">{selectedFormat.description}</p></div>
        <div className="span3"><label className="tiny muted">CITATION STYLE</label><select className="field" value={citation} onChange={e=>setCitation(e.target.value)}>{citationStyles.map(item=><option key={item}>{item}</option>)}</select></div>
        <div className="span3"><label className="tiny muted">DISCIPLINE</label><select className="field" value={discipline} onChange={e=>setDiscipline(e.target.value)}>{["Physics & Astronomy","Mathematics","Statistics","Computer Science & AI","Data Science","Electrical Engineering","Mechanical Engineering","Aerospace Engineering","Civil Engineering","Chemical Engineering","Materials Science","Biotechnology","Genetics & Genomics","Bioinformatics","Molecular Biology","Ecology & Environmental Science","Marine Science & Oceanography","Medicine & Public Health","Neuroscience","Psychology & Cognitive Science","Economics & Finance","Political Science & International Relations","Sociology & Anthropology","History","Philosophy","Linguistics","Literature & Languages","Education","Law","Architecture & Design","Agriculture & Food Science","Interdisciplinary","Other"].map(item=><option key={item}>{item}</option>)}</select></div>
      </div>
      <div className="template-preview"><b>Included sections</b><div className="template-chips">{selectedFormat.sections.map(section=><span key={section}>{section}</span>)}</div></div>
      <button className="btn" onClick={()=>onCreatePaper(format,citation)}>Create this paper <ChevronRight size={14}/></button>
    </div>}
    <div className="paper-layout">
      <aside className="card draft-rail"><div className="row between"><div><h3 className="cardtitle" style={{marginBottom:3}}>My drafts</h3><span className="tiny muted">{papers.length} saved {papers.length===1?"paper":"papers"}</span></div><button className="btn secondary" onClick={onTemplateOpened} title="New draft"><Plus size={14}/></button></div>
        <div className="draft-list">{papers.map(p=><button key={p.id} className={activePaper?.id===p.id?"draft-item selected":"draft-item"} onClick={()=>onSelectPaper(p)}><span className="draft-icon"><FileText size={16}/></span><span className="draft-copy"><b>{p.title}</b><small>{p.template?.split(" | ")[0]||p.discipline||"Research draft"}</small></span></button>)}</div>
        {!papers.length&&<p className="tiny muted">Your new papers will appear here.</p>}
      </aside>
      <section className="card writing-canvas">
        <div className="writing-canvas-top"><div><div className="eyebrow">PAPER EDITOR</div><h3 className="cardtitle" style={{margin:"4px 0"}}>{activePaper?.title||"Your writing desk"}</h3><span className="tiny muted">{activePaper?.template||"Choose a format to begin"}</span></div>{activePaper&&<button className="btn" onClick={onSavePaper}><Save size={14}/> Save paper</button>}</div>
        {activePaper?<><input className="field paper-title-input" aria-label="Paper title" value={activePaper.title} onChange={e=>onUpdatePaper({...activePaper,title:e.target.value})}/><ResearchEditor key={activePaper.id} initialHtml={contentText(activePaper)} onChange={html=>onUpdatePaper({...activePaper,content:{html}})} onSave={onSavePaper}/></>:<div className="empty-writing"><div className="empty-orb"><FileText size={24}/></div><h3>Your next idea starts here.</h3><p className="sub">Create a draft using a structure that fits your kind of research.</p><button className="btn" onClick={onTemplateOpened}>Choose a paper format</button></div>}
      </section>
    </div>
  </div>;
}

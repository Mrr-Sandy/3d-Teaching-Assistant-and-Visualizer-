import { useState, useId, useMemo } from 'react'
import { useStoryPlayer } from '../../../useDataPlayer'
import { VideoTransport } from '../../../VideoTransport'
import { phase } from '../../../motion'
import { type Frame, type Film } from './film'
import { trees } from './trees'
import { traversal } from './traversal'
import { spanning } from './spanning'
import { kruskal } from './kruskal'
import { prim } from './prim'
import { floyd } from './floyd'
import { dijkstra } from './dijkstra'
import './teachingVideo.css'

export const films:Record<number,Film[]>={207:trees, 208:traversal, 209:spanning, 210:kruskal, 211:prim, 212:floyd, 213:dijkstra}

function Diagram({frame:f, progress=1}:{frame:Frame; progress?:number}){
  const {points,edges,labels,directed}=f.picture
  const marker=useId().replace(/:/g,'')
  const label=(id:string)=>labels?.[id]??id
  const description=edges.map(({id,weight})=>label(id[0])+(directed?' to ':' — ')+label(id[1])+(weight?' weight '+weight:'')).join(', ')
  return <svg className="u2-drawing" viewBox="0 0 560 290" role="img" aria-label={f.title+' · '+(description||Object.keys(points).map(label).join(', '))}>
    <defs><marker id={marker} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto" markerUnits="userSpaceOnUse">
      <path d="M0 0 L8 4 L0 8Z" fill="#263d5a"/></marker></defs>
    {edges.map(({id,weight})=>{
      const [a,b]=id,[x,y]=points[a],[u,v]=points[b]
      const len=Math.hypot(u-x,v-y),dx=(u-x)/len,dy=(v-y)/len
      const bend=directed&&edges.some(e=>e.id===b+a)?40:0
      const cx=(x+u)/2-dy*bend,cy=(y+v)/2+dx*bend
      const gap=26/Math.hypot(cx-x,cy-y)
      const d='M'+(x+(cx-x)*gap)+' '+(y+(cy-y)*gap)+' Q'+cx+' '+cy+' '+(u+(cx-u)*gap)+' '+(v+(cy-v)*gap)
      const reverse=!directed&&f.path?.includes(b+a)
      const index=f.path?.indexOf(reverse?b+a:id)??-1
      const active=index>=0
      const amount=Math.min(1,Math.max(0,progress*(f.path?.length??1)-index))
      const t=reverse?1-amount:amount
      const ax=x+(cx-x)*gap,ay=y+(cy-y)*gap,bx=u+(cx-u)*gap,by=v+(cy-v)*gap
      const kept=f.kept?.includes(id)
      const color=f.reject?'#b23825':'#145fc0'
      const px=(x+u+2*cx)/4,py=(y+v+2*cy)/4
      return <g key={id}>
        <path d={d} fill="none" stroke={kept?'#08745e':'#8b99ac'} strokeWidth={kept?5:2} markerEnd={directed?'url(#'+marker+')':undefined}
          strokeDasharray={active&&f.reject?'6 6':undefined}/>
        {active&&<path d={d} fill="none" pathLength={1} stroke={color} strokeWidth="5" strokeLinecap="round"
          strokeDasharray="1" strokeDashoffset={(reverse?-1:1)*(1-amount)} />}
        {active&&amount>0&&amount<1&&<circle r="7" fill={color} stroke="white" strokeWidth="2"
          cx={(1-t)**2*ax+2*(1-t)*t*cx+t*t*bx}
          cy={(1-t)**2*ay+2*(1-t)*t*cy+t*t*by}/>}
        {weight!==undefined&&<g transform={'translate('+px+' '+py+')'}>
          <rect x="-17" y="-14" width="34" height="28" rx="8" fill={active?'#fff1ad':'#fff'}/>
          <text y="7" fill={active?color:'#334155'}>{weight}</text>
          {active&&f.reject&&<text x="25" y="6" fill={color}>×</text>}
        </g>}
      </g>
    })}
    {Object.entries(points).map(([id,[x,y]])=>{
      const focus=f.focus===id,done=f.marked?.includes(id)
      return <g key={id} transform={'translate('+x+' '+y+')'}>
        {focus&&<circle r={30+5*Math.sin(progress*Math.PI)} fill="none" stroke="#155abc" strokeWidth="2.5" strokeDasharray="6 3"/>}
        <circle r="24" fill={focus?'#fff1ad':done?'#dcfce7':'#f7fbff'} stroke={done?'#08745e':'#263d5a'} strokeWidth="2.5"/>
        <text y="7" fill="#142d49">{label(id)}</text>
        {done&&<text x="25" y="-16" fill="#08745e">✓</text>}
      </g>
    })}
  </svg>
}

export function FirstDiagram({id,slide}:{id:number;slide:string}){
  const film=films[id][slide==='Expression tree'||slide==='All trees'?1:0]
  const start=film.run(film.initial)[0]
  return <Diagram frame={{...start,path:[]}}/>
}

type FilmProps = {film:Film; next?:Film; advance:()=>void}

function Review({film, next, advance, original, variation, replay, back}:FilmProps & {
  original:Frame; variation:boolean; replay:()=>void; back:()=>void
}){
  const [choice,pick]=useState(-1)
  const [hold,setHold]=useState(false)
  const [revealed,reveal]=useState(false)
  const showFeedback=choice>=0 && (!hold || revealed)
  return <div className="u2-predict">
    {variation ? <>
      <h2>{film.exit}</h2>
      <details className="u2-exit"><summary>Reveal explanation</summary>{film.reason}</details>
    </> : <>
      <h2>{film.question}</h2>
      <Diagram frame={{...original,path:[],...film.preview}}/>
      <label><input type="checkbox" checked={hold} onChange={e=>{setHold(e.target.checked);reveal(false);pick(-1)}}/> Teacher reveal</label>
      <div className="u2-choices">{film.options.map(([label],i)=>
        <button key={i} aria-pressed={choice===i} onClick={()=>{pick(i);reveal(false)}}>{label}</button>)}</div>
      <div role="status">{showFeedback ? (choice===film.answer?'Correct. ':'Look again. ')+film.options[choice][1]
        :choice<0?'Choose an answer.':'Explain your choice before the reveal.'}</div>
      {hold&&choice>=0&&!revealed&&<button onClick={()=>reveal(true)}>Reveal answer</button>}
      {showFeedback&&<details className="u2-exit"><summary>Exit question · {film.exit}</summary>{film.reason}</details>}
    </>}
    <div className="u2-choices">
      <button onClick={back}>Review last step</button>
      <button onClick={replay}>Replay video</button>
      {next&&<button className="u2-primary" onClick={advance}>Next video · {next.name} →</button>}
    </div>
  </div>
}

function Playback({frames, film, next, advance, variation}:FilmProps & {frames:Frame[];variation:boolean}){
  // The authored last frame still explains the result. Let it finish before the question.
  const story=useMemo(()=>[
    ...frames.map(frame=>({...frame,view:'lesson'})),
    {...frames[0],view:'quiz',text:variation?film.exit:film.question}
  ],[frames,film,variation])
  const p=useStoryPlayer(story, f=>Math.max(3900, f.text.split(/\s+/).length*390+700), true)
  const f=p.beat
  if(f.view==='quiz') return <Review film={film} next={next} advance={advance} original={frames[0]}
    variation={variation} replay={()=>p.go(0,true)} back={()=>p.go(frames.length-1,false)}/>
  const progress=phase(p.time,250,Math.max(1100,(f.path?.length??0)*530))
  const prev=frames[p.step-1]
  return <div className="u2-play">
    <h2>{f.title}</h2>
    <div className="u2-stage"><Diagram frame={f} progress={progress}/>
      {f.table&&<table aria-label="Trace state"><tbody>{f.table.map((row,i)=><tr key={i}>{row.map((item,j)=>{
        const hot=f.cell?.[0]===i&&f.cell[1]===j
        return <td key={j} className={hot?'u2-hot':''}>{hot&&progress<.8?prev?.table?.[i]?.[j]??item:item}</td>
      })}</tr>)}</tbody></table>}
    </div>
    <div className="u2-evidence">{f.code&&<code>{f.code}</code>} <strong>{f.note}</strong></div>
    <div className="u2-caption" aria-live="polite">{f.text}</div>
    <div className="u2-transport"><small>{p.step+1} / {frames.length}</small>
      <VideoTransport player={p} count={story.length} label={f.title}/>
      <select aria-label="Jump to step" value={p.step} onChange={e=>p.go(Number(e.target.value),false)}>
        {frames.map((frame,i)=><option key={i} value={i}>{i+1}. {frame.title}</option>)}
      </select>
    </div>
  </div>
}

function Session({film,next,advance}:FilmProps){
  const [input,edit]=useState(film.initial)
  const [run,setRun]=useState(()=>({frames:film.run(film.initial),revision:0,value:film.initial}))
  const [error,setError]=useState('')
  function apply(value:string){
    try{
      const frames=film.run(value.trim())
      setRun({frames,revision:run.revision+1,value:value.trim()})
      setError('')
      edit(value.trim())
    }catch(e){setError((e as Error).message)}
  }
  return <>
    <Playback key={run.revision} frames={run.frames} film={film} next={next} advance={advance} variation={run.value!==film.initial}/>
    <form onSubmit={e=>{e.preventDefault();apply(input)}}>
      <label>{film.input} <input value={input} onChange={e=>edit(e.target.value)} size={film.initial.length>3?10:4} maxLength={14}/></label>
      <button type="submit">Use input</button>
      <button type="button" onClick={()=>apply(run.value===film.initial?film.change:film.initial)}>{run.value===film.initial?'Try '+film.change:'Original'}</button>
    </form>
    {run.value!==film.initial&&<small>Variation · {run.value} · Program retains the original input.</small>}
    {error&&<div role="alert">{error}</div>}
  </>
}

export function TeachingVideo({id,index,select}:{id:number;index:number;select:(i:number)=>void}){
  return <section className="u2-film" data-no-board-tap="" aria-label="Teaching videos">
    <div className="u2-choices" role="group" aria-label="Choose a film">{films[id].map((f,i)=>
      <button key={f.name} aria-pressed={i===index} onClick={()=>select(i)}>{i+1} · {f.name}</button>)}</div>
    <Session key={index} film={films[id][index]} next={films[id][index+1]} advance={()=>select(index+1)}/>
  </section>
}

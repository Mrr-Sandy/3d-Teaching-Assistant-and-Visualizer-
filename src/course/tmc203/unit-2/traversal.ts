import { cue, roads, type Film, type Frame, type Picture } from './film'

const names='ABCDEF'
const graph:Picture={
  points:{A:[264,40],B:[137,128],C:[390,128],D:[53,244],E:[224,244],F:[390,244]},
  edges:roads('AB AC BD BE CF EF')
}

function traverse(input:string, breadth:boolean){
  const start=input.toUpperCase()
  if(!/^[A-F]$/.test(start)) throw Error('Choose one vertex from A to F.')
  const adjacent=(v:string)=>[...names].filter(n=>graph.edges.some(e=>e.id===v+n||e.id===n+v))
  const frames:Frame[]=[cue(graph,'Which neighbours can we reach?', 'Follow A, B, E, F, C and back to A. A cycle gives us another way to reach a vertex.',{path:['AB','BE','EF','FC','CA']}),
    cue(graph,'How do we remember a visit?', 'B has three neighbours. Read across row B. Each one means an edge. Scan the columns alphabetically.',{
      table:[['','A','B','C','D','E','F'],...[...names].map(v=>[v,...[...names].map(n=>adjacent(v).includes(n)?'1':'0')])],focus:'B',path:['BA','BD','BE'],cell:[2,5]})]
  const waiting:string[]=[],seen=new Set<string>(),out:string[]=[],kept:string[]=[]
  function step(v:string,text:string,code:string,edge?:string){
    frames.push(cue(graph,(breadth?'Queue · front first':'Calls · newest last')+'   '+(waiting.join('  ')||'empty'),text,{
      focus:v,code,marked:[...seen].join(''),kept:[...kept],path:edge?[edge]:[],note:'Printed · '+(out.join(' ')||'—')
    }))
  }
  if(breadth){
    waiting.push(start)
    seen.add(start)
    step(start,'Mark '+start+' as soon as it enters the queue. Printing waits until removal.','visited[start] = 1;')
    while(waiting.length){
      const v=waiting.shift()!
      out.push(v)
      step(v,'Remove '+v+' from the front. Its neighbours must wait behind everyone already in line.','printf("%c ", name[current]);')
      for(const n of adjacent(v)){
        if(seen.has(n)){
          if(waiting.includes(n))step(n,n+' is still waiting. Its mark prevents a second entry from '+v+'.','visited[next] == 0',v+n)
          continue
        }
        waiting.push(n)
        seen.add(n)
        kept.push(v+n)
        step(n,'From '+v+', add '+n+' at the rear and mark it. '+waiting[0]+' is first in line.','queue[rear] = next;  rear = rear + 1;  visited[next] = 1;',v+n)
      }
    }
  }else{
    function visit(v:string,parent=''){
      waiting.push(v)
      seen.add(v)
      out.push(v)
      if(parent)kept.push(parent+v)
      step(v,parent?'Pause the scan at '+parent+'. Enter '+v+' and print it before exploring deeper.':'Start with clear marks. Print '+v+' on entry.', 'printf("%c ", name[current]);',parent?parent+v:undefined)
      for(const n of adjacent(v)) if(!seen.has(n)) visit(n,v)
      waiting.pop()
      if(parent)step(parent,v+' has no unvisited neighbour left. Resume the suspended scan at '+parent+'.','dfs(next);',v+parent)
    }
    visit(start)
  }
  frames.push(cue(graph,'Read the visit order', 'Each vertex prints once. The matrix checks six columns per vertex. In general this takes quadratic time.',{
    kept,marked:names,note:(breadth?'BFS · ':'DFS · ')+out.join('  '),view:'quiz'
  }))
  return frames
}
export const traversal:Film[]=[{
  name:'BFS · queue', question:'Starting at A, B has just printed. Who prints next?',
  options:[['D','D joins behind the neighbour already waiting.'],['C','A queued C before B discovered D.']],
  answer:1, input:'Start vertex',initial:'A',change:'B',exit:'Starting at B, who is already waiting when A discovers C?',
  reason:'B enqueues A, D and E. Once A leaves, D and E are ahead of C in the queue.',
  run:v=>traverse(v,true)
},{
  name:'DFS · calls',question:'Start again at A. After A and B, where does recursive DFS go?',
  options:[['D','B sees A already marked. D is its first unvisited neighbour.'],['C','C is waiting in the scan at A. That call is suspended.']],
  answer:0,input:'Start vertex',initial:'A',change:'B',exit:'Starting at B, which call resumes after D finishes?',
  reason:'B resumes. The earlier branch B → A → C → F → E has already returned. D has only B as a neighbour.',
  run:v=>traverse(v,false)
}]

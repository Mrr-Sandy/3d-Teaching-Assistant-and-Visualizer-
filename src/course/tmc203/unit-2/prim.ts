import { cue, five, numberInput, show, type Film } from './film'

export const prim:Film[]=[{
  name:'Grow from A',question:'Start with A alone. Can we take BC for 1 first?',
  options:[['No, neither end is inside','AB costs 2 and reaches a new town from A. BC must wait.'],['Yes, it is cheapest','That is the global choice in Kruskal. Prim needs one endpoint inside.']],
  answer:0,input:'Weight of AC',initial:'3',change:'1',exit:'If AC and BC both cost 1, which can leave A first? Which parent changes next?',
  reason:'Only AC reaches the outside from A for 1. Once C joins, B replaces its offer from A with the cheaper one from C.',
  run(value){
    const graph=five(numberInput(value)), names=[...'ABCDE']
    const cost=names.map((_,i)=>i?Infinity:0),parent=names.map(()=>'–')
    const inside=new Set<string>(),kept:string[]=[]
    let sum=0
    const table=()=>[['Town',...names],['Cost',...cost.map(show)],['Parent',...parent],['In',...names.map(n=>inside.has(n)?'1':'0')]]
    const frames=[cue(graph,'Where does the tree start?', 'A needs no connecting edge. Set its cost to zero. Every other town is still waiting for an offer.',{
      table:table(),focus:'A',code:'cost[start] = 0;'
    })]
    while(inside.size<names.length){
      const next=names.filter(n=>!inside.has(n)).sort((a,b)=>cost[names.indexOf(a)]-cost[names.indexOf(b)])[0]
      const i=names.indexOf(next),link=parent[i]+next
      if(i)kept.push(graph.edges.find(e=>e.id===link||e.id===next+parent[i])!.id)
      inside.add(next)
      sum+=cost[i]
      const state=()=>({marked:[...inside].join(''),kept:[...kept],table:table(),note:'Tree cost · '+sum})
      frames.push(cue(graph,i?'Add '+next+' via '+parent[i]:'Start at A',i?
        'The cheapest crossing edge costs '+cost[i]+'. Pay it once. Now look for offers from '+next+'.':
        'Only edges touching A can leave the tree. BC has both ends outside.',{
          ...state(),focus:next,path:i?[link]:[],code:'sum = sum + cost[current];',cell:[3,i+1]
        }))
      for(const [j,v] of names.entries()){
        if(inside.has(v)) continue
        const edge=graph.edges.find(e=>e.id===next+v||e.id===v+next)
        if(!edge)continue
        const old=cost[j], price=edge.weight!, better=price<old
        if(better){cost[j]=price;parent[j]=next}
        frames.push(cue(graph,'Offer '+next+v+' for '+price, better?
          (old===Infinity?'First offer for '+v+'.':'Replace '+old+' with '+price+'.')+' Record '+next+' as parent. The tree pays only when '+v+' joins.':
          'Keep the offer of '+old+'. This edge costs '+price+'. Equal offers keep the earlier parent.',{
          ...state(),focus:v,path:[next+v],cell:[1,j+1],reject:!better,
          code:better?'cost[v] = graph[current][v]; parent[v] = current;':'if (graph[current][v] < cost[v])'
        }))
      }
    }
    frames.push(cue(graph,'Read the parents in vertex order','Each town after A contributes one edge. The matrix version scans the vertices each round, giving quadratic time.',{
      table:table(),kept,code:'return sum;',note:names.slice(1).map((n,i)=>parent[i+1]+n).join('  ')+'  cost = '+sum,view:'quiz'
    }))
    return frames
  }
},{
  name:'Change the start',question:'If we start at E, can we still buy AB first?',
  options:[['Yes, it costs only 2','There is no way to reach either A or B from the starting tree yet.'],['No, compare DE and CE','Those are the only two roads leaving E.']],
  answer:1,input:'Starting town',initial:'E',change:'B',exit:'Which start lets Prim open with the same edge as Kruskal?',
  reason:'B or C. Both starts expose the globally cheapest edge BC immediately.',
  run(input){
    const start=input.toUpperCase()
    if(!/^[A-E]$/.test(start))throw Error('Choose A, B, C, D or E.')
    const graph=five(3),inside=new Set([start]),kept:string[]=[]
    let total=0
    const frames=[cue(graph,'Where is the boundary?', 'Imagine electricity has reached only '+start+'. One end of the next cable must already have power.',{focus:start})]
    while(inside.size<5){
      const choices=graph.edges.filter(({id})=>inside.has(id[0])!==inside.has(id[1])).sort((a,b)=>a.weight!-b.weight!)
      const {id,weight}=choices[0]
      const next=inside.has(id[0])?id[1]:id[0]
      frames.push(cue(graph,'Which cables cross?', 'Inspect every crossing from the whole powered region. Ignore cables with both ends inside or both outside.',{
        kept:[...kept],marked:[...inside].join(''),path:choices.map(e=>e.id),note:choices.map(e=>e.id+' · '+e.weight).join('    ')
      }))
      inside.add(next)
      kept.push(id)
      total+=weight!
      frames.push(cue(graph,'Power reaches '+next,'Choose '+id+' for '+weight+'. The next boundary includes every powered town.',{
        focus:next,marked:[...inside].join(''),kept:[...kept],path:[next===id[1]?id:id[1]+id[0]],note:'Bill · '+total
      }))
    }
    frames.push(cue(graph,'Compare the first purchase','Kruskal opens with BC. Prim opened with '+kept[0]+'. Here distinct weights give the same final set of roads from every start.',{
      kept,note:kept.join('  ')+' · '+total,view:'quiz'
    }))
    return frames
  }
}]

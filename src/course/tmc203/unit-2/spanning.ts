import { cue, numberInput, roads, type Film, type Frame } from './film'

export const spanning:Film[]=[{
  name:'Road budget', question:'Four towns, three roads. Do AB, BC and AC connect everyone?',
  options:[['Yes, three is enough','Count the towns you can reach. D still has no road.'],['No, D is isolated','The third road closes a triangle instead of reaching D.']],
  answer:1,input:'Three roads',initial:'AB BC BD',change:'AB AC BC',exit:'Can three roads still leave D isolated? Which test rejects them?',
  reason:'AB, AC and BC leave D outside. On the last road both endpoints already have the same group, so checkTree returns −1.',
  preview:{kept:['AB','BC','AC']},
  run(input){
    const edges=roads('AB2 AC3 BC1 BD4 CD5')
    const picture={points:{A:[65,144],B:[275,45],C:[275,242],D:[495,144]},edges}
    const chosen=input.trim().toUpperCase().split(/[ ,]+/)
    if(chosen.length!==3||new Set(chosen).size!==3||chosen.some(id=>!edges.some(e=>e.id===id)))
      throw Error('Choose three different roads from AB AC BC BD CD.')
    const sum=(ids:string[])=>ids.reduce((s,id)=>s+edges.find(e=>e.id===id)!.weight!,0)
    const frames:Frame[]=[
      cue(picture,'How much road do we need?', 'Five roads cost 15. Imagine paying for every road once. We need a route between every pair of towns.'),
      cue(picture,'Can we remove two?', 'Follow A to C, C to D and D to B. Three roads reach everyone, but the bill is still 12.',{kept:['AC','BD','CD'],path:['AC','CD','DB'],note:'3 + 4 + 5 = 12'}),
      cue(picture,'Keep the towns. Change the roads.', 'AB and BC replace two expensive links. BD still reaches D. The whole network now costs seven.',{kept:['AB','BC','BD'],path:['AB','BC'],note:'2 + 1 + 4 = 7'}),
      cue(picture,'One road too many', 'Add AC. A can already reach C through B. The extra road closes a cycle.',{kept:['AB','BC','BD'],path:['AC'],reject:true}),
      cue(picture,'One road too few', 'Remove AC again, then BD. D stands alone. A cheap disconnected network fails the task.',{kept:['AB','BC'],focus:'D'})
    ]
    function check(ids:string[],trace=false){
      const group:Record<string,string>={A:'0',B:'1',C:'2',D:'3'}
      const kept:string[]=[]
      for(const id of ids){
        const a=group[id[0]],b=group[id[1]]
        if(a!==b){
          for(const v of Object.keys(group))if(group[v]===b)group[v]=a
          kept.push(id)
        }
        if(trace)frames.push(cue(picture,'Check '+id,a===b?'Both towns already belong to group '+a+'. Reject the cycle and return −1.':'Join two groups. Every member of '+b+' now belongs to '+a+'.',{
          kept:[...kept],path:[id],reject:a===b,code:a===b?'if (a == b) return -1;':'cost = cost + weight[i];',
          table:[['Town','A','B','C','D'],['Group',...Object.values(group)]],note:'Cost so far · '+sum(kept)
        }))
        if(a===b)return -1
      }
      return sum(kept)
    }
    const valid:string[][]=[]
    for(let i=0;i<3;i++)for(let j=i+1;j<4;j++)for(let k=j+1;k<5;k++){
      const ids=[edges[i].id,edges[j].id,edges[k].id]
      if(check(ids)>=0)valid.push(ids)
    }
    valid.sort((a,b)=>sum(a)-sum(b))
    frames.push(cue(picture,'Which of the ten triples work?', 'Two triangles fail. Compare the remaining eight bills to establish the minimum.',{
      table:[['Roads','Bill'],...valid.map(t=>[t.join(' '),String(sum(t))])],cell:[1,1],kept:valid[0]
    }))
    const bill=check(chosen,true)
    frames.push(cue(picture,'What did checkTree prove?',bill<0?'This triple fails. No price can make it a spanning tree.':
      'This program checks just one triple. Compare its bill with the minimum of '+sum(valid[0])+'.',{
        kept:chosen,note:'cost = '+bill,code:'printf("cost = %d", checkTree());',view:'quiz'
      }))
    return frames
  }
},{
  name:'All three trees',question:'AB costs 2, AC costs 3 and BC costs 1. Which road can we remove to save the most?',
  options:[['BC','Removing the cheapest edge leaves the two most expensive ones.'],['AC','Removing the most expensive edge still leaves a path between every town.']],
  answer:1,input:'Price of AC',initial:'3',change:'2',exit:'Can two different trees have exactly the same minimum bill?',
  reason:'With AC at 2, keep BC for 1 and either AB or AC for 2. Both trees cost 3.',
  run(value){
    const edges=roads('AB2 AC'+numberInput(value)+' BC1')
    const picture={points:{A:[80,225],B:[280,48],C:[480,225]},edges}
    const rows=[['Omit','Keep','Bill']]
    const frames=[cue(picture,'Shrink to three towns','Remove one side of the triangle. The remaining two roads still connect the three towns.')]
    for(const e of edges){
      const rest=edges.filter(other=>other!==e)
      const cost=rest[0].weight!+rest[1].weight!
      const kept=rest.map(r=>r.id)
      rows.push([e.id,kept.join(' '),String(cost)])
      frames.push(cue(picture,'Leave out '+e.id,'Keep '+kept.join(' and ')+'. Add their prices once each.',{
        kept,path:[e.id],reject:true,table:[...rows],note:rest.map(r=>r.weight).join(' + ')+' = '+cost
      }))
    }
    const best=Math.min(...rows.slice(1).map(r=>Number(r[2])))
    const winners=rows.filter(r=>Number(r[2])===best)
    frames.push(cue(picture,'How many winners?',winners.length>1?'Both winning alternatives cost the same. A minimum tree can have company.':'Only one choice gives this smallest total. Change AC to 2 to look for a tie.',{
      table:rows,kept:winners[0][1].split(' '),note:'Minimum '+best+' · '+winners.map(r=>r[1]).join(' or '),view:'quiz'
    }))
    return frames
  }
}]

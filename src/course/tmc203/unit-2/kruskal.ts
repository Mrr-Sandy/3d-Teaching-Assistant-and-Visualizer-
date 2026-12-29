import { cue, five, numberInput, type Film } from './film'

export const kruskal:Film[]=[{
  name:'Sort & join',question:'BC and AB are in. AC costs only 3. Should we buy it?',
  options:[['Buy AC','A low price cannot connect two groups that have already merged.'],['Skip AC','A reaches C through B. AC would close a cycle.']],
  answer:1,input:'Weight of AC',initial:'3',change:'1',exit:'If AC costs 1, which edge of the triangle gets rejected? Explain the tie order.',
  reason:'Stable sorting keeps AC before BC at 1. Both join different groups. AB would close the triangle and is skipped.',
  preview:{kept:['BC','AB']},
  run(value){
    const graph=five(numberInput(value))
    const sorted=[...graph.edges].sort((a,b)=>a.weight!-b.weight!)
    const names='ABCDE'
    const group=names.split('').map((_,i)=>String(i)), kept:string[]=[]
    let cost=0
    const frames=[
      cue(graph,'Which road can we buy first?', 'Five separate towns need four successful joins. A road can be cheap and still be useless.'),
      cue(graph,'Put every price in order','Bubble sort compares adjacent entries. Equal prices keep their input order. The cheapest available edge comes first.',{
        code:'sortEdges();',note:sorted.map(e=>e.id+' '+e.weight).join('  ·  '),path:[sorted[0].id]
      })
    ]
    const table=()=>[['Town',...names],['Group',...group]]
    for(const {id,weight} of sorted){
      const a=group[names.indexOf(id[0])],b=group[names.indexOf(id[1])]
      frames.push(cue(graph,'Test '+id+' · '+weight,'Read the two group labels. '+id[0]+' belongs to '+a+' and '+id[1]+' belongs to '+b+'.',{
        table:table(),kept:[...kept],path:[id],code:'if (a != b)',note:'Accepted · '+kept.length+' / 4'
      }))
      if(a!==b){
        for(let i=0;i<group.length;i++)if(group[i]===b)group[i]=a
        kept.push(id)
        cost+=weight!
      }
      frames.push(cue(graph,(a===b?'Skip ':'Keep ')+id,a===b?
        'Both ends share a group. A path already exists, so this edge would close a cycle. The bill stays at '+cost+'.':
        'Merge every member of group '+b+' into '+a+'. Add '+weight+' once to the bill.',{
          table:table(),kept:[...kept],reject:a===b,path:[id],code:a===b?'if (a != b)':'group[v] = a;',note:kept.join('  ')+' · cost '+cost
        }))
      if(kept.length===4)break
    }
    frames.push(cue(graph,'Why stop at four?', 'Five towns now share one group. The supplied bubble sort costs quadratic work in the edge count. Each accepted join scans all vertices.',{
      kept,note:kept.join('  ')+'  cost = '+cost,code:'return cost;',view:'quiz'
    }))
    return frames
  }
},{
  name:'Inside sortEdges',question:'If AC weighs 3 and BC weighs 1, what must travel with the price during a swap?',
  options:[['Both endpoints','Each list entry stores from, to and weight together.'],['Only the price','The road would keep the wrong price. Move the complete edge record.']],
  answer:0,input:'Weight of AC',initial:'3',change:'1',exit:'When AC and BC tie, which one remains earlier in the sorted list?',
  reason:'AC. The supplied sort swaps only on a strict greater-than comparison.',
  run(value){
    const picture=five(numberInput(value))
    const list=[...picture.edges]
    const table=()=>[['Road',...list.map(e=>e.id)],['Price',...list.map(e=>String(e.weight))]]
    const frames=[cue(picture,'Which record should move?', 'Read the input order across the table. The roads stay where they are on the map.',{table:table()})]
    let checks=0,swaps=0
    for(let i=0;i<list.length-1;i++){
      for(let j=0;j<list.length-1-i;j++){
        const a=list[j],b=list[j+1]
        checks++
        const swap=a.weight!>b.weight!
        if(swap||i===0)frames.push(cue(picture,'Compare '+a.id+' and '+b.id,swap?'The larger price is on the left. Move the whole record.':'Already in order. Equal prices keep their original order.',{
          table:table(),path:[a.id,b.id],cell:[1,j+1],code:'if (list[j].weight > list[j + 1].weight)',note:'Comparison '+checks
        }))
        if(swap){
          list[j]=b
          list[j+1]=a
          swaps++
          frames.push(cue(picture,'Keep the price with the road',b.id+' now precedes '+a.id+'. No road has been purchased.',{
            table:table(),path:[b.id],cell:[1,j+1],code:'list[j + 1] = temp;',note:'Swaps · '+swaps
          }))
        }
      }
      frames.push(cue(picture,'Pass '+(i+1)+' complete','The sorted tail now contains '+(i+1)+' records. Leave it out of the next scan.',{
        table:table(),cell:[1,list.length-i],note:'Comparisons so far · '+checks
      }))
    }
    frames.push(cue(picture,'Count the comparisons','Six plus five plus four plus three plus two plus one. This bubble sort continues even if a pass makes no swaps.',{
      note:checks+' comparisons · '+swaps+' swaps · O(E²)',table:table(),view:'quiz'
    }))
    return frames
  }
}]

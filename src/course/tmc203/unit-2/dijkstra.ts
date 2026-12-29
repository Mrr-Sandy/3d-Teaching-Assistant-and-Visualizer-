import { cue, numberInput, roads, show, type Film } from './film'

export const dijkstra:Film[]=[{
  name:'Distances from A',question:'A reaches B directly for 4. Is that fare final as soon as we see it?',
  options:[['Yes, it is direct','C still has a smaller tentative fare. Explore C before settling B.'],
    ['No, try C first','Reach C for 1, then pay 2 to B. The total is 3.']],
  answer:1,input:'Weight of BC',initial:'2',change:'5',exit:'With BC at 5, which parent of B survives? Does an equal route to D replace its parent?',
  reason:'A remains the parent of B. D costs 9 via C and also 9 via B. The strict comparison keeps C.',
  run(value){
    const picture={points:{A:[50,145],B:[199,44],C:[199,245],D:[358,145],E:[510,145]},edges:roads('AB4 AC1 BC'+numberInput(value)+' BD5 CD8 DE3')}
    const names=[...'ABCDE'],distance=[0,Infinity,Infinity,Infinity,Infinity],parent=names.map(()=>'–')
    const done=new Set<string>()
    const snapshot=()=>({
      marked:[...done].join(''),
      table:[['Town',...names],['From A',...distance.map(show)],['Via',...parent],['Final',...names.map(n=>done.has(n)?'✓':'·')]]
    })
    const frames=[cue(picture,'What is a fare from A?', 'These roads work both ways. Start at A for zero. A fare includes every road from A, unlike a single offer in Prim.',{
      ...snapshot(),focus:'A',code:'distance[start] = 0;'
    })]
    while(done.size<names.length){
      const current=names.filter(n=>!done.has(n)).sort((a,b)=>distance[names.indexOf(a)]-distance[names.indexOf(b)])[0]
      const i=names.indexOf(current)
      done.add(current)
      frames.push(cue(picture,'Settle '+current+' at '+distance[i],current==='A'?'A has the least unsettled fare. Scan its row for neighbours.':
        'No unsettled town is closer. Nonnegative roads cannot turn a later departure into a cheaper route to '+current+'.',{
          ...snapshot(),focus:current,code:'done[current] = 1;',cell:[3,i+1],note:'Settled · '+[...done].join(' → ')
        }))
      for(const [j,v] of names.entries()){
        if(done.has(v))continue
        const edge=picture.edges.find(e=>e.id===current+v||e.id===v+current)
        if(!edge)continue
        const old=distance[j],candidate=distance[i]+edge.weight!,better=candidate<old
        if(better){distance[j]=candidate;parent[j]=current}
        frames.push(cue(picture,'Can '+current+' improve '+v+'?',better?
          (old===Infinity?'First route to '+v+'.':'Replace '+old+' with '+candidate+'.')+' Record '+current+' as its predecessor. This price is still tentative.':
          'Keep '+old+' via '+parent[j]+'. '+(candidate===old?'Equal fares leave the earlier parent in place.':'The alternative costs more.'),{
          ...snapshot(),focus:v,path:[current+v],cell:[1,j+1],reject:!better,
          note:distance[i]+' + '+edge.weight+' = '+candidate+' · old '+show(old),
          code:better?'distance[v] = newDistance; parent[v] = current;':'if (newDistance < distance[v])'
        }))
      }
    }
    const path=['E'],links:string[]=[]
    while(path[0]!=='A'){
      const v=path[0],u=parent[names.indexOf(v)]
      path.unshift(u)
      links.unshift(u+v)
      frames.push(cue(picture,'Read the parents backwards',v+' was reached from '+u+'. Follow the saved parent until the source is reached.',{
        ...snapshot(),focus:u,path:[v+u],kept:picture.edges.filter(e=>links.some(id=>id===e.id||id===e.id[1]+e.id[0])).map(e=>e.id),
        note:path.join(' → '),cell:[2,names.indexOf(v)+1]
      }))
    }
    frames.push(cue(picture,'Trace the route from A','The route to E costs '+distance[4]+'. The matrix implementation searches for the least fare and scans one row in each round. That takes quadratic time.',{
      ...snapshot(),path:links,note:names.map((n,i)=>n+'='+distance[i]).join('  '),code:'printf("%c=%d ", name[v], distance[v]);',view:'quiz'
    }))
    return frames
  }
},{
  name:'One edge or whole trip?',question:'A → C costs 1, C → B costs 2. What price does Dijkstra offer B through C?',
  options:[['2','That is the last road alone. You still have to get to C.'],['3','Dijkstra adds the fare already paid to reach C.']],
  answer:1,input:'Price of BC',initial:'2',change:'5',exit:'Try BC = 5. Why does the route through C lose even though C finishes first?',
  reason:'The full fare is 1 + 5 = 6. Direct AB costs 4. Settling C establishes only the fare to C.',
  run(value){
    const price=numberInput(value),via=1+price
    const picture={points:{A:[74,220],C:[280,42],B:[486,220]},edges:roads('AB4 AC1 BC'+price)}
    return [
      cue(picture,'Zoom in on A, B and C','Every trip begins at A. Compare a network builder paying for one new road with a passenger paying for the entire trip.'),
      cue(picture,'Why can C be final?', 'Going through B already costs four before any further travel. Nonnegative roads cannot bring four below one.',{
        kept:['AC'],path:['AC'],marked:'AC',note:'C = 1 · B = 4',focus:'C'
      }),
      cue(picture,'Prim asks about the last road','Connecting B from C costs '+price+'. Compare that single edge with AB for four.',{
        path:['CB'],kept:['AC'],note:'Offer · '+price+'   /   Best connection · '+Math.min(price,4)
      }),
      cue(picture,'Dijkstra asks about the whole route','Include the one already paid to reach C. The route through C costs '+via+'.',{
        path:['AC','CB'],note:'1 + '+price+' = '+via,code:'newDistance = distance[current] + graph[current][v];'
      }),
      cue(picture,'Which route survives?',via<4?'Update B and save C as its parent.':via===4?'The two fares tie. A strict comparison keeps the direct parent.':'Keep the direct route. Reaching C first does not make every trip through C cheaper.',{
        path:via<4?['AC','CB']:['AB'],code:'if (newDistance < distance[v])',note:'Best fare · '+Math.min(4,via),view:'quiz'
      })
    ]
  }
}]

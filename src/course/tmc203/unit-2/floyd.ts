import { cue, numberInput, roads, show, type Film, type Picture } from './film'

function setup(value:string){
  const picture:Picture={points:{A:[78,220],B:[280,42],C:[482,220]},edges:roads('AB4 AC'+numberInput(value)+' BA6 BC2 CA3'),directed:true}
  const names=[...'ABC']
  const d=names.map(a=>names.map(b=>a===b?0:picture.edges.find(e=>e.id===a+b)?.weight??Infinity))
  const table=()=>[['→',...names],...d.map((r,i)=>[names[i],...r.map(show)])]
  return {picture,names,d,table}
}

export const floyd:Film[]=[{
  name:'Read a cell',question:'A → C costs 11. Should the table keep 11 just because that road is direct?',
  options:[['Keep 11','One edge can cost more than two. Add both legs through B.'],['Replace it with 6','A → B costs 4 and B → C costs 2.']],
  answer:1,input:'Direct A → C',initial:'11',change:'5',exit:'What happens if the direct route costs exactly 6?',
  reason:'The two fares tie. The strict comparison leaves the cell at 6.',
  run(value){
    const {picture,d,table}=setup(value)
    const through=d[0][1]+d[1][2],old=d[0][2]
    const frames=[cue(picture,'Read from row to column','Row A, column C gives the direct fare. C to A is a separate arrow with its own price.',{
      table:table(),path:['AC'],cell:[1,3],note:'A → C = '+old
    }),cue(picture,'Where do we change buses?', 'Read A to B from row A and B to C from row B. Add both fares before comparing.',{
      table:table(),path:['AB','BC'],focus:'B',note:'4 + 2 = '+through
    })]
    d[0][2]=Math.min(through,old)
    frames.push(cue(picture,'One comparison through B',through<old?'The fare improves. Replace just this cell.':'No strict improvement. Leave the old entry untouched.',{
      table:table(),cell:[1,3],path:through<old?['AB','BC']:['AC'],note:'min('+old+', '+through+') = '+d[0][2],view:'quiz'
    }))
    return frames
  }
},{
  name:'All pairs',question:'C has no direct road to B. Must its distance stay infinite?',
  options:[['No, allow A','C → A and A → B supply the missing connection.'],['Yes, the arrow is missing','Infinity here describes our current knowledge. A route can use other towns.']],
  answer:0,input:'Direct A → C',initial:'11',change:'5',exit:'After which middle vertex can B reach A for less than 6?',
  reason:'Allow C. The fare from B to C is 2 and C to A is 3, so the total falls to 5.',
  run(value){
    const {picture,d,names,table}=setup(value)
    const frames=[cue(picture,'Start with direct routes','Zero stays on the diagonal. Infinity marks a missing road. The example program uses 999 for infinity.',{table:table(),cell:[3,2]})]
    let tests=0
    for(const [k,middle] of names.entries()){
      frames.push(cue(picture,'Allow '+middle+' as a stop','Use the best fares already known. Check every ordered pair with '+middle+' as the new possible stop.',{
        table:table(),focus:middle,code:'for (middle = 0; middle < total; middle++)'
      }))
      for(const [i,a] of names.entries())for(const [j,b] of names.entries()){
        tests++
        const old=d[i][j],left=d[i][k],right=d[k][j],via=left+right
        if(via<old)d[i][j]=via
        if(i===j||i===k||j===k)continue
        const path=[a+middle,middle+b].flatMap(id=>id==='CB'?['CA','AB']:id==='AC'&&d[0][2]<Number(value)?['AB','BC']:[id])
        frames.push(cue(picture,a+' → '+b+' through '+middle, via<old?
          'The new route costs '+via+'. Replace '+show(old)+' in row '+a+', column '+b+'.':
          'The detour costs '+show(via)+'. Keep '+old+' because the route must be strictly cheaper.',{
            table:table(),cell:[i+1,j+1],focus:middle,path,code:via<old?'distance[from][to] = through;':'if (through < distance[from][to])',
            note:show(left)+' + '+show(right)+' = '+show(via)+'   ·   old '+show(old)
          }))
      }
    }
    frames.push(cue(picture,'Read every shortest fare','Three choices in each of three loops give 27 tests. We showed the distinct endpoints. The other checks leave these fares unchanged.',{
      table:table(),code:'printMatrix();',note:tests+' comparisons · O(V³) time · O(V²) space',view:'quiz'
    }))
    return frames
  }
}]

import { cue, roads, type Film, type Frame, type Picture } from './film'

const points = {a:[280,39], b:[147,142], c:[413,142], d:[75,248], e:[210,248], f:[350,248], g:[485,248]}
const edges = roads('ab ac bd be cf cg')
const order = 'abcdefg'
const data = [8,4,12,2,6,10,14]

const search: Film = {
  name:'Find 10', question:'To find 10, can we skip the entire subtree rooted at 4?',
  options:[['Yes, all are below 8','The search tree orders the whole left subtree below 8.'],
    ['No, check every leaf','That is necessary in an unordered tree. This one has a search rule.']],
  answer:0, input:'Search for (0–99)',initial:'10',change:'11',
  exit:'If the search misses, which missing child ends it?',
  reason:'Try 11. Follow 8 → 12 → 10. Eleven is greater than ten, but 10 has no right child.',
  run(value){
    if(!/^\d{1,2}$/.test(value)) throw Error('Use a whole number from 0 to 99.')
    const target=+value
    const labels=Object.fromEntries(data.map((x,i)=>[order[i],String(x)]))
    const tree={points,edges,labels}
    const row={points:Object.fromEntries(data.map((_,i)=>[order[i],[58+i*74,143]])),edges:[],labels}
    const result=[cue(tree,'What does the branch tell us?', 'The left branch contains smaller keys. Compare this with the same values stored in arrival order.')]
    let checks=0
    for(const x of data){
      const i=checks++
      result.push(cue(row,'Scan for '+target, x===target?'Found at index '+i+'. Stop here.': x+' differs from '+target+'. '+(i===6?'The array ends here.':'Check the next slot.'),{
        focus:order[i],marked:order.slice(0,i),note:'Array checks · '+checks
      }))
      if(x===target) break
    }
    let i=0
    const path:string[]=[]
    while(i<data.length){
      const key=data[i], id=order[i], next=i*2+(target<key?1:2)
      const found=key===target, stop=found || next>=data.length
      result.push(cue(tree,'Search for '+target,found?'Found '+target+'. The ordering let us ignore branches outside the search path.':
        target+(target<key?' < ':' > ')+key+'. Go '+(target<key?'left':'right')+(stop?' to a missing child. The key is absent.':'.'),{
        focus:id,kept:[...path],path:path.slice(-1),note:'Tree checks · '+(path.length+1)+'   /   Array checks · '+checks
      }))
      if(stop) break
      path.push(id+order[next])
      i=next
    }
    result.push(cue(tree,'Would every tree save work?', 'Only an ordering rule lets us discard a branch. A chain can still take n checks.',{kept:path,view:'quiz',note:'Search work follows the height.'}))
    return result
  }
}

const expression: Film = {
  name:'Build & evaluate', question:'Read 5, then 2, then minus. Which number becomes the right child?',
  options:[['5','Five went in first. It lies below the second operand.'],['2','The most recent operand comes off first and goes on the right.']],
  answer:1,input:'Right operand (0–9)',initial:'2',change:'8',exit:'Which branch can change the sign of the result?',
  reason:'The right branch. At 8, the subtraction gives −3. The other branch still returns 7, so the product is −21.',
  preview:{picture:{points:{a:[160,145],b:[280,145],c:[400,145]},edges:[],labels:{a:'5',b:'2',c:'−'}},title:'Postfix tokens 5, 2, minus'},
  run(value){
    if(!/^\d$/.test(value)) throw Error('Enter one digit from 0 to 9.')
    const labels:Record<string,string>={a:'×',b:'+',c:'−',d:'3',e:'4',f:'5',g:value}
    const stack:string[]=[], built:string[]=[], links:string[]=[]
    const picture=():Picture=>({points:Object.fromEntries(built.map(id=>[id,points[id as keyof typeof points]])),labels:{...labels},edges:edges.filter(e=>links.includes(e.id))})
    const postfix='34+5'+value+'-*'
    const frames:Frame[]=[cue({points,edges,labels},'Which work must finish first?', 'The two branches hold the two brackets. Rebuild them from postfix, then evaluate from the leaves.',{note:postfix})]
    for(const id of 'debfgca'){
      built.push(id)
      if('abc'.includes(id)){
        for(const side of ['right','left']){
          const child=stack.pop()!
          links.push(id+child)
          frames.push(cue(picture(),'Attach the '+side+' child',labels[child]+' comes off the stack. It is the '+side+' operand of '+labels[id]+'.',{
            focus:child,path:[id+child],code:'newNode->'+side+' = stack[top];',note:'Waiting roots · '+(stack.map(k=>labels[k]).join(' ')||'empty')
          }))
        }
      }
      stack.push(id)
      frames.push(cue(picture(),'Read '+labels[id]+' in '+postfix,'Keep this '+('abc'.includes(id)?'whole subtree':'leaf')+' on the stack for the next operator.',{
        focus:id,note:'Stack · '+stack.map(k=>labels[k]).join(' '),code:'stack[top] = newNode;'
      }))
    }
    function evaluate(id:string):number{
      const kids=edges.filter(e=>e.id[0]===id).map(e=>e.id[1])
      if(!kids.length) return Number(labels[id])
      const left=evaluate(kids[0]),right=evaluate(kids[1]),op=labels[id]
      const result=op==='+'?left+right:op==='−'?left-right:left*right
      labels[id]=String(result)
      frames.push(cue(picture(),id==='a'?'Return the root value':'Resolve one bracket',left+' '+op+' '+right+' = '+result+'. '+(id==='a'?'Both branches have returned.':'Pass this value to the root.'),{
        focus:id,path:kids.map(k=>k+id),code:'return leftValue '+(id==='a'?'*':id==='b'?'+':'-')+' rightValue;',note:'(3 + 4) × (5 − '+value+')'
      }))
      return result
    }
    const result=evaluate('a')
    frames.push(cue(picture(),'What does main print?', 'The root returns '+result+'. Reversing the subtraction would change the sign for unequal operands.',{code:'printf("%d", findValue(root));',note:'Output · '+result,view:'quiz'}))
    return frames
  }
}
export const trees=[search,expression]

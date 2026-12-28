// Run from the project root. Only the chosen recipe is printed.
const recipes = {
  ring: [
    'ringTravel',
    'const point = ringTravel(0, 3, 4, p, 28) // x in slots, y in pixels',
    'For one neighboring index change. Keep the cells fixed. Multiply x by the slot pitch and add the origin. Use negative lift for a lower lane. Handle empty markers and nonadjacent jumps separately.',
  ],
  row: [
    'MemoryRow',
    '<MemoryRow before={before} after={after} p={p} label="Move S2 to slot zero" active="S2" cursor={{index:0,label:"S2"}} />',
    'Each list uses {id:string,label:string|number}. Track by ID even for duplicates. Give one swap, insertion, removal or shift per transition. Keep cursor out of a crossing lane. For custom 3D blocks see src/RecordExercise.tsx.',
  ],
  network: [
    'NetworkMotion',
    '<NetworkMotion before={a} after={b} p={p} directed focus="B" label="Redirect A to B" />',
    'Each frame is {nodes:[{id,label,x,y}],links:[["A","B"]]}. Use unique IDs in the same 560 × 290 space. Place nodes before connecting. Compute rotations from the real tree. For traversal keep layout fixed and supply trace={["A","B"]}. No loops or parallel links.',
  ],
  edge: [
    'Connector, Pointer, Token',
    '<svg viewBox="0 0 360 180" role="img" aria-label="A points to B"><Token at={{x:65,y:50}} label="A"/><Connector from={{x:114,y:50}} to={{x:246,y:50}} p={p} arrow bend={14}/><Token at={{x:295,y:50}} label="B"/><Pointer at={{x:65,y:85}} label="head"/></svg>',
    'Use one coordinate system. Pass points on object boundaries. bend is signed vertical lift.',
  ],
  focus: [
    'Camera, Stroke, InkRing, Pulse',
    '<svg viewBox="0 0 460 200" role="img" aria-label="Focus on the selected value"><Camera to={{x:-40,y:-20,zoom:1.2}} p={p}><Stroke d="M100 140 Q155 133 205 140" p={p}/></Camera></svg>',
    'Inside an SVG Camera transform the whole subject with its connectors. For HTML use <Pulse p={p}>{value}</Pulse> or wrap <InkRing p={p}/> in a sized box over a mark.',
  ],
  quiz: [
    'ChoiceCheck',
    '<ChoiceCheck label="Next departure" choices={choices} selected={answer} onChoose={setAnswer} prompt="Which item leaves first?" />',
    'choices is an array of {id,label,correct,feedback}. Control selected with string|null. Give each answer a reason. Stop speech on user input and clear state on replay.',
  ],
  time: [
    'phase',
    'const p=phase(cueMs, 250, 560)',
    'Use the existing video clock in ms. Reduced motion or a paused jump should get the settled pose. The model owns state, timing never decides what the operation did.',
  ],
  manual: [
    'useMotion',
    'const p=useMotion(swapped ? 1 : 0, 700)',
    'Call in a component. Reverses from the current pose and respects reduced motion. For direct range input pass its normalized value as p. Use phase instead when a player already owns time.',
  ],
}
export function recipe(keys) {
  if (!keys.length) return 'Pick one or two: ' + Object.keys(recipes).join(' | ')
  const list = Array.from(new Set(keys)).map((k) => {
    if (!Object.hasOwn(recipes, k)) throw Error('Unknown recipe. ' + recipe([]))
    return recipes[k]
  })
  return (
    'import { ' +
    list.map((r) => r[0]).join(', ') +
    " } from './motion'\n" +
    list.map(([, code, note]) => code + '\n' + note).join('\n')
  )
}
try {
  console.log(recipe(process.argv.slice(2)))
} catch (e) {
  console.error(e.message)
  process.exitCode = 1
}

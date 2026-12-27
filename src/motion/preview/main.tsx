import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Camera,
  ChoiceCheck,
  Connector,
  InkRing,
  MemoryRow,
  NetworkMotion,
  Pointer,
  Stroke,
  Token,
  phase,
  useMotion,
  type NetworkFrame,
  type Link,
} from '../index'
import './preview.css'

const scenes = [
  [
    'Swap',
    'Follow the values',
    'Two items cross on separate paths. The slot labels stay in place.',
    'MemoryRow',
  ],
  [
    'Insert',
    'Make room for 8',
    'Shift the last two values into the available space, then place 8. Reverse to remove it.',
    'MemoryRow',
  ],
  [
    'Links',
    'Insert B after A',
    'Link B to C first. Then redirect A to B so the tail stays reachable.',
    'NetworkMotion',
  ],
  [
    'Rotate',
    'Lift the right child',
    'A left rotation promotes 30. Its left subtree, 25, becomes the right child of 20.',
    'NetworkMotion',
  ],
  [
    'Traverse',
    'Follow the frontier',
    'Breadth-first discovery from A. Edges light up in discovery order.',
    'NetworkMotion',
  ],
  [
    'Focus',
    'Guide the eye',
    'Move the camera toward a mark. Draw the line and ring only after the view settles.',
    'Camera · Token · Stroke · InkRing',
  ],
  [
    'Question',
    'Which value leaves first?',
    'The values enter a queue from left to right. Choose a value to test your prediction.',
    'ChoiceCheck · Pointer',
  ],
]
const items = [7, 3, 9, 5].map((label, i) => ({ id: 'v' + i, label }))
const point = (id: string, x: number, y: number) => ({ id, label: id, x, y })
const chain: NetworkFrame = { nodes: [point('A', 100, 170), point('C', 460, 170)], links: [['A', 'C']] }
const saved: NetworkFrame = {
  nodes: [...chain.nodes, point('B', 280, 65)],
  links: [
    ['A', 'C'],
    ['B', 'C'],
  ],
}
const linked: NetworkFrame = {
  nodes: [chain.nodes[0], point('B', 280, 170), chain.nodes[1]],
  links: [
    ['A', 'B'],
    ['B', 'C'],
  ],
}
const tree: NetworkFrame = {
  nodes: [
    point('20', 220, 40),
    point('10', 100, 145),
    point('30', 360, 145),
    point('25', 270, 250),
    point('40', 460, 250),
  ],
  links: [
    ['20', '10'],
    ['20', '30'],
    ['30', '25'],
    ['30', '40'],
  ],
}
const rotated: NetworkFrame = {
  nodes: [
    point('30', 340, 40),
    point('20', 200, 145),
    point('40', 460, 145),
    point('10', 100, 250),
    point('25', 290, 250),
  ],
  links: [
    ['30', '20'],
    ['20', '10'],
    ['20', '25'],
    ['30', '40'],
  ],
}
const graph: NetworkFrame = {
  nodes: [
    point('A', 70, 145),
    point('B', 220, 54),
    point('C', 220, 236),
    point('D', 412, 54),
    point('E', 412, 236),
  ],
  links: [
    ['A', 'B'],
    ['A', 'C'],
    ['B', 'D'],
    ['C', 'E'],
    ['D', 'E'],
  ],
}
function discover(edges: readonly Link[], start: string) {
  const queue = [start],
    seen = new Set(queue),
    steps: Link[] = []
  for (const node of queue) {
    for (const [x, y] of edges) {
      const other = x === node ? y : y === node ? x : null
      if (other && !seen.has(other)) {
        steps.push([node, other])
        seen.add(other)
        queue.push(other)
      }
    }
  }
  return steps
}
const discovery = discover(graph.links, 'A')
const input = ['7', '3', '9']
const front = input[0]

function Demo({ scene, p }: { scene: number; p: number }) {
  const [answer, pick] = useState<string | null>(null)
  if (scene === 0 || scene === 1) {
    const after =
      scene === 0
        ? [items[1], items[0], items[2], items[3]]
        : [...items.slice(0, 2), { id: 'new', label: 8 }, ...items.slice(2)]
    return (
      <MemoryRow
        before={items}
        after={after}
        p={p}
        active={scene === 0 ? 'v0' : 'new'}
        label={scenes[scene][2]}
      />
    )
  }
  if (scene === 2)
    return p < 0.5 ? (
      <NetworkMotion
        before={chain}
        after={saved}
        p={p * 2}
        directed
        label="Prepare B and connect it to C"
      />
    ) : (
      <NetworkMotion
        before={saved}
        after={linked}
        p={2 * p - 1}
        directed
        label="Replace A to C with A to B"
      />
    )
  if (scene === 3)
    return (
      <NetworkMotion before={tree} after={rotated} p={p} directed focus="30" label={scenes[scene][2]} />
    )
  if (scene === 4) {
    const progress = p * discovery.length
    const index = Math.min(discovery.length - 1, Math.floor(progress))
    const path = discovery[index]
    return (
      <>
        <NetworkMotion
          before={graph}
          trace={path}
          p={progress - index}
          focus={p === 1 ? path[1] : path[0]}
          label={scenes[scene][2]}
        />
        <div className="order">
          Discovered · {['A', ...discovery.slice(0, Math.floor(progress)).map((e) => e[1])].join(' → ')}
        </div>
      </>
    )
  }
  if (scene === 5)
    return (
      <svg viewBox="0 0 560 290" aria-label="Zoom toward Asha’s mark and circle 91" role="img">
        <Camera to={{ x: -126, y: -68, zoom: 1.45 }} p={phase(p, 0, 0.4)}>
          <Token at={{ x: 199, y: 144 }} label="Asha" width={110} />
          <Connector
            from={{ x: 261, y: 144 }}
            to={{ x: 317, y: 144 }}
            p={phase(p, 0.38, 0.23)}
            color="#80d6f8"
            arrow
          />
          <Token at={{ x: 364, y: 144 }} width={70} label={91} fill="#bdffe2" />
          <svg x={310} y={108} width={108} height={72} viewBox="0 0 92 60">
            <InkRing p={phase(p, 0.55, 0.45)} color="#ffcb6a" />
          </svg>
          <Stroke d="M154 176 Q204 171 246 176" p={phase(p, 0.4, 0.38)} color="#ffcb6a" />
        </Camera>
      </svg>
    )
  return (
    <div className="check">
      <svg viewBox="0 0 460 170" role="img" aria-label="7 entered first, followed by 3 and 9">
        {input.map((v, i) => (
          <Token
            at={{ x: 110 + i * 120, y: 57 }}
            key={v}
            label={v}
            size={24}
            fill={v === answer ? '#ffd483' : '#e8f4ff'}
          />
        ))}
        <Pointer at={{ x: 110, y: 90 }} label="Front" color="#8decd3" />
      </svg>
      <ChoiceCheck
        label="First departure"
        selected={answer}
        onChoose={pick}
        choices={input.map((v) => ({
          id: v,
          label: v,
          correct: v === front,
          feedback:
            v === front
              ? 'Correct. The first arrival leaves first.'
              : 'Look at the front of the queue. Try again.',
        }))}
        prompt="Choose a value."
      />
    </div>
  )
}

function Controls({ scene }: { scene: number }) {
  const [goal, setGoal] = useState(0)
  const [manual, scrub] = useState(false)
  const p = useMotion(goal, manual ? 0 : scene === 4 ? 3700 : 1700)
  const run = () => {
    scrub(false)
    setGoal(goal === 1 ? 0 : 1)
  }
  return (
    <div>
      <div className="space">
        <Demo scene={scene} p={p} />
        {(scene === 2 || scene === 3) && (
          <div className="order">Dashed links show the proposed change.</div>
        )}
      </div>
      {scene !== 6 && (
        <div className="actions">
          <button onClick={run}>{goal === 1 ? '← Reverse' : 'Run motion →'}</button>
          <input
            type="range"
            aria-label="Motion progress"
            value={Math.round(p * 100)}
            min="0"
            max="100"
            onChange={(e) => {
              scrub(true)
              setGoal(Number(e.target.value) / 100)
            }}
          />
          <output>{Math.round(p * 100)}%</output>
        </div>
      )}
    </div>
  )
}
function Gallery() {
  const [scene, setScene] = useState(0)
  const [, title, desc, component] = scenes[scene]
  return (
    <main>
      <header>
        <strong>
          Slate <span>/</span> Animation library
        </strong>
        <span>React · SVG</span>
      </header>
      <nav aria-label="Component examples">
        {scenes.map(([name], i) => (
          <button key={name} aria-pressed={scene === i} onClick={() => setScene(i)}>
            {name}
          </button>
        ))}
      </nav>
      <article>
        <div className="intro">
          <small>EXAMPLE 0{scene + 1}</small>
          <h1>{title}</h1>
          <p>{desc}</p>
          <code>{component}</code>
        </div>
        <Controls key={scene} scene={scene} />
      </article>
      <footer>
        Use the same components with a playback clock or a manual control. Reduced motion follows the
        system setting.
      </footer>
    </main>
  )
}
createRoot(document.getElementById('root')!).render(<Gallery />)

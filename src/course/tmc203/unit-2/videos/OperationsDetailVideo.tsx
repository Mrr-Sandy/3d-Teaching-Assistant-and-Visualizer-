import { useState } from 'react'
import { ChoiceCheck } from '../../../../motion'
import { TreeVideoShell } from './TreeVideoShell'
import { search, insert, remove, count, height, timeCode, timeMath, program } from './operationsStories'
import './operationsScenes.css'
import { OperationScene } from './OperationScenes'
import { durationFor } from './generalTreesVideoStories'

export type OperationKind =
  'search' | 'insert' | 'delete' | 'count' | 'height' | 'timeCode' | 'timeMath' | 'program'
const stories = { search, insert, delete: remove, count, height, timeCode, timeMath, program }
const order: OperationKind[] = [
  'search',
  'insert',
  'delete',
  'count',
  'height',
  'timeCode',
  'timeMath',
  'program',
]
const code: Record<OperationKind, string[]> = {
  search: [
    'if (root->data == value) return root;',
    'found = search(root->child[i], value);',
    'if (found != NULL) return found;',
    'return found;',
    'return NULL;',
  ],
  insert: [
    'parent = search(root, parentValue);',
    'newNode = malloc(sizeof(struct node));',
    'parent->child[place] = createNode(value);',
    'parent->childCount = place + 1;',
    'if (parent->childCount == MAX) return;',
  ],
  delete: [
    'if (child->childCount == 0)',
    'if (child->childCount == 0)',
    'free(parent->child[place]);',
    'parent->child[place] = parent->child[place + 1];',
    'parent->childCount--;',
  ],
  count: [
    'return 1;',
    'return 1;',
    'count += countNodes(root->child[i]);',
    'return 1;',
    'return count;',
  ],
  height: ['return 0;', 'return 0;', 'tallest = childHeight;', 'return 0;', 'return tallest + 1;'],
  timeCode: [
    'search(root, value)',
    'insert(root, parentValue, value)',
    'deleteLeaf(root, value)',
    'countNodes(root)',
    'findHeight(root)',
  ],
  timeMath: [
    'T(1) = Θ(1)',
    'T(n) = Σ T(child) + Θ(1)',
    'each node contributes once',
    'stack space = O(h)',
    'h can approach n',
  ],
  program: [
    "root = createNode('A');",
    "insert(root, 'A', 'B');  insert(root, 'A', 'C');",
    "insert(root, 'B', 'D');  insert(root, 'B', 'E');",
    "search(root, 'E');  countNodes(root);",
    "deleteLeaf(root, 'D');  countNodes(root);",
    'findHeight(root);',
  ],
}
function Question({ kind, pause }: { kind: OperationKind; pause: () => void }) {
  const [choice, setChoice] = useState<string | null>(null)
  const changed =
    kind === 'search'
      ? ['A → B → D → E → C', 'A → C', 'A → B → C']
      : kind === 'insert'
        ? [
            'Reject, because the parent has three children',
            'Attach a fourth child',
            'Replace its first child',
          ]
        : kind === 'delete'
          ? ['E, because it has no children', 'B, because D is gone', 'A, because it is the root']
          : kind === 'count'
            ? ['4', '5', '3']
            : kind === 'height'
              ? ['2', '1', '0']
              : kind === 'timeMath'
                ? ['A long chain', 'A shallow tree', 'They use equal stack depth']
                : kind === 'timeCode'
                  ? ['Inspect each visited node', 'Always inspect only one node', 'Skip all children']
                  : ['1 5 1 4 2', '1 4 1 5 2', '1 5 0 4 2']
  return (
    <div className="ops2-question">
      <ChoiceCheck
        label="Operations prediction"
        prompt="Predict the changed input before revealing the answer."
        selected={choice}
        onChoose={(id) => {
          pause()
          setChoice(id)
        }}
        choices={changed.map((label, i) => ({
          id: String(i),
          label,
          correct: i === 0,
          feedback:
            i === 0
              ? 'Correct. Trace the changed tree before reading the result.'
              : 'Trace the child pointers and returned values again.',
        }))}
      />
    </div>
  )
}
export function OperationsDetailVideo({ kind }: { kind: OperationKind }) {
  const story = stories[kind]
  return (
    <TreeVideoShell
      label="Operations"
      subLabel={kind === 'timeCode' ? 'Time code' : kind === 'timeMath' ? 'Time math' : kind}
      ariaLabel={'Tree operation ' + kind}
      lesson={2}
      video={order.indexOf(kind) + 3}
      story={story}
      chapters={story.map((b) => b.chapter)}
      renderScene={({ beat, t, pause }) =>
        beat.chapter === 'Exit check' ? (
          <Question kind={kind} pause={pause} />
        ) : (
          <div className={'ops2-film-frame ops2-' + kind}>
            <OperationScene
              kind={kind}
              stage={(beat as (typeof story)[number]).stage}
              progress={Math.min(1, t / durationFor(beat))}
            />
            <div className="ops2-film-code">
              <span>C</span>
              <code>{code[kind][(beat as (typeof story)[number]).stage]}</code>
            </div>
          </div>
        )
      }
    />
  )
}

import { useNextTopic } from './nextTopic'
import { boardNavigation } from './boardNavigation'
import { ProgramCode } from './shared/lesson/ProgramCode'
import { useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { DemoControlsShutter, type DemoControlProps } from './DemoControlsShutter'
import {
  GeneralTreesIdeaVideo,
  GeneralTreesProgramVideo,
  GeneralTreesTimeVideo,
} from './GeneralTreesExplainerVideos'
import './basicTerminologyDemo.css'

const SLIDES = [
  { n: 'Idea', max: 4 },
  { n: 'Words', max: 4 },
  { n: 'Level', max: 4 },
  { n: 'Store it', max: 2 },
  { n: 'Time: code', max: 4 },
  { n: 'Program', max: 0 },
  { n: 'Exam', max: 2 },
]

const GT_CODE_LEVEL = `int level(int i) {
  int l = 0;
  while (parent[i] != -1) {
    i = parent[i];
    l++;
  }
  return l;
}`

const GT_FULL_PROG = `#include <stdio.h>
#define MAX 20
char data[MAX] = {'A','B','C','D','E','F','G'};
int parent[MAX] = {-1, 0, 0, 0, 1, 1, 3};
int n = 7;

int degree(int i) {
  int j, d = 0;
  for (j = 0; j < n; j++)
    if (parent[j] == i) d++;
  return d;
}

${GT_CODE_LEVEL}

int height() {
  int i, l, h = 0;
  for (i = 0; i < n; i++) {
    l = level(i);
    if (l > h) h = l;
  }
  return h;
}

int main() {
  int i;
  for (i = 0; i < n; i++)
    printf("%c:%d,%d ", data[i], degree(i), level(i));
  printf("height=%d", height());
  return 0;
}`

function TreeDiagram({ highlight }: { highlight?: 'words' | 'level' }) {
  const nodes = [
    { id: 'A', x: 185, y: 28, lvl: 'L0' },
    { id: 'B', x: 85, y: 92, lvl: 'L1' },
    { id: 'C', x: 185, y: 92, lvl: 'L1' },
    { id: 'D', x: 285, y: 92, lvl: 'L1' },
    { id: 'E', x: 45, y: 158, lvl: 'L2' },
    { id: 'F', x: 125, y: 158, lvl: 'L2' },
    { id: 'G', x: 285, y: 158, lvl: 'L2' },
  ]
  const edges: [number, number][] = [
    [0, 1],
    [0, 2],
    [0, 3],
    [1, 4],
    [1, 5],
    [3, 6],
  ]
  return (
    <svg className="bt-svg" viewBox="0 0 370 195" style={{ maxWidth: 420 }} aria-label="General tree diagram">
      {edges.map(([a, b], i) => (
        <line
          key={i}
          x1={nodes[a].x}
          y1={nodes[a].y}
          x2={nodes[b].x}
          y2={nodes[b].y}
          stroke="#475569"
          strokeWidth="2.4"
        />
      ))}
      {nodes.map((n, i) => (
        <g key={n.id}>
          <circle
            cx={n.x}
            cy={n.y}
            r="19"
            fill={i === 0 ? '#fee2e2' : i <= 3 ? '#eff6ff' : '#dcfce7'}
            stroke={i === 0 ? '#dc2626' : i <= 3 ? '#1d4ed8' : '#15803d'}
            strokeWidth="2.2"
          />
          <text x={n.x} y={n.y + 5} textAnchor="middle" fontSize="14" fontWeight="800" fill="#0f172a">
            {n.id}
          </text>
          {highlight === 'level' && (
            <text x={n.x + 26} y={n.y + 4} fontSize="11" fontWeight="800" fill="#64748b">
              {n.lvl}
            </text>
          )}
        </g>
      ))}
    </svg>
  )
}

export function GeneralTreesDemo({
  isFullscreen,
  onToggleFullscreen,
  ...controlProps
}: DemoControlProps) {
  const nextTopic = useNextTopic()
  const [slide, setSlide] = useState(0)
  const [steps, setSteps] = useState<Record<number, number>>({})
  const [showVideo, setShowVideo] = useState(false)
  const [boardZoom, setBoardZoom] = useState(1)
  const [copied, setCopied] = useState(false)

  const curMax = SLIDES[slide].max
  const step = Math.min(steps[slide] ?? 0, curMax)
  const hasVideo = slide === 0 || slide === 4 || slide === 5

  function goNext() {
    if (!showVideo && step < curMax) setSteps((p) => ({ ...p, [slide]: step + 1 }))
    else if (hasVideo && !showVideo) setShowVideo(true)
    else if (slide < SLIDES.length - 1) {
      setShowVideo(false)
      setSlide(slide + 1)
    } else nextTopic?.()
  }

  function goBack() {
    if (showVideo) setShowVideo(false)
    else if (step > 0) setSteps((p) => ({ ...p, [slide]: step - 1 }))
    else if (slide > 0) {
      setShowVideo(false)
      setSlide(slide - 1)
    }
  }

  return (
    <div
      className="bt-demo"
      role="region"
      aria-label="General trees classroom lesson"
      style={{ '--board-zoom': boardZoom } as React.CSSProperties}
    >
      <div className="bt-head">
        <div className="bt-tabs" role="tablist" aria-label="General trees slides">
          {SLIDES.map((s, i) => (
            <button
              key={s.n}
              type="button"
              role="tab"
              aria-selected={slide === i}
              onClick={() => {
                setShowVideo(false)
                setSlide(i)
              }}
            >
              {i + 1}. {s.n}
            </button>
          ))}
        </div>
      </div>

      <div ref={boardNavigation} className="bt-body">
        {slide === 0 &&
          (showVideo ? (
            <GeneralTreesIdeaVideo />
          ) : (
            <div className="bt-grid">
              <div>
                <h2>From a line to a tree</h2>
                <div className={`bt-point ${step >= 0 ? 'in' : ''}`}>
                  In an array, stack, queue or linked list, every item is joined only to the next one. This is{' '}
                  <b className="blu">linear</b> data.
                </div>
                <div className={`bt-point ${step >= 1 ? 'in' : ''}`}>
                  Sometimes one item is joined to <b className="red">many</b> items below it, like folders inside a
                  folder.
                </div>
                <div className={`bt-point ${step >= 2 ? 'in' : ''}`}>
                  A <b className="red">tree</b> has one top node called the root, and every other node is joined below
                  exactly one node.
                </div>
                <div className={`bt-point ${step >= 3 ? 'in' : ''}`}>
                  In a <b className="blu">general tree</b>, a node can have <b className="blu">any number of children</b>:
                  0, 1, 2, 3 or more.
                </div>
                <div className={`bt-point ${step >= 4 ? 'in' : ''}`}>
                  From the root, there is <b className="grn">only one path</b> to any node. So a tree never has a closed
                  path.
                </div>
              </div>
              <div className="bt-fig">
                <TreeDiagram />
              </div>
            </div>
          ))}

        {slide === 1 && (
          <div className="bt-grid">
            <div>
              <h2>Names of the parts of a tree</h2>
              <div className={`bt-point ${step >= 0 ? 'in' : ''}`}>
                A is the <b className="red">root</b>. It is the only node with no parent.
              </div>
              <div className={`bt-point ${step >= 1 ? 'in' : ''}`}>
                A line joining two nodes is an <b className="blu">edge</b>. A tree of n nodes has{' '}
                <b className="red">n - 1 edges</b>.
              </div>
              <div className={`bt-point ${step >= 2 ? 'in' : ''}`}>
                A is the <b className="blu">parent</b> of B, and B is a <b className="grn">child</b> of A. B, C and D
                are <b className="grn">siblings</b>.
              </div>
              <div className={`bt-point ${step >= 3 ? 'in' : ''}`}>
                <b className="red">Degree</b> of a node = number of its children. The largest degree (3) is the degree of
                the tree.
              </div>
              <div className={`bt-point ${step >= 4 ? 'in' : ''}`}>
                A node of degree 0 is a <b className="grn">leaf</b>: C, E, F and G. The rest are internal nodes.
              </div>
            </div>
            <div className="bt-fig">
              <TreeDiagram highlight="words" />
            </div>
          </div>
        )}

        {slide === 2 && (
          <div className="bt-grid">
            <div>
              <h2>Level, depth and height</h2>
              <div className={`bt-point ${step >= 0 ? 'in' : ''}`}>
                The root is at <b className="red">level 0</b>. Its children are at level 1, and their children at level 2.
              </div>
              <div className={`bt-point ${step >= 1 ? 'in' : ''}`}>
                <b className="blu">Depth</b> of a node = number of edges from the root to it (F has depth 2).
              </div>
              <div className={`bt-point ${step >= 2 ? 'in' : ''}`}>
                <b className="grn">Height</b> of a node = edges on the longest path down to a leaf (a leaf has height
                0).
              </div>
              <div className={`bt-point ${step >= 3 ? 'in' : ''}`}>
                <b className="red">Height of the tree</b> = height of the root (here 2).
              </div>
              <div className={`bt-point ${step >= 4 ? 'in' : ''}`}>
                B with all nodes below it is a <b className="blu">subtree</b>. Removing the root leaves a{' '}
                <b className="red">forest</b>.
              </div>
            </div>
            <div className="bt-fig">
              <TreeDiagram highlight="level" />
            </div>
          </div>
        )}

        {slide === 3 && (
          <div className="bt-single">
            <h2>How do we store a general tree in C?</h2>
            <table className="bt-table">
              <thead>
                <tr>
                  <th>Way</th>
                  <th>What a node keeps</th>
                  <th>Good</th>
                  <th>Problem</th>
                </tr>
              </thead>
              <tbody>
                <tr className={`bt-row ${step >= 0 ? 'in' : ''}`}>
                  <td className="b">Parent array</td>
                  <td>only the place of its parent</td>
                  <td>very simple, less memory</td>
                  <td>to find children, we must check the full array</td>
                </tr>
                <tr className={`bt-row ${step >= 1 ? 'in' : ''}`}>
                  <td className="b">Array of child pointers</td>
                  <td>data and child[MAX]</td>
                  <td>we reach any child directly</td>
                  <td>unused pointers waste memory, MAX is fixed</td>
                </tr>
                <tr className={`bt-row ${step >= 2 ? 'in' : ''}`}>
                  <td className="b">First child, next sibling</td>
                  <td>data and only two pointers</td>
                  <td>any number of children, no waste</td>
                  <td>last child is reached after its brothers</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {slide === 4 &&
          (showVideo ? (
            <GeneralTreesTimeVideo />
          ) : (
            <div className="bt-run-grid">
              <div>
                <span className="bt-tag">How many times does each line run?</span>
                <pre className="bt-prg">{GT_CODE_LEVEL}</pre>
              </div>
              <div className="bt-run-right">
                <table className="bt-table sm">
                  <thead>
                    <tr>
                      <th>Work</th>
                      <th>Why</th>
                      <th>Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ['Level, general', 'Climbs h parent links to root (3h + 3).', 'O(h)'],
                      ['Level, worst case', 'In a straight line tree, h = n - 1.', 'O(n)'],
                      ['Degree, one node', 'Checks parent of all n nodes.', 'O(n)'],
                      ['Space', 'The parent array has n places.', 'O(n)'],
                      ['Extra space', 'Only variables i and l.', 'O(1)'],
                    ].map((r, i) => (
                      <tr key={r[0]} className={`bt-row ${step >= i ? 'in' : ''}`}>
                        <td className="b">{r[0]}</td>
                        <td>{r[1]}</td>
                        <td className="b">
                          <b className="red nw">{r[2]}</b>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}

        {slide === 5 &&
          (showVideo ? (
            <GeneralTreesProgramVideo />
          ) : (
            <div className="program-page">
              <div className="bt-prog-head">
                <h2>Full program</h2>
                <button
                  type="button"
                  className="bt-btn sm"
                  onClick={() => {
                    navigator.clipboard?.writeText(GT_FULL_PROG).then(() => {
                      setCopied(true)
                      setTimeout(() => setCopied(false), 1600)
                    })
                  }}
                >
                  {copied ? 'Copied' : 'Copy code'}
                </button>
                <span className="bt-prog-out">
                  Output: <code>A:3,0 B:2,1 C:0,1 D:1,1 E:0,2 F:0,2 G:0,2 height=2</code>
                </span>
              </div>
              <ProgramCode code={GT_FULL_PROG} />
            </div>
          ))}

        {slide === 6 && (
          <div className="bt-ex">
            <div>
              <span className="bt-tag">Definition</span>
              <div className="bt-point in">
                A general tree is a non-linear data structure: a finite set of nodes with one root and separate subtrees
                where a node can have any number of children.
              </div>
              <div className={`bt-exam-block ${step >= 1 ? 'in' : ''}`}>
                <span className="bt-tag">Points to write</span>
                <ul>
                  <li>A tree with n nodes has n - 1 edges.</li>
                  <li>Every node except the root has exactly one parent.</li>
                  <li>Degree = number of children. Leaf = node of degree 0.</li>
                  <li>Level of root = 0. Height = edges on longest path to a leaf.</li>
                  <li>Stored by parent array, child pointers, or first-child / next-sibling.</li>
                </ul>
              </div>
            </div>
            <div className={`bt-exam-side bt-exam-block ${step >= 2 ? 'in' : ''}`}>
              <span className="bt-tag">Practice questions</span>
              <ol>
                <li>Define a tree. Explain root, leaf, degree, level and height with a diagram.</li>
                <li>Prove that a tree with n nodes has n - 1 edges.</li>
                <li>For A: B C, B: D E F, C: G, find tree degree, height and leaves.</li>
                <li>What is the difference between depth and height?</li>
                <li>Explain any two ways to store a general tree.</li>
              </ol>
            </div>
          </div>
        )}
      </div>

      <div className="bt-foot">
        <div className="bt-hint" aria-live="polite">
          {step < curMax
            ? null
            : hasVideo && !showVideo
              ? 'Next: Watch 3D explainer video'
              : slide < SLIDES.length - 1
                ? `Next: ${SLIDES[slide + 1].n}`
                : 'End of General trees'}
        </div>
        <div className="bt-nav">
          <button
            data-board-step="back"
            type="button"
            className="bt-btn"
            disabled={slide === 0 && step === 0 && !showVideo}
            onClick={goBack}
          >
            <ArrowLeft /> Back
          </button>
          <button
            data-board-step="next"
            type="button"
            className="bt-btn main"
            disabled={!nextTopic && slide === SLIDES.length - 1 && step >= curMax}
            onClick={goNext}
          >
            {nextTopic && slide === SLIDES.length - 1 && step >= curMax ? 'Next topic' : 'Next'} <ArrowRight />
          </button>
        </div>
      </div>

      <DemoControlsShutter
        {...controlProps}
        boardZoom={boardZoom}
        onZoomChange={setBoardZoom}
        isFullscreen={isFullscreen}
        onToggleFullscreen={onToggleFullscreen}
        hasVideo={hasVideo}
        showVideo={showVideo}
        onToggleVideo={() => setShowVideo((v) => !v)}
      />
    </div>
  )
}

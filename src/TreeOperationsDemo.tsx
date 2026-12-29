import { useNextTopic } from './nextTopic'
import { boardNavigation } from './boardNavigation'
import { ProgramCode } from './shared/lesson/ProgramCode'
import { useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { DemoControlsShutter } from './DemoControlsShutter'
import './basicTerminologyDemo.css'

const SLIDES = [
  { n: 'Idea', max: 5 },
  { n: 'Time: code', max: 4 },
  { n: 'Program', max: 0 },
  { n: 'Exam', max: 2 },
]

const SEARCH_CODE = `struct node *search(struct node *t, char x) {
  struct node *p;
  int i;
  if (t->data == x) return t;
  for (i = 0; i < t->n; i++) {
    p = search(t->child[i], x);
    if (p != NULL) return p;
  }
  return NULL;
}`

const FULL_PROG = `#include <stdio.h>
#include <stdlib.h>
#define MAX 3
struct node {
  char data;
  int n;
  struct node *child[MAX];
};
struct node *root = NULL;

struct node *newNode(char x) {
  struct node *p = malloc(sizeof(struct node));
  p->data = x; p->n = 0;
  return p;
}

${SEARCH_CODE}

void insert(char par, char x) {
  struct node *p = search(root, par);
  if (p == NULL || p->n == MAX) return;
  p->child[p->n] = newNode(x);
  p->n++;
}

int del(struct node *t, char x) {
  int i;
  for (i = 0; i < t->n; i++) {
    if (t->child[i]->data == x && t->child[i]->n == 0) {
      free(t->child[i]);
      t->n--;
      for (; i < t->n; i++) t->child[i] = t->child[i + 1];
      return 1;
    }
    if (del(t->child[i], x)) return 1;
  }
  return 0;
}

int count(struct node *t) {
  int i, c = 1;
  for (i = 0; i < t->n; i++) c = c + count(t->child[i]);
  return c;
}

int height(struct node *t) {
  int i, x, h = -1;
  for (i = 0; i < t->n; i++) {
    x = height(t->child[i]);
    if (x > h) h = x;
  }
  return h + 1;
}

int main() {
  root = newNode('A');
  insert('A', 'B'); insert('A', 'C');
  insert('B', 'D'); insert('B', 'E');
  printf("%d ", search(root, 'E') != NULL);
  printf("%d ", count(root));
  printf("%d ", del(root, 'D'));
  printf("%d ", count(root));
  printf("%d", height(root));
  return 0;
}`

function OpsDiagram({ step }: { step: number }) {
  return (
    <svg className="bt-svg" viewBox="0 0 360 200" style={{ maxWidth: 420 }} aria-label="Operations on a general tree">
      <line x1="180" y1="30" x2="100" y2="95" stroke="#475569" strokeWidth="2.4" />
      <line x1="180" y1="30" x2="260" y2="95" stroke="#475569" strokeWidth="2.4" />
      <line x1="100" y1="95" x2="55" y2="162" stroke={step === 5 ? '#dc2626' : '#475569'} strokeWidth="2.4" />
      <line x1="100" y1="95" x2="145" y2="162" stroke="#475569" strokeWidth="2.4" />
      {step >= 4 && (
        <line x1="260" y1="95" x2="260" y2="162" stroke="#15803d" strokeWidth="2.4" strokeDasharray="5 4" />
      )}
      {[
        { id: 'A', x: 180, y: 30, c: step === 3 ? '#fee2e2' : '#eff6ff', s: step === 3 ? '#dc2626' : '#1d4ed8' },
        { id: 'B', x: 100, y: 95, c: step === 3 ? '#fee2e2' : '#eff6ff', s: step === 3 ? '#dc2626' : '#1d4ed8' },
        { id: 'C', x: 260, y: 95, c: step === 4 ? '#dbeafe' : '#eff6ff', s: '#1d4ed8' },
        { id: 'D', x: 55, y: 162, c: step === 5 ? '#fee2e2' : '#dcfce7', s: step === 5 ? '#dc2626' : '#15803d' },
        { id: 'E', x: 145, y: 162, c: step === 3 ? '#dcfce7' : '#eff6ff', s: step === 3 ? '#15803d' : '#1d4ed8' },
      ].map((n) => (
        <g key={n.id}>
          <circle cx={n.x} cy={n.y} r="19" fill={n.c} stroke={n.s} strokeWidth="2.2" />
          <text x={n.x} y={n.y + 5} textAnchor="middle" fontSize="14" fontWeight="800" fill="#0f172a">
            {n.id}
          </text>
        </g>
      ))}
      {step >= 4 && (
        <g>
          <circle cx="260" cy="162" r="19" fill="#dcfce7" stroke="#15803d" strokeWidth="2.2" />
          <text x="260" y="167" textAnchor="middle" fontSize="14" fontWeight="800" fill="#14532d">
            F
          </text>
        </g>
      )}
    </svg>
  )
}

export function TreeOperationsDemo({
  isFullscreen,
  onToggleFullscreen,
}: {
  isFullscreen: boolean
  onToggleFullscreen: () => void
}) {
  const nextTopic = useNextTopic()
  const [slide, setSlide] = useState(0)
  const [steps, setSteps] = useState<Record<number, number>>({})
  const [boardZoom, setBoardZoom] = useState(1)
  const [copied, setCopied] = useState(false)

  const curMax = SLIDES[slide].max
  const step = Math.min(steps[slide] ?? 0, curMax)

  function goNext() {
    if (step < curMax) setSteps((p) => ({ ...p, [slide]: step + 1 }))
    else if (slide < SLIDES.length - 1) setSlide(slide + 1)
    else nextTopic?.()
  }

  function goBack() {
    if (step > 0) setSteps((p) => ({ ...p, [slide]: step - 1 }))
    else if (slide > 0) setSlide(slide - 1)
  }

  return (
    <div
      className="bt-demo"
      role="region"
      aria-label="Operations on general trees classroom lesson"
      style={{ '--board-zoom': boardZoom } as React.CSSProperties}
    >
      <div className="bt-head">
        <div className="bt-tabs" role="tablist" aria-label="Operations on trees slides">
          {SLIDES.map((s, i) => (
            <button
              key={s.n}
              type="button"
              role="tab"
              aria-selected={slide === i}
              onClick={() => setSlide(i)}
            >
              {i + 1}. {s.n}
            </button>
          ))}
        </div>
      </div>

      <div ref={boardNavigation} className="bt-body">
        {slide === 0 && (
          <div className="bt-grid">
            <div>
              <h2>Operations on a tree</h2>
              <div className={`bt-point ${step >= 0 ? 'in' : ''}`}>
                The basic operations are <b className="blu">search</b>, <b className="grn">insert</b> and{' '}
                <b className="red">delete</b>. We also count the nodes and find the height.
              </div>
              <div className={`bt-point ${step >= 1 ? 'in' : ''}`}>
                Each node keeps its data, the number of its children <code>n</code>, and child addresses:{' '}
                <code>struct node *child[MAX];</code>
              </div>
              <div className={`bt-point ${step >= 2 ? 'in' : ''}`}>
                Every child is the root of a smaller tree. So a function works on one node and{' '}
                <b className="red">calls itself for each child</b> (<b className="blu">recursion</b>).
              </div>
              <div className={`bt-point ${step >= 3 ? 'in' : ''}`}>
                <b className="blu">Search</b>: check this node. If it does not match, search below each child one by one.
              </div>
              <div className={`bt-point ${step >= 4 ? 'in' : ''}`}>
                <b className="grn">Insert</b>: search for the parent, then join the new node as its next child.
              </div>
              <div className={`bt-point ${step >= 5 ? 'in' : ''}`}>
                <b className="red">Delete</b>: remove only a leaf. If a node with children is removed, its children are
                lost.
              </div>
            </div>
            <div className="bt-fig">
              <OpsDiagram step={step} />
            </div>
          </div>
        )}

        {slide === 1 && (
          <div className="bt-run-grid">
            <div>
              <span className="bt-tag">How many times does each line run?</span>
              <pre className="bt-prg">{SEARCH_CODE}</pre>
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
                    ['Search, worst case', 'x is not in the tree; all n nodes checked (6n - 3).', 'O(n)'],
                    ['Search, best case', 'The value is in the root.', 'O(1)'],
                    ['Insert', 'Joining takes O(1), but first we search for the parent.', 'O(n)'],
                    ['Count, height', 'Every node is visited once.', 'O(n)'],
                    ['Extra space', 'Recursive calls wait up to the height h.', 'O(h)'],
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
        )}

        {slide === 2 && (
          <div className="program-page">
            <div className="bt-prog-head">
              <h2>Full program</h2>
              <button
                type="button"
                className="bt-btn sm"
                onClick={() => {
                  navigator.clipboard?.writeText(FULL_PROG).then(() => {
                    setCopied(true)
                    setTimeout(() => setCopied(false), 1600)
                  })
                }}
              >
                {copied ? 'Copied' : 'Copy code'}
              </button>
              <span className="bt-prog-out">
                Output: <code>1 5 1 4 2</code>
              </span>
            </div>
            <ProgramCode code={FULL_PROG} />
          </div>
        )}

        {slide === 3 && (
          <div className="bt-ex">
            <div>
              <span className="bt-tag">Definition</span>
              <div className="bt-point in">
                The basic operations on a general tree are creating a node, inserting a node, deleting a node, searching,
                traversing, counting the nodes and finding the height.
              </div>
              <div className={`bt-exam-block ${step >= 1 ? 'in' : ''}`}>
                <span className="bt-tag">Points to write</span>
                <ul>
                  <li>All of them use recursion, because every child is the root of a smaller tree.</li>
                  <li>Insert: search for the parent, then child[n] = new node, then n++.</li>
                  <li>Delete: only a leaf is removed directly. Then the later children move one place left.</li>
                  <li>count(t) = 1 + count of all the children.</li>
                  <li>height(t) = 1 + biggest height of the children. Height of a leaf is 0.</li>
                  <li>Time is O(n), and extra space is O(h) for the recursion.</li>
                </ul>
              </div>
            </div>
            <div className={`bt-exam-side bt-exam-block ${step >= 2 ? 'in' : ''}`}>
              <span className="bt-tag">Practice questions</span>
              <ol>
                <li>Write a C function to insert a node in a general tree.</li>
                <li>Write a recursive function to count the nodes of a tree.</li>
                <li>How is the height of a tree found by recursion? Show it on a tree of 6 nodes.</li>
                <li>Why do we not delete an internal node directly?</li>
              </ol>
            </div>
          </div>
        )}
      </div>

      <div className="bt-foot">
        <div className="bt-hint" aria-live="polite">
          {step < curMax
            ? null
            : slide < SLIDES.length - 1
              ? `Next: ${SLIDES[slide + 1].n}`
              : 'End of Operations'}
        </div>
        <div className="bt-nav">
          <button
            data-board-step="back"
            type="button"
            className="bt-btn"
            disabled={slide === 0 && step === 0}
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
        boardZoom={boardZoom}
        onZoomChange={setBoardZoom}
        isFullscreen={isFullscreen}
        onToggleFullscreen={onToggleFullscreen}
      />
    </div>
  )
}

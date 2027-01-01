import {
  TQ,
  bLay,
  bwalk,
  bn,
  esc,
  forest,
  gFig,
  gParse,
  mkVb,
  calls,
  outl,
  rec,
  ri,
  rndTree,
  side2,
  tabFig,
  treeFig,
  type BNode,
  type GNode,
  type TopicRunnerSet,
} from '../u2Engine'

export function make205(): TopicRunnerSet {
  const C: Record<string, string> = {
    decl: `#define MAX 3
struct node {
  char data;
  int childCount;
  struct node *child[MAX];
  struct node *left, *right;
};`,
    createNode: `struct node *createNode(char value) {
  struct node *newNode = malloc(sizeof(struct node));
  newNode->data = value;
  newNode->childCount = 0;
  newNode->left = NULL;
  newNode->right = NULL;
  return newNode;
}`,
    addChild: `void addChild(struct node *parent, struct node *child) {
  parent->child[parent->childCount] = child;
  parent->childCount = parent->childCount + 1;
}`,
    convert: `void convert(struct node *root) {
  int i;
  if (root->childCount > 0)
    root->left = root->child[0];
  for (i = 0; i < root->childCount; i++) {
    if (i + 1 < root->childCount)
      root->child[i]->right = root->child[i + 1];
    convert(root->child[i]);
  }
}`,
    preorder: `void preorder(struct node *root) {
  if (root == NULL)
    return;
  printf("%c ", root->data);
  preorder(root->left);
  preorder(root->right);
}`,
  }

  const T7 = 'A: B C D, B: E F, D: G'
  const conv = (t: GNode) => {
    const f = (n: GNode, sib: GNode[]): BNode => {
      const b = bn(n.v)
      if (n.ch.length) b.l = f(n.ch[0], n.ch.slice(1))
      if (sib.length) b.r = f(sib[0], sib.slice(1))
      return b
    }
    return f(t, [])
  }
  const parse = (s: string) => gParse(s, 9)

  const half = (
    t: GNode,
    L: [string, string][],
    o: { cls?: Record<string, string>; ec?: Record<string, string> } = {},
  ) => {
    const f = conv(t)
    const P = bLay(f)
    const N = P.map(({ n, x, y }) => ({
      id: 'c' + n.v,
      v: n.v,
      x,
      y,
      cls: (o.cls || {})[n.v] || '',
      inTree: n.v === t.v || L.some((e) => e[1] === n.v),
    })).filter((n) => n.inTree)
    const mx = Math.max(...P.map((p) => p.x))
    const my = Math.max(...P.map((p) => p.y))
    return treeFig(
      N,
      L.map(([a, b]) => ({ a: 'c' + a, b: 'c' + b, cls: (o.ec || {})[a + b] || '' })),
      { gx: 62, gy: 74, minw: 88 + mx * 62, minh: 34 + my * 74 + 36 },
    )
  }

  const mk = (src: string | GNode) => {
    const t = typeof src === 'string' ? parse(src) : src
    const L: [string, string][] = []
    const st: string[] = []
    let cls: Record<string, string> = {}
    let ec: Record<string, string> = {}
    let bc: Record<string, string> = {}
    let be: Record<string, string> = {}
    let tag: Record<string, string | number> = {}
    let vars: Record<string, unknown> = {}
    const vb = mkVb()
    const F = rec(
      C,
      null,
      () =>
        side2(
          gFig(t, { cls, ec, tag, gx: 70, y0: 58 }),
          half(t, L, { cls: bc, ec: be }),
          'General tree',
          'Binary tree',
        ) +
        calls(st) +
        vb(vars),
    )
    F.cols = null
    const go = (n: GNode, up: GNode | null) => {
      st.push(`convert(${n.v})`)
      tag = { [n.v]: 'root' }
      vars = { root: n.v }
      if (n.ch.length) {
        const c = n.ch[0]
        L.push([n.v, c.v])
        cls = { [n.v]: 'b', [c.v]: 'g' }
        ec = { [n.v + c.v]: 'grn' }
        bc = { [n.v]: 'b', [c.v]: 'g' }
        be = { [n.v + c.v]: 'grn' }
        F.f(
          'convert',
          ['if (root->childCount > 0)', 'root->left = root->child[0]'],
          { 'if (root->childCount > 0)': 'yes', 'root->left = root->child[0]': c.v },
          `The first child of ${n.v} is ${c.v}. So ${c.v} goes to the left of ${n.v}.`,
          'Left means first child.',
          'grn',
        )
      } else {
        cls = { [n.v]: 'b' }
        ec = {}
        bc = { [n.v]: 'b' }
        be = {}
        F.f(
          'convert',
          ['if (root->childCount > 0)'],
          { 'if (root->childCount > 0)': 'no' },
          `${n.v} has no child. So its left stays NULL.`,
          up ? `Go back to ${up.v}.` : '',
          '',
        )
      }
      n.ch.forEach((c, i) => {
        const s = n.ch[i + 1]
        tag = { [n.v]: 'root' }
        vars = { root: n.v, i }
        if (s) {
          L.push([c.v, s.v])
          cls = { [n.v]: 'b', [c.v]: 'b', [s.v]: 'r' }
          ec = {}
          bc = { [c.v]: 'b', [s.v]: 'r' }
          be = { [c.v + s.v]: 'red' }
          F.f(
            'convert',
            ['if (i + 1 < root->childCount)', 'root->child[i]->right'],
            { 'if (i + 1 < root->childCount)': 'yes', 'root->child[i]->right': s.v },
            `${s.v} is the next sibling of ${c.v}. So ${s.v} goes to the right of ${c.v}.`,
            `Right means next sibling. Now do the same work for ${c.v}.`,
            'red',
          )
        } else {
          cls = { [n.v]: 'b', [c.v]: 'b' }
          ec = {}
          bc = { [c.v]: 'b' }
          be = {}
          F.f(
            'convert',
            ['if (i + 1 < root->childCount)', 'convert(root->child[i])'],
            { 'if (i + 1 < root->childCount)': 'no', 'convert(root->child[i])': `convert(${c.v})` },
            `${c.v} has no next sibling. So its right stays NULL.`,
            `Now do the same work for ${c.v}.`,
            '',
          )
        }
        go(c, n)
      })
      st.pop()
    }
    go(t, null)
    const o: string[] = []
    const p = (b: BNode | null) => {
      if (b) {
        o.push(b.v)
        p(b.l)
        p(b.r)
      }
    }
    p(conv(t))
    cls = {}
    ec = {}
    bc = {}
    be = {}
    tag = {}
    vars = {}
    F.f(
      'convert',
      'for (i = 0',
      { 'for (i = 0': 'all done' },
      'All nodes are joined. The binary tree is ready.',
      `Preorder of both trees is the same: ${o.join(' ')}`,
      'grn',
    )
    return F
  }

  return {
    runs: {
      Convert: {
        name: 'Convert',
        code: C,
        make: mk,
        sentence: true,
        title: 'Question: change this general tree into a binary tree.',
        start: 'Left = first child. Right = next sibling. Do this for every node.',
        ask: { ...TQ('', ''), value: T7 },
      },
    },
    play: {
      code: C,
      start: 'Press Next step. Find the first child. Then find the next sibling.',
      init: () => ({ q: T7 }),
      btns: [
        {
          label: 'New tree',
          run: (st) => {
            do {
              st.q = rndTree()
            } while (
              st.q
                .replace(/[^A-Z]/g, '')
                .split('')
                .filter((x: string, i: number, a: string[]) => a.indexOf(x) === i).length > 8
            )
            return { F: mk(st.q), q: 'New tree. Change it into a <b>binary tree</b>.' }
          },
        },
        { label: 'Start again', run: (st) => ({ F: mk(st.q), q: 'Change it into a <b>binary tree</b>.' }) },
      ],
    },
  }
}

export function make206(): TopicRunnerSet {
  const C: Record<string, string> = {
    decl: `char symbol[20] = "ABCD";
int weight[20] = {8, 4, 1, 2};
int left[20], right[20], used[20];
int total = 4;
char code[20];`,
    findSmallest: `int findSmallest(void) {
  int i, small = -1;
  for (i = 0; i < total; i++)
    if (used[i] == 0)
      if (small == -1 || weight[i] < weight[small])
        small = i;
  used[small] = 1;
  return small;
}`,
    buildTree: `void buildTree(void) {
  int round, letters = total;
  for (round = 1; round < letters; round++) {
    int first = findSmallest();
    int second = findSmallest();
    left[total] = first;
    right[total] = second;
    weight[total] = weight[first] + weight[second];
    total = total + 1;
  }
}`,
    printCodes: `void printCodes(int node, int length) {
  if (symbol[node] != 0) {
    code[length] = 0;
    printf("%c:%s ", symbol[node], code);
    return;
  }
  code[length] = '0';
  printCodes(left[node], length + 1);
  code[length] = '1';
  printCodes(right[node], length + 1);
}`,
  }

  type HNode = BNode & { s?: string; u?: number; i: number }

  const H4 = 'A8 B4 C1 D2'
  const HQ = {
    label: 'Write each letter with its weight.',
    help: 'Example: A8 B4 C1 D2. Weight means how many times the letter comes.',
    fmt: 'letters with weights, like "A8 B4 C1 D2". 3 to 6 different capital letters, weights from 1 to 50',
    value: H4,
  }
  const hp = (s: string): [string, number][] => {
    const w = String(s).trim().toUpperCase().split(/[\s,;]+/).filter(Boolean)
    const o = w.map((x): [string, number] => {
      const m = x.match(/^([A-Z])[:=]?(\d{1,2})$/)
      if (!m || !+m[2]) throw Error(`"${esc(x)}" is not clear. Write it like A8.`)
      return [m[1], +m[2]]
    })
    if (o.length < 2) throw Error('Write at least 2 letters.')
    if (o.length > 6) throw Error('Keep it to 6 letters.')
    if (new Set(o.map((x) => x[0])).size < o.length) throw Error('Every letter should come only once.')
    return o
  }
  const leafs = (o: [string, number][]): HNode[] =>
    o.map(([s, w], i) => ({ ...bn(w), s, i }))
  const small = (N: HNode[]) => {
    let k = -1
    N.forEach((n, i) => {
      if (!n.u && (k < 0 || Number(n.v) < Number(N[k].v))) k = i
    })
    return k
  }
  const nm = (n: HNode) => (n.s ? `${n.s} (${n.v})` : `${n.v}`)
  const hTree = (o: [string, number][]): HNode => {
    const N = leafs(o)
    while (N.length < 2 * o.length - 1) {
      const a = small(N)
      N[a].u = 1
      const b = small(N)
      N[b].u = 1
      N.push({ ...bn(Number(N[a].v) + Number(N[b].v), N[a], N[b]), i: N.length })
    }
    return N[N.length - 1]
  }
  const subs = (t: BNode) => {
    const o: Record<string, string> = {}
    bwalk(t, (n) => {
      const hn = n as HNode
      if (hn.s) o[hn.id] = hn.s
    })
    return o
  }
  const w01 = (_n: BNode, s: 'l' | 'r') => (s === 'l' ? '0' : '1')
  const codes = (t: HNode) => {
    const o: [string, string, number][] = []
    const f = (n: HNode, c: string) => {
      if (n.s) o.push([n.s, c, Number(n.v)])
      else {
        f(n.l as HNode, c + '0')
        f(n.r as HNode, c + '1')
      }
    }
    f(t, '')
    return o
  }
  const ltr = (ts: BNode[]) => {
    const o: Record<string, string> = {}
    ts.forEach((t) => Object.assign(o, subs(t)))
    return o
  }

  const mkB = (src: string) => {
    const o = hp(src)
    const N = leafs(o)
    const M = 2 * o.length - 1
    let cls: Record<string, string> = {}
    let ec: Record<string, string> = {}
    let hi: Record<number, string> = {}
    let vars: Record<string, unknown> = {}
    const vb = mkVb()
    const top = () => {
      const ch = new Set<BNode>()
      N.forEach((n) => {
        if (n.l) {
          ch.add(n.l)
          ch.add(n.r!)
        }
      })
      return N.filter((n) => !ch.has(n))
    }
    const F = rec(C, null, () => {
      const T = top()
      return (
        forest(T, { cls, ec, sub: ltr(T), minw: 420, minh: 250 }) +
        tabFig([
          { h: 'letter', v: Array.from({ length: M }, (_, i) => (N[i] ? N[i].s || '' : '')), c: {} },
          {
            h: 'weight',
            v: Array.from({ length: M }, (_, i) => (N[i] ? N[i].v : '')),
            c: Object.fromEntries(N.map((n, i) => [i, hi[i] || (n.u ? 'd' : '')])),
          },
        ]) +
        vb(vars)
      )
    })
    F.cols = null
    vars = { total: N.length }
    F.f(
      'buildTree',
      'int round, letters',
      { 'int round, letters': `letters = ${o.length}` },
      'Each letter is a small tree with only 1 node. The number is its weight.',
      `We have ${o.length} trees. We want only 1 tree.`,
      '',
    )
    for (let r = 1; r < o.length; r++) {
      const a = small(N)
      N[a].u = 1
      const b = small(N)
      N[b].u = 1
      cls = { [N[a].id]: 'r', [N[b].id]: 'r' }
      ec = {}
      hi = { [a]: 'r', [b]: 'r' }
      vars = { round: r, total: N.length }
      F.f(
        'findSmallest',
        ['if (used[i] == 0)', 'weight[i] < weight[small]', 'small = i;', 'used[small] = 1'],
        { 'small = i;': N[a].v },
        `Find the two smallest weights. They are ${nm(N[a])} and ${nm(N[b])}.`,
        r === 1 ? 'We look at all the waiting trees.' : 'The dashed boxes are already used. We do not look at them.',
        'red',
      )
      const n: HNode = { ...bn(Number(N[a].v) + Number(N[b].v), N[a], N[b]), i: N.length }
      N.push(n)
      cls = { [n.id]: 'g' }
      ec = { [N[a].id]: 'grn', [N[b].id]: 'grn' }
      hi = { [N.length - 1]: 'g' }
      vars = { round: r, total: N.length }
      F.f(
        'buildTree',
        ['int first', 'int second', 'left[total] =', 'right[total] =', 'weight[total] =', 'total = total + 1'],
        {
          'int first': N[a].v,
          'int second': N[b].v,
          'left[total] =': N[a].v,
          'right[total] =': N[b].v,
          'weight[total] =': `${N[a].v} + ${N[b].v} = ${n.v}`,
          'total = total + 1': N.length,
        },
        `Join them under a new node. Its weight is ${N[a].v} + ${N[b].v} = ${n.v}.`,
        `The smaller one goes to the left. ${o.length - r === 1 ? 'Now only 1 tree is left.' : `Now ${o.length - r} trees are left.`}`,
        'grn',
      )
    }
    cls = {}
    ec = {}
    hi = {}
    vars = { total: N.length }
    F.f(
      'buildTree',
      'for (round',
      { 'for (round': 'stop' },
      'Only one tree is left. The Huffman tree is ready.',
      `We joined ${o.length - 1} times, because each time 1 tree becomes less.`,
      'grn',
    )
    return F
  }

  const mkC = (src: string) => {
    const o = hp(src)
    const t = hTree(o)
    const sb = subs(t)
    let cls: Record<string, string> = {}
    let ec: Record<string, string> = {}
    let vars: Record<string, unknown> = {}
    const done: string[] = []
    const cd: string[] = []
    const vb = mkVb()
    const F = rec(
      C,
      null,
      () =>
        forest([t], { cls, ec, sub: sb, w: w01, minw: 420, minh: 250 }) +
        tabFig([{ h: 'code', v: Array.from({ length: Math.max(3, o.length - 1) }, (_, i) => cd[i] ?? ''), c: { [cd.length - 1]: 'y' } }]) +
        vb(vars) +
        outl('Codes', done, true),
    )
    F.cols = null
    F.f(
      'printCodes',
      'if (symbol[node] != 0)',
      { 'if (symbol[node] != 0)': 'no' },
      'Start from the root. Going left writes 0. Going right writes 1.',
      'The code of a letter is the path from the root to that letter.',
      '',
    )
    const path: HNode[] = []
    const go = (n: HNode) => {
      vars = { node: n.s || n.v, length: cd.length }
      const pc = () => {
        cls = Object.fromEntries(path.map((x) => [x.id, 'b']))
        ec = Object.fromEntries(path.slice(1).map((x) => [x.id, 'red']))
      }
      if (n.s) {
        pc()
        cls[n.id] = 'g'
        done.push(`${n.s}: ${cd.join('')}`)
        F.f(
          'printCodes',
          ['if (symbol[node] != 0)', 'printf', 'return;'],
          { 'if (symbol[node] != 0)': `yes, ${n.s}`, printf: cd.join('') },
          `We reached the letter ${n.s}. So the code of ${n.s} is ${cd.join('')}.`,
          `${n.s} comes ${n.v} ${Number(n.v) === 1 ? 'time' : 'times'}. Its code has ${cd.length} ${cd.length === 1 ? 'bit' : 'bits'}.`,
          'grn',
        )
        return
      }
      ;[
        ['l', '0', 'left'],
        ['r', '1', 'right'],
      ].forEach(([s, d, w]) => {
        const ch = (s === 'l' ? n.l : n.r) as HNode
        cd.push(d)
        path.push(ch)
        pc()
        vars = { node: n.v, length: cd.length - 1 }
        F.f(
          'printCodes',
          [`code[length] = '${d}'`, `printCodes(${w}[node]`],
          { [`code[length] = '${d}'`]: d },
          `From ${n.v} go ${w}. So write ${d}.`,
          '',
          'red',
        )
        go(ch)
        path.pop()
        cd.pop()
      })
    }
    path.push(t)
    go(t)
    cls = {}
    ec = {}
    vars = {}
    F.f(
      'printCodes',
      'return;',
      {},
      'Every letter has its code now.',
      `Total bits = ${codes(t)
        .map(([, c, w]) => `${w} × ${c.length}`)
        .join(' + ')} = ${codes(t).reduce((a, [, c, w]) => a + w * c.length, 0)}`,
      'grn',
    )
    return F
  }

  return {
    runs: {
      Build: {
        name: 'Build',
        code: C,
        make: mkB,
        sentence: true,
        title: (v) => `Question: make the Huffman tree of ${hp(v).map(([s, w]) => s + ' ' + w).join(', ')}.`,
        start: 'Find the two smallest weights. Join them. Do it again till one tree is left.',
        ask: HQ,
      },
      Codes: {
        name: 'Codes',
        code: C,
        make: mkC,
        sentence: true,
        title: (v) => `Question: write the code of each letter of ${hp(v).map(([s, w]) => s + ' ' + w).join(', ')}.`,
        start: 'The tree is ready. Left is 0. Right is 1. Read the path from the root to each letter.',
        ask: HQ,
      },
    },
    play: {
      code: C,
      start: 'Press Next step. First find the two smallest weights.',
      init: () => ({ q: H4 }),
      btns: [
        {
          label: 'New letters',
          run: (st) => {
            const n = ri(4, 5)
            st.q = [...'ABCDEF']
              .slice(0, n)
              .map((c) => c + ri(1, 20))
              .join(' ')
            return { F: mkB(st.q), q: `New letters: <b>${st.q}</b>. Make the tree.` }
          },
        },
        { label: 'Make the tree', run: (st) => ({ F: mkB(st.q), q: `Make the tree of <b>${st.q}</b>.` }) },
        { label: 'Find the codes', run: (st) => ({ F: mkC(st.q), q: `Find the codes of <b>${st.q}</b>.` }) },
      ],
    },
  }
}

export const RUNNERS_PART2: Record<number, () => TopicRunnerSet> = {
  205: make205,
  206: make206,
}

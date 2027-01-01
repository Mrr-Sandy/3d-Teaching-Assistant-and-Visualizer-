import {
  B6,
  BN,
  BTQ,
  GEX,
  GN,
  LA,
  TQ,
  bFig,
  bParse,
  blev,
  bn,
  boxFig,
  bsize,
  bwalk,
  calls,
  cap,
  esc,
  freeL,
  gFig,
  gLay,
  gParse,
  gall,
  gfind,
  gn,
  letters,
  last,
  mkVb,
  nodeBox,
  outl,
  pickOf,
  places,
  qFig,
  rec,
  rndBin,
  rndTree,
  rr,
  svg,
  tm,
  treeAnd,
  tx,
  walk,
  type BNode,
  type GNode,
  type TopicRunnerSet,
} from '../u2Engine'

const T5 = 'A: B C, B: D E'
const T6 = 'A: B C D, B: E F'

export function make200(): TopicRunnerSet {
  const C: Record<string, string> = {
    decl: `#define MAX 20
char name[MAX] = "ABCDEFG";
int parent[MAX] = {-1, 0, 0, 0, 1, 1, 3};
int total = 7;`,
    findDegree: `int findDegree(int node) {
  int place, degree = 0;
  for (place = 0; place < total; place++)
    if (parent[place] == node)
      degree = degree + 1;
  return degree;
}`,
    findLevel: `int findLevel(int node) {
  int level = 0;
  while (parent[node] != -1) {
    node = parent[node];
    level = level + 1;
  }
  return level;
}`,
  }

  const info = (str: string | GNode) => {
    const t = typeof str === 'string' ? gParse(str) : str
    const O = t.ord || gall(t).map((n) => n.v)
    const par: Record<string, string | null> = {}
    const by: Record<string, GNode> = {}
    walk(t, (n, _d, p) => {
      by[n.v] = n
      par[n.v] = p ? p.v : null
    })
    return { t, O, par, by, P: O.map((v) => (par[v] ? O.indexOf(par[v]!) : -1)) }
  }

  const two = (O: string[], P: number[], c: Record<number, string> = {}, h = -1) => {
    const z = 58
    const x = 96
    let b = tx(84, 44, 'name', 24, 'b dim', 'end') + tx(84, 102, 'parent', 24, 'b dim', 'end')
    O.forEach((v, i) => {
      b +=
        rr(x + i * z, 8, z, 52, h === i ? 'b' : '') +
        tx(x + i * z + z / 2, 46, v, 30, 'b ' + (h === i ? 'blu' : '')) +
        rr(x + i * z, 60, z, 56, c[i] || '') +
        tx(x + i * z + z / 2, 100, P[i] ?? '', 30, 'b ' + (c[i] && c[i] !== 'y' ? c[i] : '')) +
        tm(x + i * z + z / 2, 140, i, 18, 'dim')
    })
    return svg(x + O.length * z + 14, 150, b).replace('class="fg"', 'class="fg two"')
  }

  const askNode = (str: string) => treeAnd(str, 'Node')

  const mkDeg = (str: string) => {
    const [tr, v] = askNode(str)
    const { t, O, by, P } = info(tr)
    const x = O.indexOf(v)
    const cls: Record<string, string> = { [v]: 'b' }
    const ec: Record<string, string> = {}
    let c: Record<number, string> = {}
    let h = -1
    let vars: Record<string, unknown> = {}
    const tag: Record<string, string | number> = { [v]: 'node' }
    const vb = mkVb()
    const F = rec(
      C,
      null,
      () =>
        gFig(t, { cls, ec, tag, y0: 58, side: Object.fromEntries(O.map((n, i) => [n, i])) }) +
        two(O, P, c, h) +
        vb(vars),
    )
    F.cols = null
    let deg = 0
    vars = { node: `${x} (${v})`, degree: 0 }
    F.f(
      'findDegree',
      'int place',
      { 'int place': 'degree = 0' },
      `We want the degree of ${v}. ${v} is at place ${x}. So node = ${x}.`,
      'Degree means number of children. Start from 0.',
      '',
    )
    O.forEach((q, i) => {
      const y = P[i] === x
      c = { [i]: y ? 'g' : 'y' }
      h = i
      if (y) {
        deg++
        cls[q] = 'g'
        ec[v + q] = 'grn'
      }
      vars = { node: `${x} (${v})`, place: i, degree: deg }
      F.f(
        'findDegree',
        ['if (parent', ...(y ? ['degree = degree + 1'] : [])],
        {
          'if (parent': `${P[i]} == ${x} ? ${y ? 'yes' : 'no'}`,
          ...(y ? { 'degree = degree + 1': deg } : {}),
        },
        y
          ? `Parent of ${q} is ${x}. Place ${x} is ${v}. So ${q} is a child of ${v}.`
          : P[i] < 0
            ? `Parent of ${q} is -1. So ${q} is the root. It is not a child of ${v}.`
            : `Parent of ${q} is ${P[i]}. Place ${P[i]} is ${O[P[i]]}. So ${q} is not a child of ${v}.`,
        y ? `degree becomes ${deg}` : `degree stays ${deg}`,
        y ? 'grn' : '',
      )
    })
    c = {}
    h = -1
    F.f(
      'findDegree',
      'return degree',
      { 'return degree': deg },
      `All ${O.length} places are checked. Degree of ${v} = ${deg}.`,
      deg
        ? `Children of ${v}: ${by[v].ch.map((k) => k.v).join(', ')}`
        : `${v} has no child. So ${v} is a leaf.`,
      'red',
    )
    return F
  }

  const mkLev = (str: string) => {
    const [tr, v] = askNode(str)
    const { t, O, par, P } = info(tr)
    let cls: Record<string, string> = {}
    let ec: Record<string, string> = {}
    let c: Record<number, string> = {}
    let h = O.indexOf(v)
    let vars: Record<string, unknown> = {}
    let cur = v
    let l = 0
    const vb = mkVb()
    const F = rec(
      C,
      null,
      () =>
        gFig(t, { cls, ec, tag: { [cur]: 'node' }, y0: 58, side: Object.fromEntries(O.map((n, i) => [n, i])) }) +
        two(O, P, c, h) +
        vb(vars),
    )
    F.cols = null
    const set = () => {
      vars = { node: `${O.indexOf(cur)} (${cur})`, level: l }
    }
    cls = { [cur]: 'b' }
    set()
    F.f(
      'findLevel',
      'int level',
      { 'int level': 0 },
      `We want the level of ${v}. Start at ${v} and go up to the root.`,
      'Every move up adds 1 to the level.',
      '',
    )
    while (par[cur]) {
      const i = O.indexOf(cur)
      c = { [i]: 'y' }
      h = i
      F.f(
        'findLevel',
        'while',
        { while: `${P[i]} is not -1, go in` },
        `Parent of ${cur} is ${P[i]}. Place ${P[i]} is ${par[cur]}. So ${cur} is not the root.`,
        '',
        '',
      )
      const from = cur
      cur = par[cur]!
      l++
      cls = { ...cls, [from]: 'g', [cur]: 'b' }
      ec = { ...ec, [cur + from]: 'red' }
      c = {}
      h = O.indexOf(cur)
      set()
      F.f(
        'findLevel',
        ['node = parent', 'level = level + 1'],
        { 'node = parent': `${P[i]} (${cur})`, 'level = level + 1': l },
        `Move up from ${from} to ${cur}.`,
        `1 more edge. So level = ${l}`,
        'red',
      )
    }
    const i = O.indexOf(cur)
    c = { [i]: 'r' }
    F.f(
      'findLevel',
      'while',
      { while: '-1. So stop' },
      `Parent of ${cur} is -1. So ${cur} is the root. The loop stops.`,
      '',
      '',
    )
    F.f(
      'findLevel',
      'return level',
      { 'return level': l },
      `Level of ${v} = ${l}.`,
      l
        ? `We moved up ${l} time${l > 1 ? 's' : ''} to reach the root.`
        : 'The root is always at level 0.',
      'grn',
    )
    return F
  }

  const NQ = (v: string) => ({
    ...TQ('', ' Write the node on the last line.'),
    value: `${GEX}, Node ${v}`,
    rows: 6,
    fmt: 'a general tree and one node, one part on each line. First the tree lines like "A: B C D", then a last line "Node B". The first line is the root. At most 9 nodes, at most 3 children for a node',
  })

  return {
    runs: {
      'Find degree': {
        name: 'Find degree',
        code: C,
        make: mkDeg,
        sentence: true,
        title: (v) => `Question: find the degree of ${last(v)}.`,
        start: 'Degree = number of children. So count how many nodes have this node as their parent.',
        ask: NQ('B'),
      },
      'Find level': {
        name: 'Find level',
        code: C,
        make: mkLev,
        sentence: true,
        title: (v) => `Question: find the level of ${last(v)}.`,
        start: 'Level = number of edges up to the root. So go up from the node and count the moves.',
        ask: NQ('E'),
      },
    },
    play: {
      code: C,
      init: () => ({ q: GEX }),
      start: 'Press Next step. Look at the tree, the array and the yellow line together.',
      btns: [
        {
          label: 'New tree',
          run: (st) => {
            st.q = rndTree()
            const v = pickOf(info(st.q).O)
            return { F: mkDeg(st.q + ', Node ' + v), q: `New tree. Find the degree of <b>${v}</b>.` }
          },
        },
        {
          label: 'Find degree',
          run: (st) => {
            const v = pickOf(info(st.q).O)
            return { F: mkDeg(st.q + ', Node ' + v), q: `Find the degree of <b>${v}</b>.` }
          },
        },
        {
          label: 'Find level',
          run: (st) => {
            const v = pickOf(info(st.q).O.slice(1))
            return { F: mkLev(st.q + ', Node ' + v), q: `Find the level of <b>${v}</b>.` }
          },
        },
      ],
    },
  }
}

export function make201(): TopicRunnerSet {
  const C: Record<string, string> = {
    ...GN,
    search: `struct node *search(struct node *root, char value) {
  struct node *found;
  int i;
  if (root->data == value)
    return root;
  for (i = 0; i < root->childCount; i++) {
    found = search(root->child[i], value);
    if (found != NULL)
      return found;
  }
  return NULL;
}`,
    insert: `void insert(struct node *root, char parentValue, char value) {
  struct node *parent = search(root, parentValue);
  int place;
  if (parent == NULL || parent->childCount == MAX) {
    printf("Not possible\\n");
    return;
  }
  place = parent->childCount;
  parent->child[place] = createNode(value);
  parent->childCount = place + 1;
}`,
    removeChild: `void removeChild(struct node *parent, int place) {
  free(parent->child[place]);
  while (place < parent->childCount - 1) {
    parent->child[place] = parent->child[place + 1];
    place = place + 1;
  }
  parent->childCount = parent->childCount - 1;
}`,
    deleteLeaf: `int deleteLeaf(struct node *root, char value) {
  struct node *child;
  int i;
  for (i = 0; i < root->childCount; i++) {
    child = root->child[i];
    if (child->data == value && child->childCount == 0) {
      removeChild(root, i);
      return 1;
    }
    if (deleteLeaf(child, value))
      return 1;
  }
  return 0;
}`,
    countNodes: `int countNodes(struct node *root) {
  int i, count = 1;
  for (i = 0; i < root->childCount; i++)
    count = count + countNodes(root->child[i]);
  return count;
}`,
    findHeight: `int findHeight(struct node *root) {
  int i, childHeight, tallest = -1;
  for (i = 0; i < root->childCount; i++) {
    childHeight = findHeight(root->child[i]);
    if (childHeight > tallest)
      tallest = childHeight;
  }
  return tallest + 1;
}`,
  }

  const mk0 = (t: GNode, extra = false) => {
    const s = {
      cls: {} as Record<string, string>,
      ec: {} as Record<string, string>,
      tag: {} as Record<string, string | number>,
      side: {} as Record<string, string | number>,
      vars: {} as Record<string, unknown>,
      st: [] as string[],
      box: null as [{ v: string; ch: GNode[] }, { cc?: number; slot?: number }?] | null,
    }
    const vb = mkVb()
    const F = rec(
      C,
      null,
      () =>
        gFig(t, { cls: s.cls, ec: s.ec, tag: s.tag, side: s.side, y0: 58, minw: 400, minh: 250 }) +
        (s.box ? nodeBox(s.box[0], s.box[1]) : '') +
        vb(s.vars) +
        (extra ? calls(s.st) : ''),
    )
    F.cols = null
    return [F, s] as const
  }

  const nm = (n: GNode) => (n.ch.length === 1 ? '1 child' : `${n.ch.length || 'no'} child${n.ch.length ? 'ren' : ''}`)
  const th = (i: number) => ['first', 'second', 'third'][i]

  const OPS = {
    search(t: GNode, v: string) {
      const [F, s] = mk0(t, true)
      let cnt = 0
      const go = (n: GNode, up: GNode | null): boolean => {
        cnt++
        s.st.push(`search(${n.v})`)
        s.tag = { [n.v]: 'root' }
        s.cls = { ...s.cls, [n.v]: 'b' }
        s.vars = { value: v, root: n.v }
        const hit = n.v === v
        if (hit) s.cls[n.v] = 'g'
        F.f(
          'search',
          hit ? ['if (root->data', 'return root'] : 'if (root->data',
          { 'if (root->data': `${n.v} == ${v} ? ${hit ? 'yes' : 'no'}` },
          hit
            ? `root is ${n.v}. This is the node we want. Give back its address.`
            : `root is ${n.v}. It is not ${v}.`,
          hit
            ? `Found after checking ${cnt} node${cnt > 1 ? 's' : ''}`
            : n.ch.length
              ? `${n.v} has ${nm(n)}. So search below ${n.v}.`
              : `${n.v} has no child. So nothing is below it.`,
          hit ? 'grn' : '',
        )
        if (hit) {
          s.st.pop()
          return true
        }
        for (let i = 0; i < n.ch.length; i++) {
          const c = n.ch[i]
          s.tag = { [n.v]: 'root' }
          s.vars = { value: v, root: n.v, i }
          s.ec = { [n.v + c.v]: 'red' }
          s.cls = { ...s.cls, [n.v]: 'r' }
          F.f(
            'search',
            ['for', 'found = search'],
            { for: `i = ${i}`, 'found = search': `search(${c.v})` },
            `Go to the ${th(i)} child of ${n.v}. It is ${c.v}.`,
            `${n.v} waits here till the search below ${c.v} is over.`,
            'red',
          )
          s.ec = {}
          if (go(c, n)) {
            s.tag = { [n.v]: 'root' }
            s.cls = { ...s.cls, [n.v]: 'r' }
            s.vars = { value: v, root: n.v, i, found: v }
            F.f(
              'search',
              ['if (found', 'return found'],
              { 'if (found': 'yes' },
              `Back at ${n.v}. ${c.v} gave back a node. So ${n.v} also gives it back.`,
              'We stop here. The other children are not checked.',
              'grn',
            )
            s.st.pop()
            return true
          }
        }
        s.tag = { [n.v]: 'root' }
        s.vars = { value: v, root: n.v, ...(n.ch.length ? { i: n.ch.length } : {}) }
        s.cls = { ...s.cls, [n.v]: 'd' }
        F.f(
          'search',
          'return NULL',
          { 'return NULL': 'not here' },
          n.ch.length
            ? `All children of ${n.v} are checked. ${v} is not here.`
            : `${v} is not at ${n.v}. ${n.v} has no child. So the answer from here is NULL.`,
          up ? `Give back NULL. Go back to ${up.v}.` : `So ${v} is not in the tree. The answer is NULL.`,
          up ? '' : 'red',
        )
        s.st.pop()
        return false
      }
      go(t, null)
      return F
    },
    insert(t: GNode, L: [string, string][]) {
      const [F, s] = mk0(t)
      L.forEach(([v, p], k) => {
        const [a] = gfind(t, p)
        if (gfind(t, v)[0]) throw Error(`${v} is already in the tree. Use a new letter.`)
        s.tag = {}
        s.cls = a ? { [p]: 'b' } : {}
        s.ec = {}
        s.side = {}
        if (a) s.tag = { [p]: 'parent' }
        s.box = a ? [a] : null
        s.vars = { parentValue: p, value: v, parent: a ? p : 'NULL' }
        F.f(
          'insert',
          '*parent = search',
          { '*parent = search': a ? p : 'NULL' },
          a ? `Insert ${v} below ${p}. So first we search for ${p}.` : `Insert ${v} below ${p}. But ${p} is not in the tree.`,
          a ? `search gives the address of ${p}. Now parent means ${p}.` : 'search gives NULL.',
          a ? '' : 'red',
        )
        const bad = !a || a.ch.length === 3
        if (!k || bad) {
          F.f(
            'insert',
            bad ? ['if (parent == NULL', 'printf', 'return;'] : 'if (parent == NULL',
            { 'if (parent == NULL': bad ? 'yes, stop' : 'no, go on' },
            !a
              ? 'There is no parent. So we cannot join the new node.'
              : bad
                ? `${p} already has 3 children. MAX is 3. So there is no empty place.`
                : `${p} is found. It has an empty place for a child.`,
            '',
            bad ? 'red' : '',
          )
        }
        if (bad || !a) return
        const n = gn(v)
        const i = a.ch.length
        a.ch.push(n)
        s.cls = { [p]: 'b', [v]: 'g' }
        s.ec = { [p + v]: 'grn' }
        s.box = [{ v: a.v, ch: a.ch }, { slot: i }]
        s.vars = { ...s.vars, place: i }
        F.f(
          'insert',
          ['place = parent', 'parent->child[place]', 'parent->childCount = place'],
          {
            'place = parent': i,
            'parent->child[place]': `child[${i}] = ${v}`,
            'parent->childCount = place': i + 1,
          },
          `${p} had ${i} child${i === 1 ? '' : 'ren'}. So place ${i} is empty. Keep the address of ${v} there.`,
          `Now ${v} is a child of ${p}. childCount of ${p} becomes ${i + 1}.`,
          'grn',
        )
      })
      return F
    },
    remove(t: GNode, v: string) {
      const [F, s] = mk0(t, true)
      if (t.v === v && !t.ch.length) throw Error('Only the root is there. Add more nodes first.')
      const go = (n: GNode, up: GNode | null): boolean => {
        s.st.push(`deleteLeaf(${n.v})`)
        for (let i = 0; i < n.ch.length; i++) {
          const c = n.ch[i]
          const hit = c.v === v && !c.ch.length
          s.tag = { [n.v]: 'root', [c.v]: 'child' }
          s.cls = { ...s.cls, [n.v]: 'b', [c.v]: hit ? 'r' : 'y' }
          s.ec = { [n.v + c.v]: 'red' }
          s.vars = { value: v, root: n.v, i, child: c.v }
          s.box = null
          F.f(
            'deleteLeaf',
            ['child = root', 'if (child->data'],
            { 'child = root': c.v, 'if (child->data': hit ? 'yes' : 'no' },
            hit
              ? `The ${th(i)} child of ${n.v} is ${c.v}. This is the leaf we want.`
              : c.v === v
                ? `${c.v} is found, but it has ${nm(c)}. It is not a leaf.`
                : `The ${th(i)} child of ${n.v} is ${c.v}. It is not ${v}.`,
            hit
              ? `We stopped at the parent ${n.v}, because the parent keeps the address of ${v}.`
              : c.v === v
                ? `If we remove it, everything below ${c.v} is lost. So we do not remove it.`
                : c.ch.length
                  ? `So look below ${c.v}.`
                  : `${c.v} has no child. Go to the next child.`,
            hit || c.v === v ? 'red' : '',
          )
          if (hit) {
            const mv = n.ch.length - 1 - i
            s.box = [{ v: n.v, ch: [...n.ch] }, { slot: i }]
            s.vars = { parent: n.v, place: i }
            s.tag = { [n.v]: 'parent' }
            s.st.push(`removeChild(${n.v}, ${i})`)
            n.ch.splice(i, 1)
            s.ec = {}
            s.box = [n, { cc: 1 }]
            F.f(
              'removeChild',
              ['free', ...(mv ? ['parent->child[place] ='] : ['while']), 'parent->childCount = parent'],
              {
                free: `free ${v}`,
                ...(mv ? { 'parent->child[place] =': `${mv} moved` } : { while: 'nothing to move' }),
                'parent->childCount = parent': n.ch.length,
              },
              `Free ${v}.${
                mv
                  ? ` The next child${mv > 1 ? 'ren' : ''} of ${n.v} move${mv > 1 ? '' : 's'} one place left. So no gap is left.`
                  : ` It was the last child of ${n.v}. So nothing has to move.`
              }`,
              `childCount of ${n.v} is now ${n.ch.length}.`,
              'grn',
            )
            return true
          }
          if (c.ch.length && go(c, n)) return true
        }
        s.st.pop()
        s.vars = { value: v, root: n.v, i: n.ch.length }
        s.tag = { [n.v]: 'root' }
        s.ec = {}
        if (!up || n.ch.length) {
          F.f(
            'deleteLeaf',
            'return 0',
            { 'return 0': 'not deleted' },
            up ? `All children of ${n.v} are checked. Go back to ${up.v}.` : `The full tree is checked. ${v} is not deleted.`,
            '',
            up ? '' : 'red',
          )
        }
        return false
      }
      go(t, null)
      return F
    },
    count(t: GNode) {
      const [F, s] = mk0(t, true)
      const go = (n: GNode, up: GNode | null): number => {
        s.st.push(`countNodes(${n.v})`)
        let c = 1
        s.tag = { [n.v]: 'root' }
        s.cls = { ...s.cls, [n.v]: 'b' }
        s.side = { ...s.side, [n.v]: 1 }
        s.vars = { root: n.v, count: 1 }
        if (!n.ch.length) {
          s.cls = { ...s.cls, [n.v]: 'g' }
          F.f(
            'countNodes',
            ['int i, count = 1', 'return count'],
            { 'int i, count = 1': 1, 'return count': 1 },
            `${n.v} has no child. Count only ${n.v} itself.`,
            `Give 1 back to ${up ? up.v : 'main'}.`,
            'grn',
          )
          s.st.pop()
          return 1
        }
        F.f(
          'countNodes',
          'int i, count = 1',
          { 'int i, count = 1': 1 },
          `Start with count = 1. This 1 is for ${n.v} itself.`,
          `Now add the nodes below ${n.v}. First go to ${n.ch[0].v}.`,
          '',
        )
        n.ch.forEach((k, i) => {
          const x = go(k, n)
          c += x
          s.tag = { [n.v]: 'root' }
          s.side = { ...s.side, [n.v]: c }
          s.vars = { root: n.v, i, count: c }
          const l = i === n.ch.length - 1
          if (l) s.cls = { ...s.cls, [n.v]: 'g' }
          F.f(
            'countNodes',
            ['count = count +', ...(l ? ['return count'] : [])],
            {
              'count = count +': `${c - x} + ${x} = ${c}`,
              ...(l ? { 'return count': c } : {}),
            },
            `Back at ${n.v}. ${k.v} gave ${x}. So ${c - x} + ${x} = ${c}.`,
            l
              ? up
                ? `${n.v} is complete. Give ${c} back to ${up.v}.`
                : `All nodes are counted. The tree has ${c} nodes.`
              : `Now go to the next child, ${n.ch[i + 1].v}.`,
            l ? 'grn' : '',
          )
        })
        s.st.pop()
        return c
      }
      go(t, null)
      return F
    },
    height(t: GNode) {
      const [F, s] = mk0(t, true)
      const go = (n: GNode, up: GNode | null): number => {
        s.st.push(`findHeight(${n.v})`)
        let h = -1
        s.tag = { [n.v]: 'root' }
        s.cls = { ...s.cls, [n.v]: 'b' }
        s.vars = { root: n.v, tallest: -1 }
        if (!n.ch.length) {
          s.cls = { ...s.cls, [n.v]: 'g' }
          s.side = { ...s.side, [n.v]: 0 }
          F.f(
            'findHeight',
            ['int i, childHeight', 'return tallest + 1'],
            { 'int i, childHeight': 'tallest = -1', 'return tallest + 1': 0 },
            `${n.v} is a leaf. No edge is below it. So its height is 0.`,
            `-1 + 1 = 0. Give 0 back to ${up ? up.v : 'main'}.`,
            'grn',
          )
          s.st.pop()
          return 0
        }
        F.f(
          'findHeight',
          'int i, childHeight',
          { 'int i, childHeight': 'tallest = -1' },
          `We are at ${n.v}. No child is checked till now. So tallest = -1.`,
          `First go to ${n.ch[0].v}.`,
          '',
        )
        n.ch.forEach((k, i) => {
          const x = go(k, n)
          const up2 = x > h
          const o = h
          if (up2) h = x
          s.tag = { [n.v]: 'root' }
          s.vars = { root: n.v, i, childHeight: x, tallest: h }
          const l = i === n.ch.length - 1
          if (l) {
            s.cls = { ...s.cls, [n.v]: 'g' }
            s.side = { ...s.side, [n.v]: h + 1 }
          }
          F.f(
            'findHeight',
            [
              'childHeight = findHeight',
              'if (childHeight',
              ...(up2 ? ['tallest = childHeight;'] : []),
              ...(l ? ['return tallest + 1'] : []),
            ],
            {
              'childHeight = findHeight': x,
              'if (childHeight': `${x} > ${o} ? ${up2 ? 'yes' : 'no'}`,
              ...(l ? { 'return tallest + 1': h + 1 } : {}),
            },
            `Back at ${n.v}. ${k.v} has height ${x}. ${up2 ? `So tallest = ${x}.` : `tallest stays ${h}.`}`,
            l
              ? `Add 1 for the edge from ${n.v} to its child: ${h} + 1 = ${h + 1}.${up ? '' : ` The height of the tree is ${h + 1}.`}`
              : `Now go to the next child, ${n.ch[i + 1].v}.`,
            l ? 'grn' : '',
          )
        })
        s.st.pop()
        return h + 1
      }
      go(t, null)
      return F
    },
  }

  const mkIns = (str: string) => {
    const L = String(str)
      .split(/[,;\n]+/)
      .map((x) => x.trim())
      .filter(Boolean)
    const r = L[0] && L[0].match(/^root\s+([A-Za-z])$/i)
    if (!r) throw Error('Write the root on the first line, like Root A.')
    if (L.length < 2) throw Error('Write at least one node to insert, like B below A.')
    if (L.length > 7) throw Error('Keep it to 6 nodes.')
    return OPS.insert(
      gn(r[1].toUpperCase()),
      L.slice(1).map((x) => {
        const m = x.match(/^(?:insert\s+)?([A-Za-z])\s+(?:below|under)\s+([A-Za-z])$/i)
        if (!m) throw Error(`"${esc(x)}" is not clear. Write it like B below A.`)
        return [m[1].toUpperCase(), m[2].toUpperCase()]
      }),
    )
  }

  const twoOp = (k: 'search' | 'remove', w: string) => (str: string) => {
    const [t, v] = treeAnd(str, w)
    return OPS[k](t, v)
  }
  const oneOp = (k: 'count' | 'height') => (str: string) => OPS[k](gParse(str))

  const FQ = (w: string, v: string, tr = T5) => ({
    ...TQ('', ` Write "${w} ${v}" on the last line.`),
    value: `${tr}, ${w} ${v}`,
    fmt: `a general tree and one step, one part on each line. First the tree lines like "A: B C", then a last line "${w} E". At most 8 nodes, at most 3 children for a node`,
  })

  return {
    runs: {
      Search: {
        name: 'Search',
        code: C,
        make: twoOp('search', 'Find'),
        sentence: true,
        title: (v) => `Question: search ${last(v)} in this tree.`,
        start: 'Is E in this tree? Start from the root. Check a node, then check everything below it.',
        ask: FQ('Find', 'E'),
      },
      Insert: {
        name: 'Insert',
        code: C,
        make: mkIns,
        sentence: true,
        title: (v) =>
          `Question: ${v
            .split(/[,\n]+/)
            .slice(1)
            .map((x) => 'insert ' + x.trim().replace(/^insert\s+/i, ''))
            .join(', ')}.`,
        start: 'The tree has only the root A. First insert B below A. Then C below A. Then D below B.',
        ask: {
          label: 'Write the root, then each new node and its parent.',
          rows: 6,
          value: 'Root A, B below A, C below A, D below B',
          help: 'Each line is like: B below A',
          fmt: 'a list, one part on each line. First "Root A", then 3 to 5 lines like "B below A". The parent must already be in the tree. Each letter is new, and a node can have at most 3 children',
        },
      },
      Delete: {
        name: 'Delete',
        code: C,
        make: twoOp('remove', 'Delete'),
        sentence: true,
        title: (v) => `Question: delete the leaf ${last(v)}.`,
        start: 'Delete the leaf D. We must reach its parent, because the parent keeps the address of D.',
        ask: FQ('Delete', 'D'),
      },
      Count: {
        name: 'Count',
        code: C,
        make: oneOp('count'),
        sentence: true,
        title: 'Question: count the nodes of this tree.',
        start: 'Every node counts 1 for itself. Then it adds what its children give back.',
        ask: { ...TQ(''), value: T5 },
      },
      Height: {
        name: 'Height',
        code: C,
        make: oneOp('height'),
        sentence: true,
        title: 'Question: find the height of this tree.',
        start: 'Every node asks its children for their height. It takes the biggest one and adds 1.',
        ask: { ...TQ(''), value: T5 },
      },
    },
    play: {
      code: C,
      init: () => ({ t: gParse(T5 + ', C: F') }),
      btns: [
        {
          label: 'Insert',
          run: (st) => {
            const all = gall(st.t)
            if (all.length >= 10) st.t = gParse(T5)
            const p = pickOf(gLay(st.t).filter((x) => x.n.ch.length < 3 && x.y < 2)).n.v
            const v = freeL(st.t)
            return { F: OPS.insert(st.t, [[v, p]]), q: `Insert <b>${v}</b> below <b>${p}</b>.` }
          },
        },
        {
          label: 'Search',
          run: (st) => {
            const v = pickOf(gall(st.t)).v
            return { F: OPS.search(st.t, v), q: `Search <b>${v}</b>.` }
          },
        },
        {
          label: 'Delete a leaf',
          run: (st) => {
            if (gall(st.t).length < 4) st.t = gParse(T5)
            const v = pickOf(gall(st.t).filter((n) => !n.ch.length)).v
            return { F: OPS.remove(st.t, v), q: `Delete the leaf <b>${v}</b>.` }
          },
        },
        {
          label: 'Count',
          run: (st) => ({ F: OPS.count(st.t), q: 'Count the nodes.' }),
        },
        {
          label: 'Height',
          run: (st) => ({ F: OPS.height(st.t), q: 'Find the height.' }),
        },
      ],
    },
  }
}

export function make202(): TopicRunnerSet {
  const C: Record<string, string> = {
    ...GN,
    preorder: `void preorder(struct node *root) {
  int i;
  printf("%c ", root->data);
  for (i = 0; i < root->childCount; i++)
    preorder(root->child[i]);
}`,
    postorder: `void postorder(struct node *root) {
  int i;
  for (i = 0; i < root->childCount; i++)
    postorder(root->child[i]);
  printf("%c ", root->data);
}`,
    levelOrder: `void levelOrder(struct node *root) {
  struct node *queue[20], *current;
  int front = 0, rear = 0, i;
  queue[rear] = root;
  rear = rear + 1;
  while (front < rear) {
    current = queue[front];
    front = front + 1;
    printf("%c ", current->data);
    for (i = 0; i < current->childCount; i++) {
      queue[rear] = current->child[i];
      rear = rear + 1;
    }
  }
}`,
  }

  const mk = (kind: 'pre' | 'post' | 'level') => (str: string) => {
    const t = gParse(str)
    const out: string[] = []
    const st: string[] = []
    let cls: Record<string, string> = {}
    let ec: Record<string, string> = {}
    let tag: Record<string, string | number> = {}
    let vars: Record<string, unknown> = {}
    const Q: string[] = []
    let fr = 0
    let re = 0
    let hot = -1
    const N = gall(t).length
    const vb = mkVb()
    const fn = { pre: 'preorder', post: 'postorder', level: 'levelOrder' }[kind]
    const F = rec(
      C,
      null,
      () =>
        gFig(t, { cls, ec, tag, y0: 58 }) +
        (kind === 'level' ? qFig(Q, fr, re, N, { hot }) : calls(st)) +
        vb(vars) +
        outl('Output', out, true),
    )
    F.cols = null
    if (kind === 'level') {
      const V = (x?: Record<string, unknown>) => {
        vars = { front: fr, rear: re, ...(x || {}) }
      }
      V()
      F.f(
        fn,
        'int front = 0',
        { 'int front = 0': 'queue is empty' },
        'front is the place of the next node to take out. rear is the place where the next node will go in.',
        'Both are 0. So the queue is empty.',
        '',
      )
      Q[0] = t.v
      hot = 0
      cls = { [t.v]: 'b' }
      F.f(
        fn,
        'queue[rear] = root',
        { 'queue[rear] = root': `queue[0] = ${t.v}` },
        `rear is 0. So put the root ${t.v} at place 0.`,
        '',
        'blu',
      )
      re = 1
      V()
      F.f(fn, 'rear = rear + 1;~1', { 'rear = rear + 1;~1': 1 }, 'Place 0 is full now. So rear moves to place 1.', '', '')
      const q = [t]
      let k = 0
      while (q.length) {
        const x = q.shift()!
        const d = k < 1
        hot = -1
        if (d) {
          V()
          F.f(
            fn,
            'while',
            { while: `${fr} < ${re}, yes` },
            `front is ${fr} and rear is ${re}. front is smaller. So the queue is not empty.`,
            '',
            '',
          )
        }
        tag = { [x.v]: 'current' }
        cls = { ...cls, [x.v]: 'g' }
        hot = fr
        if (d) {
          V({ current: x.v })
          F.f(
            fn,
            'current = queue[front]',
            { 'current = queue[front]': `queue[${fr}] is ${x.v}` },
            `front is ${fr}. At place ${fr} we kept ${x.v}. So current becomes ${x.v}.`,
            '',
            'grn',
          )
          fr++
          hot = -1
          V({ current: x.v })
          F.f(
            fn,
            'front = front + 1',
            { 'front = front + 1': fr },
            `${x.v} is taken out. So front moves to place ${fr}.`,
            '',
            '',
          )
        } else {
          const o = fr
          fr++
          hot = -1
          V({ current: x.v })
          F.f(
            fn,
            ['while', 'current = queue[front]', 'front = front + 1'],
            {
              while: `${o} < ${re}, yes`,
              'current = queue[front]': x.v,
              'front = front + 1': fr,
            },
            `front is ${o}. ${x.v} is at place ${o}. So take ${x.v} out.`,
            `current = ${x.v}. front moves to ${fr}.`,
            'grn',
          )
        }
        out.push(x.v)
        F.f(
          fn,
          'printf',
          { printf: x.v },
          `Print ${x.v}.`,
          x.ch.length
            ? `Now its ${x.ch.length > 1 ? 'children' : 'child'} ${LA(x.ch.map((c) => c.v))} must go in the queue.`
            : `${x.v} has no child. So nothing goes in the queue.`,
          'grn',
        )
        if (x.ch.length) {
          if (d) {
            x.ch.forEach((c, i) => {
              const o = re
              Q[re] = c.v
              q.push(c)
              hot = re
              re++
              cls = { ...cls, [c.v]: 'b' }
              ec = { [x.v + c.v]: 'blu' }
              V({ current: x.v, i })
              F.f(
                fn,
                ['queue[rear] = current', 'rear = rear + 1;~2'],
                {
                  'queue[rear] = current': `queue[${o}] = ${c.v}`,
                  'rear = rear + 1;~2': re,
                },
                `rear is ${o}. Put child ${c.v} at place ${o}. Then rear moves to ${re}.`,
                '',
                'blu',
              )
            })
          } else {
            const o = re
            x.ch.forEach((c) => {
              Q[re] = c.v
              q.push(c)
              re++
              cls = { ...cls, [c.v]: 'b' }
              ec = { ...ec, [x.v + c.v]: 'blu' }
            })
            V({ current: x.v, i: x.ch.length })
            F.f(
              fn,
              ['for', 'queue[rear] = current', 'rear = rear + 1;~2'],
              {
                'queue[rear] = current': x.ch.map((c) => c.v).join(', '),
                'rear = rear + 1;~2': re,
              },
              `Put ${LA(x.ch.map((c) => c.v))} at the rear, from place ${o}.`,
              `rear moves to ${re}.`,
              'blu',
            )
          }
          ec = {}
        }
        k++
      }
      tag = {}
      hot = -1
      V()
      F.f(
        fn,
        'while',
        { while: `${fr} < ${re}, no` },
        `front = rear = ${fr}. The queue is empty. So the loop stops.`,
        `Level order: ${out.join(' ')}`,
        'red',
      )
      return F
    }

    const pre = kind === 'pre'
    const go = (n: GNode, up: GNode | null) => {
      st.push(`${fn}(${n.v})`)
      tag = { [n.v]: 'root' }
      vars = { root: n.v }
      cls = { ...cls, [n.v]: 'b' }
      if (pre) {
        out.push(n.v)
        cls = { ...cls, [n.v]: 'g' }
        F.f(
          fn,
          'printf',
          { printf: n.v },
          `We reach ${n.v}. Pre means before. So print ${n.v} before its children.`,
          n.ch.length
            ? n.ch.length > 1
              ? `${n.v} has children ${LA(n.ch.map((c) => c.v))}. They come after it.`
              : `${n.v} has a child ${n.ch[0].v}. It comes after ${n.v}.`
            : `${n.v} has no child.`,
          'grn',
        )
      }
      n.ch.forEach((c, i) => {
        tag = { [n.v]: 'root' }
        vars = { root: n.v, i }
        ec = { [n.v + c.v]: 'red' }
        if (!pre) cls = { ...cls, [n.v]: 'r' }
        F.f(
          fn,
          ['for', fn + '(root->child'],
          { for: `i = ${i}`, [fn + '(root->child']: `${fn}(${c.v})` },
          i
            ? `${n.ch[i - 1].v} is complete. Now go to the next child of ${n.v}, which is ${c.v}.`
            : pre
              ? `Go to the first child of ${n.v}, which is ${c.v}.`
              : `We reach ${n.v}, but it has children. So do not print ${n.v} now. First go to ${c.v}.`,
          pre
            ? `${n.v} waits till ${c.v} and everything below it is printed.`
            : `${n.v} is not printed till now. It waits.`,
          'red',
        )
        ec = {}
        go(c, n)
      })
      tag = { [n.v]: 'root' }
      vars = { root: n.v, ...(n.ch.length ? { i: n.ch.length } : {}) }
      if (pre) {
        if (up || n.ch.length) {
          F.f(
            fn,
            'for',
            { for: n.ch.length ? 'no child is left' : 'no child' },
            n.ch.length
              ? `All children of ${n.v} are printed. So ${n.v} is complete.`
              : `${n.v} has no child. So the loop does not run.`,
            up ? `Go back to ${up.v}.` : `Preorder: ${out.join(' ')}`,
            up ? '' : 'red',
          )
        }
      } else {
        out.push(n.v)
        cls = { ...cls, [n.v]: 'g' }
        F.f(
          fn,
          'printf',
          { printf: n.v },
          n.ch.length
            ? `All children of ${n.v} are printed. Post means after. So now print ${n.v}.`
            : `${n.v} has no child. So nothing to wait for. Print ${n.v}.`,
          up ? `Go back to ${up.v}.` : `Postorder: ${out.join(' ')}`,
          up ? 'grn' : 'red',
        )
      }
      st.pop()
    }
    go(t, null)
    return F
  }

  const Q6 = { ...TQ(''), value: T6 }

  return {
    runs: {
      Preorder: {
        name: 'Preorder',
        code: C,
        make: mk('pre'),
        sentence: true,
        title: 'Question: write the preorder. Rule: root, then its children from left to right.',
        start: 'Pre means before. Print a node as soon as we reach it.',
        ask: Q6,
      },
      Postorder: {
        name: 'Postorder',
        code: C,
        make: mk('post'),
        sentence: true,
        title: 'Question: write the postorder. Rule: children from left to right, then the root.',
        start: 'Post means after. Print a node only when all its children are printed.',
        ask: Q6,
      },
      'Level order': {
        name: 'Level order',
        code: C,
        make: mk('level'),
        sentence: true,
        title: 'Question: write the level order. Rule: row by row, from left to right.',
        start: 'Put the root in the queue. Take a node out. Print it. Put its children in.',
        ask: Q6,
      },
    },
    play: {
      code: C,
      init: () => ({ q: T6 }),
      btns: [
        {
          label: 'New tree',
          run: (st) => {
            st.q = rndTree()
            return { F: mk('pre')(st.q), q: 'New tree. Write its <b>preorder</b>.' }
          },
        },
        { label: 'Preorder', run: (st) => ({ F: mk('pre')(st.q), q: 'Write the <b>preorder</b>.' }) },
        { label: 'Postorder', run: (st) => ({ F: mk('post')(st.q), q: 'Write the <b>postorder</b>.' }) },
        { label: 'Level order', run: (st) => ({ F: mk('level')(st.q), q: 'Write the <b>level order</b>.' }) },
      ],
    },
  }
}

export function make203(): TopicRunnerSet {
  const C: Record<string, string> = {
    decl: `#define MAX 15
char tree[MAX + 1] = "ABCDE-F";
int total = 7;
struct node {
  char data;
  struct node *left, *right;
};`,
    showChildren: `void showChildren(int i) {
  int left = 2 * i + 1;
  int right = 2 * i + 2;
  printf("%c:", tree[i]);
  if (left < total && tree[left] != '-')
    printf(" left %c", tree[left]);
  if (right < total && tree[right] != '-')
    printf(" right %c", tree[right]);
  printf("\\n");
}`,
    findLevel: `int findLevel(int i) {
  int level = 0;
  while (i > 0) {
    i = (i - 1) / 2;
    level = level + 1;
  }
  return level;
}`,
    build: `struct node *build(int i) {
  struct node *root;
  if (i >= total || tree[i] == '-')
    return NULL;
  root = malloc(sizeof(struct node));
  root->data = tree[i];
  root->left = build(2 * i + 1);
  root->right = build(2 * i + 2);
  return root;
}`,
  }

  const P0 = 'A B C D E - F'
  const arr = (s: string) => {
    const w = String(s)
      .trim()
      .split(/[\s,]+/)
      .map((x) => (x === '.' ? '-' : x.toUpperCase()))
    while (w[w.length - 1] === '-') w.pop()
    return w
  }
  const tree = (s: string) => {
    const t = bParse(s, 10, /^[A-Za-z]$/)
    const f = (n: BNode | null, i: number) => {
      if (n) {
        n.i = i
        f(n.l, 2 * i + 1)
        f(n.r, 2 * i + 2)
      }
    }
    f(t, 0)
    return t
  }
  const K = (n: BNode) => n.i as number
  const all = (t: BNode) => {
    const m: Record<number, BNode> = {}
    bwalk(t, (n) => {
      if (n.i !== undefined) m[n.i] = n
    })
    return m
  }
  const sideI = (t: BNode) => {
    const o: Record<string, number> = {}
    bwalk(t, (n) => {
      if (n.i !== undefined) o[n.v] = n.i
    })
    return o
  }

  const mkArr = (s: string) => {
    const t = tree(s)
    const w = arr(s)
    const N = all(t)
    let cls: Record<string | number, string> = {}
    let ec: Record<string | number, string> = {}
    let c: Record<number, string> = {}
    let vars: Record<string, unknown> = {}
    let tag: Record<string | number, string | number> = {}
    const vb = mkVb()
    const F = rec(
      C,
      null,
      () => bFig(t, { key: K, cls, ec, tag, y0: 58, side: sideI(t) }) + places(w, c) + vb(vars),
    )
    F.cols = null
    let first = true
    w.forEach((v, i) => {
      if (v === '-') return
      const l = 2 * i + 1
      const r = 2 * i + 2
      const L = N[l]
      const R = N[r]
      const say = (j: number, x?: BNode) =>
        x ? `${j} has ${x.v}` : j < w.length ? `${j} is empty` : `${j} is outside the array`
      tag = { [i]: 'i' }
      cls = { [i]: 'b' }
      c = { [i]: 'b' }
      ec = {}
      vars = { i }
      if (first) {
        F.f(
          'showChildren',
          'printf("%c:"',
          { 'printf("%c:"': v },
          `Start with ${v}. It is at place ${i}. So i = ${i}.`,
          'Now find the places of its left child and right child.',
          '',
        )
        vars = { i, left: l }
        c = { [i]: 'b', [l]: 'g' }
        if (L) {
          cls = { ...cls, [l]: 'g' }
          ec = { [l]: 'grn' }
        }
        F.f(
          'showChildren',
          ['int left', 'if (left', ...(L ? ['printf(" left'] : [])],
          {
            'int left': `2 × ${i} + 1 = ${l}`,
            'if (left': L ? 'yes' : 'no',
            ...(L ? { 'printf(" left': L.v } : {}),
          },
          `Left child is at 2i + 1. Here 2 × ${i} + 1 = ${l}.`,
          `Place ${say(l, L)}.` + (L ? ` So ${L.v} is the left child of ${v}.` : ''),
          L ? 'grn' : '',
        )
        vars = { i, left: l, right: r }
        c = { [i]: 'b', [r]: 'g' }
        cls = { [i]: 'b' }
        ec = {}
        if (R) {
          cls = { ...cls, [r]: 'g' }
          ec = { [r]: 'grn' }
        }
        F.f(
          'showChildren',
          ['int right', 'if (right', ...(R ? ['printf(" right'] : [])],
          {
            'int right': `2 × ${i} + 2 = ${r}`,
            'if (right': R ? 'yes' : 'no',
            ...(R ? { 'printf(" right': R.v } : {}),
          },
          `Right child is at 2i + 2. Here 2 × ${i} + 2 = ${r}.`,
          `Place ${say(r, R)}.` + (R ? ` So ${R.v} is the right child of ${v}.` : ''),
          R ? 'grn' : '',
        )
        first = false
        return
      }
      vars = { i, left: l, right: r }
      if (L) {
        cls = { ...cls, [l]: 'g' }
        c = { ...c, [l]: 'g' }
        ec = { ...ec, [l]: 'grn' }
      }
      if (R) {
        cls = { ...cls, [r]: 'g' }
        c = { ...c, [r]: 'g' }
        ec = { ...ec, [r]: 'grn' }
      }
      F.f(
        'showChildren',
        ['int left', 'int right', ...(L ? ['printf(" left'] : []), ...(R ? ['printf(" right'] : [])],
        {
          'int left': l,
          'int right': r,
          ...(L ? { 'printf(" left': L.v } : {}),
          ...(R ? { 'printf(" right': R.v } : {}),
        },
        `${v} is at place ${i}. ${
          L && R
            ? `Its children are ${L.v} and ${R.v}.`
            : L
              ? `It has only a left child, ${L.v}.`
              : R
                ? `It has only a right child, ${R.v}.`
                : 'It has no child. So it is a leaf.'
        }`,
        `Left: 2 × ${i} + 1 = ${l}. Place ${say(l, L)}.<br>Right: 2 × ${i} + 2 = ${r}. Place ${say(r, R)}.`,
        L || R ? 'grn' : '',
      )
    })
    cls = {}
    c = {}
    ec = {}
    tag = {}
    F.f(
      'showChildren',
      'printf("\\n")',
      {},
      'All nodes are done. The array alone tells us every parent and child.',
      'We did not store any pointer.',
      'red',
    )
    return F
  }

  const mkUp = (s: string) => {
    const m = String(s)
      .trim()
      .match(/^(.*?)[,;\s]*node\s+([A-Za-z])$/i)
    if (!m) throw Error('Write the tree, and then the node, like A B C D E - F, Node F.')
    const t = tree(m[1])
    const w = arr(m[1])
    const N = all(t)
    const v = m[2].toUpperCase()
    const n = Object.values(N).find((x) => x.v === v)
    if (!n || n.i === undefined) throw Error(`${v} is not in this tree.`)
    let i = n.i
    let l = 0
    let cls: Record<string | number, string> = { [i]: 'b' }
    let ec: Record<string | number, string> = {}
    let c: Record<number, string> = { [i]: 'b' }
    let vars: Record<string, unknown> = {}
    let tag: Record<string | number, string | number> = { [i]: 'i' }
    const vb = mkVb()
    const F = rec(
      C,
      null,
      () => bFig(t, { key: K, cls, ec, tag, y0: 58, side: sideI(t) }) + places(w, c) + vb(vars),
    )
    F.cols = null
    vars = { i, level: 0 }
    F.f('findLevel', 'int level', { 'int level': 0 }, `${v} is at place ${i}. Go up from ${v} to the root. Count the moves.`, '', '')
    while (i > 0) {
      const p = (i - 1) >> 1
      const o = i
      F.f('findLevel', 'while', { while: `${i} > 0, yes` }, `i is ${i}. It is not 0. So we are not at the root.`, '', '')
      cls = { ...cls, [o]: 'g', [p]: 'b' }
      ec = { ...ec, [o]: 'red' }
      c = { [o]: 'g', [p]: 'b' }
      tag = { [p]: 'i' }
      i = p
      l++
      vars = { i, level: l }
      F.f(
        'findLevel',
        ['i = (i - 1) / 2', 'level = level + 1'],
        { 'i = (i - 1) / 2': `(${o} - 1) / 2 = ${p}`, 'level = level + 1': l },
        `Parent is at (i - 1) / 2. Here (${o} - 1) / 2 = ${(o - 1) / 2}. ${
          (o - 1) % 2 ? `C drops the .5. So i = ${p}. ` : ''
        }That is ${N[p].v}.`,
        `We moved up one edge. So level = ${l}.`,
        'red',
      )
    }
    F.f('findLevel', 'while', { while: '0 > 0, no' }, 'i is 0. This is the root. So the loop stops.', '', '')
    F.f('findLevel', 'return level', { 'return level': l }, `Level of ${v} = ${l}.`, '', 'grn')
    return F
  }

  const mkLink = (s: string) => {
    const t = tree(s)
    const w = arr(s)
    const made = new Set<number>()
    let k: Record<string | number, string> = {}
    let lastEdge: number | null = null
    let c: Record<number, string> = {}
    let vars: Record<string, unknown> = {}
    const st: string[] = []
    const vb = mkVb()
    const vis = () => {
      const cp = (n: BNode | null): BNode | null =>
        n && n.i !== undefined && made.has(n.i)
          ? { id: n.id, v: n.v, i: n.i, l: cp(n.l), r: cp(n.r) }
          : null
      return cp(t)
    }
    const F = rec(C, null, () => {
      const v = vis()
      return (
        (v
          ? boxFig(v, { key: K, cls: k, ec: lastEdge !== null ? { [lastEdge]: 'red' } : {}, minw: 360 })
          : svg(360, 80, tx(180, 50, 'no node is made till now', 26, 'dim'))) +
        places(w, c) +
        vb(vars)
      )
    })
    F.cols = null
    const go = (n: BNode | null, i: number, from: [string, string, number] | null) => {
      st.push(`build(${i})`)
      if (!n) {
        c = { [i]: 'r' }
        k = from ? { [from[2]]: 'b' } : {}
        vars = { i }
        F.f(
          'build',
          ['if (i >= total', 'return NULL'],
          { 'if (i >= total': 'yes' },
          from
            ? i < w.length
              ? `Place ${i} is empty. So the ${from[1]} of ${from[0]} is NULL.`
              : `Place ${i} is outside the array. So the ${from[1]} of ${from[0]} is NULL.`
            : 'Place is empty.',
          'A crossed box means NULL: no child on this side.',
          'red',
        )
        st.pop()
        return
      }
      made.add(i)
      c = { [i]: 'b' }
      k = { [i]: 'g' }
      lastEdge = i
      vars = { i, root: n.v }
      F.f(
        'build',
        ['root = malloc', 'root->data', 'root->left'],
        { 'root->data': n.v, 'root->left': `build(${2 * i + 1})` },
        from
          ? `Place ${i} has ${n.v}. Make its node. Join it to the ${from[1]} of ${from[0]}.`
          : `Place 0 has ${n.v}. Make its node. It is the root of the tree.`,
        `Next: the left child of ${n.v}, at 2 × ${i} + 1 = ${2 * i + 1}.`,
        'grn',
      )
      lastEdge = null
      go(n.l, 2 * i + 1, [n.v, 'left', i])
      k = { [i]: 'b' }
      c = { [i]: 'b' }
      vars = { i, root: n.v }
      F.f(
        'build',
        'root->right',
        { 'root->right': `build(${2 * i + 2})` },
        `The left side of ${n.v} is complete. Now make its right side.`,
        `Right child of ${n.v} is at 2 × ${i} + 2 = ${2 * i + 2}.`,
        '',
      )
      go(n.r, 2 * i + 2, [n.v, 'right', i])
      st.pop()
    }
    go(t, 0, null)
    k = {}
    c = {}
    vars = {}
    F.f(
      'build',
      'return root',
      { 'return root': t.v },
      'All places are done. The linked tree is ready.',
      `We made ${made.size} nodes. build gives back the address of the root ${t.v}.`,
      'grn',
    )
    return F
  }

  return {
    runs: {
      Array: {
        name: 'Array',
        code: C,
        make: mkArr,
        sentence: true,
        title: 'Question: this tree is stored in an array. Find the children of every node.',
        start: 'The small number beside each node is its place in the array. An empty place has no node.',
        ask: BTQ(P0),
      },
      'Go up': {
        name: 'Go up',
        code: C,
        make: mkUp,
        sentence: true,
        title: (v) => `Question: find the level of ${last(v)}, using only the array.`,
        start: 'If the children are at 2i + 1 and 2i + 2, then the parent is at (i - 1) / 2. Use it to go up.',
        ask: {
          label: 'Write the tree level by level, a comma, and then the node.',
          value: P0 + ', Node F',
          help: 'Example: A B C D E - F, Node F',
          fmt: 'a binary tree in level order with spaces, using - for an empty place, then a comma and "Node" with one letter, like "A B C D E - F, Node F". Values are single letters. At most 10 nodes',
        },
      },
      Linked: {
        name: 'Linked',
        code: C,
        make: mkLink,
        sentence: true,
        title: 'Question: make a linked tree from the array.',
        start: 'Each node has three boxes: left, data, right. Start from place 0.',
        ask: BTQ('A B C - D'),
      },
    },
    play: {
      code: C,
      init: () => ({ q: P0 }),
      btns: [
        {
          label: 'New tree',
          run: (st) => {
            st.q = rndBin(false)
            return { F: mkArr(st.q), q: 'New tree. Find the children of every node in the array.' }
          },
        },
        { label: 'Find children', run: (st) => ({ F: mkArr(st.q), q: 'Find the children of every node in the array.' }) },
        {
          label: 'Find level',
          run: (st) => {
            const v = pickOf(blev(tree(st.q)).slice(1)).v
            return { F: mkUp(st.q + ', Node ' + v), q: `Find the level of <b>${v}</b>.` }
          },
        },
        { label: 'Make linked tree', run: (st) => ({ F: mkLink(st.q), q: 'Make the linked tree.' }) },
      ],
    },
  }
}

export function make204(): TopicRunnerSet {
  const C: Record<string, string> = {
    decl:
      BN.decl +
      `
char inorderList[] = "DBEAFC", preorderList[] = "ABDECF";
int next = 0;
struct node *queue[20];`,
    createNode: BN.createNode,
    preorder: `void preorder(struct node *root) {
  if (root == NULL)
    return;
  printf("%c ", root->data);
  preorder(root->left);
  preorder(root->right);
}`,
    inorder: `void inorder(struct node *root) {
  if (root == NULL)
    return;
  inorder(root->left);
  printf("%c ", root->data);
  inorder(root->right);
}`,
    postorder: `void postorder(struct node *root) {
  if (root == NULL)
    return;
  postorder(root->left);
  postorder(root->right);
  printf("%c ", root->data);
}`,
    insert: `void insert(struct node *root, char value) {
  struct node *current;
  int front = 0, rear = 1;
  queue[0] = root;
  while (front < rear) {
    current = queue[front];
    front = front + 1;
    if (current->left == NULL) {
      current->left = createNode(value);
      return;
    }
    if (current->right == NULL) {
      current->right = createNode(value);
      return;
    }
    queue[rear] = current->left;
    queue[rear + 1] = current->right;
    rear = rear + 2;
  }
}`,
    fillQueue: `int fillQueue(struct node *root) {
  int front = 0, rear = 1;
  queue[0] = root;
  while (front < rear) {
    struct node *current = queue[front];
    front = front + 1;
    if (current->left != NULL) {
      queue[rear] = current->left;
      rear = rear + 1;
    }
    if (current->right != NULL) {
      queue[rear] = current->right;
      rear = rear + 1;
    }
  }
  return rear;
}`,
    deleteNode: `void deleteNode(struct node *root, char value) {
  int i, total = fillQueue(root);
  struct node *last = queue[total - 1], *found = NULL;
  for (i = 0; i < total; i++)
    if (queue[i]->data == value)
      found = queue[i];
  if (found == NULL || total == 1)
    return;
  found->data = last->data;
  for (i = 0; i < total; i++) {
    if (queue[i]->left == last)
      queue[i]->left = NULL;
    if (queue[i]->right == last)
      queue[i]->right = NULL;
  }
  free(last);
}`,
    findHeight: `int findHeight(struct node *root) {
  int leftHeight, rightHeight;
  if (root == NULL)
    return -1;
  leftHeight = findHeight(root->left);
  rightHeight = findHeight(root->right);
  if (leftHeight > rightHeight)
    return leftHeight + 1;
  return rightHeight + 1;
}`,
    buildTree: `struct node *buildTree(int start, int end) {
  struct node *root;
  int place = start;
  if (start > end)
    return NULL;
  root = createNode(preorderList[next]);
  next = next + 1;
  while (inorderList[place] != root->data)
    place = place + 1;
  root->left = buildTree(start, place - 1);
  root->right = buildTree(place + 1, end);
  return root;
}`,
  }

  const V = (n: BNode) => n.v
  const orders = (t: BNode) => {
    const o = { pre: [] as string[], in: [] as string[], post: [] as string[] }
    const f = (n: BNode | null) => {
      if (!n) return
      o.pre.push(n.v)
      f(n.l)
      o.in.push(n.v)
      f(n.r)
      o.post.push(n.v)
    }
    f(t)
    return o
  }
  const find = (t: BNode, v: string) => {
    let r: BNode | null = null
    bwalk(t, (n) => {
      if (n.v === v) r = n
    })
    return r
  }

  const mk = (kind: 'pre' | 'in' | 'post') => (src: string | BNode) => {
    const t = typeof src === 'string' ? bParse(src, 10, /^[A-Za-z]$/) : src
    const out: string[] = []
    const st: string[] = []
    const fn = kind === 'pre' ? 'preorder' : kind === 'in' ? 'inorder' : 'postorder'
    let cls: Record<string, string> = {}
    let ec: Record<string, string> = {}
    let tag: Record<string, string | number> = {}
    let vars: Record<string, unknown> = {}
    const vb = mkVb()
    const F = rec(C, null, () => bFig(t, { cls, ec, tag, y0: 58 }) + calls(st) + vb(vars) + outl('Output', out, true))
    F.cols = null
    const word = { pre: 'Pre means before', in: 'In means in between', post: 'Post means after' }[kind]
    let told = 0
    const wh = () => (told++ < 2 ? word + '. So' : 'So')
    const pr = (n: BNode, a: [string, string]) => {
      vars = { root: n.v }
      out.push(n.v)
      tag = { [n.id]: 'root' }
      cls = { ...cls, [n.id]: 'g' }
      F.f(fn, 'printf', { printf: n.v }, a[0], a[1], 'grn')
    }
    const side = (n: BNode, s: 'l' | 'r') => {
      const c = n[s]
      const w = s === 'l' ? 'left' : 'right'
      const pd = out.includes(n.v)
      tag = { [n.id]: 'root' }
      vars = { root: n.v }
      if (!pd) cls = { ...cls, [n.id]: 'r' }
      if (!c) {
        st.push(`${fn}(NULL)`)
        F.f(
          fn,
          ['if (root == NULL)', 'return;'],
          { 'if (root == NULL)': 'yes, go back' },
          `${n.v} has no ${w} child. That side is NULL. So the call comes back at once.`,
          '',
          '',
        )
        st.pop()
        return
      }
      ec = { [c.id]: 'red' }
      F.f(
        fn,
        `${fn}(root->${w}`,
        { [`${fn}(root->${w}`]: `${fn}(${c.v})` },
        s === 'l'
          ? kind === 'pre'
            ? `Now go to the left child of ${n.v}, which is ${c.v}.`
            : `We reach ${n.v}. Do not print it now. First go to its left child ${c.v}.`
          : `The left side of ${n.v} is complete. Now go to its right child ${c.v}.`,
        pd ? '' : `${n.v} waits.`,
        'red',
      )
      ec = {}
      go(c, n)
    }
    const go = (n: BNode, up: BNode | null) => {
      st.push(`${fn}(${n.v})`)
      tag = { [n.id]: 'root' }
      cls = { ...cls, [n.id]: 'b' }
      vars = { root: n.v }
      const leaf = !n.l && !n.r
      const b = up ? `${n.v} is complete. Go back to ${up.v}.` : ''
      if (leaf) {
        pr(n, [
          kind === 'pre' ? `We reach ${n.v}. Print ${n.v}.` : `${n.v} is a leaf. Nothing is on its left or right. So print ${n.v}.`,
          (kind === 'pre' ? `${n.v} is a leaf. So there is nothing more here. ` : '') + (up ? `Go back to ${up.v}.` : ''),
        ])
        st.pop()
        return
      }
      if (kind === 'pre') {
        pr(n, [
          `We reach ${n.v}. ${wh()} print ${n.v} before its children.`,
          'After it go to the left side. Then go to the right side.',
        ])
        side(n, 'l')
        side(n, 'r')
      } else if (kind === 'in') {
        side(n, 'l')
        pr(n, [
          `${n.l ? `The left side of ${n.v} is complete.` : `Nothing is on the left of ${n.v}.`} ${wh()} print ${n.v} now, before its right side.`,
          '',
        ])
        side(n, 'r')
      } else {
        side(n, 'l')
        side(n, 'r')
        pr(n, [`Both sides of ${n.v} are complete. ${wh()} print ${n.v} now.`, b])
      }
      st.pop()
    }
    go(t, null)
    tag = {}
    vars = {}
    F.f(
      fn,
      'return;',
      {},
      `${{ pre: 'Preorder', in: 'Inorder', post: 'Postorder' }[kind]}: ${out.join(' ')}`,
      'The first call is over. So all nodes are printed.',
      'red',
    )
    return F
  }

  const mkS = (t: BNode) => {
    const s = {
      cls: {} as Record<string, string>,
      ec: {} as Record<string, string>,
      tag: {} as Record<string, string | number>,
      side: {} as Record<string, string | number>,
      vars: {} as Record<string, unknown>,
      st: null as string[] | null,
      q: null as [string[], number, number, number, { hot?: number }?] | null,
      p: null as [string[], Record<number, string>] | null,
    }
    const vb = mkVb()
    const F = rec(
      C,
      null,
      () =>
        bFig(t, { cls: s.cls, ec: s.ec, tag: s.tag, side: s.side, y0: 58, minw: 340, minh: 250 }) +
        (s.q ? qFig(...s.q) : '') +
        (s.p ? cap('queue', places(s.p[0], s.p[1], {}, 50)) : '') +
        (s.st ? calls(s.st) : '') +
        vb(s.vars),
    )
    F.cols = null
    return [F, s] as const
  }

  const OPS = {
    insert(t: BNode, v: string) {
      if (find(t, v)) throw Error(`${v} is already in the tree. Use a new letter.`)
      const [F, s] = mkS(t)
      const n = bn(v)
      const q = [t]
      const Qv = [t.v]
      const N = Math.max(bsize(t), 3) + 1
      let fr = 0
      let re = 1
      s.q = [Qv, 0, 1, N]
      s.cls = { [t.id]: 'b' }
      s.vars = { value: v, front: 0, rear: 1 }
      F.f(
        'insert',
        'queue[0] = root',
        { 'queue[0] = root': t.v },
        `We look for the first empty place, level by level. Level by level means a queue. Put the root ${t.v} in it.`,
        'front = 0 is the next to take out. rear = 1 is the next empty place.',
        '',
      )
      while (q.length) {
        const c = q.shift()!
        const o = fr
        fr++
        s.tag = { [c.id]: 'current' }
        s.cls = { [c.id]: 'b' }
        s.q = [Qv, fr, re, N, { hot: o }]
        s.vars = { value: v, front: fr, rear: re, current: c.v }
        F.f(
          'insert',
          ['while (front < rear)', 'current = queue[front]', 'front = front + 1'],
          { 'while (front < rear)': `${o} < ${re}, yes`, 'current = queue[front]': c.v, 'front = front + 1': fr },
          `Take ${c.v} out from place ${o}. Now check the two sides of ${c.v}.`,
          '',
          '',
        )
        const e = !c.l ? 'l' : !c.r ? 'r' : null
        if (e) {
          const w = e === 'l' ? 'left' : 'right'
          c[e] = n
          s.cls = { [c.id]: 'b', [n.id]: 'g' }
          s.ec = { [n.id]: 'grn' }
          F.f(
            'insert',
            [`if (current->${w} == NULL)`, `current->${w} = createNode`, `return;~${e === 'l' ? 1 : 2}`],
            { [`if (current->${w} == NULL)`]: 'yes', [`current->${w} = createNode`]: v },
            `${e === 'r' ? `The left of ${c.v} is full, but its right is empty.` : `The left of ${c.v} is empty.`} This is the first empty place. So ${v} goes here.`,
            'We stop here. The tree stays filled from left to right, with no gap.',
            'grn',
          )
          return F
        }
        q.push(c.l!, c.r!)
        Qv[re] = c.l!.v
        Qv[re + 1] = c.r!.v
        re += 2
        s.q = [Qv, fr, re, N]
        s.vars = { value: v, front: fr, rear: re, current: c.v }
        s.cls = { [c.id]: 'r', [c.l!.id]: 'b', [c.r!.id]: 'b' }
        F.f(
          'insert',
          [
            'if (current->left == NULL)',
            'if (current->right == NULL)',
            'queue[rear] = current->left',
            'queue[rear + 1]',
            'rear = rear + 2',
          ],
          {
            'if (current->left == NULL)': 'no',
            'if (current->right == NULL)': 'no',
            'queue[rear] = current->left': c.l!.v,
            'queue[rear + 1]': c.r!.v,
            'rear = rear + 2': re,
          },
          `${c.v} has both children. So there is no empty place here.`,
          `Put ${c.l!.v} and ${c.r!.v} in the queue. We will check them in the next level.`,
          '',
        )
      }
      return F
    },
    remove(t: BNode, v: string) {
      const [F, s] = mkS(t)
      if (bsize(t) < 2) throw Error('Only one node is there. Add more nodes first.')
      const L = blev(t)
      const lt = L[L.length - 1]
      const key = L.filter((n) => n.v === v).pop()
      const N = L.length
      const Q = L.map(V)
      const z = N - 1
      const at = key ? L.indexOf(key) : -1
      let par: BNode | null = null
      bwalk(t, (n, _d, p) => {
        if (n === lt) par = p
      })
      s.p = [Q, {}]
      s.cls = Object.fromEntries(L.map((n) => [n.id, 'b']))
      s.vars = { value: v, total: N }
      F.f(
        'fillQueue',
        ['while (front < rear)', 'return rear'],
        { 'return rear': N },
        'First put all the nodes in a queue, row by row.',
        `This is level order. It gives us ${N} nodes. They are at places 0 to ${z}.`,
        '',
      )
      s.p = [Q, { [z]: 'b' }]
      s.cls = { [lt.id]: 'b' }
      s.tag = { [lt.id]: 'last' }
      s.vars = { value: v, total: N, last: lt.v }
      F.f(
        'deleteNode',
        ['int i, total', 'struct node *last'],
        { 'int i, total': `total = ${N}`, 'struct node *last': lt.v },
        `The last node in the queue is ${lt.v}. It is always a leaf. So it can be removed safely.`,
        '',
        'blu',
      )
      if (!key) {
        s.vars = { value: v, total: N, last: lt.v, found: 'NULL' }
        F.f(
          'deleteNode',
          ['for (i', 'if (queue[i]->data', 'if (found == NULL', 'return;'],
          { 'if (queue[i]->data': 'never', 'if (found == NULL': 'yes' },
          `${v} is not in the tree. So nothing is deleted.`,
          '',
          'red',
        )
        return F
      }
      s.p = [Q, { [z]: 'b', [at]: 'r' }]
      s.cls = { [lt.id]: 'b', [key.id]: 'r' }
      s.tag = { [lt.id]: 'last', [key.id]: key === lt ? 'found, last' : 'found' }
      s.vars = { value: v, total: N, last: lt.v, found: v }
      F.f(
        'deleteNode',
        ['for (i', 'if (queue[i]->data', 'found = queue[i]'],
        { 'if (queue[i]->data': `i = ${at}, yes`, 'found = queue[i]': v },
        `Now search ${v} in the queue. It is at place ${at}.`,
        key === lt
          ? `${v} is also the last node.`
          : key.l || key.r
            ? `We cannot just cut ${v}. We will lose ${[key.l, key.r]
                .filter((x): x is BNode => Boolean(x))
                .map(V)
                .join(' and ')} also.`
            : `${v} is a leaf. But if we cut it here, a gap will come. We want no gap.`,
        'red',
      )
      if (key !== lt) {
        key.v = lt.v
        Q[at] = lt.v
        s.p = [Q, { [z]: 'b', [at]: 'g' }]
        s.cls = { [key.id]: 'g', [lt.id]: 'b' }
        s.vars = { value: v, total: N, last: lt.v, found: lt.v }
        F.f(
          'deleteNode',
          'found->data = last->data',
          { 'found->data = last->data': lt.v },
          `So copy ${lt.v} into the place of ${v}. Only the letter changes. The children stay joined.`,
          `But now ${lt.v} is written two times.`,
          'grn',
        )
      } else {
        F.f(
          'deleteNode',
          'found->data = last->data',
          { 'found->data = last->data': 'same node' },
          `${v} itself is the last node. So the copy changes nothing.`,
          '',
          '',
        )
      }
      if (par) {
        const pNode = par as BNode
        const rt = pNode.r === lt
        const w = rt ? 'right' : 'left'
        if (rt) pNode.r = null
        else pNode.l = null
        s.cls = key !== lt ? { [key.id]: 'g' } : {}
        s.tag = {}
        s.vars = {}
        s.p = null
        F.f(
          'deleteNode',
          ['for (i = 0; i < total; i++) {', `if (queue[i]->${w} == last)`, `queue[i]->${w} = NULL`, 'free(last)'],
          { [`if (queue[i]->${w} == last)`]: pNode.v, 'free(last)': lt.v === v ? v : 'old ' + lt.v },
          key === lt
            ? `${pNode.v} is the parent of ${lt.v}. Make its ${w} NULL. Then free ${lt.v}.`
            : `${pNode.v} is the parent of the old ${lt.v}. Make its ${w} NULL. Then free the old ${lt.v}.`,
          `${v} is deleted. No other node is lost. There is no gap.`,
          'grn',
        )
      }
      return F
    },
    height(t: BNode) {
      const [F, s] = mkS(t)
      s.st = []
      const go = (n: BNode, up: BNode | null): number => {
        s.st!.push(`findHeight(${n.v})`)
        s.tag = { [n.id]: 'root' }
        s.cls = { ...s.cls, [n.id]: 'b' }
        s.vars = { root: n.v }
        if (!n.l && !n.r) {
          s.cls = { ...s.cls, [n.id]: 'g' }
          s.side = { ...s.side, [n.v]: 0 }
          s.vars = { root: n.v, leftHeight: -1, rightHeight: -1 }
          F.f(
            'findHeight',
            ['if (root == NULL)', 'return -1', 'return rightHeight'],
            { 'return -1': 'for both empty sides', 'return rightHeight': '-1 + 1 = 0' },
            `${n.v} is a leaf. Both sides are NULL. A NULL side gives -1.`,
            `-1 + 1 = 0. This is correct, because no edge is below a leaf.`,
            'grn',
          )
          s.st!.pop()
          return 0
        }
        F.f(
          'findHeight',
          'leftHeight = findHeight',
          { 'leftHeight = findHeight': n.l ? `findHeight(${n.l.v})` : -1 },
          n.l ? `We are at ${n.v}. First find the height of its left side.` : `We are at ${n.v}. Its left side is NULL. So leftHeight = -1.`,
          '',
          '',
        )
        const l = n.l ? go(n.l, n) : -1
        s.tag = { [n.id]: 'root' }
        s.vars = { root: n.v, leftHeight: l }
        F.f(
          'findHeight',
          'rightHeight = findHeight',
          { 'rightHeight = findHeight': n.r ? `findHeight(${n.r.v})` : -1 },
          `Back at ${n.v}. leftHeight = ${l}. ${n.r ? 'Now find the height of its right side.' : 'The right side is NULL. So rightHeight = -1.'}`,
          '',
          '',
        )
        const r = n.r ? go(n.r, n) : -1
        const h = Math.max(l, r) + 1
        s.tag = { [n.id]: 'root' }
        s.cls = { ...s.cls, [n.id]: 'g' }
        s.side = { ...s.side, [n.v]: h }
        s.vars = { root: n.v, leftHeight: l, rightHeight: r }
        F.f(
          'findHeight',
          l > r ? ['if (leftHeight > rightHeight)', 'return leftHeight'] : ['if (leftHeight > rightHeight)', 'return rightHeight'],
          {
            'if (leftHeight > rightHeight)': `${l} > ${r} ? ${l > r ? 'yes' : 'no'}`,
            [l > r ? 'return leftHeight' : 'return rightHeight']: h,
          },
          `${n.v}: left ${l}, right ${r}. The bigger one is ${Math.max(l, r)}. Add 1 for the edge from ${n.v}: ${Math.max(l, r)} + 1 = ${h}.`,
          up ? `Give ${h} back to ${up.v}.` : `The height of the tree is ${h}.`,
          'grn',
        )
        s.st!.pop()
        return h
      }
      go(t, null)
      return F
    },
  }

  const treeThen = (k: 'insert' | 'remove', w: string) => (str: string) => {
    const m = String(str)
      .trim()
      .match(new RegExp(`^(.*?)[,;\\s]*${w}\\s+([A-Za-z])$`, 'i'))
    if (!m) throw Error(`Write the tree, a comma, and then "${w} G".`)
    return OPS[k](bParse(m[1], 10, /^[A-Za-z]$/), m[2].toUpperCase())
  }
  const oneOp = (k: 'height') => (str: string) => OPS[k](bParse(str, 9, /^[A-Za-z]$/))
  const AQ = (w: string, v: string, tr = B6) => ({
    label: `Write the tree level by level, a comma, and then "${w}" with a letter.`,
    value: `${tr}, ${w} ${v}`,
    help: `Example: ${tr}, ${w} ${v}. Use - for an empty place.`,
    fmt: `a binary tree in level order with spaces, using - for an empty place, then a comma and "${w}" with one letter, like "${tr}, ${w} ${v}". Values are single letters. At most 9 nodes`,
  })

  const mkB = (str: string) => {
    const w = String(str)
      .toUpperCase()
      .split(/[^A-Z]+/)
      .filter(Boolean)
    if (w.length !== 2) throw Error('Write the inorder, then the preorder, like DBEAFC, ABDECF.')
    const [I, P] = w
    if (I.length > 9) throw Error('Keep it to 9 nodes.')
    if (I.length < 2) throw Error('Write at least 2 nodes.')
    if (new Set(I).size !== I.length) throw Error('Every letter should come only once.')
    if ([...I].sort().join() !== [...P].sort().join()) throw Error('Both orders should have the same letters.')
    let k = 0
    let root: BNode | null = null
    let cls: Record<string, string> = {}
    let ec: Record<string, string> = {}
    let ic: Record<number, string> = {}
    let pc: Record<number, string> = {}
    let vars: Record<string, unknown> = {}
    let tag: Record<string, string | number> = {}
    const vb = mkVb()
    const F = rec(
      C,
      null,
      () =>
        (root
          ? `<div class="bt">${bFig(root, { cls, ec, tag, y0: 58, minw: 340, minh: 250 })}</div>`
          : svg(300, 70, tx(150, 46, 'no node till now', 26, 'dim'))) +
        `<div class="ab"><div>${cap('preorder (tells the root)', places([...P], pc, {}, 50))}</div><div>${cap('inorder (tells left and right)', places([...I], ic, {}, 50))}</div></div>` +
        vb(vars),
    )
    F.cols = null
    const go = (s: number, e: number, put: (n: BNode) => void, wh: [string, string] | null) => {
      if (s > e) return
      const v = P[k]
      const n = bn(v)
      const i = I.indexOf(v)
      if (i < s || i > e) throw Error('These two orders do not make one binary tree. Please check them.')
      pc = {}
      for (let j = 0; j < k; j++) pc[j] = 'd'
      pc[k] = 'r'
      ic = {}
      for (let j = s; j <= e; j++) ic[j] = 'y'
      k++
      put(n)
      cls = { [n.id]: 'r' }
      ec = { [n.id]: 'red' }
      tag = { [n.id]: 'root' }
      vars = { start: s, end: e, next: k, root: v }
      F.f(
        'buildTree',
        ['root = createNode', 'next = next + 1'],
        { 'root = createNode': v, 'next = next + 1': k },
        wh
          ? `Next letter of preorder is ${v}. So ${v} is the root of the ${wh[1]} side of ${wh[0]}.`
          : `Preorder prints the root first. So its first letter ${v} is the root of the full tree.`,
        wh ? `The yellow letters in inorder are the ${wh[1]} side of ${wh[0]}.` : '',
        'red',
      )
      const L = I.slice(s, i)
      const R = I.slice(i + 1, e + 1)
      ic = {}
      for (let j = s; j <= e; j++) ic[j] = j < i ? 'b' : j > i ? 'g' : 'r'
      vars = { start: s, end: e, next: k, root: v, place: i }
      F.f(
        'buildTree',
        [
          'while (inorderList',
          'place = place + 1',
          ...(L ? ['root->left = buildTree'] : []),
          ...(R ? ['root->right = buildTree'] : []),
        ],
        {
          'while (inorderList': `${v} is at ${i}`,
          ...(L ? { 'root->left = buildTree': [...L].join(' ') } : {}),
          ...(R ? { 'root->right = buildTree': [...R].join(' ') } : {}),
        },
        L || R
          ? `Find ${v} in inorder. Letters before it are its left side. Letters after it are its right side.`
          : `${v} is alone here. So it has no child. It is a leaf.`,
        L || R ? `Left of ${v}: ${L ? [...L].join(' ') : 'nothing'}. Right of ${v}: ${R ? [...R].join(' ') : 'nothing'}.` : '',
        'blu',
      )
      cls = { [n.id]: 'g' }
      ec = {}
      go(s, i - 1, (c) => (n.l = c), [v, 'left'])
      go(i + 1, e, (c) => (n.r = c), [v, 'right'])
    }
    go(0, I.length - 1, (n) => (root = n), null)
    cls = {}
    ic = {}
    pc = {}
    tag = {}
    vars = {}
    F.f(
      'buildTree',
      ['if (start > end)', 'return root'],
      { 'return root': root!.v },
      'All letters are used. The tree is ready.',
      `Check it: the postorder of this tree is ${orders(root!).post.join(' ')}`,
      'grn',
    )
    return F
  }

  return {
    runs: {
      Preorder: {
        name: 'Preorder',
        code: C,
        make: mk('pre'),
        sentence: true,
        title: 'Question: write the preorder. Rule: root, left, right.',
        start: 'Pre means before. Print the root before its left and right side.',
        ask: BTQ(B6),
      },
      Inorder: {
        name: 'Inorder',
        code: C,
        make: mk('in'),
        sentence: true,
        title: 'Question: write the inorder. Rule: left, root, right.',
        start: 'In means in between. Print the root after its left side and before its right side.',
        ask: BTQ(B6),
      },
      Postorder: {
        name: 'Postorder',
        code: C,
        make: mk('post'),
        sentence: true,
        title: 'Question: write the postorder. Rule: left, right, root.',
        start: 'Post means after. Print the root after both sides.',
        ask: BTQ(B6),
      },
      Insert: {
        name: 'Insert',
        code: C,
        make: treeThen('insert', 'Insert'),
        sentence: true,
        title: (v) => `Question: insert ${last(v)} at the first empty place.`,
        start: 'Check level by level, from left to right. A queue tells which node to check next. The array queue is made outside the function.',
        ask: AQ('Insert', 'G'),
      },
      Delete: {
        name: 'Delete',
        code: C,
        make: treeThen('remove', 'Delete'),
        sentence: true,
        title: (v) => `Question: delete ${last(v)} without losing any other node.`,
        start: 'Three jobs: find the last node. Copy it into the place of the node. Remove the last node.',
        ask: AQ('Delete', 'B'),
      },
      Height: {
        name: 'Height',
        code: C,
        make: oneOp('height'),
        sentence: true,
        title: 'Question: find the height of this tree.',
        start: 'Every node takes the height of its bigger side and adds 1.',
        ask: BTQ('A B C D E'),
      },
      Build: {
        name: 'Build',
        code: C,
        make: mkB,
        sentence: true,
        title: (v) => {
          const w = v
            .toUpperCase()
            .split(/[^A-Z]+/)
            .filter(Boolean)
          return `Question: draw the tree. Inorder is ${[...(w[0] || '')].join(' ')}, preorder is ${[...(w[1] || '')].join(' ')}.`
        },
        start: 'Preorder tells which node is the root. Inorder tells what is on its left and right.',
        ask: {
          label: 'Write the inorder, then the preorder.',
          value: 'DBEAFC, ABDECF',
          help: 'Example: DBEAFC, ABDECF',
          fmt: 'the inorder and the preorder of one valid binary tree, as two words of capital letters with a comma between them, like "DBEAFC, ABDECF". Every letter comes once. Use 5 to 7 nodes, and both orders must belong to the same tree',
        },
      },
    },
    play: {
      code: C,
      init: () => ({ t: bParse('A B C D E') }),
      btns: [
        {
          label: 'Insert',
          run: (st) => {
            if (bsize(st.t) >= 10) st.t = bParse('A B C D')
            const u = new Set(blev(st.t).map(V))
            const v = [...letters].find((c) => !u.has(c))!
            return { F: OPS.insert(st.t, v), q: `Insert <b>${v}</b> at the first empty place.` }
          },
        },
        {
          label: 'Delete',
          run: (st) => {
            if (bsize(st.t) < 4) st.t = bParse(B6)
            const v = pickOf(blev(st.t)).v
            return { F: OPS.remove(st.t, v), q: `Delete <b>${v}</b>.` }
          },
        },
        { label: 'Preorder', run: (st) => ({ F: mk('pre')(st.t), q: 'Write the <b>preorder</b>.' }) },
        { label: 'Inorder', run: (st) => ({ F: mk('in')(st.t), q: 'Write the <b>inorder</b>.' }) },
        { label: 'Postorder', run: (st) => ({ F: mk('post')(st.t), q: 'Write the <b>postorder</b>.' }) },
        { label: 'Height', run: (st) => ({ F: OPS.height(st.t), q: 'Find the height.' }) },
      ],
    },
  }
}

export const RUNNERS_PART1: Record<number, () => TopicRunnerSet> = {
  200: make200,
  201: make201,
  202: make202,
  203: make203,
  204: make204,
}

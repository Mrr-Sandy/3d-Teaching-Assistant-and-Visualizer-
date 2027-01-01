export const gtIdeaVideoChapters = [
  'Linear',
  'Branching',
  'Root & levels',
  'Unique way',
  'Predict',
  'Any children',
  'Exit check',
] as const

export type GtIdeaVideoBeat = {
  chapter: (typeof gtIdeaVideoChapters)[number]
  view: 'linear' | 'branch' | 'levels' | 'unique' | 'predict' | 'general' | 'quiz'
  question: string
  text: string
}

export const gtIdeaVideoStory: GtIdeaVideoBeat[] = [
  {
    chapter: 'Linear',
    view: 'linear',
    question: 'Why can an array or linked list point to only one next item?',
    text: 'Look at an array or a linked list. Each block connects to only one next block along a straight line, so a single item cannot hold three items directly below it.',
  },
  {
    chapter: 'Branching',
    view: 'branch',
    question: 'What happens when one node opens into branches?',
    text: 'When one item needs many items below it, the line opens into branches. Node A rises to the top as the root while B, C, and D spread out below it.',
  },
  {
    chapter: 'Root & levels',
    view: 'levels',
    question: 'How does a tree grow level by level from the root?',
    text: 'A tree starts from one root node A at level 0. B, C, and D sit on level 1, and E, F, and G hang below them on level 2. Seven nodes are joined by six edges.',
  },
  {
    chapter: 'Unique way',
    view: 'unique',
    question: 'Why is there only one way to reach node F from A?',
    text: 'In memory, every node except the root stores only one parent index. Following parent links backward gives only one path from A to F: A to B to F.',
  },
  {
    chapter: 'Predict',
    view: 'predict',
    question: 'Predict: What happens if C also connects down to F?',
    text: 'Pick your prediction first. If C also points to F, then F gets two parents and two paths exist from A to F. That creates a loop, so it stops being a tree.',
  },
  {
    chapter: 'Any children',
    view: 'general',
    question: 'In a general tree, how many children can a parent have?',
    text: 'In a general tree, there is no two-child limit. Here A has three children, B has two, D has one, and leaves have zero. Try adding a fourth child below A.',
  },
  {
    chapter: 'Exit check',
    view: 'quiz',
    question: 'Exit check: Which rule must every tree always obey?',
    text: 'Test the rule on one changed edge. Choose the answer that keeps only one path from the root to every node.',
  },
]

export const gtIdeaVideoDuration = (beat: GtIdeaVideoBeat) =>
  Math.max(5400, beat.text.split(/\s+/).length * 360 + 1200)

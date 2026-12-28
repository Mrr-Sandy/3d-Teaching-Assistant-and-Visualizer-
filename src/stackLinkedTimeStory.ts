export const stackLinkedTimeChapters = [
  'Push · O(1)',
  'Pop · O(1)',
  'Print all · O(n)',
  'Space · O(n) vs O(1)',
  'Try it',
] as const

export type StackLinkedTimeBeat = {
  chapter: (typeof stackLinkedTimeChapters)[number]
  view: 'push' | 'pop' | 'print' | 'space' | 'quiz'
  question: string
  text: string
}

export const stackLinkedTimeStory: StackLinkedTimeBeat[] = [
  {
    chapter: 'Push · O(1)',
    view: 'push',
    question: 'Why does linked Push take O(1) time?',
    text: 'Push allocates one node and changes two addresses at top. There is no loop, so it always takes O(1) time.',
  },
  {
    chapter: 'Pop · O(1)',
    view: 'pop',
    question: 'Why does linked Pop also take O(1) time?',
    text: 'Pop moves top to top next and frees the old first node. Again there is no loop, so Pop is O(1).',
  },
  {
    chapter: 'Print all · O(n)',
    view: 'print',
    question: 'Why does Print all take O(n) time?',
    text: 'To print all values, a loop follows next from node to node until NULL, visiting all n nodes.',
  },
  {
    chapter: 'Space · O(n) vs O(1)',
    view: 'space',
    question: 'How much space does a linked stack use?',
    text: 'n nodes take O(n) total space, with an extra pointer inside each node. One push uses only O(1) extra space.',
  },
  {
    chapter: 'Try it',
    view: 'quiz',
    question: 'Quick check: how many nodes does linked Push touch?',
    text: 'Pause and try it yourself. When pushing onto a 100-node linked stack, how many nodes does Push update?',
  },
]

export const stackLinkedTimeDuration = (beat: StackLinkedTimeBeat) =>
  beat.view === 'quiz' ? 6200 : Math.max(4600, Math.round(beat.text.split(/\s+/).length * 420))

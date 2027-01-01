import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { stripTypeScriptTypes } from 'node:module'
import { randomUUID } from 'node:crypto'

const args = process.argv.slice(2)
const unit = args[0] === '--unit' ? args.splice(0, 2)[1] : '1'
if (!['1', '2'].includes(unit)) throw Error('Expected --unit 1 or --unit 2')
const [action, topic, video, source, item] = args
const positive = s => /^[1-9]\d*$/.test(s)
if (!positive(topic) || !positive(video)) throw Error('Use COMMAND TOPIC VIDEO [SOURCE] [CUE]')
const file = `public/unit${unit}-voice/${topic}.json`
const lesson = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {}
const work = `.agent-workflow/artifacts/voice/${unit === '1' ? '' : 'unit2/'}${topic}/${video}`
fs.mkdirSync(work, { recursive: true })
const profile = JSON.parse(fs.readFileSync(new URL('../voice-profile.json', import.meta.url)))
const ffmpeg = args => execFileSync(process.env.FFMPEG || 'ffmpeg',
  ['-nostdin','-v','error', ...args], { maxBuffer: 64 * 1024 * 1024 })

function encode(input) {
  const output = path.join(work, randomUUID() + '.mp3')
  try {
    ffmpeg(['-i', input, '-vn', '-ac','1','-ar','24000','-b:a',profile.bitrate, output])
    // Count decoded mono PCM samples, excluding MP3 padding.
    const pcm = ffmpeg(['-i',output,'-f','s16le','pipe:1'])
    if (!pcm.length) throw Error('Empty audio in ' + input)
    return [Math.round(pcm.length / 48) / 1000, fs.readFileSync(output,'base64')]
  } finally {
    fs.rmSync(output, { force: true })
  }
}

if (action === 'script') {
  // Only load a trusted, self-contained repository story.
  const src = fs.readFileSync(source, 'utf8').replace(/^export \{ phase \} from .*$/m, '')
  const mod = await import('data:text/javascript;base64,' + Buffer.from(stripTypeScriptTypes(src)).toString('base64'))
  const beats = mod[item || 'story']
  if (!Array.isArray(beats) || !beats.length) throw Error('Expected a story array')
  const rows = beats.map(({text}, i) => {
    if (!text?.trim()) throw Error('Missing text at cue ' + (i + 1))
    let spoken = text
    for (const [word, sound] of Object.entries(profile.pronunciation)) {
      spoken = spoken.replace(new RegExp('\\b' + word + '\\b', 'g'), sound)
    }
    return { cue: i + 1, text, spoken }
  })
  fs.writeFileSync(work + '/script.json', JSON.stringify(rows, null, 2))
  console.log(work + '/script.json')
} else if (action === 'sample') {
  if (!positive(source)) throw Error('Specify a cue number')
  fs.writeFileSync(work + '/' + source + '.mp3', Buffer.from(lesson[video][source][1], 'base64'), {flag:'wx'})
  console.log(work + '/' + source + '.mp3')
} else if (action === 'pack' || action === 'update') {
  const clips = {}
  if (action === 'update') {
    if (!positive(item) || !lesson[video]?.[item]) throw Error('Expected an existing cue')
    lesson[video][item] = encode(source)
  } else {
    if (lesson[video]) throw Error('Video already exists. Use update for changed cues.')
    if (!positive(item)) throw Error('Specify expected cue count')
    const files = fs.readdirSync(source).filter(f => /^[1-9]\d*\.(wav|mp3)$/i.test(f))
    if (files.length !== Number(item)) throw Error('Unexpected number of clips')
    for (let n = 1; n <= files.length; n++) {
      const name = files.find(f => f.split('.')[0] === String(n))
      if (!name) throw Error('Missing cue ' + n)
      clips[n] = encode(path.join(source, name))
    }
    lesson[video] = clips
  }
  fs.mkdirSync(path.dirname(file), { recursive: true })
  const tmp = file + '.' + randomUUID() + '.tmp'
  fs.writeFileSync(tmp, JSON.stringify(lesson), {flag:'wx'})
  fs.renameSync(tmp, file)
  console.log(file, fs.statSync(file).size, 'bytes')
} else throw Error('Choose script, sample, pack or update')

import { useState } from 'react'
import { ArrowLeftRight } from 'lucide-react'
import { register } from './course/tmc203/unit-1/basic-terminology/dataStory'
import { Block } from './Model'
import { MemoryRow, Token, useMotion } from './motion'
import './recordExercise.css'

const original = register.map(({ id, mark }) => ({ id, label: mark }))
const swapped = [original[1], original[0], original[2]]

export function RecordExercise({ is3D }: { is3D: boolean }) {
  const [flip, setFlip] = useState(false)
  const [id, select] = useState(register[1].id)
  const p = useMotion(flip ? 1 : 0, 850)
  const order = flip ? swapped : original
  const row = register.find((r) => r.id === id)!
  const index = order.findIndex((r) => r.id === id)
  const pointer = useMotion(index, 420)
  const moving = p !== (flip ? 1 : 0)
  return (
    <div className="record-exercise" role="group" aria-label="Explore student positions">
      <div className="record-prompt">Choose a student to follow</div>
      <div className="record-actions">
        {register.map((r) => (
          <button type="button" key={r.id} aria-pressed={r.id === id} onClick={() => select(r.id)}>
            {r.name}
          </button>
        ))}
      </div>
      <MemoryRow
        before={original}
        after={swapped}
        active={id}
        p={p}
        label={order
          .map((item, i) => 'Slot ' + i + ', ' + item.id + ', ' + item.label + ' marks')
          .join('. ')}
        cursor={{ index: moving ? -1 : pointer, label: row.id, color: '#9e4516' }}
        renderItem={(item, active) => (
          <>
            <g transform="translate(0 11)" textAnchor="middle">
              <Block
                value={Number(item.label)}
                w={70}
                h={38}
                angle={0.42}
                tilt={0.32}
                flat={!is3D}
                paint={active ? 'found' : 'plain'}
              />
            </g>
            <Token
              label={item.id + ' · ' + register.find((r) => r.id === item.id)!.name}
              at={{ x: 0, y: -24 }}
              width={96}
              height={22}
              size={14}
              fill={active ? '#156451' : '#d5e7ff'}
              ink={active ? 'white' : '#15233a'}
            />
          </>
        )}
      />
      <div role="status">
        {moving
          ? 'Moving the records…'
          : row.name + ' · ' + row.id + ' · ' + row.mark + ' marks · index ' + index}
      </div>
      <button type="button" className="record-swap" onClick={() => setFlip((v) => !v)}>
        <ArrowLeftRight />
        Swap the first two records
      </button>
      <div className="record-tip">The index belongs to the slot. The ID travels with the student.</div>
    </div>
  )
}

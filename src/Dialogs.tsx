import { useEffect, useRef, useState, type ReactNode } from 'react'
import { FileUp, X } from 'lucide-react'
import { extract, readOutline, example, type Course } from './syllabus'
export type Form = {
  title: string
  hint: string
  initial: string
  apply: (text: string, edges: string) => void
  edges?: string
}
export function Dialog({
  title,
  children,
  close,
}: {
  title: string
  children: ReactNode
  close: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    ref.current?.showModal()
  }, [])
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onPointerDown={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <article>
        <button title="Close" className="close" onClick={close}>
          <X />
        </button>
        <h2>{title}</h2>
        {children}
      </article>
    </dialog>
  )
}
export function Editor({ form, close }: { form: Form; close: () => void }) {
  const [error, setError] = useState('')
  return (
    <Dialog title={form.title} close={close}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          const data = new FormData(e.currentTarget)
          try {
            form.apply(String(data.get('input')).trim(), String(data.get('edges') || ''))
            close()
          } catch (e) {
            setError((e as Error).message)
          }
        }}
      >
        <p>{form.hint}</p>
        <input
          name="input"
          autoFocus
          onFocus={(e) => e.target.select()}
          aria-label="Value"
          defaultValue={form.initial}
          maxLength={200}
        />
        {form.edges !== undefined && (
          <label>
            Undirected edges by value (e.g. 1-2, 2-3)
            <input name="edges" defaultValue={form.edges} />
          </label>
        )}
        <p role="alert">{error}</p>
        <div className="actions">
          <button type="button" onClick={close}>
            Cancel
          </button>
          <button className="black">Apply</button>
        </div>
      </form>
    </Dialog>
  )
}
export function Syllabus({ save, close }: { save: (c: Course) => void; close: () => void }) {
  const [raw, set] = useState(example),
    [course, preview] = useState<Course>(),
    [status, message] = useState('')
  function parse(s: string) {
    try {
      preview(extract(s))
      message('')
    } catch (e) {
      message((e as Error).message)
    }
  }
  return (
    <Dialog title="Course syllabus" close={close}>
      <p>
        Choose a text-based PDF, DOCX, or TXT file, or paste your outline. Slate reads the file on this
        device.
      </p>
      <label className="upload">
        <FileUp /> Choose syllabus
        <input
          type="file"
          hidden
          accept=".pdf,.docx,.txt,.md"
          onChange={async (e) => {
            const file = e.target.files?.[0]
            if (!file) return
            e.target.value = ''
            message('Reading…')
            preview(undefined)
            try {
              const s = await readOutline(file)
              set(s)
              parse(s)
            } catch (e) {
              message((e as Error).message)
            }
          }}
        />
      </label>
      <textarea
        aria-label="Syllabus text"
        rows={6}
        value={raw}
        onChange={(e) => {
          set(e.target.value)
          preview(undefined)
        }}
      />
      <div role="status">{status}</div>
      {course ? (
        <>
          <input
            aria-label="Subject name"
            value={course.title}
            onChange={(e) => preview({ ...course, title: e.target.value })}
          />
          {course.units.map((u, i) => (
            <p key={i}>
              <b>{u.title}</b>{' '}
              {u.topics
                .map(
                  (t) =>
                    t.title +
                    (t.subtopics.length ? ' (' + t.subtopics.join(', ') + ')' : '') +
                    (t.model === 'Notes' ? ' · notes' : ''),
                )
                .join(' / ')}
            </p>
          ))}
          <button className="black" disabled={!course.title.trim()} onClick={() => save(course)}>
            Add course
          </button>
        </>
      ) : (
        <button className="black" onClick={() => parse(raw)}>
          Extract topics
        </button>
      )}
    </Dialog>
  )
}

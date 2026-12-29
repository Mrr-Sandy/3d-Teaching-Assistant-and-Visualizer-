import { useNextTopic } from '../../nextTopic'
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react'

export function DemoFooter({
  hint,
  canBack,
  canNext,
  showAuto,
  autoPlay,
  onToggleAuto,
  onBack,
  onNext,
}: {
  hint: string
  canBack: boolean
  canNext: boolean
  showAuto?: boolean
  autoPlay?: boolean
  onToggleAuto?: () => void
  onBack: () => void
  onNext: () => void
}) {
  const nextTopic = useNextTopic()
  return (
    <div className="bt-foot">
      <div className="bt-hint" aria-live="polite">
        {hint}
      </div>
      <div className="bt-nav">
        {showAuto && onToggleAuto && (
          <button
            type="button"
            className="bt-btn"
            aria-pressed={autoPlay}
            onClick={onToggleAuto}
          >
            {autoPlay ? <Pause /> : <Play />} {autoPlay ? 'Pause' : 'Auto play'}
          </button>
        )}
        <button data-board-step="back" type="button" className="bt-btn" disabled={!canBack} onClick={onBack}>
          <ArrowLeft /> Back
        </button>
        <button data-board-step="next" type="button" className="bt-btn main" disabled={!canNext && !nextTopic} onClick={onNext}>
          {!canNext && nextTopic ? 'Next topic' : 'Next'} <ArrowRight />
        </button>
      </div>
    </div>
  )
}

export function AskModal({
  open,
  value,
  err,
  helpText,
  onChange,
  onClose,
  onSubmit,
}: {
  open: boolean
  value: string
  err: string
  helpText: string
  onChange: (v: string) => void
  onClose: () => void
  onSubmit: () => void
}) {
  if (!open) return null
  return (
    <div className="bt-modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <form
        className="bt-modal"
        onSubmit={(e) => {
          e.preventDefault()
          onSubmit()
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h3>Change question</h3>
        <p>Write the steps, with a comma between them.</p>
        <input
          type="text"
          className="bt-modal-input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoFocus
          spellCheck={false}
        />
        <p style={{ fontSize: 13, color: '#566173' }}>{helpText}</p>
        {err && (
          <p className="bt-modal-err" role="alert">
            {err}
          </p>
        )}
        <div className="bt-modal-actions">
          <button type="button" className="bt-btn" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="bt-btn main">
            Solve this
          </button>
        </div>
      </form>
    </div>
  )
}

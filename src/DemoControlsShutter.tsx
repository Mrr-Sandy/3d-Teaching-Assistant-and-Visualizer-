import { createContext, useContext, useEffect, useRef, useState } from 'react'
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  CircleHelp,
  Download,
  Film,
  Grid2X2,
  Layers,
  LayoutGrid,
  Maximize2,
  Minimize2,
  Settings2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'

export interface DemoControlProps {
  onSwitchToClassic?: () => void
  isFullscreen?: boolean
  onToggleFullscreen?: () => void
  hasVideo?: boolean
  showVideo?: boolean
  onToggleVideo?: () => void
  onOpenSyllabus?: () => void
  onOpenAdvancedUnit1?: () => void
  gridOn?: boolean
  onToggleGrid?: () => void
  onOpenGuide?: () => void
  onOpenUnits?: () => void
  onExport?: () => void
  onSettings?: () => void
}

export const BoardActions = createContext<DemoControlProps>({})

// Both classroom shutters must release BoardArrows when presentation mode changes.
export function useBoardShutter(isFullscreen = false) {
  const [controlsOpen, setControlsOpen] = useState(false)
  const controlsTab = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    setControlsOpen(false)
    const tab = controlsTab.current
    if (tab?.parentElement?.contains(document.activeElement)) {
      tab.focus({ preventScroll: true })
    }
  }, [isFullscreen])
  return { controlsOpen, setControlsOpen, controlsTab }
}

/** Bottom shutter next to Blank board for zoom, fullscreen, grid, and board actions. */
export function DemoControlsShutter({
  onSwitchToClassic,
  boardZoom,
  onZoomChange,
  isFullscreen,
  onToggleFullscreen,
  hasVideo,
  showVideo,
  onToggleVideo,
  ...actions
}: DemoControlProps & {
  boardZoom: number
  onZoomChange: (updater: (z: number) => number) => void
}) {
  const defaults = useContext(BoardActions)
  const {
    onOpenSyllabus = defaults.onOpenSyllabus,
    onOpenAdvancedUnit1 = defaults.onOpenAdvancedUnit1,
    gridOn = defaults.gridOn,
    onToggleGrid = defaults.onToggleGrid,
    onOpenGuide = defaults.onOpenGuide,
    onOpenUnits = defaults.onOpenUnits,
    onExport = defaults.onExport,
    onSettings = defaults.onSettings,
  } = actions
  const { controlsOpen, setControlsOpen, controlsTab } = useBoardShutter(isFullscreen)

  return (
    <div className={'bt-bottom-shutter' + (controlsOpen ? '' : ' closed')}>
      <button
        type="button"
        className="bt-shutter-tab"
        ref={controlsTab}
        aria-expanded={controlsOpen}
        onClick={() => setControlsOpen((o) => !o)}
        title={controlsOpen ? 'Hide controls' : 'Show controls, syllabus & Advanced DSA'}
      >
        {controlsOpen ? <ChevronDown /> : <ChevronUp />}
        <span>Controls</span>
      </button>
      <div className="bt-bottom-shutter-inner" role="region" aria-label="Board and syllabus controls">
        <nav className="bt-shutter-nav" aria-label="Board controls">
          <strong>Controls</strong>
          {onSwitchToClassic && (
            <button type="button" onClick={onSwitchToClassic}>
              <Layers />
              Classic
            </button>
          )}
          <button
            type="button"
            onClick={() => onZoomChange((z) => Math.max(0.8, Number((z - 0.1).toFixed(2))))}
            title="Zoom out"
          >
            <ZoomOut />
            <span>Zoom -</span>
          </button>
          <button type="button" onClick={() => onZoomChange(() => 1)} title="Reset zoom">
            <span>{Math.round(boardZoom * 100)}%</span>
          </button>
          <button
            type="button"
            onClick={() => onZoomChange((z) => Math.min(1.4, Number((z + 0.1).toFixed(2))))}
            title="Zoom in"
          >
            <ZoomIn />
            <span>Zoom +</span>
          </button>
          {onToggleFullscreen && (
            <button
              type="button"
              onClick={onToggleFullscreen}
              title={isFullscreen ? 'Exit full screen' : 'Full screen'}
            >
              {isFullscreen ? <Minimize2 /> : <Maximize2 />}
              <span>{isFullscreen ? 'Exit full' : 'Full screen'}</span>
            </button>
          )}
          {hasVideo && onToggleVideo && (
            <button
              type="button"
              className={showVideo ? 'active' : ''}
              onClick={() => {
                setControlsOpen(false)
                onToggleVideo()
              }}
              title="Play or close explanatory video for this slide"
            >
              <Film />
              <span>{showVideo ? 'Slides' : 'Video'}</span>
            </button>
          )}
          {onOpenSyllabus && (
            <button
              type="button"
              onClick={() => {
                setControlsOpen(false)
                onOpenSyllabus()
              }}
              title="Open Syllabus"
            >
              <BookOpen />
              <span>Syllabus</span>
            </button>
          )}
          {onOpenAdvancedUnit1 && (
            <button
              type="button"
              onClick={() => {
                setControlsOpen(false)
                onOpenAdvancedUnit1()
              }}
              title="Open Advanced DSA Unit 1"
            >
              <Layers />
              <span>Advanced DSA · Unit 1</span>
            </button>
          )}
          {onToggleGrid && (
            <button
              type="button"
              className={gridOn ? 'active' : ''}
              onClick={onToggleGrid}
              title="Toggle dotted grid"
            >
              <Grid2X2 />
              <span>Grid</span>
            </button>
          )}
          {onOpenGuide && (
            <button
              type="button"
              onClick={() => {
                setControlsOpen(false)
                onOpenGuide()
              }}
              title="Board guide & help"
            >
              <CircleHelp />
              <span>Help</span>
            </button>
          )}
          {onOpenUnits && (
            <button
              type="button"
              onClick={() => {
                setControlsOpen(false)
                onOpenUnits()
              }}
              title="Browse Basic DSA units"
            >
              <LayoutGrid />
              <span>Units</span>
            </button>
          )}
          {onExport && (
            <button
              type="button"
              onClick={() => {
                setControlsOpen(false)
                onExport()
              }}
              title="Export session"
            >
              <Download />
              <span>Export</span>
            </button>
          )}
          {onSettings && (
            <button
              type="button"
              onClick={() => {
                setControlsOpen(false)
                onSettings()
              }}
              title="Board settings"
            >
              <Settings2 />
              <span>Settings</span>
            </button>
          )}
        </nav>
      </div>
    </div>
  )
}

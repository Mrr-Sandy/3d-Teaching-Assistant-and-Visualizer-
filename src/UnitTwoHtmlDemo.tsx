import { useEffect, useRef, useState } from 'react'
import { DemoControlsShutter } from './DemoControlsShutter'
import './basicTerminologyDemo.css'

export const UNIT2_HTML_FILES: Record<number, { file: string; title: string }> = {
  201: { file: '02-operations-on-trees.html', title: 'Operations on general trees' },
  202: { file: '03-tree-traversals.html', title: 'Tree traversals' },
  203: { file: '04-binary-trees.html', title: 'Binary trees' },
  204: { file: '05-operations-on-binary-trees.html', title: 'Operations on binary trees' },
  205: { file: '06-general-tree-to-binary-tree.html', title: 'Conversion of a general tree to binary' },
  206: { file: '07-huffman-algorithm.html', title: "Huffman's algorithm" },
  207: { file: '08-applications-of-trees.html', title: 'Applications of trees' },
  208: { file: '09-graphs-bfs-dfs.html', title: 'Graphs — BFS and DFS' },
  209: { file: '10-minimum-spanning-tree.html', title: 'Minimum spanning tree' },
  210: { file: '11-kruskal-algorithm.html', title: "Kruskal's algorithm" },
  211: { file: '12-prim-algorithm.html', title: "Prim's algorithm" },
  212: { file: '13-floyd-warshall-algorithm.html', title: 'Floyd-Warshall algorithm' },
  213: { file: '14-dijkstra-algorithm.html', title: "Dijkstra's algorithm" },
}

export function UnitTwoHtmlDemo({
  file,
  title,
  isFullscreen,
  onToggleFullscreen,
}: {
  file: string
  title: string
  isFullscreen: boolean
  onToggleFullscreen: () => void
}) {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const [boardZoom, setBoardZoom] = useState(1)

  const syncZoom = (zoom: number) => {
    const doc = iframeRef.current?.contentDocument
    if (!doc?.body) return
    const stage = doc.getElementById('page') || doc.body
    stage.style.zoom = String(zoom)
  }

  useEffect(() => {
    syncZoom(boardZoom)
  }, [boardZoom])

  const handleLoad = () => {
    const doc = iframeRef.current?.contentDocument
    if (!doc) return
    if (!doc.getElementById('slate-unit2-clean')) {
      const style = doc.createElement('style')
      style.id = 'slate-unit2-clean'
      style.textContent = `
        #home, #aib, #wb, #fs { display: none !important; }
        header { padding-left: 12px !important; padding-right: 12px !important; }
      `
      doc.head?.appendChild(style)
    }
    syncZoom(boardZoom)
  }

  return (
    <div
      className="bt-demo"
      role="region"
      aria-label={`${title} classroom lesson`}
      style={{ '--board-zoom': boardZoom, display: 'flex', flexDirection: 'column', height: '100%' } as React.CSSProperties}
    >
      <iframe
        ref={iframeRef}
        key={file}
        src={`/unit2/${file}`}
        title={title}
        onLoad={handleLoad}
        style={{
          flex: 1,
          width: '100%',
          height: '100%',
          border: 0,
          background: '#ffffff',
          borderRadius: '10px',
        }}
      />

      <DemoControlsShutter
        boardZoom={boardZoom}
        onZoomChange={setBoardZoom}
        isFullscreen={isFullscreen}
        onToggleFullscreen={onToggleFullscreen}
      />
    </div>
  )
}

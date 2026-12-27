export function CheatSheetsBook() {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 18,
        background: '#d5dedb',
      }}
    >
      <iframe
        src="/cheat-sheets.html"
        title="Data Structure cheat sheets"
        style={{
          width: '100%',
          height: '100%',
          border: 0,
          display: 'block',
        }}
      />
    </div>
  )
}

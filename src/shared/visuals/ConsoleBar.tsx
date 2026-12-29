export function ConsoleBar({ out }: { out: string }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: '#1e293b',
        color: '#e2e8f0',
        borderRadius: 8,
        padding: '8px 14px',
        fontFamily: "ui-monospace, 'Cascadia Mono', Consolas, monospace",
        fontSize: 13.5,
        marginTop: 8,
      }}
    >
      <span style={{ color: '#94a3b8', fontSize: 12, fontWeight: 700 }}>CONSOLE OUTPUT</span>
      <strong style={{ color: '#6ee7b7', letterSpacing: '0.03em' }}>{out}</strong>
    </div>
  )
}

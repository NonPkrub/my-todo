import React from 'react'

export default function WsStatus({ connected }) {
  return (
    <div className="flex items-center gap-1.5 text-xs font-mono text-ash" title={connected ? 'Live' : 'Offline'}>
      <span className={`w-1.5 h-1.5 rounded-full ${connected ? 'bg-jade animate-pulse' : 'bg-ash/40'}`} />
      {connected ? 'ライブ' : 'オフライン'}
    </div>
  )
}

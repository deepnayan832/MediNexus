import { Helix } from './Helix'
import { useState } from 'react'
import type { MedicalHeroScene as Scene } from './MedicalHeroScene'

type ViewerState = 'ready' | 'loading' | 'unavailable' | typeof Scene

export function ModelViewer(props: React.ComponentProps<typeof Scene>) {
  const [Viewer, setViewer] = useState<ViewerState>('ready')

  const [paused, setPaused] = useState(false)

  async function openModel() {
    setViewer('loading')
    try {
      const { MedicalHeroScene } = await import('./MedicalHeroScene')
      setViewer(() => MedicalHeroScene)
    } catch {
      setViewer('unavailable')
    }
  }

  return (
    <div className="model-viewer">
      {typeof Viewer === 'function' ? (
        <>
          <Viewer {...props} />
          <button className="button button-soft" onClick={() => setViewer('ready')}>Close 3D models</button>
        </>
      ) : (
        <div className="helix-frame">
          <button className="model-cover" onClick={openModel} disabled={Viewer === 'loading'}>
            <Helix paused={paused} />
            <strong>{Viewer === 'loading' ? 'Loading models…' : Viewer === 'unavailable' ? 'Models unavailable. Retry' : 'Explore 3D models'}</strong>
          </button>
          <button className="helix-pause" aria-label={paused ? 'Play DNA animation' : 'Pause DNA animation'} onClick={() => setPaused(!paused)}>
            {paused ? '▶' : 'Ⅱ'}
          </button>
        </div>
      )}
    </div>
  )
}


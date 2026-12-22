import { useState } from 'react'
import type { MedicalHeroScene as Scene } from './MedicalHeroScene'

type ViewerState = 'ready' | 'loading' | 'unavailable' | typeof Scene

export function ModelViewer(props: React.ComponentProps<typeof Scene>) {
  const [Viewer, setViewer] = useState<ViewerState>('ready')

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
        <button className="model-cover" onClick={openModel} disabled={Viewer === 'loading'}>
          <span className="care-symbol" aria-hidden="true">
            <span /><span /><span />
          </span>
          <strong>{Viewer === 'loading' ? 'Loading models…' : Viewer === 'unavailable' ? 'Models unavailable. Retry' : 'Explore 3D models'}</strong>
          <span>Network · Cardiac pulse · DNA</span>
        </button>
      )}
    </div>
  )
}


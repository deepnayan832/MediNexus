import { useEffect, useRef, useState } from 'react'

interface ECGWaveformProps {
  bpm?: number
  color?: string
  height?: number
  showGrid?: boolean
  className?: string
  onAction?: (message: string) => void
}

export function ECGWaveform({
  bpm = 72,
  color = '#19e0d1',
  height = 95,
  showGrid = true,
  className = '',
  onAction,
}: ECGWaveformProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [currentBpm, setCurrentBpm] = useState(bpm)
  const [isPlaying, setIsPlaying] = useState(true)

  useEffect(() => {
    setCurrentBpm(bpm)
  }, [bpm])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animId: number | null = null
    let isVisible = true
    let width = (canvas.width = canvas.parentElement?.clientWidth || 400)
    canvas.height = height

    const motionQuery =
      typeof window !== 'undefined' && window.matchMedia
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null

    function getEcgY(t: number, baseline: number, amp: number): number {
      const cycle = t % 1
      if (cycle < 0.15) return baseline
      if (cycle < 0.25) {
        const pT = (cycle - 0.15) / 0.1
        return baseline - Math.sin(pT * Math.PI) * amp * 0.2
      }
      if (cycle < 0.32) return baseline
      if (cycle < 0.35) return baseline + amp * 0.18
      if (cycle < 0.42) {
        const rT = (cycle - 0.35) / 0.07
        return baseline - Math.sin(rT * Math.PI) * amp * 1.15
      }
      if (cycle < 0.46) return baseline + amp * 0.32
      if (cycle < 0.58) return baseline
      if (cycle < 0.74) {
        const tT = (cycle - 0.58) / 0.16
        return baseline - Math.sin(tT * Math.PI) * amp * 0.35
      }
      return baseline
    }

    function drawGrid(context: CanvasRenderingContext2D) {
      context.save()
      context.strokeStyle = 'rgba(25, 224, 209, 0.08)'
      context.lineWidth = 0.8

      const gridGap = 18
      for (let x = 0; x < width; x += gridGap) {
        context.beginPath()
        context.moveTo(x, 0)
        context.lineTo(x, height)
        context.stroke()
      }
      for (let y = 0; y < height; y += gridGap) {
        context.beginPath()
        context.moveTo(0, y)
        context.lineTo(width, y)
        context.stroke()
      }
      context.restore()
    }

    const baseline = height * 0.52
    const amplitude = height * 0.36

    function drawStaticWave() {
      if (!ctx) return
      ctx.clearRect(0, 0, width, height)
      if (showGrid) drawGrid(ctx)
      ctx.save()
      ctx.beginPath()
      ctx.strokeStyle = color
      ctx.lineWidth = 2
      for (let x = 0; x < width; x += 3) {
        const y = getEcgY(x / 140, baseline, amplitude)
        if (x === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()
      ctx.restore()
    }

    let offset = 0
    const points: { x: number; y: number }[] = []
    let lastTime = performance.now()

    const shouldAnimate = () =>
      isPlaying && isVisible && !document.hidden && !(motionQuery?.matches ?? false)

    const stopLoop = () => {
      if (animId !== null) {
        cancelAnimationFrame(animId)
        animId = null
      }
    }

    const render = (now: number) => {
      if (!shouldAnimate()) {
        stopLoop()
        drawStaticWave()
        return
      }

      const dt = Math.min(Math.max((now - lastTime) / 1000, 0), 0.1)
      lastTime = now

      const cycleRate = (currentBpm / 60) * 1.35
      offset += dt * cycleRate * 180

      const curX = width
      const curY = getEcgY(offset / 180, baseline, amplitude)
      points.push({ x: curX, y: curY })

      const step = dt * cycleRate * 180
      for (let i = 0; i < points.length; i++) {
        points[i].x -= step
      }

      while (points.length > 0 && points[0].x < -10) {
        points.shift()
      }

      ctx.clearRect(0, 0, width, height)
      if (showGrid) drawGrid(ctx)

      if (points.length > 1) {
        ctx.save()
        ctx.shadowColor = color
        ctx.shadowBlur = 10
        ctx.strokeStyle = color
        ctx.lineWidth = 2.2
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'

        ctx.beginPath()
        ctx.moveTo(points[0].x, points[0].y)
        for (let i = 1; i < points.length; i++) {
          ctx.lineTo(points[i].x, points[i].y)
        }
        ctx.stroke()

        const head = points[points.length - 1]
        ctx.beginPath()
        ctx.fillStyle = '#ffffff'
        ctx.shadowColor = '#ffffff'
        ctx.shadowBlur = 14
        ctx.arc(head.x, head.y, 3.2, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }

      animId = requestAnimationFrame(render)
    }

    const syncLoop = () => {
      if (shouldAnimate()) {
        if (animId === null) {
          lastTime = performance.now()
          animId = requestAnimationFrame(render)
        }
      } else {
        stopLoop()
        drawStaticWave()
      }
    }

    const resizeHandler = () => {
      if (!canvas || !canvas.parentElement) return
      width = canvas.width = canvas.parentElement.clientWidth
      canvas.height = height
      if (!shouldAnimate()) drawStaticWave()
    }

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              isVisible = Boolean(entry?.isIntersecting)
              syncLoop()
            },
            { threshold: 0.05 },
          )
        : null

    observer?.observe(canvas)
    window.addEventListener('resize', resizeHandler)
    document.addEventListener('visibilitychange', syncLoop)
    motionQuery?.addEventListener('change', syncLoop)

    syncLoop()

    return () => {
      stopLoop()
      observer?.disconnect()
      window.removeEventListener('resize', resizeHandler)
      document.removeEventListener('visibilitychange', syncLoop)
      motionQuery?.removeEventListener('change', syncLoop)
    }
  }, [currentBpm, color, height, showGrid, isPlaying])

  return (
    <div className={`ecg-monitor-card ${className}`}>
      <div className="ecg-monitor-header">
        <div className="ecg-title-badge">
          <span className="ecg-pulse-dot" />
          <span>LEAD II · REAL-TIME ECG</span>
        </div>
        <div className="ecg-rate-badge">
          <strong>{currentBpm}</strong>
          <small>BPM</small>
        </div>
        <div className="ecg-controls">
          <button
            type="button"
            className={`ecg-btn ${currentBpm === 64 ? 'active' : ''}`}
            onClick={() => {
              setCurrentBpm(64)
              onAction?.('Telemetry rhythm set to Resting (64 BPM)')
            }}
            title="Resting rate"
          >
            Resting
          </button>
          <button
            type="button"
            className={`ecg-btn ${currentBpm === 74 ? 'active' : ''}`}
            onClick={() => {
              setCurrentBpm(74)
              onAction?.('Telemetry rhythm set to Normal (74 BPM)')
            }}
            title="Normal rate"
          >
            Nominal
          </button>
          <button
            type="button"
            className={`ecg-btn ${currentBpm === 108 ? 'active' : ''}`}
            onClick={() => {
              setCurrentBpm(108)
              onAction?.('Telemetry rhythm set to Elevated (108 BPM)')
            }}
            title="Elevated rate"
          >
            Stress
          </button>
          <button
            type="button"
            className={`ecg-btn ${!isPlaying ? 'active' : ''}`}
            aria-pressed={!isPlaying}
            onClick={() => {
              const next = !isPlaying
              setIsPlaying(next)
              onAction?.(next ? 'ECG waveform resumed' : 'ECG waveform paused')
            }}
            title={isPlaying ? 'Pause ECG sweep' : 'Resume ECG sweep'}
          >
            {isPlaying ? 'Pause' : 'Resume'}
          </button>
        </div>
      </div>
      <div className="ecg-canvas-wrapper" style={{ height }}>
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`Simulated Lead II ECG waveform at ${currentBpm} beats per minute`}
        />
      </div>
    </div>
  )
}

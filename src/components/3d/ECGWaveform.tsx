import { useEffect, useRef, useState } from 'react'

interface ECGWaveformProps {
  bpm?: number
  color?: string
  height?: number
  showGrid?: boolean
  className?: string
  onAction?: (message: string) => void
}

function getEcgY(t: number, baseline: number, amp: number): number {
  const cycle = ((t % 1) + 1) % 1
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
    let isInView = true
    let width = canvas.parentElement?.clientWidth || 400
    let offset = 0
    const points: { x: number; y: number }[] = []
    const baseline = height * 0.52
    const amplitude = height * 0.36
    let lastTime = performance.now()

    const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    let prefersReducedMotion = Boolean(motionQuery?.matches)

    const applySize = () => {
      const parentWidth = canvas.parentElement?.clientWidth || 400
      width = parentWidth
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(parentWidth * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = '100%'
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const drawGrid = () => {
      if (!showGrid) return
      ctx.save()
      ctx.strokeStyle = 'rgba(25, 224, 209, 0.09)'
      ctx.lineWidth = 0.8
      const gridGap = 18
      for (let x = 0; x < width; x += gridGap) {
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x, height)
        ctx.stroke()
      }
      for (let y = 0; y < height; y += gridGap) {
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(width, y)
        ctx.stroke()
      }
      ctx.restore()
    }

    const drawStaticWave = () => {
      ctx.clearRect(0, 0, width, height)
      drawGrid()
      ctx.save()
      ctx.beginPath()
      ctx.strokeStyle = color
      ctx.lineWidth = 2
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      for (let x = 0; x < width; x += 3) {
        const y = getEcgY(x / 140, baseline, amplitude)
        if (x === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()
      ctx.restore()
    }

    const stopLoop = () => {
      if (animId !== null) {
        cancelAnimationFrame(animId)
        animId = null
      }
    }

    const renderFrame = (now: number) => {
      if (!isPlaying || prefersReducedMotion || !isInView || document.hidden) {
        animId = null
        drawStaticWave()
        return
      }

      const dt = Math.min(Math.max((now - lastTime) / 1000, 0), 0.05)
      lastTime = now

      const cycleRate = (currentBpm / 60) * 1.35
      const step = dt * cycleRate * 180
      offset += step

      points.push({ x: width, y: getEcgY(offset / 180, baseline, amplitude) })
      for (let i = 0; i < points.length; i++) {
        points[i].x -= step
      }
      while (points.length > 0 && points[0].x < -10) {
        points.shift()
      }

      ctx.clearRect(0, 0, width, height)
      drawGrid()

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

      animId = requestAnimationFrame(renderFrame)
    }

    const syncLoop = () => {
      if (isPlaying && !prefersReducedMotion && isInView && !document.hidden) {
        if (animId === null) {
          lastTime = performance.now()
          animId = requestAnimationFrame(renderFrame)
        }
      } else {
        stopLoop()
        drawStaticWave()
      }
    }

    applySize()
    syncLoop()

    const resizeObserver = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => {
          applySize()
          if (!isPlaying || prefersReducedMotion || !isInView || document.hidden) {
            drawStaticWave()
          }
        })
      : null
    if (canvas.parentElement) resizeObserver?.observe(canvas.parentElement)

    const intersectionObserver = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(([entry]) => {
          isInView = Boolean(entry?.isIntersecting)
          syncLoop()
        }, { threshold: 0.05 })
      : null
    intersectionObserver?.observe(canvas)

    const handleVisibility = () => syncLoop()
    const handleMotionChange = (event: MediaQueryListEvent) => {
      prefersReducedMotion = event.matches
      syncLoop()
    }

    document.addEventListener('visibilitychange', handleVisibility)
    motionQuery?.addEventListener?.('change', handleMotionChange)

    return () => {
      stopLoop()
      resizeObserver?.disconnect()
      intersectionObserver?.disconnect()
      document.removeEventListener('visibilitychange', handleVisibility)
      motionQuery?.removeEventListener?.('change', handleMotionChange)
    }
  }, [currentBpm, color, height, showGrid, isPlaying])

  return (
    <div className={`ecg-monitor-card ${className}`}>
      <div className="ecg-monitor-header">
        <div className="ecg-title-badge">
          <span className={`ecg-pulse-dot ${!isPlaying ? 'is-paused' : ''}`} />
          <span>Simulated ECG</span>
        </div>
        <div className="ecg-rate-badge">
          <strong>{currentBpm}</strong>
          <small>BPM</small>
        </div>
        <div className="ecg-controls" role="group" aria-label="ECG telemetry controls">
          <button
            type="button"
            aria-pressed={currentBpm === 64}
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
            aria-pressed={currentBpm === 74}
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
            aria-pressed={currentBpm === 108}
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
              setIsPlaying((prev) => {
                const next = !prev
                onAction?.(next ? 'ECG simulation resumed' : 'ECG simulation paused')
                return next
              })
            }}
          >
            {isPlaying ? 'Pause' : 'Resume'}
          </button>
        </div>
      </div>
      <div className="ecg-canvas-wrapper" style={{ height }}>
        <canvas ref={canvasRef} role="img" aria-label={`Simulated ECG waveform at ${currentBpm} beats per minute${isPlaying ? '' : ', paused'}`} />
      </div>
    </div>
  )
}

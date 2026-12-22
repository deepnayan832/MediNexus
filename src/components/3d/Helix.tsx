import { useEffect, useRef } from 'react'
import { animateScene, type Frame } from './scene'

function drawHelix({ctx, w, h, t, x, y, compact}: Frame) {
  ctx.translate(w / 2 + x * 14, h / 2 + y * 12)
  ctx.rotate(-.46 + x * .12)
  const length = Math.hypot(w, h)
  const radius = Math.min(h * .24, w * .125)
  const turns = 3.4 * Math.PI
  const phase = t * .48 + y * 1.4
  const steps = compact ? 120 : 216
  const edge = (i: number, side: number) => {
    const a = i / steps * turns + phase + side * Math.PI
    const z = Math.cos(a)
    return {u: (i / steps - .5) * length, v: radius * Math.sin(a), z}
  }
  for (let i = 0; i < (compact ? 32 : 80); i++) {
    const u = (Math.sin(i * 41) * .5) * length
    const v = Math.cos(i * 24 + t * .12) * h * .54
    ctx.fillStyle = 'rgba(88,215,255,.55)'
    ctx.beginPath()
    ctx.arc(u,v, i % 7 === 0 ? 2 : .8, 0, 7)
    ctx.fill()
  }
  ctx.lineCap = 'round'
  ctx.beginPath()
  for (let i = 0; i < steps; i += compact ? 3 : 4) {
    const a = edge(i, 0), b = edge(i, 1)
    ctx.moveTo(a.u,a.v)
    ctx.lineTo(b.u,b.v)
  }
  ctx.strokeStyle = '#55caf6'
  ctx.lineWidth = 1.25
  ctx.stroke()

  // Batch each depth layer into a path. Stroke the glow once per layer.
  for (const front of [false, true]) for (let side = 0; side < 2; side++) {
    const strand = new Path2D()
    const beads = new Path2D()
    let connected = false
    for (let i = 0; i < steps; i++) {
      const a = edge(i, side)
      if ((a.z > 0) !== front) {
        connected = false
        continue
      }
      if (!connected) strand.moveTo(a.u, a.v)
      const b = edge(i + 1, side)
      strand.lineTo(b.u, b.v)
      connected = true
      if (i % 4 === 0) {
        const r = 3 + a.z * 1.6
        beads.moveTo(a.u + r, a.v)
        beads.arc(a.u, a.v, r, 0, Math.PI * 2)
      }
    }
    ctx.strokeStyle = side ? '#218bff' : '#0ae8ff'
    ctx.globalAlpha = .15
    ctx.lineWidth = front ? 24 : 14
    ctx.stroke(strand)
    ctx.globalAlpha = front ? 1 : .6
    ctx.lineWidth = front ? 7 : 4
    ctx.stroke(strand)
    ctx.strokeStyle = front ? '#ddffff' : '#74c6f4'
    ctx.lineWidth = 1.5
    ctx.stroke(strand)
    ctx.fillStyle = front ? '#eeffff' : '#39c5ed'
    ctx.fill(beads)
  }
}

export function Helix({ paused }: { paused: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => animateScene(ref.current!, drawHelix), [])
  useEffect(() => {
    ref.current?.dispatchEvent(new Event('scenechange'))
  }, [paused])
  return <canvas data-paused={paused} ref={ref} aria-hidden="true" className="helix" />
}

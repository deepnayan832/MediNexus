export type Frame = {
  ctx: CanvasRenderingContext2D
  w: number
  h: number
  t: number
  x: number
  y: number
  compact: boolean
  still: boolean
}

// Keep pointer travel and time independent of refresh rate. A stopped scene
// retains its last image and only redraws for resize or an explicit change.
export function animateScene(canvas: HTMLCanvasElement, paint: (frame: Frame) => void) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return () => {}
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const coarse = matchMedia('(pointer: coarse)')
  const host = canvas.parentElement || canvas
  let visible = false, paused = false, slow = 0, quality = 1
  let raf = 0, last = 0, t = 0, x = 0, y = 0, tx = 0, ty = 0
  let w = 0, h = 0
  function resize() {
    w = canvas.clientWidth
    h = canvas.clientHeight
    const dpr = Math.min(devicePixelRatio, coarse.matches ? 1.25 : 1.6) * quality
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
    refresh()
  }
  function draw(now: number) {
    raf = 0
    if (!visible || document.hidden || !w || !h) return
    const still = motion.matches || paused
    if (!still) raf = requestAnimationFrame(draw)
    const dt = last ? now - last : 0
    if (last && dt < (coarse.matches || quality < 1 ? 31 : 15)) return
    if (dt > 44 && ++slow >= 12 && quality === 1) {
      quality = .75
      resize()
      return
    }
    if (dt < 25) slow = 0
    t += Math.min(dt, 65) / 1000
    last = now
    x += (tx - x) * .09
    y += (ty - y) * .09
    ctx!.clearRect(0, 0, w, h)
    ctx!.save()
    paint({ctx: ctx!, w, h, t, x, y, still, compact: coarse.matches || w < 380 || quality < 1})
    ctx!.restore()
  }
  function refresh() {
    cancelAnimationFrame(raf)
    last = 0
    if (visible && !document.hidden) raf = requestAnimationFrame(draw)
  }
  function point(event: PointerEvent) {
    if (motion.matches || event.pointerType !== 'mouse') return
    const box = canvas.getBoundingClientRect()
    tx = (event.clientX - box.left) / box.width - .5
    ty = (event.clientY - box.top) / box.height - .5
  }
  function leave() { tx = ty = 0 }
  function pause() { paused = canvas.dataset.paused === 'true'; refresh() }
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    refresh()
  })
  const ro = new ResizeObserver(resize)
  io.observe(canvas)
  ro.observe(canvas)
  host.addEventListener('pointermove', point)
  host.addEventListener('pointerleave', leave)
  canvas.addEventListener('scenechange', pause)
  document.addEventListener('visibilitychange', refresh)
  motion.addEventListener('change', refresh)
  return () => {
    cancelAnimationFrame(raf)
    io.disconnect()
    ro.disconnect()
    host.removeEventListener('pointermove', point)
    host.removeEventListener('pointerleave', leave)
    canvas.removeEventListener('scenechange', pause)
    document.removeEventListener('visibilitychange', refresh)
    motion.removeEventListener('change', refresh)
  }
}

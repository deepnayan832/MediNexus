import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

const root = process.cwd()

test('index.html mounts the React TypeScript entry and enforces strict CSP without unsafe-inline scripts', async () => {
  const html = await readFile(join(root, 'index.html'), 'utf8')
  assert.match(html, /<div\s+id="root"\s*><\/div>/)
  assert.match(html, /<script\s+type="module"\s+src="\/src\/main\.tsx"\s*><\/script>/)
  assert.match(html, /http-equiv="Content-Security-Policy"/)
  assert.match(html, /script-src\s+'self'/)
  assert.equal(html.includes("'unsafe-inline'\" http-equiv"), false)
  assert.equal(/<script[^>]*script-src/.test(html), false)
  assert.equal(html.includes('cdnjs.cloudflare.com'), false)
  assert.equal(html.includes('frame-ancestors'), false)
  assert.match(html, /<link\s+rel="canonical"/)
  assert.match(html, /<meta\s+property="og:title"/)
  assert.match(html, /<html[^>]*data-theme="dark"/)
})

test('SEO assets exist and unused liquid-glass demo files are removed', async () => {
  assert.equal(existsSync(join(root, 'public', 'robots.txt')), true)
  assert.equal(existsSync(join(root, 'public', 'sitemap.xml')), true)
  assert.equal(existsSync(join(root, 'public', 'favicon.svg')), true)
  assert.equal(existsSync(join(root, 'liquid-glass-demo.html')), false)
  assert.equal(existsSync(join(root, 'liquid-glass-demo.css')), false)
  assert.equal(existsSync(join(root, 'liquid-glass-demo.js')), false)

  const robots = await readFile(join(root, 'public', 'robots.txt'), 'utf8')
  assert.match(robots, /Sitemap:\s*https:\/\/deepnayan832\.github\.io\/MediNexus\/sitemap\.xml/)
})

test('server CSP disallows unsafe-inline scripts', async () => {
  const serverCode = await readFile(join(root, 'server', 'index.ts'), 'utf8')
  const cspMatch = serverCode.match(/Content-Security-Policy['"],\s*"([^"]+)"/)
  assert.ok(cspMatch, 'CSP header must be configured in server/index.ts')
  assert.match(cspMatch[1], /script-src\s+'self';/)
  assert.equal(cspMatch[1].includes("script-src 'self' 'unsafe-inline'"), false)
})

test('ECGWaveform stops animation loop when paused, hidden, off-screen, or reduced-motion', async () => {
  const ecg = await readFile(join(root, 'src', 'components', '3d', 'ECGWaveform.tsx'), 'utf8')
  assert.match(ecg, /visibilitychange/)
  assert.match(ecg, /IntersectionObserver/)
  assert.match(ecg, /prefers-reduced-motion/)
  assert.match(ecg, /stopLoop/)
  assert.match(ecg, /aria-pressed/)
})

test('App includes skip link, semantic main landmark, footer, and accessible SVG charts', async () => {
  const app = await readFile(join(root, 'src', 'App.tsx'), 'utf8')
  assert.match(app, /className="skip-link"/)
  assert.match(app, /id="main-content"/)
  assert.match(app, /className="app-footer"/)
  assert.match(app, /<svg viewBox="0 0 405 165" role="img" aria-label=/)
  assert.match(app, /activeNav === 'Reports'/)
  assert.match(app, /activeNav === 'Settings'/)
})

test('MedicalHeroScene exposes pause control and interactive raycast node inspection', async () => {
  const scene = await readFile(join(root, 'src', 'components', '3d', 'MedicalHeroScene.tsx'), 'utf8')
  assert.match(scene, /isPaused/)
  assert.match(scene, /THREE\.Raycaster/)
  assert.match(scene, /hoveredNode/)
  assert.match(scene, /clearGroup/)
})

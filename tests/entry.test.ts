import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const root = process.cwd()
const indexHtml = readFileSync(resolve(root, 'index.html'), 'utf8')
const ecgSource = readFileSync(resolve(root, 'src/components/3d/ECGWaveform.tsx'), 'utf8')
const heroSource = readFileSync(resolve(root, 'src/components/3d/MedicalHeroScene.tsx'), 'utf8')

test('index.html mounts the React #root container and /src/main.tsx entry point', () => {
  assert.match(indexHtml, /<div id="root"><\/div>/)
  assert.match(indexHtml, /src="\/src\/main\.tsx"/)
  assert.match(indexHtml, /<noscript>/)
  assert.match(indexHtml, /href="\.\/favicon\.svg"/)
})

test('index.html enforces Content-Security-Policy without unpkg or unsafe-eval', () => {
  assert.match(indexHtml, /Content-Security-Policy/)
  assert.match(indexHtml, /script-src 'self'/)
  assert.doesNotMatch(indexHtml, /unpkg\.com/)
  assert.doesNotMatch(indexHtml, /unsafe-eval/)
})

test('3D and telemetry animations pause on hidden tabs, offscreen viewports, and reduced motion', () => {
  assert.match(ecgSource, /visibilitychange/)
  assert.match(ecgSource, /IntersectionObserver/)
  assert.match(ecgSource, /prefers-reduced-motion: reduce/)
  assert.match(heroSource, /visibilitychange/)
  assert.match(heroSource, /IntersectionObserver/)
  assert.match(heroSource, /renderer\.dispose\(\)/)
})

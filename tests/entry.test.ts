import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

test('index.html mounts the React application entry point', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
  assert.ok(html.includes('<div id="root"></div>'), 'Expected #root mount node')
  assert.ok(html.includes('<script type="module" src="/src/main.tsx"></script>'), 'Expected /src/main.tsx module script')
  assert.ok(!html.includes('https://unpkg.com'), 'Should not load unpinned external scripts from unpkg')
})

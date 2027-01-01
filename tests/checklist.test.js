import test from 'node:test'
import assert from 'node:assert/strict'

test('checklist renders, then completed visitors skip it', async () => {
  const elements = new Map()
  const handlers = new Map()
  function element() {
    return {
      innerHTML: '', textContent: '', hidden: false, style: {},
      classList: { add() {}, remove() {}, toggle() {} },
      addEventListener(type, handler) { this.handlers ??= {}; this.handlers[type] = handler },
      querySelector(selector) { return get(selector) },
    }
  }
  function get(selector) {
    if (!elements.has(selector)) elements.set(selector, element())
    return elements.get(selector)
  }
  globalThis.document = { querySelector: get, body: element(), fullscreenEnabled: false, addEventListener() {} }
  globalThis.window = { addEventListener: (type, handler) => handlers.set(type, handler), scrollTo() {} }
  globalThis.location = { hash: '#checklist' }
  globalThis.history = { replaceState: (_state, _title, hash) => { location.hash = hash } }
  globalThis.matchMedia = () => ({ matches: false, addEventListener() {} })

  await import('../src/main.js')
  assert.match(get('#notebook-content').innerHTML, /Before you begin/)
  assert.equal((get('#notebook-content').innerHTML.match(/type="checkbox"/g) || []).length, 4)
  assert.equal(get('#notebook-page').hidden, false)

  for (let i = 0; i < 4; i++) {
    const input = { dataset: { check: String(i) }, checked: true, closest: () => element() }
    get('#notebook-content').handlers.change({ target: { closest: () => input } })
  }
  await new Promise(resolve => setTimeout(resolve, 500))
  assert.equal(location.hash, '#layouts')
  assert.match(get('#notebook-content').innerHTML, /Pick your layout/)

  location.hash = '#checklist'
  handlers.get('hashchange')()
  assert.equal(location.hash, '#layouts')
  assert.match(get('#notebook-content').innerHTML, /Pick your layout/)
})

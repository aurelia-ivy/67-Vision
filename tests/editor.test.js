import test from 'node:test'
import assert from 'node:assert/strict'
import { CreationTable } from '../src/table.js'

function editor() {
  const table = Object.create(CreationTable.prototype)
  const layer = { id: 'layer-1', type: 'text', x: .5, y: .5, size: .05, angle: 0 }
  const el = { dataset: { layer: layer.id }, style: { setProperty() {} }, offsetWidth: 100, offsetHeight: 40 }
  table.state = { layers: [layer], photos: {}, border: '#ffffff' }
  table.selected = layer.id
  table.history = []; table.future = []
  table.render = () => {}
  table.board = {
    querySelector: () => el,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 1000, height: 600 }),
    setPointerCapture() {},
  }
  return { table, layer, el }
}

test('resize and rotate handles update the layer and support undo', () => {
  const { table, layer } = editor()
  const target = mode => ({
    closest: selector => selector === '[data-layer]' ? { dataset: { layer: layer.id } } : { dataset: { handle: mode } },
  })
  const down = (mode, x, y) => table.pointerDown({
    target: target(mode), button: 0, pointerId: 1, clientX: x, clientY: y, preventDefault() {},
  })
  down('resize', 550, 320)
  table.pointerMove({ pointerId: 1, clientX: 600, clientY: 340 })
  table.pointerUp({ pointerId: 1 })
  assert.ok(layer.size > .09)
  down('rotate', 500, 250)
  table.pointerMove({ pointerId: 1, clientX: 550, clientY: 300 })
  table.pointerUp({ pointerId: 1 })
  assert.equal(Math.round(layer.angle), 90)
  table.historyMove(false)
  assert.equal(table.state.layers[0].angle, 0)
})

test('flip and delete can be undone', () => {
  const { table } = editor()
  table.click({ target: { closest: selector => selector === '[data-action]' ? { dataset: { action: 'flip' } } : null } })
  assert.equal(table.state.layers[0].flipped, true)
  table.click({ target: { closest: selector => selector === '[data-handle]' ? { dataset: { handle: 'delete' } } : null } })
  assert.equal(table.state.layers.length, 0)
  table.historyMove(false)
  assert.equal(table.state.layers[0].flipped, true)
})

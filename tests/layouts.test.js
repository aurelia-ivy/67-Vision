import test from 'node:test'
import assert from 'node:assert/strict'
import { layoutGroups, layouts, slots } from '../src/layouts.js'

test('layout pages contain valid rectangular photo areas', () => {
  assert.deepEqual(layoutGroups.map(group => group.name), ['Landscape', 'Phone', 'Journal'])
  assert.equal(new Set(layouts.map(layout => layout.id)).size, layouts.length)
  for (const layout of layouts) {
    const width = layout.rows[0].length
    assert.ok(slots(layout).length >= 6, layout.id)
    assert.ok(layout.rows.every(row => row.length === width), layout.id)
    for (const slot of slots(layout)) {
      const points = []
      layout.rows.forEach((row, y) => [...row].forEach((cell, x) => {
        if (cell === slot) points.push([x, y])
      }))
      const xs = points.map(([x]) => x), ys = points.map(([, y]) => y)
      const area = (Math.max(...xs)-Math.min(...xs)+1) * (Math.max(...ys)-Math.min(...ys)+1)
      assert.equal(points.length, area, `${layout.id}: ${slot}`)
    }
  }
  assert.ok(layoutGroups[1].layouts.every(layout => layout.ratio === '9/16'))
  assert.ok(layoutGroups[2].layouts.every(layout => layout.theme === 'journal'))
  for (const layout of layoutGroups[2].layouts) {
    assert.equal(layout.collage.length, slots(layout).length)
    assert.ok(layout.decor.length > 0)
    for (const [x,y,w,h,angle,tape] of layout.collage) {
      assert.ok(x > 0 && x < 1 && y > 0 && y < 1 && w > 0 && h > 0 && w <= 1 && h <= 1)
      assert.ok(Number.isFinite(angle) && [0,1].includes(tape))
    }
  }
})

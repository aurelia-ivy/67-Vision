import test from 'node:test'
import assert from 'node:assert/strict'
import { layoutGroups } from '../src/layouts.js'
import { journalPreview, paintJournalPhoto, paintJournalDecor, paintPaper } from '../src/journal.js'

test('journal templates include scrapbook previews and export their decorations', async () => {
  const ctx = {
    save() {}, restore() {}, translate() {}, rotate() {}, fillRect() {}, fillText() {},
    drawImage() {}, createPattern() { return '#ccc' },
  }
  const loadImage = async () => ({})
  for (const layout of layoutGroups[2].layouts) {
    const preview = journalPreview(layout)
    assert.equal((preview.match(/class="scrap-tile"/g) || []).length, layout.collage.length)
    assert.match(preview, /journal-tape/)
    await paintPaper(ctx, layout, 2400, 1600, loadImage)
    let covered = false
    paintJournalPhoto(ctx, layout.collage[0], 0, 2400, 1600, {}, () => { covered = true })
    assert.equal(covered, true)
    await paintJournalDecor(ctx, layout, 2400, 1600, loadImage)
  }
})

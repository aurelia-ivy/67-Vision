import { icon, brandMark, stickerSource } from './icons.js'
import { landingMarkup, initLanding } from './landing.js'

const $ = selector => document.querySelector(selector)
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const layouts = [
  { id: 'mosaic', name: 'Mosaic', rows: ['aabc', 'deef'] },
  { id: 'grid', name: 'Grid', rows: ['abc', 'def'] },
  { id: 'gallery', name: 'Gallery', rows: ['aaab', 'ccdb', 'eeff'] },
  { id: 'focus', name: 'Focus', rows: ['aaab', 'aaac', 'defc'] },
  { id: 'columns', name: 'Columns', rows: ['abcdef'] },
  { id: 'split', name: 'Split', rows: ['abcc', 'abde', 'ffde'] },
]
const colors = [
  { name: 'Ink', value: '#242521' }, { name: 'Paper', value: '#ffffff' },
  { name: 'Sunshine', value: '#f1cf54' }, { name: 'Stone', value: '#a6a59a' },
  { name: 'Sand', value: '#dfd5b8' },
]
const art = ['mountains', 'dream', 'flower', 'plan', 'city', 'spark']
const stickerNames = { cat: 'Banana Cat', heart: 'Heart', sparkle: 'Sparkle', star: 'Star', flower: 'Flower' }
const key = 'pixelboard-studio-v1'
const initial = () => ({
  name: 'My vision board', layout: 'mosaic', border: '#242521', ratio: '16:9',
  tiles: art.map(a => ({ src: `/assets/image/${a}.svg`, uploaded: false })),
  overlays: [{ id: 'welcome-cat', type: 'sticker', kind: 'cat', x: .445, y: .385, size: .065 }],
})
function validState(s) {
  return s && layouts.some(l => l.id === s.layout) && ['16:9', '4:3', '1:1'].includes(s.ratio)
    && /^#[0-9a-f]{6}$/i.test(s.border) && Array.isArray(s.tiles) && s.tiles.length === 6 && Array.isArray(s.overlays)
}
let state = initial()
try {
  const saved = JSON.parse(localStorage.getItem(key))
  if (validState(saved)) state = saved
} catch { /* A fresh board is always available. */ }
const clone = value => structuredClone(value)
let tab = 'layout'
let selectedTile = null
let selectedOverlay = null
let undo = []
let redo = []
let textType = 'note'
let textDraft = ''
let saveMessage = 'Saved locally'
let toastTimer
let modalAction = null

$('#app').innerHTML = `
  ${landingMarkup}
  <div id="studio-page" hidden>
  <header class="site-header">
    <div class="header-inner">
      <a class="brand" href="#home" title="Back to start">${brandMark}<span>67 Vision</span></a>
      <span class="header-divider"></span>
      <span class="header-location"><span class="location-dot"></span> Studio</span>
      <div class="header-actions">
        <span class="save-status" id="save-status"><span class="status-dot"></span><span id="save-label">Saved locally</span></span>
        <button class="button button-dark export-button" id="export">${icon('download', 18)} <span>Export PNG</span></button>
      </div>
    </div>
  </header>
  <main class="page">
    <section class="intro">
      <div class="intro-copy">
        <div class="eyebrow"><span class="pixel-mark"><i></i><i></i><i></i><i></i></span> CREATIVE WORKSPACE</div>
        <h1>Vision board studio</h1>
        <p>Collect your ideas, arrange your vision, and make it yours.</p>
      </div>
      <div class="companion">
        <div class="companion-copy"><span class="companion-label">STUDIO COMPANION</span><strong>Banana Cat</strong><span>Here to help you create.</span></div>
        <img src="/assets/image/banana-cat.png" alt="Banana Cat pixel mascot" />
      </div>
    </section>
    <section class="studio" aria-label="Vision board editor">
      <aside class="sidebar">
        <div class="tabs" role="tablist" aria-label="Editor tools">
          ${[['layout','layout','Layout'],['stickers','sticker','Stickers'],['text','text','Text']].map(([id, glyph, label]) =>
            `<button type="button" role="tab" data-tab="${id}">${icon(glyph, 17)}<span>${label}</span></button>`).join('')}
        </div>
        <div id="sidebar-content"></div>
      </aside>
      <section class="workspace">
        <div class="workspace-header">
          <div class="workspace-title"><span class="title-icon">${icon('grid', 19)}</span><div><h2>Board canvas</h2><span class="board-name" id="board-name"></span></div></div>
          <div class="canvas-actions">
            <label class="ratio-control" title="Board aspect ratio"><span class="sr-only">Aspect ratio</span><select id="ratio"><option>16:9</option><option>4:3</option><option>1:1</option></select>${icon('chevron', 14)}</label>
            <span class="action-divider"></span>
            <button class="icon-button" id="undo" title="Undo (Ctrl+Z)" aria-label="Undo">${icon('undo', 18)}</button>
            <button class="icon-button" id="redo" title="Redo (Ctrl+Shift+Z)" aria-label="Redo">${icon('redo', 18)}</button>
          </div>
        </div>
        <div class="canvas-stage">
          <div class="board-wrap"><div class="board" id="board" aria-label="Vision board"></div></div>
        </div>
        <div class="canvas-footer">
          <div class="canvas-hint">${icon('cursor', 17)}<span id="hint">Select a tile to replace it. Drag stickers and text to move them.</span></div>
          <button class="text-button" id="reset">${icon('reset', 15)} Reset</button>
        </div>
        <div id="tile-tools" class="tile-tools" hidden></div>
      </section>
    </section>
    <footer class="page-footer"><span>67 VISION STUDIO</span><span>Made for your next big idea <b>✦</b></span></footer>
  </main>
  </div>
  <input type="file" id="upload" accept="image/png,image/jpeg,image/webp,image/gif" hidden />
  <dialog id="dialog"><form method="dialog" id="dialog-form"><h2 id="dialog-title"></h2><p id="dialog-description"></p><input id="dialog-input" maxlength="60" /><div class="dialog-actions"><button class="button button-light" value="cancel">Cancel</button><button class="button button-dark" id="dialog-confirm" value="confirm">Confirm</button></div></form></dialog>
  <div class="toast" id="toast" role="status" aria-live="polite"></div>
`

function showPage() {
  const studio = location.hash === '#studio'
  $('#landing-page').hidden = studio
  $('#studio-page').hidden = !studio
  document.body.classList.toggle('on-landing', !studio)
  window.scrollTo(0, 0)
}
initLanding()
window.addEventListener('hashchange', showPage)
showPage()

function toast(message) {
  $('#toast').textContent = message
  $('#toast').classList.add('visible')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => $('#toast').classList.remove('visible'), 2800)
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(state))
    saveMessage = 'Saved locally'
  } catch {
    saveMessage = 'Storage full'
    toast('Browser storage is full. Export your board to keep a copy.')
  }
  $('#save-label').textContent = saveMessage
  $('#save-status').classList.toggle('warning', saveMessage !== 'Saved locally')
}
function commit(change) {
  undo.push(clone(state))
  if (undo.length > 40) undo.shift()
  redo = []
  change()
  save()
  render()
}
function layoutStyle(layout) {
  return `grid-template-areas:${layout.rows.map(r => `"${[...r].join(' ')}"`).join(' ')};grid-template-columns:repeat(${layout.rows[0].length},minmax(0,1fr));grid-template-rows:repeat(${layout.rows.length},minmax(0,1fr))`
}
function renderSidebar() {
  document.querySelectorAll('[data-tab]').forEach(b => {
    b.classList.toggle('active', b.dataset.tab === tab)
    b.setAttribute('aria-selected', String(b.dataset.tab === tab))
  })
  let html = ''
  if (tab === 'layout') {
    html = `<div class="side-section"><h3>Choose a layout</h3><p class="section-description">Pick a starting arrangement.</p>
      <div class="layout-grid">${layouts.map(l => `<button class="layout-card ${state.layout === l.id ? 'chosen' : ''}" data-layout="${l.id}" aria-pressed="${state.layout === l.id}">
        <span class="layout-preview" style='${layoutStyle(l)}'>${[...'abcdef'].map((a, i) => `<i style="grid-area:${a};--shade:${i % 3}"></i>`).join('')}</span>
        <span class="layout-label">${l.name}</span>${state.layout === l.id ? `<span class="chosen-check">${icon('check', 11)}</span>` : ''}
      </button>`).join('')}</div></div>
      <div class="side-section color-section"><h3>Border color</h3><p class="section-description">Set the frame and tile spacing.</p>
      <div class="swatches">${colors.map(c => `<button class="swatch ${state.border.toLowerCase() === c.value ? 'selected' : ''}" data-color="${c.value}" title="${c.name}" aria-label="${c.name} border" aria-pressed="${state.border.toLowerCase() === c.value}" style="--swatch:${c.value}"><span></span></button>`).join('')}
      <label class="custom-swatch" title="Custom border color">${icon('plus', 15)}<input type="color" id="custom-color" value="${state.border}" aria-label="Custom border color" /></label></div></div>`
  } else if (tab === 'stickers') {
    html = `<div class="side-section"><h3>Sticker shelf</h3><p class="section-description">Add a pixel sticker to your board.</p>
      <div class="sticker-grid">${Object.entries(stickerNames).map(([id, name]) => `<button class="sticker-card" data-sticker="${id}"><span><img src="${stickerSource(id)}" alt="" /></span><small>${name}</small></button>`).join('')}</div></div>
      <div class="side-section color-section"><h3>Your images</h3><p class="section-description">Select a tile on the canvas to replace its image.</p></div>`
  } else {
    html = `<div class="side-section"><h3>Add a message</h3><p class="section-description">Leave a note or add a text label.</p>
      <div class="type-toggle"><button data-type="note" class="${textType === 'note' ? 'active' : ''}">${icon('note', 16)} Note</button><button data-type="text" class="${textType === 'text' ? 'active' : ''}">${icon('text', 16)} Text</button></div>
      <label class="field-label" for="new-text">Your text</label><textarea id="new-text" maxlength="160" rows="3" placeholder="Write your message…">${esc(textDraft)}</textarea>
      <button class="button button-dark full-button" id="add-text">${icon('plus', 17)} Add ${textType}</button></div>`
  }
  const obj = state.overlays.find(o => o.id === selectedOverlay)
  if (obj) {
    html += `<div class="side-section inspector"><div class="inspector-heading"><h3>Selected ${obj.type}</h3><button class="icon-button" id="delete-overlay" title="Remove element" aria-label="Remove element">${icon('trash', 16)}</button></div>
      ${obj.type !== 'sticker' ? `<label class="field-label" for="edit-text">Text</label><textarea id="edit-text" maxlength="160" rows="3">${esc(obj.text)}</textarea>
        <label class="field-label" for="text-color">Text color</label><input id="text-color" type="color" value="${esc(obj.color)}" />` : ''}
      <label class="field-label" for="overlay-size">Size</label><input id="overlay-size" type="range" min=".035" max=".22" step=".005" value="${obj.size}" />
      <p class="section-description">Drag on the canvas to move it.</p></div>`
  }
  $('#sidebar-content').innerHTML = html
}
function renderBoard() {
  const layout = layouts.find(l => l.id === state.layout)
  const board = $('#board')
  board.style.cssText = `${layoutStyle(layout)};--frame:${state.border};aspect-ratio:${state.ratio.replace(':', '/')}`
  $('.board-wrap').style.setProperty('--ratio-number', String(state.ratio.split(':').map(Number).reduce((a, b) => a / b)))
  board.innerHTML = state.tiles.map((tile, i) => `<button class="tile ${selectedTile === i ? 'tile-selected' : ''}" style="grid-area:${'abcdef'[i]}" data-tile="${i}" aria-label="Select tile ${i + 1}" aria-pressed="${selectedTile === i}">
    <img class="${tile.uploaded ? 'uploaded' : ''}" src="${esc(tile.src)}" alt="" draggable="false" /></button>`).join('') +
    state.overlays.map(o => `<button class="overlay ${o.type} ${selectedOverlay === o.id ? 'overlay-selected' : ''}" data-overlay="${esc(o.id)}" style="left:${o.x * 100}%;top:${o.y * 100}%;${o.type === 'sticker' ? `width:${o.size * 100}%` : `font-size:${o.size * 100}cqw;color:${esc(o.color)}`}" aria-label="${esc(o.type === 'sticker' ? stickerNames[o.kind] : o.text)}">
      ${o.type === 'sticker' ? `<img src="${stickerSource(o.kind)}" alt="" draggable="false" />` : `<span>${esc(o.text)}</span>`}</button>`).join('')
  $('#ratio').value = state.ratio
  $('#board-name').innerHTML = `<button id="rename" title="Rename board">${esc(state.name)} ${icon('pencil', 12)}</button>`
  $('#undo').disabled = !undo.length
  $('#redo').disabled = !redo.length
  const tools = $('#tile-tools')
  tools.hidden = selectedTile === null
  if (selectedTile !== null) {
    tools.innerHTML = `<span>Tile ${selectedTile + 1} selected</span><div><button class="button button-light" id="replace">${icon('image', 16)} Replace image</button>
      <button class="text-button" id="restore-tile">Restore art</button><button class="icon-button" id="clear-tile" aria-label="Deselect tile">${icon('close', 16)}</button></div>`
  }
}
function render() { renderSidebar(); renderBoard() }
function showDialog(title, description, inputValue, confirmText, action) {
  $('#dialog-title').textContent = title
  $('#dialog-description').textContent = description
  $('#dialog-input').hidden = inputValue === null
  $('#dialog-input').value = inputValue ?? ''
  $('#dialog-confirm').textContent = confirmText
  $('#dialog').returnValue = ''
  modalAction = action
  $('#dialog').showModal()
  if (inputValue !== null) { $('#dialog-input').focus(); $('#dialog-input').select() }
}
$('#dialog').addEventListener('close', () => {
  if ($('#dialog').returnValue === 'confirm' && modalAction) modalAction($('#dialog-input').value)
  modalAction = null
})
function historyMove(direction) {
  const from = direction === 'undo' ? undo : redo
  const to = direction === 'undo' ? redo : undo
  if (!from.length) return
  to.push(clone(state))
  state = from.pop()
  selectedTile = null
  selectedOverlay = null
  save()
  render()
}
document.addEventListener('click', e => {
  const b = e.target.closest('button')
  if (!b) return
  if (b.dataset.tab) { tab = b.dataset.tab; renderSidebar(); return }
  if (b.dataset.layout) { commit(() => { state.layout = b.dataset.layout; selectedTile = null }); return }
  if (b.dataset.color) { commit(() => { state.border = b.dataset.color }); return }
  if (b.dataset.type) { textDraft = $('#new-text')?.value || ''; textType = b.dataset.type; renderSidebar(); return }
  if (b.dataset.sticker) {
    const id = crypto.randomUUID()
    commit(() => {
      state.overlays.push({ id, type: 'sticker', kind: b.dataset.sticker, x: .5, y: .5, size: .10 })
      selectedOverlay = id; selectedTile = null
    })
    return
  }
  if (b.dataset.tile !== undefined) {
    selectedTile = Number(b.dataset.tile); selectedOverlay = null; render(); return
  }
  if (b.dataset.overlay) {
    selectedOverlay = b.dataset.overlay; selectedTile = null
    const o = state.overlays.find(v => v.id === selectedOverlay)
    if (o) tab = o.type === 'sticker' ? 'stickers' : 'text'
    render(); return
  }
  switch (b.id) {
    case 'undo': historyMove('undo'); break
    case 'redo': historyMove('redo'); break
    case 'rename':
      showDialog('Rename board', 'Give your vision board a name.', state.name, 'Save name', value => {
        if (value.trim()) commit(() => { state.name = value.trim().slice(0, 60) })
      }); break
    case 'reset':
      showDialog('Reset this board?', 'This replaces your current board with the starter design. You can undo this action.', null, 'Reset board', () => {
        commit(() => { state = initial(); selectedTile = null; selectedOverlay = null; tab = 'layout' })
      }); break
    case 'replace': $('#upload').click(); break
    case 'restore-tile':
      commit(() => { state.tiles[selectedTile] = { src: `/assets/image/${art[selectedTile]}.svg`, uploaded: false }; selectedTile = null }); break
    case 'clear-tile': selectedTile = null; renderBoard(); break
    case 'delete-overlay':
      commit(() => { state.overlays = state.overlays.filter(o => o.id !== selectedOverlay); selectedOverlay = null }); break
    case 'add-text': {
      const value = $('#new-text').value.trim()
      if (!value) { $('#new-text').focus(); toast('Write a message first.'); break }
      const id = crypto.randomUUID()
      commit(() => {
        state.overlays.push({ id, type: textType, text: value, color: '#242521', x: .5, y: .5, size: .045 })
        textDraft = ''
        selectedOverlay = id; selectedTile = null
      }); break
    }
    case 'export': exportBoard(); break
  }
})
document.addEventListener('input', e => {
  if (e.target.id === 'new-text') textDraft = e.target.value
})
document.addEventListener('change', e => {
  const el = e.target
  if (el.id === 'ratio') commit(() => { state.ratio = el.value })
  if (el.id === 'custom-color') commit(() => { state.border = el.value })
  const obj = state.overlays.find(o => o.id === selectedOverlay)
  if (!obj) return
  if (el.id === 'edit-text' && el.value.trim()) commit(() => { obj.text = el.value.trim() })
  if (el.id === 'text-color') commit(() => { obj.color = el.value })
  if (el.id === 'overlay-size') commit(() => { obj.size = Number(el.value) })
})
$('#upload').addEventListener('change', async e => {
  const file = e.target.files[0]
  const index = selectedTile
  e.target.value = ''
  if (!file || index === null) return
  if (!['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(file.type) || file.size > 20 * 1024 * 1024) {
    toast('Choose a PNG, JPEG, WebP or GIF under 20 MB.'); return
  }
  const url = URL.createObjectURL(file)
  try {
    const img = await loadImage(url)
    const canvas = document.createElement('canvas')
    const scale = Math.min(1, 1400 / Math.max(img.width, img.height))
    canvas.width = Math.max(1, Math.round(img.width * scale))
    canvas.height = Math.max(1, Math.round(img.height * scale))
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
    const src = canvas.toDataURL('image/webp', .82)
    commit(() => { state.tiles[index] = { src, uploaded: true }; selectedTile = null })
    toast('Tile image updated.')
  } catch { toast('That image could not be opened.') }
  finally { URL.revokeObjectURL(url) }
})
let drag = null
$('#board').addEventListener('pointerdown', e => {
  const el = e.target.closest('[data-overlay]')
  if (!el || e.button !== 0) return
  const obj = state.overlays.find(o => o.id === el.dataset.overlay)
  if (!obj) return
  drag = { id: obj.id, pointer: e.pointerId, startX: e.clientX, startY: e.clientY, x: obj.x, y: obj.y, before: clone(state), moved: false, el }
  el.setPointerCapture(e.pointerId)
})
$('#board').addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.pointer) return
  const rect = $('#board').getBoundingClientRect()
  const dx = e.clientX - drag.startX, dy = e.clientY - drag.startY
  if (Math.abs(dx) + Math.abs(dy) < 4 && !drag.moved) return
  drag.moved = true
  const obj = state.overlays.find(o => o.id === drag.id)
  const box = drag.el.getBoundingClientRect()
  const marginX = Math.min(.49, box.width / rect.width / 2)
  const marginY = Math.min(.49, box.height / rect.height / 2)
  obj.x = Math.max(marginX, Math.min(1 - marginX, drag.x + dx / rect.width))
  obj.y = Math.max(marginY, Math.min(1 - marginY, drag.y + dy / rect.height))
  drag.el.style.left = `${obj.x * 100}%`
  drag.el.style.top = `${obj.y * 100}%`
})
function endDrag(e) {
  if (!drag || e.pointerId !== drag.pointer) return
  const current = drag
  drag = null
  if (current.moved) {
    undo.push(current.before); if (undo.length > 40) undo.shift()
    redo = []
    selectedOverlay = current.id; selectedTile = null
    const obj = state.overlays.find(o => o.id === current.id)
    tab = obj?.type === 'sticker' ? 'stickers' : 'text'
    save(); render()
  }
}
$('#board').addEventListener('pointerup', endDrag)
$('#board').addEventListener('pointercancel', endDrag)
document.addEventListener('keydown', e => {
  if (location.hash !== '#studio') return
  if ($('#dialog').open || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
    e.preventDefault(); historyMove(e.shiftKey ? 'redo' : 'undo')
  } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
    e.preventDefault(); historyMove('redo')
  } else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedOverlay) {
    e.preventDefault(); commit(() => { state.overlays = state.overlays.filter(o => o.id !== selectedOverlay); selectedOverlay = null })
  } else if (selectedOverlay && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
    e.preventDefault()
    commit(() => {
      const obj = state.overlays.find(o => o.id === selectedOverlay)
      if (!obj) return
      const step = e.shiftKey ? .05 : .01
      if (e.key === 'ArrowLeft') obj.x = Math.max(.05, obj.x - step)
      if (e.key === 'ArrowRight') obj.x = Math.min(.95, obj.x + step)
      if (e.key === 'ArrowUp') obj.y = Math.max(.05, obj.y - step)
      if (e.key === 'ArrowDown') obj.y = Math.min(.95, obj.y + step)
    })
  } else if (e.key === 'Escape') { selectedOverlay = null; selectedTile = null; render() }
})

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = reject
    image.src = src
  })
}
function drawCover(ctx, img, x, y, w, h) {
  const scale = Math.max(w / img.width, h / img.height)
  const iw = img.width * scale, ih = img.height * scale
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip()
  ctx.drawImage(img, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih); ctx.restore()
}
function drawTextSpan(ctx, span, boardRect, scale) {
  const style = getComputedStyle(span)
  const node = span.firstChild
  if (!node || node.nodeType !== Node.TEXT_NODE) return
  const lines = []
  for (let i = 0; i < node.length; i++) {
    const range = document.createRange()
    range.setStart(node, i); range.setEnd(node, i + 1)
    const r = range.getBoundingClientRect()
    let line = lines[lines.length - 1]
    if (!line || Math.abs(line.top - r.top) > 2) {
      line = { top: r.top, left: r.left, text: '' }; lines.push(line)
    }
    line.text += node.textContent[i]
  }
  ctx.fillStyle = style.color
  ctx.font = `${style.fontWeight} ${parseFloat(style.fontSize) * scale}px ${style.fontFamily}`
  ctx.textBaseline = 'top'
  for (const line of lines) ctx.fillText(line.text, (line.left - boardRect.left) * scale, (line.top - boardRect.top) * scale)
}
async function exportBoard() {
  const button = $('#export')
  button.disabled = true
  try {
    const board = $('#board'), bounds = board.getBoundingClientRect()
    const scale = 2400 / bounds.width
    const canvas = document.createElement('canvas')
    canvas.width = 2400; canvas.height = Math.round(bounds.height * scale)
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = state.border; ctx.fillRect(0, 0, canvas.width, canvas.height)
    for (const tile of board.querySelectorAll('.tile')) {
      const r = tile.getBoundingClientRect(), img = await loadImage(tile.querySelector('img').src)
      const x = (r.left - bounds.left) * scale, y = (r.top - bounds.top) * scale, w = r.width * scale, h = r.height * scale
      if (tile.querySelector('img').classList.contains('uploaded')) drawCover(ctx, img, x, y, w, h)
      else { ctx.imageSmoothingEnabled = false; ctx.drawImage(img, x, y, w, h); ctx.imageSmoothingEnabled = true }
    }
    for (const el of board.querySelectorAll('.overlay')) {
      const r = el.getBoundingClientRect()
      const x = (r.left - bounds.left) * scale, y = (r.top - bounds.top) * scale, w = r.width * scale, h = r.height * scale
      if (el.classList.contains('sticker')) {
        const img = await loadImage(el.querySelector('img').src)
        ctx.imageSmoothingEnabled = false; ctx.drawImage(img, x, y, w, h); ctx.imageSmoothingEnabled = true
      } else {
        if (el.classList.contains('note')) { ctx.fillStyle = '#f4d66d'; ctx.fillRect(x, y, w, h) }
        drawTextSpan(ctx, el.querySelector('span'), bounds, scale)
      }
    }
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'))
    if (!blob) throw new Error('PNG export failed')
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = (state.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'vision-board') + '.png'
    a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000)
    toast('Your PNG is ready.')
  } catch { toast('Export failed. Please try again.') }
  finally { button.disabled = false }
}
render()

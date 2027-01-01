import { icon, brandText, stickerSource } from './icons.js'
import { slots, gridStyle, escapeHTML as esc } from './layouts.js'
import { paperColors, journalPaperStyle, journalSlotStyle, journalPhotoContent, journalDecor, paintPaper, paintJournalPhoto, paintJournalDecor } from './journal.js'

const stickers = { cat: 'Banana Cat', heart: 'Heart', sparkle: 'Sparkle', star: 'Star', flower: 'Flower' }
const fonts = {
  pixel: ['Pixel', '"67 Pixel", monospace'],
  serif: ['Serif', 'Georgia, serif'],
  sans: ['Sans serif', 'Arial, sans-serif'],
  mono: ['Monospace', '"Courier New", monospace'],
  script: ['Handwritten', 'cursive'],
}
const borders = ['#ffffff', '#d4d4d4', '#929292', '#343434', '#f2dfa0', '#efd2df']
const clamp = (n, min, max) => Math.max(min, Math.min(max, n))
const copy = value => structuredClone(value)
const loadImage = src => new Promise((resolve, reject) => {
  const img = new Image()
  img.onload = () => resolve(img)
  img.onerror = reject
  img.src = src
})
let nextId = 0
const uid = () => `layer-${++nextId}`
function cover(ctx, img, x, y, w, h) {
  const factor = Math.max(w / img.naturalWidth, h / img.naturalHeight)
  const iw = img.naturalWidth * factor, ih = img.naturalHeight * factor
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip()
  ctx.drawImage(img, x + (w-iw)/2, y + (h-ih)/2, iw, ih); ctx.restore()
}
function drawMessage(ctx, content, layer) {
  const span = content.querySelector('span'), style = getComputedStyle(span)
  const w = content.offsetWidth, h = content.offsetHeight
  if (layer.type === 'note') {
    ctx.fillStyle = '#f9e4ec'; ctx.fillRect(-w/2, -h/2, w, h)
  }
  ctx.fillStyle = style.color
  ctx.font = `${style.fontSize} ${style.fontFamily}`
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  const maxWidth = span.offsetWidth, lines = []
  for (const paragraph of layer.text.split('\n')) {
    let line = ''
    for (const word of paragraph.split(/\s+/)) {
      const next = line ? line + ' ' + word : word
      if (line && ctx.measureText(next).width > maxWidth) { lines.push(line); line = word }
      else line = next
    }
    lines.push(line)
  }
  const lineHeight = parseFloat(style.lineHeight) || parseFloat(style.fontSize)*1.15
  lines.forEach((line, i) => ctx.fillText(line, 0, (i-(lines.length-1)/2)*lineHeight, maxWidth))
}

export class CreationTable {
  constructor(root, layout, callbacks) {
    this.root = root; this.layout = layout; this.callbacks = callbacks
    this.state = { photos: {}, layers: [], border: layout.theme === 'journal' ? paperColors[layout.paper] : '#ffffff' }
    this.history = []; this.future = []; this.urls = new Set(); this.images = new Map()
    this.selected = null; this.pendingSlot = null; this.drag = null; this.destroyed = false
    const ratio = layout.ratio.split('/').map(Number).reduce((a,b) => a/b)
    root.innerHTML = `
      <header class="flow-header table-header">
        <div class="table-header-left"><button class="flow-back" data-action="back" aria-label="Back to layouts">${icon('undo', 18)} <span>Layouts</span></button>
          <span class="header-rule"></span><a class="flow-brand" href="#home" aria-label="67 Vision, start page">${brandText}</a></div>
        <div class="table-header-right"><span class="photo-count" id="photo-count"></span><button class="flow-button primary" data-action="save">${icon('download', 18)} Save</button></div>
      </header>
      <section class="table-workspace" aria-label="Creation table">
        <div class="table-board" style="--board-ratio:${ratio};aspect-ratio:${layout.ratio};${gridStyle(layout)};${layout.theme === 'journal' ? journalPaperStyle(layout) : ''}"></div>
      </section>
      <div class="table-bottom"><div class="table-dock" id="table-dock"></div>
        <p class="table-hint">Click a photo space to add an image. Select an element to move, resize, or rotate it.</p></div>
      <input type="file" class="photo-input" accept="image/png,image/jpeg,image/webp,image/gif" hidden />
      <dialog class="tool-dialog memo-dialog" aria-label="Table tools"></dialog>`
    this.board = root.querySelector('.table-board')
    this.board.classList.toggle('journal-board', layout.theme === 'journal')
    this.dialog = root.querySelector('.tool-dialog')
    this.dialog.addEventListener('click', e => {
      if (e.target !== this.dialog) return
      const r = this.dialog.getBoundingClientRect()
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) this.dialog.close()
    })
    this.file = root.querySelector('.photo-input')
    this.clickHandler = e => this.click(e)
    this.keyHandler = e => this.key(e)
    this.submitHandler = e => this.submit(e)
    this.downHandler = e => this.pointerDown(e)
    this.moveHandler = e => this.pointerMove(e)
    this.upHandler = e => this.pointerUp(e)
    root.addEventListener('click', this.clickHandler)
    root.addEventListener('submit', this.submitHandler)
    this.changeHandler = e => {
      if (e.target.matches('[data-custom-border]')) this.commit(() => { this.state.border = e.target.value })
    }
    root.addEventListener('change', this.changeHandler)
    this.file.addEventListener('change', () => this.upload())
    this.board.addEventListener('pointerdown', this.downHandler)
    this.board.addEventListener('pointermove', this.moveHandler)
    this.board.addEventListener('pointerup', this.upHandler)
    this.board.addEventListener('pointercancel', this.upHandler)
    window.addEventListener('keydown', this.keyHandler)
    this.render()
  }
  destroy() {
    this.destroyed = true
    if (this.dialog.open) this.dialog.close()
    window.removeEventListener('keydown', this.keyHandler)
    this.root.removeEventListener('click', this.clickHandler)
    this.root.removeEventListener('submit', this.submitHandler)
    this.root.removeEventListener('change', this.changeHandler)
    for (const url of this.urls) URL.revokeObjectURL(url)
    this.urls.clear(); this.images.clear(); this.root.innerHTML = ''
  }
  commit(change) {
    this.history.push(copy(this.state))
    if (this.history.length > 40) this.history.shift()
    this.future = []; change(); this.render()
  }
  historyMove(redo) {
    const from = redo ? this.future : this.history, to = redo ? this.history : this.future
    if (!from.length) return
    to.push(copy(this.state)); this.state = from.pop(); this.selected = null; this.render()
  }
  render() {
    const total = slots(this.layout).length, count = Object.keys(this.state.photos).length
    this.board.style.setProperty('--board-frame', this.state.border)
    const journal = this.layout.theme === 'journal'
    this.board.innerHTML = slots(this.layout).map((slot, i) => {
      const src = this.state.photos[slot]
      if (journal) {
        const spec = this.layout.collage[i]
        return `<button class="board-slot journal-slot" data-slot="${slot}" style="${journalSlotStyle(spec)};z-index:${i+1}" aria-label="${src ? 'Replace' : 'Add'} photo ${i+1}">
          ${journalPhotoContent(src, i, spec[5])}</button>`
      }
      return `<button class="board-slot" data-slot="${slot}" style="grid-area:${slot}" aria-label="${src ? 'Replace' : 'Add'} photo ${i+1}">
        ${src ? `<img src="${esc(src)}" alt="" draggable="false" />` : `<span class="slot-placeholder">${icon('plus', 22)}<small>Photo ${i+1}</small></span>`}
      </button>`
    }).join('') + (journal ? journalDecor(this.layout) : '') + this.state.layers.map(l => `
      <div class="board-layer ${l.type} ${l.id === this.selected ? 'selected' : ''}" data-layer="${l.id}" tabindex="0" role="button"
        style="left:${l.x*100}%;top:${l.y*100}%;--angle:${l.angle || 0}deg;${l.type === 'sticker' ? `width:${l.size*100}%` : `font-size:${l.size*100}cqw;color:${esc(l.color)};font-family:${esc(fonts[l.font || 'pixel'][1])}`}"
        aria-label="${esc(l.type === 'sticker' ? stickers[l.kind] : l.text)}">
        <div class="layer-content">
          ${l.type === 'sticker' ? `<img class="layer-art" style="transform:scaleX(${l.flipped ? -1 : 1})" src="${stickerSource(l.kind)}" alt="" draggable="false" />` : `<span class="layer-art" style="transform:scaleX(${l.flipped ? -1 : 1})">${esc(l.text)}</span>`}
          ${l.id === this.selected ? `
            <button class="layer-handle delete-handle" data-handle="delete" aria-label="Delete element">×</button>
            <button class="layer-handle resize-handle" data-handle="resize" aria-label="Resize element" title="Drag to resize"></button>
            <button class="layer-handle rotate-handle" data-handle="rotate" aria-label="Rotate element" title="Drag to rotate">${icon('rotate', 14)}</button>` : ''}
        </div>
      </div>`).join('')
    this.root.querySelector('#photo-count').textContent = `${count} / ${total} photos`
    const dock = this.root.querySelector('#table-dock')
    dock.innerHTML = `
      <button class="dock-button" data-action="stickers">${icon('sticker', 20)} <span>Stickers</span></button>
      <button class="dock-button" data-action="text">${icon('note', 20)} <span>Note / Text</span></button>
      <div class="border-colors" role="group" aria-label="Border color">
        ${borders.map(c => `<button class="color-dot ${c === this.state.border ? 'active' : ''}" data-border="${c}" style="--swatch:${c}" aria-label="Set border to ${c}" title="Border ${c}"></button>`).join('')}
        <label class="custom-color" title="Custom border color"><input type="color" data-custom-border value="${this.state.border}" aria-label="Custom border color" />+</label>
      </div>
      <span class="dock-divider"></span>
      <button class="dock-icon" data-action="undo" aria-label="Undo" title="Undo" ${this.history.length ? '' : 'disabled'}>${icon('undo', 19)}</button>
      <button class="dock-icon" data-action="redo" aria-label="Redo" title="Redo" ${this.future.length ? '' : 'disabled'}>${icon('redo', 19)}</button>
      ${this.selected ? `<span class="dock-divider"></span><button class="dock-button" data-action="edit">${icon('pencil', 17)} <span>Edit</span></button>
        <button class="dock-icon" data-action="flip" aria-label="Flip selected element" title="Flip horizontally">${icon('flip', 18)}</button>` : ''}`
  }
  async upload() {
    const file = this.file.files[0], slot = this.pendingSlot
    this.file.value = ''
    if (!file || !slot) return
    if (!['image/png','image/jpeg','image/webp','image/gif'].includes(file.type)) {
      this.callbacks.toast('Choose a PNG, JPEG, WebP or GIF photo.'); return
    }
    const url = URL.createObjectURL(file)
    try {
      const img = await loadImage(url)
      if (this.destroyed) { URL.revokeObjectURL(url); return }
      this.urls.add(url); this.images.set(url, img)
      this.commit(() => { this.state.photos[slot] = url; this.selected = null })
    } catch { URL.revokeObjectURL(url); this.callbacks.toast('That photo could not be opened.') }
  }
  openTool(kind) {
    const selected = this.state.layers.find(l => l.id === this.selected)
    let content = ''
    if (kind === 'stickers') {
      content = `<span class="flow-kicker">STICKER SHELF</span><h2>Add a sticker</h2>
        <div class="tool-stickers">${Object.entries(stickers).map(([id,name]) => `<button data-sticker="${id}"><img src="${stickerSource(id)}" alt="" /><span>${name}</span></button>`).join('')}</div>`
    } else if (kind === 'text' || kind === 'edit') {
      const layer = kind === 'edit' ? selected : null
      if (layer?.type === 'sticker') {
        content = `<span class="flow-kicker">STICKER</span><h2>Edit sticker</h2>
          <form data-form="layer"><label class="tool-label">Size <input name="size" type="range" min=".035" max=".22" step=".005" value="${layer.size}" /></label>
          <div class="memo-actions"><button class="flow-button light" type="button" data-action="close">Cancel</button><button class="flow-button primary">Apply</button></div></form>`
      } else {
        content = `<span class="flow-kicker">WORDS</span><h2>${layer ? 'Edit message' : 'Add a message'}</h2>
          <form data-form="layer">
            <label class="tool-label">Style <select name="type"><option value="note" ${layer?.type !== 'text' ? 'selected' : ''}>Sticky note</option><option value="text" ${layer?.type === 'text' ? 'selected' : ''}>Text</option></select></label>
            <label class="tool-label">Font <select name="font">${Object.entries(fonts).map(([id, [name]]) => `<option value="${id}" ${(layer?.font || 'pixel') === id ? 'selected' : ''}>${name}</option>`).join('')}</select></label>
            <label class="tool-label">Message <textarea name="text" maxlength="160" rows="3" required placeholder="Write a message…">${esc(layer?.text || '')}</textarea></label>
            <label class="tool-label">Text color <input name="color" type="color" value="${layer?.color || '#293b46'}" /></label>
            ${layer ? `<label class="tool-label">Size <input name="size" type="range" min=".025" max=".14" step=".005" value="${layer.size}" /></label>` : ''}
            <div class="memo-actions"><button class="flow-button light" type="button" data-action="close">Cancel</button><button class="flow-button primary">${layer ? 'Apply' : 'Add'}</button></div>
          </form>`
      }
    } else if (kind === 'incomplete') {
      const remaining = slots(this.layout).length - Object.keys(this.state.photos).length
      content = `<span class="flow-kicker">BEFORE PRINTING</span><h2>Empty frames</h2>
        <p>${remaining} ${remaining === 1 ? 'frame is' : 'frames are'} still empty. You can keep editing or save this version.</p>
        <div class="memo-actions"><button class="flow-button light" data-action="close">Keep editing</button><button class="flow-button primary" data-action="print">Save anyway</button></div>`
    }
    this.dialog.innerHTML = `<div class="memo-tape" aria-hidden="true"></div>${content}`
    this.dialog.showModal()
  }
  click(e) {
    const handle = e.target.closest('[data-handle]')?.dataset.handle
    if (handle === 'delete') { this.removeSelected(); return }
    if (handle) return
    const border = e.target.closest('[data-border]')?.dataset.border
    if (border) { this.commit(() => { this.state.border = border }); return }
    const slot = e.target.closest('[data-slot]')?.dataset.slot
    if (slot) { this.pendingSlot = slot; this.file.click(); return }
    const layer = e.target.closest('[data-layer]')?.dataset.layer
    if (layer) { this.select(layer); return }
    const sticker = e.target.closest('[data-sticker]')?.dataset.sticker
    if (sticker && stickers[sticker]) {
      this.dialog.close()
      this.commit(() => {
        const id = uid(); this.state.layers.push({ id, type: 'sticker', kind: sticker, x: .5, y: .5, size: .10 }); this.selected = id
      }); return
    }
    const action = e.target.closest('[data-action]')?.dataset.action
    if (!action) return
    if (action === 'back') this.callbacks.onBack()
    if (['stickers','text','edit'].includes(action)) this.openTool(action)
    if (action === 'close') this.dialog.close()
    if (action === 'undo' || action === 'redo') this.historyMove(action === 'redo')
    if (action === 'flip') {
      const layer = this.state.layers.find(l => l.id === this.selected)
      if (layer) this.commit(() => { layer.flipped = !layer.flipped })
    }
    if (action === 'save') {
      if (Object.keys(this.state.photos).length < slots(this.layout).length) this.openTool('incomplete')
      else this.print()
    }
    if (action === 'print') { this.dialog.close(); this.print() }
  }
  submit(e) {
    const form = e.target.closest('[data-form]')
    if (!form) return
    e.preventDefault()
    const data = new FormData(form)
    const layer = this.state.layers.find(l => l.id === this.selected)
    const editing = this.dialog.querySelector('h2')?.textContent.startsWith('Edit')
    const text = String(data.get('text') || '').trim()
    if (!editing && !text) return
    this.dialog.close()
    this.commit(() => {
      if (editing && layer) {
        if (data.has('size')) layer.size = Number(data.get('size'))
        if (data.has('text')) { layer.text = text || layer.text; layer.type = data.get('type'); layer.color = data.get('color'); layer.font = data.get('font') }
      } else {
        const id = uid()
        this.state.layers.push({ id, type: data.get('type'), text, color: data.get('color'), font: data.get('font'), x: .5, y: .5, size: .045 })
        this.selected = id
      }
    })
  }
  select(id) {
    if (this.selected === id) return
    this.selected = id
    this.render()
  }
  removeSelected() {
    this.commit(() => {
      this.state.layers = this.state.layers.filter(l => l.id !== this.selected)
      this.selected = null
    })
  }
  pointerDown(e) {
    const el = e.target.closest('[data-layer]')
    if (!el || e.button !== 0) return
    const handle = e.target.closest('[data-handle]')?.dataset.handle
    if (handle === 'delete') return
    const layer = this.state.layers.find(l => l.id === el.dataset.layer)
    if (!layer) return
    this.select(layer.id)
    const active = this.board.querySelector(`[data-layer="${layer.id}"]`)
    const r = this.board.getBoundingClientRect()
    const cx = r.left + layer.x*r.width, cy = r.top + layer.y*r.height
    this.drag = {
      el: active, layer, mode: handle || 'move', pointer: e.pointerId,
      x: e.clientX, y: e.clientY, cx, cy, ox: layer.x, oy: layer.y,
      size: layer.size, angle: layer.angle || 0,
      distance: Math.max(1, Math.hypot(e.clientX-cx, e.clientY-cy)),
      startAngle: Math.atan2(e.clientY-cy, e.clientX-cx),
      before: copy(this.state), moved: false,
    }
    this.board.setPointerCapture(e.pointerId)
    if (handle) e.preventDefault()
  }
  pointerMove(e) {
    const d = this.drag
    if (!d || d.pointer !== e.pointerId) return
    const dx = e.clientX-d.x, dy = e.clientY-d.y
    if (!d.moved && Math.abs(dx)+Math.abs(dy) < 4) return
    d.moved = true
    const r = this.board.getBoundingClientRect()
    if (d.mode === 'resize') {
      const distance = Math.hypot(e.clientX-d.cx, e.clientY-d.cy)
      d.layer.size = clamp(d.size*distance/d.distance, d.layer.type === 'sticker' ? .025 : .015, d.layer.type === 'sticker' ? .65 : .22)
      if (d.layer.type === 'sticker') d.el.style.width = `${d.layer.size*100}%`
      else d.el.style.fontSize = `${d.layer.size*100}cqw`
    } else if (d.mode === 'rotate') {
      const angle = Math.atan2(e.clientY-d.cy, e.clientX-d.cx)
      d.layer.angle = d.angle + (angle-d.startAngle)*180/Math.PI
      d.el.style.setProperty('--angle', `${d.layer.angle}deg`)
    } else {
      const mx = Math.min(.49, d.el.offsetWidth/r.width/2), my = Math.min(.49, d.el.offsetHeight/r.height/2)
      d.layer.x = clamp(d.ox + dx/r.width, mx, 1-mx)
      d.layer.y = clamp(d.oy + dy/r.height, my, 1-my)
      d.el.style.left = `${d.layer.x*100}%`; d.el.style.top = `${d.layer.y*100}%`
    }
  }
  pointerUp(e) {
    if (!this.drag || this.drag.pointer !== e.pointerId) return
    const d = this.drag; this.drag = null
    if (d.moved) {
      this.history.push(d.before); if (this.history.length > 40) this.history.shift()
      this.future = []; this.render()
    }
  }
  key(e) {
    if (this.root.hidden || this.dialog.open || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-layer]')) {
      e.preventDefault(); this.select(e.target.dataset.layer); return
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); this.historyMove(e.shiftKey) }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); this.historyMove(true) }
    if ((e.key === 'Delete' || e.key === 'Backspace') && this.selected) {
      e.preventDefault(); this.removeSelected()
    }
  }
  async print() {
    if (this.printing) return
    this.printing = true
    const save = this.root.querySelector('[data-action="save"]')
    save.disabled = true
    try {
      await document.fonts.ready
      const bounds = this.board.getBoundingClientRect(), scale = 2400 / bounds.width
      const canvas = document.createElement('canvas')
      canvas.width = 2400; canvas.height = Math.round(bounds.height*scale)
      const ctx = canvas.getContext('2d')
      ctx.fillStyle = this.state.border; ctx.fillRect(0, 0, canvas.width, canvas.height)
      if (this.layout.theme === 'journal') {
        await paintPaper(ctx, this.layout, canvas.width, canvas.height, loadImage)
        slots(this.layout).forEach((slot, i) => {
          paintJournalPhoto(ctx, this.layout.collage[i], i, canvas.width, canvas.height, this.images.get(this.state.photos[slot]), cover)
        })
        await paintJournalDecor(ctx, this.layout, canvas.width, canvas.height, loadImage)
      } else for (const el of this.board.querySelectorAll('.board-slot')) {
        const r = el.getBoundingClientRect(), x = (r.left-bounds.left)*scale, y = (r.top-bounds.top)*scale
        const w = r.width*scale, h = r.height*scale, img = this.images.get(this.state.photos[el.dataset.slot])
        ctx.fillStyle = '#fafafa'; ctx.fillRect(x,y,w,h)
        if (img) cover(ctx,img,x,y,w,h)
      }
      for (const el of this.board.querySelectorAll('.board-layer')) {
        const layer = this.state.layers.find(l => l.id === el.dataset.layer)
        const content = el.querySelector('.layer-content')
        ctx.save()
        ctx.translate(layer.x*canvas.width, layer.y*canvas.height)
        ctx.rotate((layer.angle || 0)*Math.PI/180)
        ctx.scale(scale*(layer.flipped ? -1 : 1), scale)
        if (layer.type === 'sticker') {
          const img = await loadImage(content.querySelector('img').src)
          const w = content.offsetWidth, h = content.offsetHeight
          ctx.drawImage(img,-w/2,-h/2,w,h)
        } else drawMessage(ctx, content, layer)
        ctx.restore()
      }
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'))
      if (!blob) throw new Error('PNG unavailable')
      await this.callbacks.onSave(blob)
    } catch { this.callbacks.toast('Could not export the board. Please try again.') }
    finally { this.printing = false; save.disabled = false }
  }
}

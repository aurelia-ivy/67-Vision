import { icon, brandText, stickerSource } from './icons.js'
import { slots, gridStyle, escapeHTML as esc } from './layouts.js'

const stickers = { cat: 'Banana Cat', heart: 'Heart', sparkle: 'Sparkle', star: 'Star', flower: 'Flower' }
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
function drawSpan(ctx, span, bounds, scale) {
  const node = span.firstChild
  if (!node || node.nodeType !== Node.TEXT_NODE) return
  const style = getComputedStyle(span), lines = []
  for (let i = 0; i < node.length; i++) {
    if (node.textContent[i] === '\n') continue
    const range = document.createRange()
    range.setStart(node, i); range.setEnd(node, i+1)
    const r = range.getBoundingClientRect()
    let line = lines.at(-1)
    if (!line || Math.abs(line.top-r.top) > 2) {
      line = { top: r.top, left: r.left, text: '' }; lines.push(line)
    }
    line.text += node.textContent[i]
  }
  ctx.fillStyle = style.color
  ctx.font = `${parseFloat(style.fontSize)*scale}px ${style.fontFamily}`
  ctx.textBaseline = 'top'
  for (const line of lines) ctx.fillText(line.text, (line.left-bounds.left)*scale, (line.top-bounds.top)*scale)
}

export class CreationTable {
  constructor(root, layout, callbacks) {
    this.root = root; this.layout = layout; this.callbacks = callbacks
    this.state = { photos: {}, layers: [], border: '#e5c76e' }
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
        <div class="table-board" style="--board-ratio:${ratio};aspect-ratio:${layout.ratio};${gridStyle(layout)}"></div>
      </section>
      <div class="table-bottom"><div class="table-dock" id="table-dock"></div>
        <p class="table-hint">Click a frame to add a photo. Drag stickers and notes to move them.</p></div>
      <input type="file" class="photo-input" accept="image/png,image/jpeg,image/webp,image/gif" hidden />
      <dialog class="tool-dialog memo-dialog" aria-label="Table tools"></dialog>`
    this.board = root.querySelector('.table-board')
    this.dialog = root.querySelector('.tool-dialog')
    this.file = root.querySelector('.photo-input')
    this.clickHandler = e => this.click(e)
    this.keyHandler = e => this.key(e)
    this.submitHandler = e => this.submit(e)
    this.downHandler = e => this.pointerDown(e)
    this.moveHandler = e => this.pointerMove(e)
    this.upHandler = e => this.pointerUp(e)
    root.addEventListener('click', this.clickHandler)
    root.addEventListener('submit', this.submitHandler)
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
    this.board.innerHTML = slots(this.layout).map((slot, i) => {
      const src = this.state.photos[slot]
      return `<button class="board-slot" data-slot="${slot}" style="grid-area:${slot}" aria-label="${src ? 'Replace' : 'Add'} photo ${i+1}">
        ${src ? `<img src="${esc(src)}" alt="" draggable="false" />` : `<span class="slot-placeholder">${icon('plus', 22)}<small>Photo ${i+1}</small></span>`}
      </button>`
    }).join('') + this.state.layers.map(l => `
      <button class="board-layer ${l.type} ${l.id === this.selected ? 'selected' : ''}" data-layer="${l.id}"
        style="left:${l.x*100}%;top:${l.y*100}%;${l.type === 'sticker' ? `width:${l.size*100}%` : `font-size:${l.size*100}cqw;color:${esc(l.color)}`}"
        aria-label="${esc(l.type === 'sticker' ? stickers[l.kind] : l.text)}">
        ${l.type === 'sticker' ? `<img src="${stickerSource(l.kind)}" alt="" draggable="false" />` : `<span>${esc(l.text)}</span>`}
      </button>`).join('')
    this.root.querySelector('#photo-count').textContent = `${count} / ${total} photos`
    const dock = this.root.querySelector('#table-dock')
    dock.innerHTML = `
      <button class="dock-button" data-action="stickers">${icon('sticker', 20)} <span>Stickers</span></button>
      <button class="dock-button" data-action="text">${icon('note', 20)} <span>Note / Text</span></button>
      <button class="dock-button" data-action="frame">${icon('layout', 20)} <span>Frame</span></button>
      <span class="dock-divider"></span>
      <button class="dock-icon" data-action="undo" aria-label="Undo" title="Undo" ${this.history.length ? '' : 'disabled'}>${icon('undo', 19)}</button>
      <button class="dock-icon" data-action="redo" aria-label="Redo" title="Redo" ${this.future.length ? '' : 'disabled'}>${icon('redo', 19)}</button>
      ${this.selected ? `<span class="dock-divider"></span><button class="dock-button" data-action="edit">${icon('pencil', 17)} <span>Edit</span></button>
        <button class="dock-icon" data-action="remove" aria-label="Remove selected element">${icon('trash', 18)}</button>` : ''}`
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
    } else if (kind === 'frame') {
      content = `<span class="flow-kicker">FRAME</span><h2>Border color</h2>
        <form data-form="frame"><label class="tool-label">Choose a color <input name="border" type="color" value="${this.state.border}" /></label>
        <div class="frame-swatches">${['#87b6cb','#ffffff','#293b46','#f0d474','#d8aec0'].map(c => `<button type="button" data-swatch="${c}" style="--swatch:${c}" aria-label="Use ${c} border"></button>`).join('')}</div>
        <div class="memo-actions"><button class="flow-button light" type="button" data-action="close">Cancel</button><button class="flow-button primary">Apply</button></div></form>`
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
    const swatch = e.target.closest('[data-swatch]')?.dataset.swatch
    if (swatch) { this.dialog.querySelector('[name="border"]').value = swatch; return }
    const action = e.target.closest('[data-action]')?.dataset.action
    if (!action) return
    if (action === 'back') this.callbacks.onBack()
    if (['stickers','text','frame','edit'].includes(action)) this.openTool(action)
    if (action === 'close') this.dialog.close()
    if (action === 'undo' || action === 'redo') this.historyMove(action === 'redo')
    if (action === 'remove') this.commit(() => { this.state.layers = this.state.layers.filter(l => l.id !== this.selected); this.selected = null })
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
    if (form.dataset.form === 'frame') {
      this.dialog.close(); this.commit(() => { this.state.border = data.get('border') }); return
    }
    const layer = this.state.layers.find(l => l.id === this.selected)
    const editing = this.dialog.querySelector('h2')?.textContent.startsWith('Edit')
    const text = String(data.get('text') || '').trim()
    if (!editing && !text) return
    this.dialog.close()
    this.commit(() => {
      if (editing && layer) {
        if (data.has('size')) layer.size = Number(data.get('size'))
        if (data.has('text')) { layer.text = text || layer.text; layer.type = data.get('type'); layer.color = data.get('color') }
      } else {
        const id = uid()
        this.state.layers.push({ id, type: data.get('type'), text, color: data.get('color'), x: .5, y: .5, size: .045 })
        this.selected = id
      }
    })
  }
  select(id) {
    this.selected = id
    this.board.querySelectorAll('[data-layer]').forEach(el => el.classList.toggle('selected', el.dataset.layer === id))
    const dock = this.root.querySelector('#table-dock')
    if (!dock.querySelector('[data-action="edit"]')) this.renderDockSelection()
  }
  renderDockSelection() {
    const dock = this.root.querySelector('#table-dock')
    dock.insertAdjacentHTML('beforeend', `<span class="dock-divider"></span><button class="dock-button" data-action="edit">${icon('pencil', 17)} <span>Edit</span></button>
      <button class="dock-icon" data-action="remove" aria-label="Remove selected element">${icon('trash', 18)}</button>`)
  }
  pointerDown(e) {
    const el = e.target.closest('[data-layer]')
    if (!el || e.button !== 0) return
    const layer = this.state.layers.find(l => l.id === el.dataset.layer)
    this.select(layer.id)
    this.drag = { el, layer, pointer: e.pointerId, x: e.clientX, y: e.clientY, ox: layer.x, oy: layer.y, before: copy(this.state), moved: false }
    el.setPointerCapture(e.pointerId)
  }
  pointerMove(e) {
    const d = this.drag
    if (!d || d.pointer !== e.pointerId) return
    const dx = e.clientX-d.x, dy = e.clientY-d.y
    if (!d.moved && Math.abs(dx)+Math.abs(dy) < 4) return
    d.moved = true
    const r = this.board.getBoundingClientRect(), el = d.el.getBoundingClientRect()
    const mx = Math.min(.49, el.width/r.width/2), my = Math.min(.49, el.height/r.height/2)
    d.layer.x = Math.max(mx, Math.min(1-mx, d.ox + dx/r.width))
    d.layer.y = Math.max(my, Math.min(1-my, d.oy + dy/r.height))
    d.el.style.left = `${d.layer.x*100}%`; d.el.style.top = `${d.layer.y*100}%`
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
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); this.historyMove(e.shiftKey) }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); this.historyMove(true) }
    if ((e.key === 'Delete' || e.key === 'Backspace') && this.selected) {
      e.preventDefault(); this.commit(() => { this.state.layers = this.state.layers.filter(l => l.id !== this.selected); this.selected = null })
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
      for (const el of this.board.querySelectorAll('.board-slot')) {
        const r = el.getBoundingClientRect(), x = (r.left-bounds.left)*scale, y = (r.top-bounds.top)*scale
        const w = r.width*scale, h = r.height*scale, img = this.images.get(this.state.photos[el.dataset.slot])
        ctx.fillStyle = '#fffdf6'; ctx.fillRect(x,y,w,h)
        if (img) cover(ctx,img,x,y,w,h)
      }
      for (const el of this.board.querySelectorAll('.board-layer')) {
        const r = el.getBoundingClientRect(), x = (r.left-bounds.left)*scale, y = (r.top-bounds.top)*scale
        const w = r.width*scale, h = r.height*scale
        if (el.classList.contains('sticker')) {
          const img = await loadImage(el.querySelector('img').src)
          ctx.drawImage(img,x,y,w,h)
        } else {
          if (el.classList.contains('note')) { ctx.fillStyle = '#f5df98'; ctx.fillRect(x,y,w,h) }
          drawSpan(ctx,el.querySelector('span'),bounds,scale)
        }
      }
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'))
      if (!blob) throw new Error('PNG unavailable')
      await this.callbacks.onSave(blob)
    } catch { this.callbacks.toast('Could not export the board. Please try again.') }
    finally { this.printing = false; save.disabled = false }
  }
}

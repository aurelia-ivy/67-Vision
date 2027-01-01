import { slots } from './layouts.js'
import { stickerSource, icon } from './icons.js'

export const paperColors = { linen: '#f8f3eb', paper: '#fffaf1', blush: '#f8e4e9', cork: '#c99970' }
const bowSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 24" shape-rendering="crispEdges"><path fill="#573e4b" d="M1 2h6v2h5v3h5V5h6v2h5V4h5V2h6v14h-6v-2h-5v-2h-4l5 11h-7l-3-8-4 8H8l7-11h-3v2H7v2H1z"/><path fill="#e9a8bd" d="M3 4h4v2h5v3h5v2h-5v2H7v2H3zM37 4h-4v2h-5v3h-5v2h5v2h5v2h4zM17 7h6v6h-6zM16 13h4l-5 8h-4zM21 13h3l4 8h-4z"/><path fill="#fce5eb" d="M4 5h3v3H4zM8 8h3v3H8zM30 6h3v3h-3zM34 10h3v3h-3zM18 8h3v3h-3z"/></svg>`
const bow = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(bowSvg)
const decorSource = type => type === 'bow' ? bow : stickerSource(type)

// A small repeatable grain tile keeps the on-screen paper and PNG consistent.
function grain(paper) {
  let seed = paper === 'cork' ? 47 : 13
  const random = () => { seed = (seed*16807)%2147483647; return seed/2147483647 }
  let dots = ''
  for (let i = 0; i < (paper === 'cork' ? 260 : 65); i++) {
    const x = Math.floor(random()*48), y = Math.floor(random()*48)
    const color = random() > .5 ? '#704c38' : '#ffffff'
    dots += `<rect x="${x}" y="${y}" width="${random() > .7 ? 2 : 1}" height="1" fill="${color}" opacity="${paper === 'cork' ? '.25' : '.12'}"/>`
  }
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48">${dots}</svg>`)
}
const textures = Object.fromEntries(Object.keys(paperColors).map(key => [key, grain(key)]))
export const journalPaperStyle = layout => `--journal-texture:url('${textures[layout.paper]}');--journal-paper:${paperColors[layout.paper]}`
export const journalSlotStyle = ([x,y,w,h,angle]) =>
  `left:${x*100}%;top:${y*100}%;width:${w*100}%;height:${h*100}%;--tile-angle:${angle}deg`
const decorStyle = d => `left:${d.x*100}%;top:${d.y*100}%;width:${d.w*100}%;--tile-angle:${d.angle}deg`
const tape = index => `<span class="journal-tape tape-${index}" aria-hidden="true"></span>`

export function journalDecor(layout) {
  return layout.decor.map(d => `<span class="scrap-decor ${d.type}" style="${decorStyle(d)}" aria-hidden="true">
    ${d.type === 'label' ? d.text : `<img src="${decorSource(d.type)}" alt="" />`}
  </span>`).join('')
}
export function journalPreview(layout) {
  const [w,h] = layout.ratio.split('/').map(Number)
  return `<span class="scrap-preview" style="aspect-ratio:${w}/${h};--preview-ratio:${w/h};${journalPaperStyle(layout)}" aria-hidden="true">
    ${slots(layout).map((_, i) => `<span class="scrap-tile" style="${journalSlotStyle(layout.collage[i])}">
      <span class="scrap-thumb-image"></span>${tape(layout.collage[i][5])}</span>`).join('')}
    ${journalDecor(layout)}
  </span>`
}
export function journalPhotoContent(src, i, tapeIndex) {
  return `<span class="journal-photo">${src ? `<img src="${src}" alt="" draggable="false" />` :
    `<span class="slot-placeholder">${icon('plus', 22)}<small>Photo ${i+1}</small></span>`}</span>
    <span class="journal-caption">NO. ${String(i+1).padStart(2,'0')}</span>${tape(tapeIndex)}`
}

function transform(ctx, x, y, angle, fn) {
  ctx.save(); ctx.translate(x,y); ctx.rotate(angle*Math.PI/180); fn(); ctx.restore()
}
export function paintPaper(ctx, layout, width, height, loadImage) {
  return loadImage(textures[layout.paper]).then(img => {
    ctx.fillStyle = ctx.createPattern(img, 'repeat'); ctx.fillRect(0,0,width,height)
  })
}
export function paintJournalPhoto(ctx, spec, index, width, height, img, cover) {
  const [x,y,w,h,angle,tapeIndex] = spec
  const tw = w*width, th = h*height
  transform(ctx,x*width,y*height,angle, () => {
    ctx.fillStyle = '#76634b44'; ctx.fillRect(-tw/2+2,-th/2+3,tw,th)
    ctx.fillStyle = '#fffdf8'; ctx.fillRect(-tw/2,-th/2,tw,th)
    const px = tw*.04, py = th*.04, pw = tw*.92, ph = th*.81
    ctx.fillStyle = '#eee9e7'; ctx.fillRect(-tw/2+px,-th/2+py,pw,ph)
    if (img) cover(ctx,img,-tw/2+px,-th/2+py,pw,ph)
    ctx.fillStyle = '#62545a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    ctx.font = `${Math.max(7,width*.012)}px monospace`
    ctx.fillText(`NO. ${String(index+1).padStart(2,'0')}`,0,th*.42)
    const color = tapeIndex ? '#e9b8cc' : '#c2d6ba'
    ctx.fillStyle = color; ctx.fillRect(-tw*.21,-th*.54,tw*.42,th*.09)
    ctx.fillStyle = '#ffffff66'
    for (let x = -tw*.21; x < tw*.21; x += tw*.07) ctx.fillRect(x,-th*.54,tw*.03,th*.09)
  })
}
export async function paintJournalDecor(ctx, layout, width, height, loadImage) {
  for (const d of layout.decor) {
    const w = d.w*width
    const image = d.type === 'label' ? null : await loadImage(decorSource(d.type))
    transform(ctx,d.x*width,d.y*height,d.angle, () => {
      if (image) {
        const h = d.type === 'bow' ? w*2/3 : w
        ctx.drawImage(image,-w/2,-h/2,w,h)
      }
      else {
        const h = width*.045
        ctx.fillStyle = '#f8e3eb'; ctx.fillRect(-w/2,-h/2,w,h)
        ctx.fillStyle = '#624b59'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
        ctx.font = `${width*.016}px monospace`; ctx.fillText(d.text,0,0,w*.94)
      }
    })
  }
}

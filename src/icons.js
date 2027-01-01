const paths = {
  layout: '<rect x="3" y="3" width="8" height="8" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="11" width="7" height="10" rx="1"/><rect x="3" y="14" width="8" height="7" rx="1"/>',
  grid: '<rect x="3" y="3" width="8" height="8" rx="1"/><rect x="14" y="3" width="7" height="8" rx="1"/><rect x="3" y="14" width="8" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  sticker: '<path d="M20 12V6a3 3 0 0 0-3-3H7a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h6z"/><path d="M13 21v-6a3 3 0 0 1 3-3h4"/><path d="M8 9h.01M15 8h.01"/>',
  text: '<path d="M4 6V4h16v2M12 4v16M8 20h8"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5"/><path d="M4 16v4h16v-4"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
  redo: '<path d="m15 14 5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  cursor: '<path d="m5 3 14 10-7 1-3 7z"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 16-6-6L4 21"/>',
  plus: '<path d="M12 4v16M4 12h16"/>',
  pencil: '<path d="m4 20 4-1 12-12-3-3L5 16zM14 7l3 3"/>',
  trash: '<path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/>',
  reset: '<path d="M3 11a9 9 0 1 1 3 7M3 4v7h7"/>',
  note: '<path d="M20 14V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h9zM14 21v-7h6"/>',
  move: '<path d="M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3m14-6 3 3-3 3"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  flip: '<path d="M12 3v3m0 3v3m0 3v3m0 3v1M9 6 3 18h6zM15 6l6 12h-6z"/>',
  rotate: '<path d="M4 11a8 8 0 1 1 3 7M4 4v7h7"/>',
}
export function icon(name, size = 18) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || ''}</svg>`
}
export const brandMark = `<svg viewBox="0 0 36 36" width="36" height="36" aria-hidden="true"><path fill="#20211e" d="M0 0h36v36H0z"/><path fill="#f4d35e" d="M7 7h9v9H7zM20 7h9v9h-9zM7 20h9v9H7z"/><path fill="#fff" d="M20 20h9v9h-9z"/></svg>`

const svg = body => `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 32 32" shape-rendering="crispEdges">${body}</svg>`
const p = (d, fill) => `<path d="${d}" fill="${fill}"/>`
export const stickerArt = {
  heart: svg(p('M2 8h3V5h8v3h3v3h3V8h3V5h6v3h3v10h-3v3h-3v3h-3v3h-3v3h-4v-3h-3v-3H9v-3H6v-3H3z','#292a24') + p('M5 9h3V8h4v3h3v3h3v-3h3V8h5v3h2v6h-3v3h-3v3h-3v3h-4v-3h-3v-3H9v-3H6z','#f0c84f') + p('M8 10h4v3H8z','#fff2b6')),
  sparkle: svg(p('M13 1h6v7h3v3h3v3h6v5h-6v3h-3v3h-3v6h-6v-6h-3v-3H7v-3H1v-5h6v-3h3V8h3z','#292a24') + p('M15 4h2v7h3v3h3v2h5v2h-5v2h-3v3h-3v5h-2v-5h-3v-3H9v-2H4v-2h5v-2h3v-3h3z','#f2ce55')),
  star: svg(p('M13 1h6v5h3v5h8v6h-5v4h-3v4h2v6h-6v-3h-4v3H8v-6h2v-4H7v-4H2v-6h8V6h3z','#292a24') + p('M15 4h2v5h3v5h7v2h-5v4h-3v4h2v3h-3v-3h-4v3h-3v-3h2v-4h-3v-4H5v-2h7V9h3z','#f4d363')),
  flower: svg(p('M12 1h8v4h4v4h5v5h3v7h-5v4h-5v5H11v-5H6v-4H1v-8h5V8h6z','#292a24') + p('M13 4h6v5h4v3h5v7h-5v4h-4v4h-6v-4H8v-4H4v-5h5V9h4z','#f8f3df') + p('M12 12h9v9h-9z','#e9bd3e')),
}
export const stickerSource = key => key === 'cat' ? '/assets/image/banana-cat.png' : 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(stickerArt[key])
export const brandText = `<span class="flow-brand-text" aria-hidden="true"><span class="brand-outline">67 Vision</span>67 Vision</span>`

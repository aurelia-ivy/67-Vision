export const layouts = [
  { id: 'mosaic', name: 'Mosaic', rows: ['aabc', 'deef'], ratio: '16/9', description: 'An editorial mix' },
  { id: 'grid', name: 'Classic Grid', rows: ['abc', 'def'], ratio: '3/2', description: 'Six equal spaces' },
  { id: 'gallery', name: 'Gallery', rows: ['aabb', 'cdef', 'gghh'], ratio: '16/9', description: 'Wide and small frames' },
  { id: 'spotlight', name: 'Spotlight', rows: ['aaab', 'aaac', 'defg'], ratio: '4/3', description: 'One main photo' },
  { id: 'contact', name: 'Contact Sheet', rows: ['abc', 'def', 'ghi'], ratio: '3/2', description: 'A balanced grid' },
  { id: 'collection', name: 'Collection', rows: ['abc', 'def', 'ghi', 'jkl'], ratio: '4/3', description: 'A larger collection' },
]
export const slots = layout => [...new Set(layout.rows.join(''))]
export const gridStyle = layout => `grid-template-areas:${layout.rows.map(row => `'${[...row].join(' ')}'`).join(' ')};grid-template-columns:repeat(${layout.rows[0].length},minmax(0,1fr));grid-template-rows:repeat(${layout.rows.length},minmax(0,1fr))`
export const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

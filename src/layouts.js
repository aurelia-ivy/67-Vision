const landscapeLayouts = [
  { id: 'mosaic', name: 'Mosaic', rows: ['aabc', 'deef'], ratio: '16/9', description: 'An editorial mix' },
  { id: 'grid', name: 'Classic Grid', rows: ['abc', 'def'], ratio: '3/2', description: 'Six equal spaces' },
  { id: 'gallery', name: 'Gallery', rows: ['aabb', 'cdef', 'gghh'], ratio: '16/9', description: 'Wide and small frames' },
  { id: 'spotlight', name: 'Spotlight', rows: ['aaab', 'aaac', 'defg'], ratio: '4/3', description: 'One main photo' },
  { id: 'contact', name: 'Contact Sheet', rows: ['abc', 'def', 'ghi'], ratio: '3/2', description: 'A balanced grid' },
  { id: 'collection', name: 'Collection', rows: ['abc', 'def', 'ghi', 'jkl'], ratio: '4/3', description: 'A larger collection' },
]
const phoneLayouts = [
  { id: 'phone-stack', name: 'Portrait Stack', rows: ['ab', 'ac', 'de', 'df'], ratio: '9/16' },
  { id: 'phone-grid', name: 'Phone Grid', rows: ['ab', 'cd', 'ef'], ratio: '9/16' },
  { id: 'phone-focus', name: 'Portrait Focus', rows: ['aaa', 'bbb', 'cde', 'fgh'], ratio: '9/16' },
  { id: 'phone-ribbon', name: 'Ribbon', rows: ['aa', 'bc', 'dd', 'ef', 'gg'], ratio: '9/16' },
  { id: 'phone-pairs', name: 'Photo Pairs', rows: ['ab', 'cd', 'ef', 'gh'], ratio: '9/16' },
  { id: 'phone-mix', name: 'Pocket Mosaic', rows: ['aab', 'ccd', 'eef', 'ggh'], ratio: '9/16' },
]
const journalLayouts = [
  { id: 'journal-cover', name: 'Cover Story', rows: ['aabc', 'aade', 'ffde'], ratio: '3/2', theme: 'journal' },
  { id: 'journal-spread', name: 'Editorial Spread', rows: ['aabb', 'ccde', 'ffde'], ratio: '16/9', theme: 'journal' },
  { id: 'journal-diary', name: 'Daily Diary', rows: ['ab', 'ac', 'de', 'df'], ratio: '3/4', theme: 'journal' },
  { id: 'journal-prints', name: 'Print Collection', rows: ['abc', 'def', 'ghi'], ratio: '3/2', theme: 'journal' },
  { id: 'journal-notes', name: 'Photo Notes', rows: ['aaab', 'ccdb', 'efdg'], ratio: '4/3', theme: 'journal' },
  { id: 'journal-album', name: 'Mini Album', rows: ['aabb', 'ccdd', 'efgh'], ratio: '3/2', theme: 'journal' },
]
export const layoutGroups = [
  { name: 'Landscape', layouts: landscapeLayouts },
  { name: 'Phone', layouts: phoneLayouts },
  { name: 'Journal', layouts: journalLayouts },
]
export const layouts = layoutGroups.flatMap(group => group.layouts)
export const slots = layout => [...new Set(layout.rows.join(''))]
export const gridStyle = layout => `grid-template-areas:${layout.rows.map(row => `'${[...row].join(' ')}'`).join(' ')};grid-template-columns:repeat(${layout.rows[0].length},minmax(0,1fr));grid-template-rows:repeat(${layout.rows.length},minmax(0,1fr))`
export const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

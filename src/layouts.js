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
  {
    id: 'journal-cover', name: 'Dream Board', ratio: '3/4', paper: 'linen',
    collage: [[.26,.18,.39,.27,-5,0],[.73,.18,.38,.26,4,1],[.26,.49,.39,.26,3,1],
      [.73,.49,.38,.27,-4,0],[.26,.81,.39,.26,-4,0],[.73,.81,.38,.26,5,1]],
    decor: [{ type: 'label', x: .5, y: .34, w: .34, text: 'DREAM BOARD', angle: -3 },
      { type: 'bow', x: .48, y: .66, w: .12, angle: 15 }],
  },
  {
    id: 'journal-spread', name: 'Editorial Spread', ratio: '16/9', paper: 'paper',
    collage: [[.18,.26,.28,.42,-3,1],[.5,.26,.28,.42,3,0],[.82,.26,.28,.42,-3,1],
      [.18,.73,.28,.42,3,0],[.5,.73,.28,.42,-3,1],[.82,.73,.28,.42,3,0]],
    decor: [{ type: 'label', x: .5, y: .5, w: .25, text: 'VISION / 01', angle: 0 },
      { type: 'star', x: .96, y: .5, w: .07, angle: 12 }],
  },
  {
    id: 'journal-diary', name: 'Pink Diary', ratio: '3/4', paper: 'blush',
    collage: [[.29,.19,.45,.28,-5,1],[.75,.2,.32,.24,6,0],[.25,.5,.36,.27,4,0],
      [.72,.5,.43,.29,-4,1],[.27,.81,.41,.27,-4,1],[.74,.81,.39,.27,4,0]],
    decor: [{ type: 'bow', x: .5, y: .35, w: .15, angle: -12 },
      { type: 'label', x: .5, y: .66, w: .32, text: 'DAILY NOTES', angle: 3 }],
  },
  {
    id: 'journal-prints', name: 'Cork Keepsakes', ratio: '3/2', paper: 'cork',
    collage: [[.25,.29,.4,.5,-5,0],[.64,.23,.27,.36,5,1],[.85,.28,.23,.4,-4,0],
      [.55,.69,.28,.4,-5,1],[.82,.74,.28,.4,4,0],[.23,.79,.36,.32,3,1]],
    decor: [{ type: 'label', x: .34, y: .55, w: .25, text: 'KEEPSAKES', angle: -5 },
      { type: 'star', x: .96, y: .53, w: .07, angle: 15 }],
  },
  {
    id: 'journal-notes', name: 'Photo Notes', ratio: '4/3', paper: 'paper',
    collage: [[.26,.33,.42,.58,-4,1],[.63,.22,.26,.35,4,0],[.84,.28,.23,.38,-4,1],
      [.58,.7,.29,.4,-5,1],[.82,.73,.29,.41,4,0],[.26,.81,.39,.32,3,0]],
    decor: [{ type: 'label', x: .48, y: .48, w: .22, text: 'PHOTO NOTES', angle: -7 },
      { type: 'flower', x: .95, y: .51, w: .08, angle: 10 }],
  },
  {
    id: 'journal-album', name: 'Film Album', ratio: '3/2', paper: 'blush',
    collage: [[.16,.31,.25,.48,-3,0],[.43,.28,.25,.46,4,1],[.7,.3,.25,.48,-4,0],
      [.84,.76,.26,.39,4,1],[.55,.76,.26,.39,-3,0],[.22,.76,.37,.39,3,1]],
    decor: [{ type: 'label', x: .9, y: .19, w: .16, text: 'VOL. 01', angle: 5 },
      { type: 'bow', x: .42, y: .53, w: .11, angle: -10 }],
  },
].map(layout => ({
  ...layout, theme: 'journal',
  // Slot IDs remain stable across the picker, editor, and export.
  rows: ['abc', 'def'],
}))
export const layoutGroups = [
  { name: 'Landscape', layouts: landscapeLayouts },
  { name: 'Phone', layouts: phoneLayouts },
  { name: 'Journal', layouts: journalLayouts },
]
export const layouts = layoutGroups.flatMap(group => group.layouts)
export const slots = layout => [...new Set(layout.rows.join(''))]
export const gridStyle = layout => `grid-template-areas:${layout.rows.map(row => `'${[...row].join(' ')}'`).join(' ')};grid-template-columns:repeat(${layout.rows[0].length},minmax(0,1fr));grid-template-rows:repeat(${layout.rows.length},minmax(0,1fr))`
export const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

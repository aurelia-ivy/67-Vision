import { writeFile } from 'node:fs/promises'

const dir = 'assets/image'
const wrap = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" shape-rendering="crispEdges">${body}</svg>`
const rect = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`
const path = (d, c) => `<path d="${d}" fill="${c}"/>`
const star = (x, y, s, c) => path(`M${x+s} ${y}h${s}v${s}h${s}v${s}h${s}v${s}h-${s}v${s}h-${s}v${s}h-${s}v-${s}h-${s}v-${s}h-${s}v-${s}h${s}z`, c)
const glyphs = {
  D: ['11110','10001','10001','10001','10001','10001','11110'],
  R: ['11110','10001','10001','11110','10100','10010','10001'],
  E: ['11111','10000','10000','11110','10000','10000','11111'],
  A: ['01110','10001','10001','11111','10001','10001','10001'],
  M: ['10001','11011','10101','10101','10001','10001','10001'],
  B: ['11110','10001','10001','11110','10001','10001','11110'],
  I: ['11111','00100','00100','00100','00100','00100','11111'],
  G: ['01111','10000','10000','10111','10001','10001','01110'],
  T: ['11111','00100','00100','00100','00100','00100','00100'],
  H: ['10001','10001','10001','11111','10001','10001','10001'],
  P: ['11110','10001','10001','11110','10000','10000','10000'],
  L: ['10000','10000','10000','10000','10000','10000','11111'],
  N: ['10001','11001','10101','10011','10001','10001','10001'],
  '.': ['0','0','0','0','0','1','1'],
}
function pixelText(str, x, y, size, color) {
  let out = ''
  for (const letter of str) {
    const rows = glyphs[letter]
    if (!rows) { x += size * 3; continue }
    rows.forEach((row, j) => [...row].forEach((v, i) => {
      if (v === '1') out += rect(x + i * size, y + j * size, size, size, color)
    }))
    x += (rows[0].length + 1) * size
  }
  return out
}
const save = (name, svg) => writeFile(`${dir}/${name}.svg`, svg)

let mountains = rect(0, 0, 480, 280, '#d9d7c8')
mountains += rect(0, 0, 480, 50, '#e4e1d2') + rect(0, 50, 480, 35, '#e0ddcc')
// Stepped sun and distant horizontal clouds.
mountains += path('M302 28h34v6h12v10h8v28h-8v10h-12v6h-34v-6h-12v-10h-8V44h8V34h12z', '#f5ce55')
mountains += rect(28, 48, 82, 4, '#f4f0df') + rect(56, 44, 48, 4, '#f4f0df') + rect(181, 72, 55, 3, '#eeead9')
mountains += path('M0 166h14v-12h16v-12h16v-14h18v-12h14v-12h14V92h12v-9h12v9h12v12h12v12h12v12h12v12h16v10h16v-10h14v-12h16v-14h14v-12h14V91h12V80h12v11h12v12h12v12h12v12h16v10h18v-10h16v-12h14v-13h14V91h12v-9h12v9h12v12h14v12h14v12h14v12h18v12h18v15h20v114H0z', '#a5a295')
mountains += path('M0 192h18v-12h18v-12h18v-12h14v-12h14v-12h12v-12h12v-9h12v9h12v12h12v12h12v12h12v12h14v12h18v12h16v-12h16v-12h16v-12h16v-12h14v-12h14v-12h14v-12h12v-9h12v9h12v12h12v12h12v12h14v12h18v12h16v12h18v-12h16v-12h14v-12h16v-12h14v-12h14v-12h12v-9h12v9h12v12h12v12h14v12h16v12h14v12h18v12h16v12h14v12H0z', '#75766c')
mountains += path('M0 220h16v-8h18v-10h18v-12h16v-10h14v-12h14v-10h12v-8h12v8h12v10h14v10h14v12h14v10h14v12h18v10h16v10h18v-10h18v-10h18v-12h18v-10h16v-12h14v-10h14v-8h12v8h12v10h14v12h14v10h16v12h18v10h18v10h18v-10h18v-10h18v-12h16v-10h16v-12h16v-10h14v-8h12v8h12v10h14v12h16v10h16v12h18v10h16v10h18v10H0z', '#474b43')
mountains += path('M0 248h26v-8h24v-8h24v-8h26v-8h26v-8h24v8h24v8h24v8h24v8h24v8h26v-8h24v-8h24v-8h24v-8h24v-8h24v8h24v8h24v8h24v8h24v8h26v-8h24v-8h24v-8h24v-8h24v-8h24v8h24v8h24v8h24v8h24v8h24v24H0z', '#252b27')
for (let i = 0; i < 52; i++) {
  const x = (i * 73 + 19) % 472, y = 256 + (i * 17 % 21)
  mountains += rect(x, y, 3 + i % 4, 2, '#55584c')
}
await save('mountains', wrap(480, 280, mountains))

let dream = rect(0, 0, 240, 240, '#20221f')
dream += rect(14, 14, 212, 2, '#55564d') + rect(14, 224, 212, 2, '#55564d')
dream += pixelText('DREAM', 19, 51, 6, '#f3e9ca') + pixelText('BIG.', 19, 108, 8, '#f3ce59')
dream += star(178, 135, 7, '#f3ce59') + rect(19, 197, 46, 3, '#f3ce59') + rect(70, 197, 14, 3, '#77776a')
await save('dream', wrap(240, 240, dream))

let flower = rect(0, 0, 240, 240, '#e3dfd0')
flower += rect(113, 134, 10, 84, '#55594b') + path('M113 191h-15v-8H82v-10H66v-10h18v4h15v8h14z', '#777c62')
flower += path('M123 175h14v-8h16v-10h17v-9h-19v4h-15v8h-13z', '#777c62')
const petal = '#f8f5e8'
flower += rect(101, 30, 32, 32, petal) + rect(94, 42, 46, 30, petal)
flower += rect(68, 55, 31, 39, petal) + rect(56, 68, 39, 27, petal)
flower += rect(140, 55, 31, 39, petal) + rect(151, 68, 31, 27, petal)
flower += rect(65, 104, 39, 32, petal) + rect(78, 126, 30, 19, petal)
flower += rect(133, 104, 39, 32, petal) + rect(131, 126, 30, 19, petal)
flower += rect(104, 122, 30, 29, petal) + rect(94, 76, 46, 49, '#34382c')
flower += rect(100, 82, 34, 37, '#edc44b') + rect(106, 88, 22, 24, '#f5d46a')
await save('flower', wrap(240, 240, flower))

let plan = rect(0, 0, 240, 240, '#f2d774')
plan += rect(14, 15, 212, 2, '#c6a94d') + pixelText('THE', 18, 32, 4, '#333329') + pixelText('PLAN', 18, 67, 4, '#333329')
for (let i = 0; i < 3; i++) {
  const y = 114 + i * 32
  plan += rect(19, y, 13, 13, '#494532') + rect(21, y + 2, 9, 9, '#f2d774')
  if (i === 0) plan += path(`M21 ${y+6}h3v3h3v-3h3v-3h-3v3h-3v-2h-3z`, '#494532')
  plan += `<text x="42" y="${y+12}" font-family="monospace" font-weight="bold" font-size="15" fill="#494532">${['Create','Explore','Grow'][i]}</text>`
}
await save('plan', wrap(240, 240, plan))

let city = rect(0, 0, 480, 280, '#d9d8cd')
city += rect(0, 0, 480, 65, '#e5e3d7') + rect(338, 24, 38, 38, '#e8c454')
city += rect(34, 40, 85, 4, '#f3efdf') + rect(70, 35, 44, 5, '#f3efdf')
for (let i = 0; i < 17; i++) {
  const x = i * 30, h = 42 + ((i * 47 + 31) % 73)
  city += rect(x, 192 - h, 26, h + 88, '#a3a395')
  city += rect(x + 5, 186 - h, 15, 6, '#a3a395')
}
for (let i = 0; i < 12; i++) {
  const x = i * 43 - 5, h = 66 + ((i * 37 + 19) % 92), y = 280 - h
  city += rect(x, y, 38, h, i % 2 ? '#43473d' : '#585b4d')
  city += rect(x + 5, y - 7, 27, 7, i % 2 ? '#43473d' : '#585b4d')
  for (let j = 0; j < Math.floor(h / 14) - 1; j++) for (let k = 0; k < 3; k++) {
    if ((i * 7 + j * 3 + k) % 5 !== 0) city += rect(x + 5 + k * 10, y + 9 + j * 14, 5, 7, (j + k) % 3 ? '#a6a38a' : '#e7c65f')
  }
}
city += rect(0, 269, 480, 11, '#30352c')
await save('city', wrap(480, 280, city))

let check = rect(0, 0, 240, 240, '#d8d4c4')
for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) {
  if ((x + y) % 2 === 0) check += rect(x * 20, y * 20, 20, 20, '#77796a')
}
check += path('M120 38h14v28h14v14h14v14h28v14h14v14h-28v14h-14v14h-14v28h-14v14h-14v-28h-14v-14H92v-14H64v-14H50v-14h28V94h14V80h14V66h14z', '#292c25')
check += path('M120 49h10v27h14v13h14v13h26v10h-26v13h-14v14h-14v27h-10v-27h-14v-14H92v-13H66v-10h26V89h14V76h14z', '#f2d164')
await save('spark', wrap(240, 240, check))

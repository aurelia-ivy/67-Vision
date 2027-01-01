import { landingMarkup, initLanding } from './landing.js'
import { brandText, icon } from './icons.js'
import { layouts, layoutGroups, slots, gridStyle } from './layouts.js'
import { journalPreview } from './journal.js'
import { CreationTable } from './table.js'

const $ = selector => document.querySelector(selector)
const brand = `<a class="flow-brand" href="#home" aria-label="67 Vision, start page">${brandText}</a>`
const checks = [
  ['Photos ready', 'I have at least 6 photos ready to add.'],
  ['No board storage', 'My photos and board stay in this session only.'],
  ['No personal tracking', '67 Vision does not track my personal data.'],
  ['Save my own board', 'I can download my finished vision board.'],
]
$('#app').innerHTML = `
  ${landingMarkup}
  <main id="notebook-page" class="notebook-page" hidden>
    <header class="flow-header">
      ${brand}
      <div class="flow-header-right"><span class="step-indicator" id="step-indicator"></span></div>
    </header>
    <div id="notebook-content" class="notebook-content"></div>
  </main>
  <main id="table-page" class="table-page" hidden></main>
  <dialog id="memo-dialog" class="memo-dialog" aria-label="Layout confirmation"></dialog>
  <dialog id="complete-dialog" class="complete-dialog" aria-label="Board complete"></dialog>
  <div id="export-stage" class="export-stage" hidden aria-live="polite">
    <div class="booth"><span>67 Vision · Print</span><div class="booth-slot"></div></div>
    <div class="printed-photo"><img id="printing-image" alt="Printing your vision board" /></div>
  </div>
  <div id="flow-toast" class="flow-toast" role="status" aria-live="polite"></div>
`
initLanding()
let checked = [false, false, false, false]
let chosen = null
let table = null
let currentPage = ''
let layoutPage = 0
let advanceTimer, toastTimer, shareTimer
let resultURL = null
let exporting = false

function toast(message) {
  $('#flow-toast').textContent = message
  $('#flow-toast').classList.add('visible')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => $('#flow-toast').classList.remove('visible'), 3000)
}
const ready = () => checked.every(Boolean)
function go(page) {
  const hash = page === 'home' ? '#home' : '#' + page
  if (location.hash === hash) showPage()
  else location.hash = hash
}
function checklist() {
  return `<section class="checklist-stage">
    <div class="flow-heading"><span class="flow-kicker">01 / PREPARE</span><h1>Before you begin</h1><p>Tick each box to get your studio ready.</p></div>
    <div class="checklist-wrap">
      <div class="peek-cat peek-left" aria-hidden="true"><img src="/assets/image/banana-cat.png" alt="" /></div>
      <div class="peek-cat peek-right" aria-hidden="true"><img src="/assets/image/banana-cat.png" alt="" /></div>
      <div class="checklist-panel">
        ${checks.map(([title, description], i) => `<label class="check-card ${checked[i] ? 'is-checked' : ''}">
          <input type="checkbox" data-check="${i}" ${checked[i] ? 'checked' : ''} />
          <span class="check-box" aria-hidden="true">${icon('check', 18)}</span>
          <span class="check-copy"><strong>${title}</strong><small>${description}</small></span>
          <span class="check-number" aria-hidden="true">0${i+1}</span>
        </label>`).join('')}
      </div>
    </div>
    <p class="check-progress" id="check-progress" aria-live="polite">${checked.filter(Boolean).length} / 4 checked</p>
  </section>`
}
function layoutPicker() {
  return `<section class="layout-stage">
    <div class="flow-heading layout-heading">
      <span class="flow-kicker">02 / CHOOSE</span><h1>Pick your layout</h1><p>Choose a frame for your vision board.</p>
      <img class="layout-mascot" src="/assets/image/banana-cat.png" alt="" />
    </div>
    ${table ? '<button class="flow-button light resume-table" data-resume>Resume current table →</button>' : ''}
    <div class="picker-grid">${layoutGroups[layoutPage].layouts.map(l => `<button class="picker-card ${layoutPage === 1 ? 'phone-card' : ''}" data-layout="${l.id}">
      ${l.theme === 'journal' ? journalPreview(l) : `<span class="mini-grid" style="${gridStyle(l)}">${slots(l).map((s, i) => `<i style="grid-area:${s}" class="mini-tone-${i%3}"></i>`).join('')}</span>`}
      <span class="picker-label"><strong>${l.name}</strong><small>${slots(l).length} photos</small></span>
    </button>`).join('')}</div>
    <nav class="layout-pagination" aria-label="Layout categories">
      <button class="page-arrow" data-page="${layoutPage-1}" ${layoutPage === 0 ? 'disabled' : ''} aria-label="Previous layout page">←</button>
      ${layoutGroups.map((group, i) => `<button class="page-tab" data-page="${i}" ${i === layoutPage ? 'aria-current="page"' : ''}>${i+1} · ${group.name}</button>`).join('')}
      <button class="page-arrow" data-page="${layoutPage+1}" ${layoutPage === layoutGroups.length-1 ? 'disabled' : ''} aria-label="Next layout page">→</button>
    </nav>
  </section>`
}
function showPage() {
  clearTimeout(advanceTimer)
  let page = location.hash.slice(1) || 'home'
  if (!['home','checklist','layouts','table'].includes(page)) page = 'home'
  if (page === 'checklist' && ready()) {
    history.replaceState(null, '', '#layouts')
    page = 'layouts'
  }
  if ((page === 'layouts' || page === 'table') && !ready()) { go('checklist'); return }
  if (page === 'table' && !table) { go('layouts'); return }
  currentPage = page
  $('#landing-page').hidden = page !== 'home'
  $('#notebook-page').hidden = !['checklist','layouts'].includes(page)
  $('#table-page').hidden = page !== 'table'
  document.body.classList.toggle('on-landing', page === 'home')
  if (page === 'checklist' || page === 'layouts') {
    $('#step-indicator').textContent = page === 'checklist' ? 'Step 1 / 2' : 'Step 2 / 2'
    $('#notebook-content').innerHTML = page === 'checklist' ? checklist() : layoutPicker()
  }
  window.scrollTo(0, 0)
}
window.addEventListener('hashchange', showPage)
showPage()
$('#notebook-content').addEventListener('change', e => {
  const input = e.target.closest('[data-check]')
  if (!input) return
  checked[Number(input.dataset.check)] = input.checked
  input.closest('.check-card').classList.toggle('is-checked', input.checked)
  $('#check-progress').textContent = `${checked.filter(Boolean).length} / 4 checked`
  clearTimeout(advanceTimer)
  if (ready()) advanceTimer = setTimeout(() => {
    if (currentPage === 'checklist' && ready()) {
      history.replaceState(null, '', '#layouts')
      showPage()
    }
  }, 450)
})
function openMemo(id) {
  chosen = layouts.find(l => l.id === id)
  if (!chosen) return
  const dialog = $('#memo-dialog')
  dialog.innerHTML = `<div class="memo-tape" aria-hidden="true"></div>
    <span class="flow-kicker">LAYOUT NOTE</span><h2>${chosen.name}</h2>
    <p>This layout needs <strong>${slots(chosen).length} photos</strong>.</p>
    <p class="memo-sub">${table ? 'Creating a new board will replace the current table.' : 'You can add them one at a time on the creation table.'}</p>
    <div class="memo-actions"><button class="flow-button light" data-memo="cancel">Cancel</button><button class="flow-button primary" data-memo="create">Create →</button></div>`
  dialog.showModal()
}
$('#notebook-content').addEventListener('click', e => {
  const page = e.target.closest('[data-page]')
  if (page) {
    const next = Number(page.dataset.page)
    if (next >= 0 && next < layoutGroups.length && next !== layoutPage) {
      layoutPage = next
      $('#notebook-content').innerHTML = layoutPicker()
      $(`.page-tab[data-page="${next}"]`).focus({ preventScroll: true })
    }
    return
  }
  if (e.target.closest('[data-resume]')) { go('table'); return }
  const card = e.target.closest('[data-layout]')
  if (card) openMemo(card.dataset.layout)
})
$('#memo-dialog').addEventListener('click', e => {
  const action = e.target.closest('[data-memo]')?.dataset.memo
  if (!action) return
  $('#memo-dialog').close()
  if (action === 'create' && chosen) {
    if (table) table.destroy()
    table = new CreationTable($('#table-page'), chosen, {
      onBack: () => go('layouts'), onSave: finishExport, toast,
    })
    go('table')
  }
})
function clearResult() {
  if (resultURL) URL.revokeObjectURL(resultURL)
  resultURL = null
}
async function finishExport(blob) {
  if (exporting) return
  exporting = true
  clearResult()
  resultURL = URL.createObjectURL(blob)
  const stage = $('#export-stage')
  $('#printing-image').src = resultURL
  stage.hidden = false
  // Download stays entirely on the user's device.
  const link = document.createElement('a')
  link.href = resultURL; link.download = '67-vision-board.png'; link.click()
  await new Promise(resolve => setTimeout(resolve, matchMedia('(prefers-reduced-motion: reduce)').matches ? 100 : 1650))
  stage.hidden = true
  const dialog = $('#complete-dialog')
  dialog.innerHTML = `<div class="complete-photo"><img src="${resultURL}" alt="Your finished vision board" /></div>
    <div class="complete-copy"><span class="flow-kicker">PRINT COMPLETE</span><h2>Board complete!</h2>
    <p>Your vision board is ready. Your PNG was sent to your downloads.</p>
    <div class="complete-actions"><button class="flow-button primary" data-result="another">Create another one</button>
    <button class="flow-button light" data-result="share">Share with others</button></div>
    <p class="share-help">Sharing copies the website link only.</p>
    <p id="share-status" class="dialog-toast" role="status" aria-live="polite"></p><input id="share-fallback" aria-label="Website link" readonly hidden /></div>`
  dialog.showModal()
  exporting = false
}
$('#complete-dialog').addEventListener('click', async e => {
  const action = e.target.closest('[data-result]')?.dataset.result
  if (action === 'another') {
    $('#complete-dialog').close()
    table?.destroy(); table = null
    clearResult()
    go('layouts')
  } else if (action === 'share') {
    const url = location.origin + location.pathname
    try {
      await navigator.clipboard.writeText(url)
      const status = $('#share-status')
      status.textContent = 'Website link copied!'
      clearTimeout(shareTimer)
      shareTimer = setTimeout(() => { status.textContent = '' }, 3000)
      $('#share-fallback').hidden = true
    } catch {
      const field = $('#share-fallback')
      field.value = url; field.hidden = false; field.focus(); field.select()
      $('#share-status').textContent = 'Copy the website link from the field below.'
    }
  }
})
$('#complete-dialog').addEventListener('cancel', () => { /* The board remains available for editing. */ })

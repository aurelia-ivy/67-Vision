const photo = (name, label, number, position) => `
  <figure class="hanging-photo ${position}">
    <span class="photo-pin" aria-hidden="true"></span>
    <img src="/assets/image/landing-${name}.png" alt="" />
    <figcaption>${number} / ${label}</figcaption>
  </figure>`

export const landingMarkup = `
  <main class="landing" id="landing-page">
    <div class="landing-title">
      <div class="landing-spark spark-left" aria-hidden="true">✦</div>
      <h1 aria-label="67 Vision">
        <span class="title-word"><span class="title-outline" aria-hidden="true">67</span>67</span>
        <span class="title-word"><span class="title-outline" aria-hidden="true">Vision</span>Vision</span>
      </h1>
      <div class="landing-spark spark-right" aria-hidden="true">✦</div>
      <p>Vision board studio</p>
    </div>
    <div class="photo-line photo-line-left" aria-hidden="true">
      <svg class="clothesline" viewBox="0 0 500 180" preserveAspectRatio="none"><path d="M-10 15 Q240 98 510 65"/></svg>
      <svg class="clothesline clothesline-mobile" viewBox="0 0 500 180" preserveAspectRatio="none"><path d="M-10 15 Q240 98 510 65 M240 59 Q260 94 295 119"/></svg>
      ${photo('desk', 'Create', '01', 'photo-outer')}
      ${photo('lake', 'Explore', '02', 'photo-inner')}
    </div>
    <div class="photo-line photo-line-right" aria-hidden="true">
      <svg class="clothesline" viewBox="0 0 500 180" preserveAspectRatio="none"><path d="M-10 15 Q240 98 510 65"/></svg>
      <svg class="clothesline clothesline-mobile" viewBox="0 0 500 180" preserveAspectRatio="none"><path d="M-10 15 Q240 98 510 65 M240 59 Q260 94 295 119"/></svg>
      ${photo('garden', 'Grow', '03', 'photo-inner')}
      ${photo('city', 'Dream', '04', 'photo-outer')}
    </div>
    <div class="landing-center">
      <div class="cat-ground">
        <img class="landing-cat" src="/assets/image/banana-cat.png" alt="Banana Cat standing on the road" />
      </div>
      <a class="start-button" href="#checklist">Start <span aria-hidden="true">→</span></a>
    </div>
    <button class="fullscreen-button" type="button" aria-label="Enter full screen" title="Enter full screen">
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/></svg>
    </button>
    <div class="landing-foot" aria-hidden="true">Kyi's <span>✦</span></div>
  </main>`

export function initLanding() {
  const landing = document.querySelector('#landing-page')
  const cat = landing.querySelector('.landing-cat')
  const fullscreen = landing.querySelector('.fullscreen-button')
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
  let targetX = 0, targetY = 0, currentX = 0, currentY = 0, frame = 0
  function animate() {
    currentX += (targetX - currentX) * .12
    currentY += (targetY - currentY) * .12
    cat.style.transform = `translateX(${currentX}px) rotate(${currentX * .19}deg) translateY(${currentY}px)`
    if (Math.abs(targetX-currentX) + Math.abs(targetY-currentY) > .02) frame = requestAnimationFrame(animate)
    else frame = 0
  }
  function setTarget(x, y) {
    targetX = x; targetY = y
    if (!frame) frame = requestAnimationFrame(animate)
  }
  landing.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || reducedMotion.matches) return
    const bounds = landing.getBoundingClientRect()
    const x = Math.max(-1, Math.min(1, (event.clientX - bounds.left - bounds.width / 2) / (bounds.width / 2)))
    const y = Math.max(-1, Math.min(1, (event.clientY - bounds.top - bounds.height / 2) / (bounds.height / 2)))
    setTarget(x * 11, y * 1.5)
  })
  landing.addEventListener('pointerleave', () => setTarget(0, 0))
  reducedMotion.addEventListener('change', () => { if (reducedMotion.matches) setTarget(0, 0) })
  fullscreen.hidden = !document.fullscreenEnabled
  fullscreen.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch { /* Some browsers or embedded pages do not allow full screen. */ }
  })
  document.addEventListener('fullscreenchange', () => {
    const label = document.fullscreenElement ? 'Exit full screen' : 'Enter full screen'
    fullscreen.setAttribute('aria-label', label)
    fullscreen.title = label
  })
}

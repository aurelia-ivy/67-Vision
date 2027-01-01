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
      <h1><span class="title-outline" aria-hidden="true">67 Vision</span>67 Vision</h1>
      <div class="landing-spark spark-right" aria-hidden="true">✦</div>
      <p>Vision board studio</p>
    </div>
    <div class="photo-line photo-line-left" aria-hidden="true">
      <svg class="clothesline" viewBox="0 0 500 180" preserveAspectRatio="none"><path d="M-10 15 Q240 98 510 65"/></svg>
      ${photo('desk', 'Create', '01', 'photo-outer')}
      ${photo('lake', 'Explore', '02', 'photo-inner')}
    </div>
    <div class="photo-line photo-line-right" aria-hidden="true">
      <svg class="clothesline" viewBox="0 0 500 180" preserveAspectRatio="none"><path d="M-10 15 Q240 98 510 65"/></svg>
      ${photo('garden', 'Grow', '03', 'photo-inner')}
      ${photo('city', 'Dream', '04', 'photo-outer')}
    </div>
    <div class="landing-center">
      <picture class="landing-cat">
        <source media="(prefers-reduced-motion: reduce)" srcset="/assets/image/banana-cat.png" />
        <img src="/assets/image/banana-cat-scrub.gif" alt="Banana Cat scrubbing its head" />
      </picture>
      <a class="start-button" href="#studio">Start <span aria-hidden="true">→</span></a>
    </div>
    <div class="landing-foot" aria-hidden="true">67 VISION <span>✦</span> CREATIVE STUDIO</div>
  </main>`

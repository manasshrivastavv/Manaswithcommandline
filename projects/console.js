import './console-carousel.css'

const cards = document.querySelectorAll('.console-browser details')
const requested = new WeakSet()

async function loadRepository(card) {
  if (!card.open || requested.has(card)) return
  requested.add(card)
  const panel = card.querySelector('.console-detail')
  const path = new URL(panel.querySelector('a').href).pathname
  try {
    const response = await fetch('https://api.github.com/repos' + path)
    if (!response.ok) return
    const repository = await response.json()
    if (repository.description) panel.querySelector('p').textContent = repository.description
    if (repository.language) panel.querySelector('.console-language').textContent = repository.language
    if (repository.pushed_at) {
      const updated = document.createElement('small')
      const date = new Date(repository.pushed_at).toLocaleDateString(undefined, {dateStyle: 'medium'})
      updated.textContent = 'Last push · ' + date
      updated.style.display = 'block'
      updated.style.marginTop = '1em'
      panel.append(updated)
    }
  } catch {
    // The repository summary and source link are available offline.
  }
}

const section = document.querySelector('#console-projects')
const track = section.querySelector('.console-browser')
const title = section.querySelector('#console-title')
const intro = document.createElement('div')
intro.className = 'console-cover'
intro.append(title)
track.prepend(intro)
track.setAttribute('data-lenis-prevent-horizontal', '')
for (const card of cards) {
  card.removeAttribute('name')
  card.open = true
  card.querySelector('summary').hidden = true
}
const slides = [intro, ...cards]
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const nav = document.createElement('nav')
nav.className = 'console-controls'
nav.setAttribute('aria-label', 'Console project navigation')
nav.innerHTML = '<button aria-label="Previous console slide">←</button><span aria-live="polite"></span><button aria-label="Next console slide">→</button>'
track.after(nav)
const skillsLink = document.createElement('a')
skillsLink.href = '#skills'
skillsLink.textContent = 'Skills ↓'
nav.after(skillsLink)
const [prev, next] = nav.querySelectorAll('button')
const status = nav.querySelector('span')
let current = -1
function select(index) {
  if (index === current) return
  current = index
  for (const [i, slide] of slides.entries()) slide.inert = i !== index
  prev.disabled = index === 0
  next.disabled = index === slides.length - 1
  status.textContent = index ? index + ' / ' + cards.length : 'Swipe left to explore'
  if (index) {
    loadRepository(slides[index])
    slides[index].dispatchEvent(new Event('console-select'))
  }
}
function navigate(index) {
  if (!slides[index]) return
  track.scrollTo({left: slides[index].offsetLeft, behavior: reduced.matches ? 'instant' : 'smooth'})
}
prev.onclick = () => navigate(current - 1)
next.onclick = () => navigate(current + 1)
track.addEventListener('scroll', () => select(Math.min(cards.length, Math.max(0, Math.round(track.scrollLeft / track.clientWidth)))), {passive:true})
window.addEventListener('keydown', event => {
  const bounds = section.getBoundingClientRect()
  if (bounds.top > innerHeight * .4 || bounds.bottom < innerHeight * .5 || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault()
    navigate(current + (event.key === 'ArrowRight' ? 1 : -1))
  }
})
select(0)
new IntersectionObserver(([entry]) => intro.classList.toggle('visible', entry.isIntersecting), {threshold:.35}).observe(intro)

const previews = [
  ['Moderate marks', ['Original marks       68   74   81', 'Moderation           +5   +5   +5', 'Adjusted marks       73   79   86']],
  ['Mark attendance', ['Student 024          Present', 'Classes attended     18 / 20', 'Attendance           90%']],
  ['Preview booking', ['Route                Campus → Station', 'Seat                 12A', 'Reservation          Confirmed']],
  ['Calculate grade', ['Subject marks        86   78   82', 'Percentage           82%', 'Grade                A']],
  ['Preview download', ['Input                Sample video', 'Output format        MP4', 'Destination          downloads/sample.mp4']],
  ['Open campus guide', ['Campus guide         Orientation', 'Directory            Departments', 'Next stop            Student services']]
]

for (const [index, card] of [...cards].entries()) {
  const [action, lines] = previews[index]
  const terminal = document.createElement('div')
  terminal.className = 'terminal-preview'
  const button = document.createElement('button')
  button.type = 'button'
  button.textContent = '▷ ' + action
  const output = document.createElement('pre')
  output.setAttribute('aria-label', 'Illustrative console output')
  let timer
  function play() {
    clearInterval(timer)
    const transcript = lines.join('\n')
    output.textContent = transcript
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let count = 0
    output.textContent = ''
    timer = setInterval(() => {
      count += 3
      output.textContent = transcript.slice(0, count)
      if (count >= transcript.length) clearInterval(timer)
    }, 28)
  }
  const caption = document.createElement('span')
  caption.textContent = 'Sample run'
  terminal.append(caption, output, button)
  card.querySelector('.console-detail a').before(terminal)
  button.addEventListener('click', play)
  card.addEventListener('console-select', play)
}

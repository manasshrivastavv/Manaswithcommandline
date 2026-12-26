import './skills.css'

const section = document.querySelector('#skills')
const portrait = section.querySelector('img')
const canvas = section.querySelector('canvas')
const box = section.querySelector('button')
const avatars = section.querySelector('ul')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const speakButton = document.createElement('button')
speakButton.className = 'skills-speak'
speakButton.type = 'button'
speakButton.textContent = 'Hear “Choose one box”'
section.querySelector('.skills-copy').append(speakButton)
if (!('speechSynthesis' in window)) speakButton.hidden = true
speakButton.onclick = () => {
  speechSynthesis.cancel()
  const line = new SpeechSynthesisUtterance('Choose one box.')
  line.lang = 'en-IN'
  line.rate = .72
  line.onstart = () => {
    section.skillsSpeech = {started:performance.now(),active:true}
    speakButton.textContent = 'Choose one box'
  }
  const finish = () => {
    if (section.skillsSpeech) section.skillsSpeech.active = false
    speakButton.textContent = 'Hear “Choose one box”'
  }
  line.onend = finish
  line.onerror = finish
  speechSynthesis.speak(line)
}
const skills = [
  ['Python', 'Py', '#efcf65'], ['C', 'C', '#88b5da'], ['C++', 'C⁺⁺', '#81aedf'],
  ['HTML', '〈〉', '#ffa77e'], ['CSS', '#', '#9dc7fa'], ['Java', '♨', '#f6b498'],
  ['JavaScript', 'JS', '#f6dd70'], ['AI Pretinator', 'AI', '#bba4f2'], ['LeetCode', 'λ', '#e7bb78']
]
for (const [name, glyph, color] of skills) {
  const item = document.createElement('li')
  const icon = document.createElement('b')
  icon.textContent = glyph
  icon.setAttribute('aria-hidden', 'true')
  item.style.setProperty('--tint', color)
  item.append(icon, name)
  avatars.append(item)
}
const controls = document.createElement('div')
controls.className = 'skill-controls'
controls.hidden = true
controls.innerHTML = '<button type="button" aria-label="Previous skill">←</button><button type="button" class="skill-play">Pause</button><button type="button" aria-label="Next skill">→</button>'
avatars.after(controls)
const [previous, playback, next] = controls.querySelectorAll('button')
let selected = 0
let timer
let playing = false
function showSkill(index) {
  clearTimeout(timer)
  selected = index
  Array.from(avatars.children).forEach((item, position) => { item.hidden = position !== index })
  const [name, glyph, color] = skills[index]
  box.textContent = glyph
  box.style.setProperty('--tint', color)
  box.setAttribute('aria-label', name + ' — close skills box')
  previous.disabled = index === 0
  next.disabled = index === skills.length - 1
  if (next.disabled) playing = false
  playback.textContent = playing ? 'Pause' : next.disabled ? 'Replay' : 'Play'
  if (playing) timer = setTimeout(() => showSkill(index + 1), 1800)
}
previous.onclick = () => { playing = false; showSkill(selected - 1) }
next.onclick = () => { playing = false; showSkill(selected + 1) }
playback.onclick = () => { playing = !playing; showSkill(next.disabled ? 0 : selected) }
box.onclick = () => {
  const opening = avatars.hidden
  avatars.hidden = !opening
  box.setAttribute('aria-expanded', String(opening))
  box.setAttribute('aria-label', opening ? 'Close skills box' : 'Open skills box')
  section.classList.toggle('skills-open', opening)
  controls.hidden = !opening
  section.querySelector('.skills-copy p').hidden = opening
  clearTimeout(timer)
  if (opening) {
    playing = !reduced.matches
    showSkill(0)
  } else {
    playing = false
    box.textContent = ''
  }
}

const workBox = document.createElement('button')
workBox.type = 'button'
workBox.className = 'skill-box working-box'
workBox.setAttribute('aria-label', 'Open working on box')
workBox.setAttribute('aria-expanded', 'false')
workBox.setAttribute('aria-controls', avatars.id)
box.after(workBox)
const originalSkills = skills.map(item => [...item])
const originalItems = avatars.innerHTML
const originalClick = box.onclick
const goals = [
  ['Learning DSA', 'DSA', '#98c7e8'],
  ['Improving Java programming', 'Java', '#f6b498'],
  ['Developing real-world projects', '</>', '#a9d695'],
  ['Learning how real-world projects work', 'Build', '#efcf65'],
  ['Learning Machine Learning', 'ML', '#bba4f2']
]
let workingOpen = false
function restoreSkills() {
  clearTimeout(timer)
  playing = false
  skills.splice(0, skills.length, ...originalSkills)
  avatars.innerHTML = originalItems
  workBox.setAttribute('aria-expanded', 'false')
  workingOpen = false
  section.querySelector('#skills-heading').textContent = 'Skills'
}
box.onclick = () => {
  if (workingOpen) {
    restoreSkills()
    avatars.hidden = true
  }
  originalClick()
}
workBox.onclick = () => {
  if (workingOpen) {
    originalClick()
    restoreSkills()
    return
  }
  clearTimeout(timer)
  skills.splice(0, skills.length, ...goals)
  avatars.replaceChildren()
  for (const [name, glyph, color] of goals) {
    const item = document.createElement('li')
    const icon = document.createElement('b')
    icon.textContent = glyph
    icon.setAttribute('aria-hidden', 'true')
    item.style.setProperty('--tint', color)
    item.append(icon, name)
    avatars.append(item)
  }
  avatars.hidden = true
  originalClick()
  workingOpen = true
  workBox.setAttribute('aria-expanded', 'true')
  section.querySelector('#skills-heading').textContent = 'Working On'
}
new MutationObserver(() => {
  if (!workingOpen) { workBox.textContent = ''; return }
  workBox.textContent = box.textContent
  workBox.style.setProperty('--tint', box.style.getPropertyValue('--tint'))
}).observe(box, {childList:true})

new IntersectionObserver(([entry], observer) => {
  if (!entry.isIntersecting) return
  observer.disconnect()
  import('./skills-portrait.js')
    .then(module => module.showPortrait(section, portrait, canvas, reduced))
    .catch(() => { canvas.style.opacity = '0' })
}, {threshold: .1}).observe(portrait)

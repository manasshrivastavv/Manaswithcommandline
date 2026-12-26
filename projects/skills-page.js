import './skills-page.css'
import { createThinkingPortrait } from './thinking-portrait.js'

const section = document.querySelector('#skills')
const skills = [
  ['Py', 'Python', 'Scripting & problem solving', '#b9cc90'],
  ['C', 'C', 'Programming fundamentals', '#9fc6cf'],
  ['C++', 'C++', 'Algorithms & programming', '#a7bdde'],
  ['</>', 'HTML', 'Structure for the web', '#deb38c'],
  ['#', 'CSS', 'Layouts & visual design', '#a5bcdb'],
  ['J', 'Java', 'Object-oriented programming', '#d6aa91'],
  ['JS', 'JavaScript', 'Interactive experiences', '#ded090'],
  ['AI', 'AI Pretinator', 'Exploring AI tools', '#bcb0d5'],
  ['LC', 'LeetCode', 'Problem-solving practice', '#d2c18f'],
]
const learning = [
  ['01', 'Data structures & algorithms', 'Building stronger problem-solving foundations.'],
  ['02', 'Java programming', 'Deepening my understanding through practice.'],
  ['03', 'Real-world projects', 'Building useful things and understanding how they work.'],
  ['04', 'Machine learning', 'Exploring data, models and intelligent applications.'],
]
section.innerHTML = `
  <header class="skills-nav"><a href="#console-projects">← Console projects</a><a href="#certificates">Certificates ↗</a></header>
  <div class="skills-intro"><span class="skills-eyebrow">THE TOOLKIT / ALWAYS EVOLVING</span><h2 id="skills-heading">Curiosity, <em>in progress.</em></h2><p>What I build with. What I’m discovering next.</p></div>
  <div class="skills-composition">
    <div class="skills-mobile-tabs" role="tablist" aria-label="Explore my skills">
      <button id="skills-tab" role="tab" aria-selected="true" aria-controls="skills-known">Skills</button>
      <button id="learning-tab" role="tab" aria-selected="false" aria-controls="skills-learning" tabindex="-1">Working on</button>
    </div>
    <section class="skills-column skills-known" id="skills-known" aria-labelledby="skills-known-heading">
      <div class="skills-column-heading"><span>01 / MY TOOLKIT</span><h3 id="skills-known-heading">Skills<span>↙</span></h3></div>
      <ul class="skills-card-list">${skills.map(([icon,name,description,tint]) => `<li class="skills-card" style="--skill-tint:${tint}"><span class="skill-symbol" aria-hidden="true">${icon==='</>'?'&lt;/&gt;':icon}</span><div><h4>${name}</h4><p>${description}</p></div></li>`).join('')}</ul>
    </section>
    <figure class="thinking-stage">
      <div class="thinking-bubble"><svg viewBox="0 0 320 190" aria-hidden="true"><path d="M43 151C6 150 0 106 24 88C6 55 39 26 69 36C78 3 121 1 140 23C166 0 203 9 214 32C248 13 278 36 277 61C319 62 332 105 304 127C314 160 277 184 248 168C229 193 191 191 173 173C145 197 109 185 96 166C73 179 47 172 43 151Z"/></svg><span>What about<br><em>my skills?</em></span><i aria-hidden="true"></i></div>
      <div class="thinking-canvas" role="img" aria-label="Animated particle portrait of Manas in a thinking pose, with blinking eyes"><canvas aria-hidden="true"></canvas><img class="thinking-fallback" src="/skills-thinking.jpeg" alt="" hidden></div>
      <figcaption><span aria-hidden="true"></span> A little curiosity goes a long way.</figcaption>
      <button class="portrait-motion" aria-pressed="false">Pause animation</button>
    </figure>
    <section class="skills-column skills-learning" id="skills-learning" aria-labelledby="skills-learning-heading">
      <div class="skills-column-heading"><span>02 / WHAT’S NEXT</span><h3 id="skills-learning-heading">Working on<span>↗</span></h3></div>
      <ul class="learning-card-list">${learning.map(([number,name,description])=>`<li class="learning-card"><span class="learning-number">${number}</span><div><h4>${name}</h4><p>${description}</p><span class="learning-status"><i></i>Currently exploring</span></div></li>`).join('')}</ul>
      <p class="learning-note">One concept. One project.<br>A little better every day.</p>
    </section>
  </div>`

const tabs = [...section.querySelectorAll('[role=tab]')]
const mobile = matchMedia('(max-width: 760px)')
let selected = 0
function choose(index, focus = false) {
  selected = index
  tabs.forEach((tab, i) => {
    tab.setAttribute('aria-selected', String(i === index))
    tab.tabIndex = i === index ? 0 : -1
    const panel = document.getElementById(tab.getAttribute('aria-controls'))
    panel.hidden = mobile.matches && i !== index
    if (mobile.matches) panel.setAttribute('role', 'tabpanel')
    else panel.removeAttribute('role')
  })
  if (focus) tabs[index].focus()
}
tabs.forEach((tab, i) => {
  tab.onclick = () => choose(i)
  tab.onkeydown = event => {
    if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
      event.preventDefault()
      choose(event.key === 'Home' ? 0 : event.key === 'End' ? 1 : 1 - selected, true)
    }
  }
})
mobile.addEventListener('change', () => choose(selected))
choose(0)
const motion = section.querySelector('.portrait-motion')
createThinkingPortrait(section).then(controller => {
  motion.onclick = () => {
    const paused = motion.getAttribute('aria-pressed') !== 'true'
    motion.setAttribute('aria-pressed', String(paused))
    section.classList.toggle('skills-paused', paused)
    motion.textContent = paused ? 'Resume animation' : 'Pause animation'
    controller.pause(paused)
  }
}).catch(error => {
  section.querySelector('.thinking-fallback').hidden = false
  section.querySelector('.thinking-canvas canvas').hidden = true
  motion.hidden = true
  console.warn('Skills portrait fallback', error)
})

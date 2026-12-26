import './section-nav.css'

const names = {home:'Home',projects:'UI projects','console-projects':'Console projects',skills:'Skills',certificates:'Certificates',resume:'Resume',contact:'Contact'}
const sections = Object.keys(names).map(id => document.getElementById(id)).filter(Boolean)
const rail = document.createElement('nav')
rail.className = 'section-rail'
rail.setAttribute('aria-label','Portfolio sections')
const links = sections.map(section => {
  const link = document.createElement('a')
  link.href = '#' + section.id
  const label = document.createElement('span')
  label.textContent = names[section.id]
  link.append(label)
  rail.append(link)
  return link
})
const progress = document.createElement('div')
progress.className = 'page-progress'
progress.setAttribute('aria-hidden','true')
document.body.append(rail,progress)
let pending = false
function update() {
  pending = false
  const max = document.documentElement.scrollHeight - innerHeight
  const fraction = max > 0 ? Math.min(1,Math.max(0,scrollY/max)) : 0
  progress.style.transform = 'scaleX('+fraction+')'
  const active = fraction >= .999 ? sections.length-1 : Math.max(0,sections.findLastIndex(section => section.getBoundingClientRect().top < innerHeight*.45))
  links.forEach((link,index) => {
    if(index === active) link.setAttribute('aria-current','location')
    else link.removeAttribute('aria-current')
  })
}
function schedule() {
  if (!pending) { pending = true; requestAnimationFrame(update) }
}
addEventListener('scroll',schedule,{passive:true})
addEventListener('resize',schedule)
new ResizeObserver(schedule).observe(document.body)
update()

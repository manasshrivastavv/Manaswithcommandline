import './certificates.css'
const cards=[...document.querySelectorAll('.certificate-card')]
import {createStage} from './stage.js'
const screenshotCertificates=[
 ['MNIT Jaipur · 24 Hour Hackathon','/certificates/155349.png'],
 ['Grras · Python Programming Internship','/certificates/155432.png'],
 ['NPTEL · Programming in Modern C++','/certificates/155520.png'],
 ['IEEE Ignite Hackathon','/certificates/155537.png'],
 ['HackIndia · QuizX 2026','/certificates/155552.png'],
 ['Smart India Hackathon · Internal Hackathon','/certificates/155608.png'],
 ['MongoDB · Building RAG Apps','/certificates/155633.png'],
 ['MongoDB · From Relational to Document Model','/certificates/155643.png'],
 ['IBM · Generative AI Essentials: Using LLMs to Work with Data','/certificates/155652.png','/certificates/155757.png'],
 ['Introduction to MS Excel','/certificates/155710.png'],
 ['Google Analytics Certification 2026','/certificates/155721.png'],
 ['Python for Beginners','/certificates/155732.png'],
 ['Introduction to Cyber Security','/certificates/155742.png'],
 ['IBM · AI Practitioner: Ready to Use AI','/certificates/155806.png'],
 ['Hack Nexus 2.0','/certificates/155822.png'],
 ['Techno Tarang Hackathon 3.0','/certificates/155831.png'],
 ['Spoken Tutorial · C Training','/certificates/155844.png'],
 ['Hackingly · Let’s Talk Startups','/certificates/155901.png']
]
const grid=document.querySelector('.certificate-grid')
for(const [title,src,badge] of screenshotCertificates){
 const card=document.createElement('article')
 card.className='certificate-card'
 const preview=document.createElement('div')
 preview.className='certificate-image'
 const image=document.createElement('img')
 image.src=src
 image.alt=title+' certificate'
 image.loading='lazy'
 preview.append(image)
 const heading=document.createElement('h3')
 heading.textContent=title
 const link=document.createElement('a')
 link.href=src
 link.target='_blank'
 link.rel='noopener'
 link.textContent='Open certificate â†—'
 card.append(preview,heading,link)
 if(badge){
  const badgeLink=link.cloneNode(false)
  badgeLink.href=badge
  badgeLink.textContent='Open badge ↗'
  card.append(badgeLink)
 }
 grid.append(card)
 cards.push(card)
}
const section=document.querySelector('#certificates')
section.setAttribute('aria-roledescription','carousel')
section.querySelector('.certificates-intro').textContent='A collection of milestones. Swipe left to explore.'
grid.setAttribute('aria-label','Certificates')
grid.tabIndex=0
grid.dataset.lenisPreventHorizontal=''
const footer=document.createElement('div')
footer.className='certificate-navigation'
footer.innerHTML='<button class="certificate-prev" aria-label="Previous certificate">←</button><div class="certificate-progress"><span aria-live="polite"></span><div><i></i></div></div><span class="certificate-hint">SWIPE TO EXPLORE</span><button class="certificate-next" aria-label="Next certificate">→</button>'
grid.after(footer)
const previous=footer.querySelector('.certificate-prev'), next=footer.querySelector('.certificate-next')
let current=0
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
cards.forEach((card,i)=>{
 card.classList.add('certificate-visible')
 card.setAttribute('aria-label',`${i+1} of ${cards.length}`)
 card.setAttribute('aria-roledescription','slide')
 const label=document.createElement('span')
 label.className='certificate-index'
 label.textContent=String(i+1).padStart(2,'0')+' / LEARNING & ACHIEVEMENTS'
 const info=document.createElement('div')
 info.className='certificate-info'
 info.append(label,...[...card.children].filter(child=>!child.classList.contains('certificate-image')))
 card.append(info)
 card.querySelectorAll('a').forEach(link=>{if(link.textContent.startsWith('Open certificate'))link.textContent='View certificate ↗'})
})
const cover=document.createElement('article')
cover.className='certificate-card certificate-cover'
cover.setAttribute('aria-label','Certificates introduction')
cover.innerHTML='<div class="certificate-title-art" aria-hidden="true"></div>'
cover.append(section.querySelector('#certificates-title'),section.querySelector('.certificates-intro'))
grid.prepend(cover)
cards.unshift(cover)
let titleStage,coverVisible=false
new IntersectionObserver(async ([entry])=>{
 coverVisible=entry.isIntersecting
 if(coverVisible&&!titleStage){
  await document.fonts.load('440 190px Geist')
  if(!titleStage)titleStage=createStage(cover.querySelector('.certificate-title-art'),reduced.matches,'CERTIFICATES')
 }
 titleStage?.active(coverVisible&&!document.hidden)
},{threshold:.2}).observe(cover)
document.addEventListener('visibilitychange',()=>titleStage?.active(coverVisible&&!document.hidden))
function update(){
 previous.disabled=current===0
 next.disabled=current===cards.length-1
 footer.querySelector('.certificate-progress span').textContent=String(current).padStart(2,'0')+' / '+String(cards.length-1).padStart(2,'0')
 footer.querySelector('i').style.width=(current+1)/cards.length*100+'%'
 cards.forEach((card,i)=>{card.inert=i!==current;card.classList.toggle('certificate-active',i===current)})
}
function go(index){
 current=Math.max(0,Math.min(cards.length-1,index))
 grid.scrollTo({left:cards[current].offsetLeft-grid.offsetLeft,behavior:reduced.matches?'instant':'smooth'})
 update()
}
previous.onclick=()=>go(current-1)
next.onclick=()=>go(current+1)
grid.addEventListener('scroll',()=>{
 const index=cards.reduce((best,card,i)=>Math.abs(card.offsetLeft-grid.offsetLeft-grid.scrollLeft)<Math.abs(cards[best].offsetLeft-grid.offsetLeft-grid.scrollLeft)?i:best,0)
 if(current!==index){current=index;update()}
},{passive:true})
section.addEventListener('keydown',event=>{
 if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return
 event.preventDefault()
 go(event.key==='Home'?0:event.key==='End'?cards.length-1:current+(event.key==='ArrowLeft'?-1:1))
})
new ResizeObserver(()=>grid.scrollTo({left:cards[current].offsetLeft-grid.offsetLeft,behavior:'instant'})).observe(grid)
update()


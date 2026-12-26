import {gsap} from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import {createStage} from './stage.js'
import {revealName} from './letters.js'

const deck=document.querySelector('#projects')
const panels=[...deck.querySelectorAll('section')]
const prev=deck.querySelector('.prev'),next=deck.querySelector('.next')
const home=document.querySelector('#home')
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const coarse=matchMedia('(pointer:coarse)').matches
const fonts=Promise.all([document.fonts.load('440 298px Geist'),document.fonts.load('48px "Instrument Serif"')])
if(!reduced){
  const watcher=new MutationObserver(()=>{
    if(home.dataset.phase==='ready'){
      watcher.disconnect()
      fonts.then(revealName)
    }
  })
  watcher.observe(home,{attributes:true,attributeFilter:['data-phase']})
}

let current=0,busy=false,stage,active=false
const last=panels.length-1
function controls(){
  prev.disabled=current===0
  next.disabled=current===last
  deck.dataset.slide=current
  deck.querySelector('.number').textContent='0'+current+' / 0'+last
  deck.querySelector('.track i').style.width=(current+1)*100/panels.length+'%'
  deck.querySelector('.instruction').textContent=current===last?'Previous project':coarse?'Swipe left':current?'Next project':'Use arrows to explore'
}
function change(index){
  if(!stage||busy||index<0||index>last||index===current)return
  const previous=current,dir=Math.sign(index-current)
  const old=panels[current],incoming=panels[index]
  const transferFocus=old.contains(document.activeElement)
  current=index
  controls()
  if(transferFocus||document.activeElement===prev&&prev.disabled||document.activeElement===next&&next.disabled){
    (next.disabled?prev:next).focus({preventScroll:true})
  }
  const box=old.getBoundingClientRect()
  if(!reduced){
    const ghost=old.cloneNode(true)
    ghost.inert=true
    ghost.setAttribute('aria-hidden','true')
    const parent=deck.getBoundingClientRect()
    Object.assign(ghost.style,{position:'absolute',left:box.left-parent.left+'px',top:box.top-parent.top+'px',width:box.width+'px',height:box.height+'px'})
    old.parentElement.append(ghost)
    gsap.to(ghost,{opacity:0,x:-dir*95,duration:.36,ease:'power2.in',onComplete:()=>ghost.remove()})
  }
  old.hidden=true
  incoming.hidden=false
  const progress=stage.transition(previous,current)
  if(reduced)return
  busy=true
  const tl=gsap.timeline({onComplete:()=>{busy=false}})
  tl.to(progress,{value:1,duration:1.38,ease:'power1.inOut'},0)
    .from(incoming.children,{opacity:0,x:dir*76,duration:.84,ease:'power3.out',stagger:.075,clearProps:'transform,opacity'},.24)
}
prev.onclick=()=>change(current-1)
next.onclick=()=>change(current+1)
controls()

function inView(){
  const rect=deck.getBoundingClientRect()
  return rect.top<=4&&rect.bottom>innerHeight*.5
}
addEventListener('keydown',e=>{
  if(!inView()||e.altKey||e.metaKey||e.ctrlKey)return
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault()
    change(current+(e.key==='ArrowRight'?1:-1))
  }
})
let touch
deck.addEventListener('touchstart',e=>{
  touch=e.touches.length===1?e.touches[0]:null
},{passive:true})
deck.addEventListener('touchend',e=>{
  if(!touch)return
  const dx=touch.clientX-e.changedTouches[0].clientX,dy=touch.clientY-e.changedTouches[0].clientY
  if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.3)change(current+Math.sign(dx))
  touch=null
},{passive:true})
deck.addEventListener('touchcancel',()=>touch=null)
let amount=0,lastWheel=0
function wheel(e){
  if(!deck.contains(e.target)||!inView()||e.ctrlKey||!stage)return false
  const sideways=Math.abs(e.deltaX)>Math.abs(e.deltaY)
  const delta=sideways?e.deltaX:e.deltaY
  if(!sideways&&deck.getBoundingClientRect().bottom>innerHeight+3&&delta>0)return false
  if(busy){e.preventDefault();return true}
  if(!delta||delta<0&&!current||delta>0&&current===last)return false
  const now=performance.now()
  if(now-lastWheel>190||amount*delta<0)amount=0
  lastWheel=now
  if(!busy){
    amount+=delta*(e.deltaMode?30:1)
    if(Math.abs(amount)>=36){
      change(current+Math.sign(amount))
      amount=0
    }
  }
  e.preventDefault()
  return true
}
// Only consume wheel gestures while the deck can advance in that direction.
window.addEventListener('wheel',wheel,{passive:false,capture:true})
gsap.registerPlugin(ScrollTrigger)
if(!reduced){
  const lenis=new Lenis({autoRaf:true,anchors:true,duration:.85,
    virtualScroll:({event})=>!event.defaultPrevented})
  lenis.on('scroll',ScrollTrigger.update)
}
fonts.then(()=>{
  ScrollTrigger.create({
    trigger:deck,start:'top 88%',end:'bottom top',
    onUpdate:self=>activate(self.isActive),
    onToggle:self=>activate(self.isActive)
  })
  function activate(on){
    if(active===on)return
    active=on
    if(on&&!stage)stage=createStage(deck.querySelector('.art'),reduced)
    stage?.active(on)
  }
  activate(deck.getBoundingClientRect().top<innerHeight*.88)
})

import './terminal.css'
import {records, commands, routes} from './terminal-profile.js'
const root=document.createElement('aside')
root.id='terminal'
document.body.append(root)
root.innerHTML=`<button class="launcher" title="Talk to Manas, but through a command line." aria-label="Open Manas with a Command Line" aria-expanded="false">&gt;_</button><section hidden aria-label="Manas with a Command Line"><header><button aria-label="Close">×</button><button aria-label="Minimize">−</button><button aria-label="Toggle fullscreen">+</button><small>manas ~ /portfolio</small></header><h2>Manas with a Command Line<span>▌</span></h2><i>Same personality. Different interface.</i><div class="output" role="log" data-lenis-prevent></div><nav aria-label="Suggestions"></nav><form><label for="terminal-input">❯</label><input id="terminal-input" maxlength="500" autocomplete="off" placeholder="Ask about Manas or type /help"><button aria-label="Send">↵</button></form><footer><button class="mic">Dictate</button><button class="voice" aria-pressed="false">Read aloud</button><small>↑ ↓ history · Tab complete</small></footer></section>`
const $=s=>root.querySelector(s), panel=$('section'),input=$('input'),log=$('.output'),launcher=$('.launcher')
launcher.innerHTML = '<span class="mini-terminal" aria-hidden="true">&gt;<span class="mini-command">hi</span><span class="mini-caret">_</span></span><span class="invite">Ask about Manas</span><span class="launch-arrow" aria-hidden="true">↗</span>'
const boot=`> Initializing Manas...
[OK] Loading personality
[OK] Loading developer knowledge
[OK] Loading career goals
[OK] Activating humour module
[OK] Overthinking module detected :)
[OK] System ready

Welcome to Manas with a Command Line.

I'm basically Manas, but with fewer bugs
and no need for coffee.

I'm here to tell you about Manas,
not solve the mysteries of the universe.

Type /help or ask me about Manas.`
const history=[],themes=['Matrix Green','Cyberpunk Purple','Arctic Blue','Classic Amber']
let index=0,theme=0,voice=false,rec
function line(text,cls=''){const p=document.createElement('p');p.textContent=text;p.className=cls;log.append(p);log.scrollTop=log.scrollHeight;return p}
function action(parent,text,fn){const b=document.createElement('button');b.textContent=text;b.onclick=fn;parent.append(b)}
async function type(p,text){const step=matchMedia('(prefers-reduced-motion:reduce)').matches?text.length:7;for(let i=0;i<text.length&&p.isConnected;i+=step){p.textContent=text.slice(0,i+step);log.scrollTop=log.scrollHeight;await new Promise(r=>setTimeout(r,16))}}
function suggest(list){$('nav').replaceChildren();for(const c of list.slice(0,5))action($('nav'),'/'+c,()=>run('/'+c))}
function close(){panel.hidden=true;launcher.setAttribute('aria-expanded','false');rec?.abort();launcher.focus()}
launcher.onclick=()=>{if(!panel.hidden)return close();panel.hidden=false;launcher.setAttribute('aria-expanded','true');type(line('','boot'),boot);suggest(['about','projects','help']);input.focus()}
const controls=root.querySelectorAll('header button')
controls[0].onclick=()=>{close();log.replaceChildren()}
controls[1].onclick=close
controls[2].onclick=()=>panel.classList.toggle('full')
async function run(raw){
 const q=raw.trim();if(!q)return
 history.push(q);index=history.length;input.value='';line('❯ '+q,'question')
 let topic=q.slice(1).toLowerCase(),answer
 if (/^(hi+|hey+|hell+o+|namaste|namaskar)( manas| bro| bhai)?[!. ]*$/i.test(q)) {
   answer = "Hi! I'm Manas with a Command Line. How can I help you?"
 }
 if(q.startsWith('/')){
 if(topic==='clear'){log.replaceChildren();return}
 if(topic==='theme'){theme=(theme+1)%4;root.dataset.theme=theme;answer=themes[theme]}
 else if(topic==='help')answer=commands.map(c=>'/'+c).join('   ')
 else answer=commands.includes(topic)?records[topic]:'Unknown command. Try /help.'
 }
 const p=line('Thinking…','thinking')
 if(!answer){
   const localTopics=[
     ['sanchay',/sanchay/i],['civicpulse',/civicpulse/i],['fraudscope',/fraudscope/i],
     ['projects',/projects?|बनाए|प्रोजेक्ट/i],['skills',/skills?|technologies|स्किल/i],
     ['education',/college|education|पढ़ाई/i],['contact',/contact|github|linkedin/i],
     ['about',/^(hi|hello|hey|namaste)[!. ]*$|who is manas|about manas|manas kaun/i]
   ]
   try{
     const response=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:q}),signal:AbortSignal.timeout(4500)})
     const data=await response.json()
     if(!response.ok||typeof data.reply!=='string'||!data.reply.trim())throw Error()
     answer=data.reply
     topic=data.topic
   }catch{
     topic=localTopics.find(([,pattern])=>pattern.test(q))?.[0]
     answer=records[topic]||'Live chat is unavailable. Try /about, /projects or /skills for an instant portfolio answer.'
   }
 }
 p.className='';await type(p,answer)
 if(!p.isConnected)return
 action(p,'Copy',async e=>{try{await navigator.clipboard.writeText(answer);e.target.textContent='Copied'}catch{e.target.textContent='Select to copy'}})
 if(routes[topic])action(p,'Open '+routes[topic],()=>{close();location.hash=routes[topic];document.getElementById(routes[topic])?.scrollIntoView()})
 if(voice&&!panel.hidden)speechSynthesis.speak(new SpeechSynthesisUtterance(answer))
 suggest(topic==='projects'?['skills','experience','resume']:['projects','contact','goals'])
 log.scrollTop=log.scrollHeight
}
$('form').onsubmit=e=>{e.preventDefault();run(input.value)}
input.oninput=()=>suggest(commands.filter(c=>('/'+c).startsWith(input.value)))
input.onkeydown=e=>{if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();index=Math.max(0,Math.min(history.length,index+(e.key==='ArrowUp'?-1:1)));input.value=history[index]||''}if(e.key==='Tab'&&input.value.startsWith('/')){const c=commands.find(c=>('/'+c).startsWith(input.value)&&'/'+c!==input.value);if(c){e.preventDefault();input.value='/'+c}}}
root.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')close()}
const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition
$('.mic').disabled=!Recognition
$('.mic').onclick=()=>{rec=new Recognition();rec.lang=navigator.language;rec.onresult=e=>{input.value=e.results[0][0].transcript;input.focus()};rec.onerror=()=>line('Microphone unavailable. Type your question below.');try{rec.start()}catch{input.focus()}}
$('.voice').disabled=!window.speechSynthesis
$('.voice').onclick=()=>{voice=!voice;$('.voice').setAttribute('aria-pressed',voice);if(!voice)speechSynthesis.cancel()}

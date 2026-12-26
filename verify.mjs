import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {openPortfolio} from './test-support/portfolio.mjs'
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']})
try{
const errors=[]
for(const [width,height,reducedMotion] of [[1440,900,'no-preference'],[375,812,'reduce']]){
 if(process.env.TEST_WIDTH && Number(process.env.TEST_WIDTH)!==width)continue
 const page=await browser.newPage({viewport:{width,height},reducedMotion,deviceScaleFactor:width===375?2:1,hasTouch:width===375})
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error') errors.push(m.text()); if(m.type()==='warning') console.log(m.text().slice(0,180))})
 await page.addInitScript(()=>{
   const proto=WebGL2RenderingContext.prototype
   const draw=proto.drawArrays,uniform=proto.uniform1f,loc=proto.getUniformLocation
   const names=new Map()
   const send=proto.uniform3f
   proto.uniform3f=function(l,x,y,z){
     if(names.get(l)==='uSpeech'&&x>0.02)window.jaw=true
     return send.apply(this,arguments)
   }
   window.draws=new Set()
   window.state={}
   proto.drawArrays=function(mode,start,count){window.draws.add(count);return draw.apply(this,arguments)}
   proto.getUniformLocation=function(program,name){const l=loc.apply(this,arguments);names.set(l,name);return l}
   proto.uniform1f=function(l,v){
     const name=names.get(l)
     if(name==='uBlink'&&v>.4)window.blinked=true
     if(name==='uShine'&&v!==99)window.state.shine=true
     if(name==='uGlint'&&v!==-9)window.state.glint=true
     if(name==='uAssemble')window.state.assemble=v
     return uniform.apply(this,arguments)
   }
 })
 await openPortfolio(page)
 assert.equal(await page.locator('#quiet,#enter').count(),0)
 await page.waitForSelector('[data-phase=ready]',{timeout:90000})
 await page.mouse.move(width*.55,height*.45)
 await page.waitForFunction(()=>window.state.assemble===1)
 if(width===1440)await page.waitForFunction(()=>window.state.glint,{},{timeout:60000})
 await page.evaluate(()=>document.fonts.ready)
 await page.waitForSelector('.speech')
 assert.equal(await page.locator('#sound').getAttribute('aria-pressed'),'false')
 await page.waitForFunction(()=>window.introPlays[0]?.currentSrc.endsWith('/intro-short.mp4'))
 await page.click('#replay')
 await page.waitForFunction(()=>window.introPlays.length===2 && window.introPlays[1].currentTime>0)
 await page.waitForSelector('#home[data-intro="short"]')
 assert.equal(await page.locator('.caption').textContent(),'')
 if(width===1440)await page.waitForFunction(()=>window.jaw===true&&window.blinked)
 assert.equal(await page.locator('#sound').getAttribute('aria-pressed'),'false')
 await page.click('#sound')
 assert.equal(await page.locator('#sound').getAttribute('aria-pressed'),'true')
 assert(await page.evaluate(()=>window.introPlays.every(audio=>audio.paused)))
 await page.screenshot({timeout:90000,path:'check-'+width+'.png'})
 const data=await page.evaluate(()=>{
   const rect=s=>document.querySelector(s).getBoundingClientRect()
   return {dots:[...draws],state,overflow:document.body.scrollWidth>innerWidth,
     top:rect('h1').top,left:rect('h1').left,right:innerWidth-rect('.tagline').right,
     gap:rect('.tagline').left-rect('h1').right,projects:document.querySelector('.projects-link').hash,
     progress:document.querySelector('.counter').textContent}
 })
 console.log(width,data,errors)
 assert(data.dots.includes(66000)&&data.dots.includes(900)&&data.dots.includes(1))
 assert(!data.overflow&&data.gap>0&&data.progress==='100')
 if(width===375)assert(data.top===72&&!data.state.shine&&!data.state.glint)
 else assert(data.state.shine&&data.state.glint&&Math.round(data.left)===58&&Math.round(data.right)===58)
 assert.equal(data.projects,'#projects')
 assert.equal(await page.locator('[href="/making.txt"]').count(),0)
 await page.click('.projects-link')
 await page.waitForSelector('#projects .art canvas')
 await page.waitForFunction(()=>document.querySelector('#projects').getBoundingClientRect().top<3)
 const check=async(index,name)=>{
   await page.waitForSelector('[data-slide="'+index+'"]',{timeout:10000})
   if(width===1440)await page.waitForTimeout(index?1700:2300)
   assert.equal(await page.locator('#projects section:not([hidden]):not([inert]) h2').textContent(),name)
   assert.equal(await page.locator('.caption').textContent(),'')
   await page.screenshot({timeout:90000,path:'check-'+width+'-slide'+index+'.png'})
   console.log(width,name)
 }
 await check(0,'UI Projects')
 if(width===375){
   const client=await page.context().newCDPSession(page)
   for(const [type,x] of [['touchStart',320],['touchMove',180],['touchEnd',0]]){
     await client.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y:360}]:[]})
   }
 }else await page.mouse.wheel(0,120)
 await check(1,'SANCHAY')
 await page.keyboard.press('ArrowRight')
 await check(2,'FraudScope AI')
 await page.click('.next')
 await check(3,'CivicPulse AI')
 await page.click('.prev')
 await page.waitForSelector('[data-slide="2"]')
 await page.click('#projects header a:last-child')
 await page.waitForFunction(()=>scrollY<3)
 await page.close()
}
assert.deepEqual(errors,[])
}finally{await browser.close()}

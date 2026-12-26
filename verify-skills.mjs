import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {openPortfolio} from './test-support/portfolio.mjs'
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try{
 for(const width of [1440,375]){
  const page=await browser.newPage({viewport:{width,height:1000}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.addInitScript(()=>{
   const proto=WebGL2RenderingContext.prototype, get=proto.getUniformLocation, send=proto.uniform1f, names=new Map(), portraits=new Set()
   proto.getUniformLocation=function(p,n){const l=get.apply(this,arguments);names.set(l,{name:n,program:p});if(n==='uMotion')portraits.add(p);return l}
   proto.uniform1f=function(l,v){const info=names.get(l);if(info?.name==='uBlink'&&portraits.has(info.program)&&v>.5)window.sawBlink=true;return send.apply(this,arguments)}
  })
  await openPortfolio(page)
  await page.evaluate(()=>{location.hash='skills';document.querySelector('#skills').scrollIntoView()})
  await page.waitForSelector('.thinking-canvas canvas[data-ready=true]')
  await page.waitForFunction(()=>window.sawBlink===true)
  await page.waitForTimeout(1800)
  assert(await page.locator('#skills-known').isVisible())
  if(width===375){
   assert(!await page.locator('#skills-learning').isVisible())
   await page.click('#learning-tab')
   assert(await page.locator('#skills-learning').isVisible())
   assert(!await page.locator('#skills-known').isVisible())
   await page.keyboard.press('ArrowLeft')
   assert(await page.locator('#skills-known').isVisible())
  }else assert(await page.locator('#skills-learning').isVisible())
  await page.click('.portrait-motion')
  assert.equal(await page.locator('.portrait-motion').getAttribute('aria-pressed'),'true')
  await page.locator('#skills').screenshot({path:'skills-new-'+width+'.png'})
  assert(await page.evaluate(()=>document.body.scrollWidth<=innerWidth))
  assert.deepEqual(errors,[])
  console.log('PASS skills',width,'portrait, blink, tabs, pause, no overflow/errors')
  await page.close()
 }
}finally{await browser.close()}

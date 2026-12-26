import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {openPortfolio} from './test-support/portfolio.mjs'
const browser=await chromium.launch()
try{
 for(const width of [1440,375]){
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await openPortfolio(page)
  await page.evaluate(()=>document.querySelector('#certificates').scrollIntoView())
  assert.equal(await page.locator('.certificate-card').count(),21)
  await page.locator('.certificate-cover').scrollIntoViewIfNeeded()
  await page.waitForSelector('.certificate-title-art canvas')
  await page.locator('#certificates').screenshot({path:'certificates-title-'+width+'.png'})
  await page.click('.certificate-next')
  await page.waitForFunction(()=>document.querySelector('.certificate-progress span').textContent==='01 / 20')
  await page.locator('.certificate-grid').focus()
  await page.keyboard.press('ArrowRight')
  await page.waitForFunction(()=>document.querySelector('.certificate-progress span').textContent==='02 / 20')
  await page.keyboard.press('End')
  await page.waitForFunction(()=>document.querySelector('.certificate-progress span').textContent==='20 / 20')
  assert(await page.locator('.certificate-next').isDisabled())
  await page.keyboard.press('Home')
  await page.waitForFunction(()=>document.querySelector('.certificate-progress span').textContent==='00 / 20')
  assert(await page.evaluate(()=>document.body.scrollWidth<=innerWidth))
  await page.locator('#certificates').screenshot({path:'certificates-carousel-'+width+'.png'})
  assert.deepEqual(errors,[])
  console.log('PASS certificates',width)
  await page.close()
 }
}finally{await browser.close()}

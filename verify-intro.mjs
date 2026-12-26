import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { openPortfolio } from './test-support/portfolio.mjs'

for (const [autoplay, width] of [[true, 1440], [false, 375]]) {
  const browser = await chromium.launch({args: [`--autoplay-policy=${autoplay ? 'no-user-gesture-required' : 'document-user-activation-required'}`]})
  try {
    const page = await browser.newPage({viewport: {width, height: 900}})
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
    await openPortfolio(page)
    if (!autoplay) {
      await page.getByText('Tap anywhere to hear my intro.').waitFor()
      assert.equal(await page.locator('#home').getAttribute('data-intro'), null)
      await page.mouse.click(width / 2, 400)
    }
    await page.waitForSelector('#home[data-intro="short"]')
    await page.waitForFunction(() => window.introPlays.at(-1)?.currentSrc.endsWith('/intro-short.mp4') && window.introPlays.at(-1).currentTime > 0)
    const short = await page.evaluate(() => window.introPlays.at(-1).duration)
    assert(short > 8 && short < 9)
    await page.click('#sound')
    assert.equal(await page.locator('#home').getAttribute('data-intro'), null)
    assert.equal(await page.locator('#sound').getAttribute('aria-pressed'), 'true')
    await page.click('#sound')
    await page.waitForSelector('#home[data-intro="short"]')
    await page.click('#world-intro')
    await page.waitForSelector('#home[data-intro="long"]')
    await page.waitForFunction(() => window.introPlays.at(-1)?.currentSrc.endsWith('/intro-long.mp4') && window.introPlays.at(-1).currentTime > 0)
    const long = await page.evaluate(() => window.introPlays.at(-1).duration)
    assert(await page.evaluate(() => window.introPlays[0].paused))
    assert(long > 35 && long < 36)
    await page.click('#stop-intro')
    assert.equal(await page.locator('#home').getAttribute('data-intro'), null)
    assert(await page.evaluate(() => window.introPlays.every(audio => audio.paused)))
    await page.waitForSelector('[data-phase="ready"]')
    await page.click('#replay')
    await page.waitForSelector('#home[data-intro="short"]')
    await page.click('.projects-link')
    await page.waitForFunction(() => !document.querySelector('#home').classList.contains('talking'))
    assert.deepEqual(errors, [])
    console.log(`PASS ${width}px: short ${short}s, long ${long}s, autoplay/gesture, mute, replay, stop, navigation`)
  } finally { await browser.close() }
}

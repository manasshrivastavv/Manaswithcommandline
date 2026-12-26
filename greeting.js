const $ = selector => document.querySelector(selector)
const scripts = {
  short: [
    ["Hey, I'm Manas!", .65, .25],
    ['Welcome to my world.', .75, .3],
    ['I turn ideas into reality through code.', .3, .45],
    ['Come on in and explore!', .8, .35],
  ],
  long: [
    ["Hey, I'm Manas!", .65, .25],
    ['I love exploring the world, finding everyday problems,', .35, .5],
    ['and thinking about how technology can help solve them.', .3, .4],
    ["I'm learning to build useful things through code,", .35, .2],
    ['one project at a time.', .5, .2],
    ["And when I'm with my favourite people, I joke around a lot…", .8, .35],
    ['sometimes a little too much.', 1, .7],
    ['But hey, life needs some fun too!', .9, .45],
    ["That's a little about me.", .5, .2],
    ['Welcome to my world—have a look around!', .8, .35],
  ],
}

function greeting(reduced) {
  const home = $('#home'), caption = $('.caption'), replay = $('#replay')
  const world = $('#world-intro'), sound = $('#sound'), stop = $('#stop-intro')
  const transcript = $('#intro-transcript')
  const audio = { short: new Audio('/intro-short.mp4'), long: new Audio('/intro-long.mp4') }
  for (const recording of Object.values(audio)) recording.preload = 'auto'

  let pending = !location.hash || location.hash === '#home' ? 'short' : null
  let current = null, muted = false, speaking = false, token = 0
  let level = 0, smile = 0, brow = 0, finishedSmile = false
  const onHome = () => !document.hidden && scrollY < home.offsetHeight * .45

  function controls() {
    replay.textContent = current === 'short' ? 'Restart intro' : 'Replay intro'
    world.setAttribute('aria-pressed', String(current === 'long'))
    stop.hidden = !current && !pending
    sound.textContent = muted ? 'Unmute' : 'Mute'
    sound.setAttribute('aria-pressed', String(muted))
  }
  function silence(reset = true) {
    token++
    for (const recording of Object.values(audio)) {
      recording.pause()
      if (reset) recording.currentTime = 0
    }
    speaking = false
    level = smile = brow = 0
    home.classList.remove('talking')
    delete home.dataset.intro
  }
  function finish() {
    const completedLong = current === 'long' && audio.long.ended
    silence()
    pending = current = null
    finishedSmile = completedLong
    caption.textContent = ''
    controls()
  }
  function showTranscript(kind, message) {
    finish()
    transcript.hidden = false
    $('#intro-transcript-copy').textContent = scripts[kind].map(row => row[0]).join(' ')
    world.setAttribute('aria-expanded', 'true')
    caption.textContent = message
  }
  function waitForGesture(kind) {
    silence()
    current = null
    pending = kind
    caption.textContent = 'Tap anywhere to hear my intro.'
    controls()
  }
  function play(kind, resume = false) {
    if (muted || !onHome()) return
    const recording = audio[kind], id = ++token
    current = kind
    pending = null
    if (!resume) recording.currentTime = 0
    controls()
    recording.play().catch(error => {
      if (id !== token) return
      if (error.name === 'NotAllowedError') waitForGesture(kind)
      else showTranscript(kind, 'Audio is unavailable. You can read my intro here.')
    })
  }
  function start() {
    if (pending && !muted && onHome()) play(pending)
  }
  function request(kind) {
    finish()
    transcript.hidden = true
    world.setAttribute('aria-expanded', 'false')
    pending = kind
    controls()
    start()
  }

  for (const [kind, recording] of Object.entries(audio)) {
    recording.addEventListener('playing', () => {
      if (current !== kind || muted) return
      speaking = true
      caption.textContent = ''
      home.classList.add('talking')
      home.dataset.intro = kind
      controls()
    })
    recording.addEventListener('ended', () => { if (current === kind) finish() })
    recording.addEventListener('error', () => {
      if (current === kind) showTranscript(kind, 'Audio is unavailable. You can read my intro here.')
    })
  }

  $('.speech').hidden = false
  controls()
  replay.onclick = () => request('short')
  world.onclick = () => request('long')
  stop.onclick = finish
  $('#close-intro').onclick = () => {
    transcript.hidden = true
    world.setAttribute('aria-expanded', 'false')
    caption.textContent = ''
    world.focus()
  }
  sound.onclick = () => {
    muted = !muted
    if (muted) silence(false)
    else if (current) play(current, true)
    else start()
    controls()
  }
  for (const event of ['pointerdown', 'touchend', 'click', 'keydown']) {
    window.addEventListener(event, e => {
      if (!e.isTrusted || e.target?.closest?.('button,a,input,textarea,select')) return
      if (event === 'keydown' && !['Enter', ' '].includes(e.key)) return
      start()
    }, { passive: true })
  }
  addEventListener('scroll', () => {
    if (!onHome() && (current || pending)) finish()
  }, { passive: true })
  addEventListener('hashchange', () => {
    if (location.hash && location.hash !== '#home') finish()
  })
  document.addEventListener('visibilitychange', () => { if (document.hidden) finish() })
  addEventListener('pagehide', finish)
  start()

  return {
    update(pose, expression) {
      pose.set(0, 0, 0)
      expression.set(0, 0)
      if (finishedSmile && !muted) {
        smile += (.27 - smile) * .045
        expression.set(smile, .04)
        return .001
      }
      if (!speaking || muted || !current) return 0
      const recording = audio[current], t = recording.currentTime
      if (!reduced) {
        const rhythm = Math.max(0, Math.sin(t * 18)) * .42
          + Math.max(0, Math.sin(t * 31)) * .18
        level += (Math.min(.85, rhythm) - level) * .55
        const cues = scripts[current]
        const duration = Number.isFinite(recording.duration) ? recording.duration : (current === 'short' ? 8.384 : 35.584)
        const cue = cues[Math.min(cues.length - 1, Math.floor(t / duration * cues.length))]
        smile += (cue[1] - smile) * .08
        brow += (cue[2] - brow) * .08
        pose.set(level, level * (.3 + .2 * Math.sin(t * 9)), Math.min(1, t * 5))
        expression.set(smile, brow * (.6 + .4 * level))
      }
      return t + .001
    },
  }
}
export const voice = greeting(matchMedia('(prefers-reduced-motion: reduce)').matches)

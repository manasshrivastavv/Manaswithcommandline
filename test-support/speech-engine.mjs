// Deterministic browser speech double. Tests behavior, not audible voice quality.
export function installSpeechEngine({autoplay = true} = {}) {
  let active = null
  let interacted = false
  for (const type of ['pointerdown', 'click', 'touchend', 'keydown']) {
    addEventListener(type, event => { if (event.isTrusted) interacted = true }, {capture:true})
  }
  const calls = [], voices = [
    {name:'English US',lang:'en-US',localService:true,default:true},
    {name:'Microsoft Ravi',lang:'en-IN',localService:true,default:false},
  ]
  window.introStarts = 0
  const engine = {
    getVoices: () => voices,
    cancel() { active = null },
    speak(utterance) {
      if (active) throw Error('Overlapping speech')
      if (!autoplay && !interacted) {
        queueMicrotask(() => utterance.onerror?.({error:'not-allowed'}))
        return
      }
      active = utterance
      calls.push({text:utterance.text,lang:utterance.lang,voice:utterance.voice?.name,phaseAtStart:document.querySelector('#home')?.dataset.phase})
      queueMicrotask(() => {
        if (active !== utterance) return
        window.introStarts++
        utterance.onstart?.()
        utterance.onboundary?.({charIndex:0})
      })
    },
  }
  window.voiceTest = {
    calls, voices,
    end() { const previous = active; active = null; previous?.onend?.() },
    fail() { const previous = active; active = null; previous?.onerror?.({error:'synthesis-unavailable'}) },
    isSpeaking: () => !!active,
  }
  Object.defineProperty(window, 'speechSynthesis', {configurable:true,value:engine})
  Object.defineProperty(window, 'SpeechSynthesisUtterance', {configurable:true,value:class {
    constructor(text) { this.text = text }
  }})
}

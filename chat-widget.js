import './chat-widget.css'

const style = document.createElement('style')
const launcher = document.createElement('button')
launcher.className = 'manas-chat-launcher'
launcher.type = 'button'
launcher.setAttribute('aria-label', 'Ask Manas AI a question')
launcher.setAttribute('aria-expanded', 'false')
launcher.innerHTML = '<span aria-hidden="true">✳</span><span>Ask me</span>'
const panel = document.createElement('section')
panel.className = 'manas-chat'
panel.hidden = true
panel.setAttribute('aria-label', 'Chat with Manas AI')
panel.innerHTML = `<header><div><span class="manas-chat-kicker">PORTFOLIO ASSISTANT</span><strong>Ask about Manas</strong></div><button class="manas-chat-close" type="button" aria-label="Close chat">×</button></header><div class="manas-chat-messages" aria-live="polite"><p class="manas-chat-welcome">Hey! I can answer questions about Manas’s projects, skills, and journey. What would you like to know?</p></div><form class="manas-chat-form"><input name="message" maxlength="500" placeholder="Ask me anything…" aria-label="Your question" required><button type="submit" aria-label="Send message">↑</button></form><small>AI answers may be imperfect.</small>`
document.body.append(launcher, panel)
const messages = panel.querySelector('.manas-chat-messages')
const form = panel.querySelector('form')
const input = form.elements.message
function toggle(open) { panel.hidden = !open; launcher.setAttribute('aria-expanded', String(open)); if (open) input.focus() }
launcher.addEventListener('click', () => toggle(panel.hidden))
panel.querySelector('.manas-chat-close').addEventListener('click', () => toggle(false))
function bubble(text, role) { const el = document.createElement('p'); el.className = `manas-chat-bubble ${role}`; el.textContent = text; messages.append(el); messages.scrollTop = messages.scrollHeight; return el }
form.addEventListener('submit', async event => {
  event.preventDefault()
  const question = input.value.trim()
  if (!question) return
  bubble(question, 'user'); input.value = ''; input.disabled = true; form.querySelector('button').disabled = true
  const pending = bubble('Thinking…', 'assistant')
  try {
    const response = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: question }) })
    const data = await response.json()
    if (!response.ok) throw new Error(data.error || 'Chat is temporarily unavailable.')
    pending.textContent = data.reply || 'I couldn’t find an answer to that.'
  } catch (error) { pending.textContent = error.message || 'Could not connect. Please try again.' }
  finally { input.disabled = false; form.querySelector('button').disabled = false; input.focus() }
})

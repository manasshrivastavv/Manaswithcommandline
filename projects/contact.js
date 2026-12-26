import './contact.css'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const section = document.querySelector('#contact')
if (section) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const finePointer = matchMedia('(pointer: fine)').matches
  const live = section.querySelector('#contact-live')
  const announce = msg => {
    if (!live) return
    live.textContent = ''
    requestAnimationFrame(() => { live.textContent = msg })
  }

  // Copy buttons for email and mobile number
  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      const area = document.createElement('textarea')
      area.value = text
      area.style.position = 'fixed'
      area.style.opacity = '0'
      document.body.append(area)
      area.select()
      const ok = document.execCommand('copy')
      area.remove()
      return ok
    }
  }

  for (const btn of section.querySelectorAll('[data-copy]')) {
    const labelEl = btn.querySelector('.copy-label') || btn
    const original = labelEl.textContent
    let timer
    btn.addEventListener('click', async () => {
      const value = btn.dataset.copy
      const ok = await copyText(value)
      clearTimeout(timer)
      if (ok) {
        btn.classList.add('is-copied')
        labelEl.textContent = 'Copied ✓'
        announce(`Copied ${value} to clipboard`)
      } else {
        labelEl.textContent = 'Copy manually'
        announce(`Could not copy automatically. Value is ${value}`)
      }
      timer = setTimeout(() => {
        btn.classList.remove('is-copied')
        labelEl.textContent = original
      }, 2200)
    })
  }

  // Quick message mailto composer (opens user's default mail client)
  const form = section.querySelector('.contact-composer')
  const status = section.querySelector('.composer-status')
  if (form) {
    form.addEventListener('submit', event => {
      event.preventDefault()
      const name = form.elements.name.value.trim()
      const subjectInput = form.elements.subject.value.trim()
      const message = form.elements.message.value.trim()
      if (!message) {
        status.textContent = 'Add a short message before opening your email app.'
        form.elements.message.focus()
        return
      }
      const subject = subjectInput || (name ? `Portfolio inquiry from ${name}` : 'Hello from your portfolio')
      const body = name ? `Hi Manas,\n\n${message}\n\n— ${name}` : `Hi Manas,\n\n${message}`
      const href = `mailto:manasshrivastav59@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
      status.textContent = 'Opening your email app addressed to manasshrivastav59@gmail.com…'
      announce('Opening email draft to Manas Shrivastav')
      window.location.href = href
    })
  }

  // Scroll-triggered entrance animations
  if (!reduced) {
    const signoff = section.querySelector('.contact-signoff')
    gsap.timeline({scrollTrigger:{trigger:signoff,start:'top 90%',once:true}})
      .from(signoff,{clipPath:'inset(0 100% 0 0)',duration:.85,ease:'power1.inOut'})
      .from(section.querySelector('.contact-cta-row'),{opacity:0,y:9,duration:.4,clearProps:'transform,opacity'})
    const heroItems = section.querySelectorAll('.contact-eyebrow, #contact-title, .contact-lead, .contact-composer')
    gsap.from(heroItems, {
      y: 28,
      opacity: 0,
      duration: 0.85,
      ease: 'power3.out',
      stagger: 0.08,
      clearProps: 'transform,opacity',
      scrollTrigger: {
        trigger: section,
        start: 'top 78%',
        once: true,
      },
    })

    const cards = section.querySelectorAll('.contact-card')
    gsap.from(cards, {
      y: 34,
      opacity: 0,
      scale: 0.96,
      duration: 0.8,
      ease: 'power3.out',
      stagger: 0.075,
      clearProps: 'transform,opacity',
      scrollTrigger: {
        trigger: section.querySelector('.contact-channels'),
        start: 'top 86%',
        once: true,
      },
    })

    gsap.from(section.querySelector('.contact-footer'), {
      y: 16,
      opacity: 0,
      duration: 0.7,
      delay: 0.32,
      ease: 'power2.out',
      clearProps: 'transform,opacity',
      scrollTrigger: {
        trigger: section,
        start: 'top 78%',
        once: true,
      },
    })

    // Cursor-reactive spotlight on cards & magnetic pull on primary CTA
    if (finePointer) {
      for (const card of cards) {
        card.addEventListener('pointermove', event => {
          const rect = card.getBoundingClientRect()
          card.style.setProperty('--mx', `${event.clientX - rect.left}px`)
          card.style.setProperty('--my', `${event.clientY - rect.top}px`)
        })
      }

      const cta = section.querySelector('.contact-cta')
      if (cta) {
        cta.addEventListener('pointermove', event => {
          const rect = cta.getBoundingClientRect()
          const dx = (event.clientX - rect.left - rect.width / 2) * 0.16
          const dy = (event.clientY - rect.top - rect.height / 2) * 0.22
          gsap.to(cta, { x: dx, y: dy, duration: 0.3, ease: 'power2.out' })
        })
        cta.addEventListener('pointerleave', () => {
          gsap.to(cta, { x: 0, y: 0, duration: 0.55, ease: 'elastic.out(1, 0.5)', clearProps: 'transform' })
        })
      }
    }
  }

  // Lightweight 2D constellation particle canvas (echoes #home dot cloud)
  const canvas = section.querySelector('.contact-canvas')
  if (canvas) {
    const ctx = canvas.getContext('2d')
    if (ctx) {
      const palette = ['201,212,184', '240,229,200', '127,168,163']
      let w = 0, h = 0, dpr = 1, raf = 0, visible = false
      const pointer = { x: -9999, y: -9999, active: false }
      const dots = []

      function seed() {
        dots.length = 0
        const count = Math.min(72, Math.max(28, Math.round((w * h) / 21000)))
        for (let i = 0; i < count; i++) {
          const angle = Math.random() * Math.PI * 2
          const speed = 0.16 + Math.random() * 0.28
          dots.push({
            x: Math.random() * w,
            y: Math.random() * h,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            r: 1.05 + Math.random() * 1.4,
            c: palette[i % palette.length],
            phase: Math.random() * Math.PI * 2,
          })
        }
      }

      function resize() {
        const rect = section.getBoundingClientRect()
        w = Math.max(1, rect.width)
        h = Math.max(1, rect.height)
        dpr = Math.min(devicePixelRatio || 1, 2)
        canvas.width = Math.round(w * dpr)
        canvas.height = Math.round(h * dpr)
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        seed()
        draw(0)
      }

      function draw(time) {
        ctx.clearRect(0, 0, w, h)
        const linkDist = Math.min(155, Math.max(95, w * 0.115))
        for (let i = 0; i < dots.length; i++) {
          const a = dots[i]
          if (!reduced && visible) {
            a.x += a.vx
            a.y += a.vy
            if (pointer.active) {
              const dx = pointer.x - a.x
              const dy = pointer.y - a.y
              const dist = Math.hypot(dx, dy)
              if (dist > 1 && dist < 190) {
                const pull = (1 - dist / 190) * 0.03
                a.x += dx * pull
                a.y += dy * pull
              }
            }
            if (a.x < -12) a.x = w + 12
            if (a.x > w + 12) a.x = -12
            if (a.y < -12) a.y = h + 12
            if (a.y > h + 12) a.y = -12
          }

          for (let j = i + 1; j < dots.length; j++) {
            const b = dots[j]
            const dist = Math.hypot(a.x - b.x, a.y - b.y)
            if (dist < linkDist) {
              const alpha = (1 - dist / linkDist) * 0.13
              ctx.strokeStyle = `rgba(180,200,166,${alpha.toFixed(3)})`
              ctx.lineWidth = 0.75
              ctx.beginPath()
              ctx.moveTo(a.x, a.y)
              ctx.lineTo(b.x, b.y)
              ctx.stroke()
            }
          }

          const twinkle = reduced ? 0.42 : 0.28 + 0.24 * (0.5 + 0.5 * Math.sin(time * 0.0014 + a.phase))
          let glow = 0
          if (pointer.active) {
            const dist = Math.hypot(pointer.x - a.x, pointer.y - a.y)
            if (dist < 200) {
              glow = (1 - dist / 200) * 0.45
              ctx.strokeStyle = `rgba(240,229,200,${((1 - dist / 200) * 0.18).toFixed(3)})`
              ctx.lineWidth = 0.7
              ctx.beginPath()
              ctx.moveTo(a.x, a.y)
              ctx.lineTo(pointer.x, pointer.y)
              ctx.stroke()
            }
          }
          ctx.fillStyle = `rgba(${a.c},${Math.min(0.95, twinkle + glow).toFixed(3)})`
          ctx.beginPath()
          ctx.arc(a.x, a.y, a.r + glow * 1.6, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      function loop(time) {
        if (!visible || document.hidden || reduced) {
          raf = 0
          return
        }
        draw(time)
        raf = requestAnimationFrame(loop)
      }

      function syncRun() {
        if (visible && !document.hidden && !reduced) {
          if (!raf) raf = requestAnimationFrame(loop)
        } else if (raf) {
          cancelAnimationFrame(raf)
          raf = 0
        }
      }

      resize()
      new ResizeObserver(resize).observe(section)
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting
        syncRun()
      }, { threshold: 0.02 }).observe(section)
      document.addEventListener('visibilitychange', syncRun)

      if (finePointer && !reduced) {
        section.addEventListener('pointermove', event => {
          const rect = section.getBoundingClientRect()
          pointer.x = event.clientX - rect.left
          pointer.y = event.clientY - rect.top
          pointer.active = true
        })
        section.addEventListener('pointerleave', () => { pointer.active = false })
      }
    }
  }
}

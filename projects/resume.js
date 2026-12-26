import './resume.css'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const section = document.querySelector('#resume')
if (section) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const finePointer = matchMedia('(pointer: fine)').matches
  const title = section.querySelector('#resume-title')
  if (!reduced) {
    new IntersectionObserver(([entry]) => {
      title.classList.toggle('title-on-screen', entry.isIntersecting)
    }, {threshold: .65}).observe(title)
  }

  // Trigger scanline shimmer on reveal
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      section.classList.add('resume-in')
      observer.disconnect()
    }
  }, { threshold: 0.45 })
  observer.observe(section.querySelector('.resume-deck-wrap'))

  // Interactive tabs with sliding pill indicator
  const tabs = [...section.querySelectorAll('[role=tab]')]
  const panels = [...section.querySelectorAll('[role=tabpanel]')]
  const indicator = section.querySelector('.resume-tab-indicator')

  function animateBars(panel) {
    const fills = panel.querySelectorAll('.sgpa-fill')
    for (const fill of fills) {
      const target = fill.dataset.width || '0%'
      if (reduced) {
        fill.style.width = target
      } else {
        fill.style.width = '0%'
        requestAnimationFrame(() => requestAnimationFrame(() => { fill.style.width = target }))
      }
    }
  }

  function selectTab(index, moveFocus = false) {
    tabs.forEach((tab, i) => {
      const active = i === index
      tab.setAttribute('aria-selected', String(active))
      tab.tabIndex = active ? 0 : -1
      const panel = panels[i]
      if (panel) {
        panel.hidden = !active
        if (active) {
          panel.classList.remove('is-entering')
          void panel.offsetWidth
          if (!reduced) panel.classList.add('is-entering')
          animateBars(panel)
        }
      }
    })
    if (indicator) indicator.style.transform = `translateX(${index * 100}%)`
    if (moveFocus && tabs[index]) tabs[index].focus()
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => selectTab(i))
    tab.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
      event.preventDefault()
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (i + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length
      selectTab(next, true)
    })
  })
  selectTab(0)

  // Fullscreen resume modal lightbox (always in Night theme)
  const sheet = section.querySelector('#resume-sheet-preview')
  const modal = document.querySelector('#resume-modal')
  const deck = section.querySelector('.resume-deck')
  const inspectBtn = section.querySelector('.resume-inspect')
  if (modal && sheet) {
    const scaleBox = modal.querySelector('.rm-sheet-scale')
    const clone = sheet.cloneNode(true)
    clone.removeAttribute('id')
    clone.dataset.theme = 'night'
    scaleBox.append(clone)

    const zoomBtn = modal.querySelector('.rm-zoom')
    const closeBtn = modal.querySelector('.rm-close')
    let lastTrigger = null

    function openModal(trigger) {
      lastTrigger = trigger || deck
      clone.dataset.theme = 'night'
      scaleBox.dataset.zoom = 'out'
      if (zoomBtn) {
        zoomBtn.textContent = 'Zoom in +'
        zoomBtn.setAttribute('aria-pressed', 'false')
      }
      modal.showModal()
      closeBtn?.focus()
    }

    deck?.addEventListener('click', () => openModal(deck))
    inspectBtn?.addEventListener('click', () => openModal(inspectBtn))
    closeBtn?.addEventListener('click', () => modal.close())
    modal.addEventListener('click', event => {
      if (event.target === modal) modal.close()
    })
    modal.addEventListener('close', () => lastTrigger?.focus({ preventScroll: true }))
    zoomBtn?.addEventListener('click', () => {
      const zoomed = scaleBox.dataset.zoom !== 'in'
      scaleBox.dataset.zoom = zoomed ? 'in' : 'out'
      zoomBtn.textContent = zoomed ? 'Fit width −' : 'Zoom in +'
      zoomBtn.setAttribute('aria-pressed', String(zoomed))
    })
  }

  // Animations (GSAP ScrollTrigger + KPI count-up + 3D paper tilt + magnetic CTAs)
  if (!reduced) {
    const dossierItems = section.querySelectorAll(
      '.resume-eyebrow, .resume-lead, .resume-stat, .resume-tabs-shell, .resume-actions > *, .resume-meta'
    )
    gsap.from(dossierItems, {
      x: 40,
      y: 8,
      opacity: 0,
      duration: 0.82,
      ease: 'power3.out',
      stagger: 0.055,
      clearProps: 'transform,opacity',
      scrollTrigger: {
        trigger: section,
        start: 'top 60%',
        once: true,
      },
    })

    // KPI count-up numbers
    const counters = section.querySelectorAll('[data-count]')
    for (const el of counters) {
      const target = Number(el.dataset.count)
      const decimals = Number(el.dataset.decimals || 0)
      const suffix = el.dataset.suffix || ''
      const obj = { value: decimals ? 0 : Math.max(0, target > 1000 ? target - 12 : 0) }
      gsap.to(obj, {
        value: target,
        duration: 1.25,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: section.querySelector('.resume-stats'),
          start: 'top 86%',
          once: true,
        },
        onUpdate: () => {
          el.textContent = obj.value.toFixed(decimals) + suffix
        },
        onComplete: () => {
          el.textContent = target.toFixed(decimals) + suffix
        },
      })
    }

    // 3D deck entrance unfold
    const deckWrap = section.querySelector('.resume-deck-wrap')
    if (deckWrap && deck) {
      gsap.from(deckWrap, {
        y: 44,
        opacity: 0,
        rotateY: -10,
        scale: 0.94,
        duration: 0.95,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: deckWrap,
          start: 'center 68%',
          once: true,
        },
      })

      if (finePointer && sheet) {
        const spot = { rx: 50, ry: 40 }
        deckWrap.addEventListener('pointermove', event => {
          const rect = deckWrap.getBoundingClientRect()
          const nx = ((event.clientX - rect.left) / rect.width) * 100
          const ny = ((event.clientY - rect.top) / rect.height) * 100
          gsap.to(spot, {
            rx: nx,
            ry: ny,
            duration: 0.45,
            ease: 'power3.out',
            overwrite: 'auto',
            onUpdate: () => {
              deckWrap.style.setProperty('--rx', `${spot.rx.toFixed(1)}%`)
              deckWrap.style.setProperty('--ry', `${spot.ry.toFixed(1)}%`)
            },
          })
        })

        deck.addEventListener('pointermove', event => {
          const rect = deck.getBoundingClientRect()
          const px = (event.clientX - rect.left) / rect.width - 0.5
          const py = (event.clientY - rect.top) / rect.height - 0.5
          gsap.to(sheet, {
            rotateY: px * 11,
            rotateX: -py * 9,
            duration: 0.35,
            ease: 'power2.out',
            overwrite: 'auto',
          })
          sheet.style.setProperty('--sx', `${((px + 0.5) * 100).toFixed(1)}%`)
          sheet.style.setProperty('--sy', `${((py + 0.5) * 100).toFixed(1)}%`)
        })
        deck.addEventListener('pointerleave', () => {
          gsap.to(sheet, {
            rotateY: 0,
            rotateX: 0,
            duration: 0.7,
            ease: 'elastic.out(1, 0.5)',
            clearProps: 'transform',
          })
        })
      }
    }

    if (finePointer) {
      for (const btn of section.querySelectorAll('.resume-download, .resume-open, .resume-inspect')) {
        btn.addEventListener('pointermove', event => {
          const rect = btn.getBoundingClientRect()
          const dx = (event.clientX - rect.left - rect.width / 2) * 0.14
          const dy = (event.clientY - rect.top - rect.height / 2) * 0.18
          gsap.to(btn, { x: dx, y: dy, duration: 0.3, ease: 'power2.out' })
        })
        btn.addEventListener('pointerleave', () => {
          gsap.to(btn, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.5)', clearProps: 'transform' })
        })
      }
    }
  }
}

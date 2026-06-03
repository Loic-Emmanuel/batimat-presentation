import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'
import Lenis from 'lenis'

export default defineNuxtPlugin((nuxtApp) => {
  // ─── Enregistrement des plugins GSAP ──────────────────────
  gsap.registerPlugin(ScrollTrigger, ScrollToPlugin)

  // ─── Initialisation Lenis ──────────────────────────────────
  const lenis = new Lenis({
    duration:        1.2,
    easing:          (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel:     true,
    wheelMultiplier: 1,
    touchMultiplier: 2,
  })

  // ─── Synchronisation Lenis → ScrollTrigger ─────────────────
  lenis.on('scroll', ScrollTrigger.update)

  gsap.ticker.add((time) => {
    lenis.raf(time * 1000)
  })

  gsap.ticker.lagSmoothing(0)

  // ─── Pause/reprise sur changement de route ─────────────────
  nuxtApp.hook('page:start', () => lenis.stop())
  nuxtApp.hook('page:finish', () => {
    lenis.start()
    ScrollTrigger.refresh()
  })

  return {
    provide: {
      gsap,
      ScrollTrigger,
      lenis,
    }
  }
})
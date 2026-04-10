import { animate, stagger } from 'animejs'

export { stagger }

export const animateEnter = (container: HTMLElement | null) => {
  if (!container) return
  const children = container.querySelectorAll('.animate-card')
  animate(children, {
    translateY: [20, 0],
    opacity: [0, 1],
    delay: stagger(60),
    duration: 400,
    ease: 'easeOutExpo',
  })
}

export const animateQuoteIn = (el: HTMLElement | null) => {
  if (!el) return
  animate(el, {
    translateY: [8, 0],
    opacity: [0, 1],
    duration: 250,
    ease: 'easeOutQuad',
  })
}

export const animateRotate = (el: HTMLElement | null, degrees: number) => {
  if (!el) return
  animate(el, {
    rotate: `+=${degrees}`,
    duration: 300,
    ease: 'easeInOutQuad',
  })
}

export { animate }

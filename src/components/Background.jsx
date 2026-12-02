import { useEffect, useMemo } from 'react'
import { AnimatePresence, motion, useMotionValue, useSpring, useReducedMotion } from 'framer-motion'
import { src } from '../lib/wallpapers'

// Plano de fundo: papel de parede com troca suave, paralaxe leve e estrelas SVG cintilando.
export default function Background({ id }) {
  const reduz = useReducedMotion()
  const x = useSpring(useMotionValue(0), { stiffness: 40, damping: 18 })
  const y = useSpring(useMotionValue(0), { stiffness: 40, damping: 18 })

  useEffect(() => {
    if (reduz) return
    const mover = (e) => {
      const p = e.touches?.[0] || e
      x.set((p.clientX / window.innerWidth - 0.5) * -18)
      y.set((p.clientY / window.innerHeight - 0.5) * -18)
    }
    window.addEventListener('pointermove', mover)
    return () => window.removeEventListener('pointermove', mover)
  }, [reduz, x, y])

  const estrelas = useMemo(() => Array.from({ length: 34 }, (_, i) => ({
    cx: (i * 53.7) % 100, cy: (i * 37.3 + (i % 5) * 9) % 100, r: 0.18 + (i % 4) * 0.1, d: (i % 9) * 0.45,
  })), [])

  return (
    <div className="bg" aria-hidden>
      <AnimatePresence mode="popLayout">
        <motion.img key={id} src={src(id)} alt="" style={{ x, y }}
          initial={{ opacity: 0, scale: 1.08 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} />
      </AnimatePresence>
      <div className="veil" />
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        {estrelas.map((s, i) => (
          <circle key={i} className="tw" cx={s.cx} cy={s.cy} r={s.r} fill="#fff" style={{ animationDelay: `${s.d}s` }} />
        ))}
      </svg>
    </div>
  )
}

import { motion } from 'framer-motion'
import { useState } from 'react'

// Botão com microinteração: leve elevação, afundar ao toque e ondulação no ponto clicado
export default function Press({ className = 'btn', children, onClick, ...rest }) {
  const [ondas, setOndas] = useState([])
  const clique = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    const id = Date.now()
    setOndas((o) => [...o, { id, x: e.clientX - r.left - 20, y: e.clientY - r.top - 20 }])
    setTimeout(() => setOndas((o) => o.filter((w) => w.id !== id)), 650)
    onClick?.(e)
  }
  return (
    <motion.button className={className} whileHover={{ y: -2 }} whileTap={{ scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 420, damping: 22 }} onClick={clique} {...rest}>
      {ondas.map((w) => <span key={w.id} className="ripple" style={{ left: w.x, top: w.y, width: 40, height: 40 }} />)}
      {children}
    </motion.button>
  )
}

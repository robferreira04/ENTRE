import { motion } from 'framer-motion'

// Coração desenhado em SVG (traço animado) com um pulso de luz
export default function Splash() {
  return (
    <motion.div className="splash" exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
      <div style={{ textAlign: 'center' }}>
        <svg width="132" height="132" viewBox="0 0 512 512" fill="none">
          <motion.path d="M256 400C146 322 104 256 104 196a80 80 0 0 1 152-36 80 80 0 0 1 152 36c0 60-42 126-152 204z"
            stroke="#f6c945" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.3, ease: 'easeInOut' }} />
          <motion.circle cx="256" cy="236" r="16" fill="#f6c945"
            initial={{ scale: 0 }} animate={{ scale: [0, 1.6, 1] }} transition={{ delay: 1.2, duration: 0.6 }} />
        </svg>
        <motion.div className="brand" style={{ marginTop: 14 }} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }}>
          ENTRE
        </motion.div>
      </div>
    </motion.div>
  )
}

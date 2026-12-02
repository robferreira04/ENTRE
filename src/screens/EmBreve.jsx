import { motion } from 'framer-motion'
export default function EmBreve({ titulo, texto }) {
  return (
    <div className="screen">
      <div className="center">
        <motion.div className="glass card" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}>
          <h1>{titulo}</h1>
          <p>{texto}</p>
        </motion.div>
      </div>
    </div>
  )
}

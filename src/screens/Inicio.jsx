import { motion } from 'framer-motion'

const item = { hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 220, damping: 22 } } }

export default function Inicio({ perfil, irPara }) {
  const hora = new Date().getHours()
  const saudacao = hora < 5 ? 'Boa madrugada' : hora < 12 ? 'Bom dia' : hora < 18 ? 'Boa tarde' : 'Boa noite'
  const cards = [
    { t: 'Conexão', d: 'Convide alguém para o seu céu.', aba: 'conexao', cor: '#ff7eb6' },
    { t: 'Jogos', d: 'Desafios para dois.', aba: 'jogos', cor: '#5b8cff' },
    { t: 'Memórias', d: 'Cartas e cápsulas do tempo.', aba: 'memorias', cor: '#f6c945' },
    { t: 'Plano de fundo', d: 'Troque o céu do app.', aba: 'perfil', cor: '#7cf0c9' },
  ]
  return (
    <div className="screen">
      <motion.div className="stack" variants={{ show: { transition: { staggerChildren: 0.08 } } }} initial="hidden" animate="show">
        <motion.div variants={item}>
          <div className="brand">ENTRE</div>
          <h1 style={{ marginTop: 10 }}>{saudacao}{perfil?.display_name ? `, ${perfil.display_name}` : ''}</h1>
          <p>O que vamos viver hoje?</p>
        </motion.div>
        <div className="grid2">
          {cards.map((c) => (
            <motion.button key={c.t} variants={item} className="glass card" onClick={() => irPara(c.aba)}
              whileHover={{ y: -4, scale: 1.02 }} whileTap={{ scale: 0.96 }} style={{ textAlign: 'left', cursor: 'pointer', border: '1px solid var(--glass-line)' }}>
              <svg width="30" height="30" viewBox="0 0 30 30" style={{ marginBottom: 10 }}>
                <motion.circle cx="15" cy="15" r="9" fill="none" stroke={c.cor} strokeWidth="2.4" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.1, delay: 0.3 }} />
                <circle cx="15" cy="15" r="3.2" fill={c.cor} />
              </svg>
              <h2>{c.t}</h2>
              <p style={{ fontSize: 13 }}>{c.d}</p>
            </motion.button>
          ))}
        </div>
      </motion.div>
    </div>
  )
}

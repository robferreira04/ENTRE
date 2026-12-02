import { motion } from 'framer-motion'
import { IconInicio, IconConexao, IconJogos, IconMemorias, IconPerfil } from './Icons'

const ABAS = [
  { id: 'inicio', nome: 'Início', Icone: IconInicio },
  { id: 'conexao', nome: 'Conexão', Icone: IconConexao },
  { id: 'jogos', nome: 'Jogos', Icone: IconJogos },
  { id: 'memorias', nome: 'Memórias', Icone: IconMemorias },
  { id: 'perfil', nome: 'Perfil', Icone: IconPerfil },
]

export default function BottomNav({ aba, onChange }) {
  return (
    <nav className="nav glass" aria-label="Principal">
      {ABAS.map(({ id, nome, Icone }) => (
        <motion.button key={id} aria-current={aba === id} onClick={() => onChange(id)} whileTap={{ scale: 0.9 }}>
          {aba === id && <motion.div layoutId="pill" className="pill" transition={{ type: 'spring', stiffness: 420, damping: 30 }} />}
          <motion.span animate={{ y: aba === id ? -2 : 0 }} style={{ display: 'grid' }}><Icone /></motion.span>
          <span>{nome}</span>
        </motion.button>
      ))}
    </nav>
  )
}

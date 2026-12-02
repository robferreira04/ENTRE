import { useState } from 'react'
import { motion } from 'framer-motion'
import { WALLPAPERS, thumb } from '../lib/wallpapers'
import { IconCheck } from '../components/Icons'
import Press from '../components/Press'

export default function Perfil({ perfil, session, wallpaper, trocarWallpaper, atualizarPerfil, sair }) {
  const [nome, setNome] = useState(perfil?.display_name ?? '')
  const [estado, setEstado] = useState(null)

  const salvarNome = async () => {
    setEstado('salvando')
    const { error } = await atualizarPerfil({ display_name: nome.trim() })
    setEstado(error ? 'erro' : 'ok')
    setTimeout(() => setEstado(null), 2200)
  }

  return (
    <div className="screen">
      <div className="stack">
        <div><div className="brand">PERFIL</div><h1 style={{ marginTop: 10 }}>{perfil?.display_name || 'Você'}</h1><p>{session.user.email}</p></div>

        <div className="glass card stack">
          <div className="field">
            <input id="n" placeholder=" " value={nome} onChange={(e) => setNome(e.target.value)} />
            <label htmlFor="n">Seu nome</label>
          </div>
          <Press onClick={salvarNome}>{estado === 'salvando' ? 'Salvando…' : estado === 'ok' ? 'Salvo ✓' : 'Salvar nome'}</Press>
          {estado === 'erro' && <div className="msg err">Não consegui salvar. Tente de novo.</div>}
        </div>

        <div className="glass card stack">
          <div><h2>Plano de fundo</h2><p style={{ fontSize: 13 }}>Toque para trocar. Fica salvo na sua conta.</p></div>
          <div className="walls">
            {WALLPAPERS.map((w, i) => (
              <motion.button key={w.id} className="wall" aria-pressed={wallpaper === w.id} onClick={() => trocarWallpaper(w.id)}
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} whileTap={{ scale: 0.94 }} whileHover={{ y: -3 }}>
                <img src={thumb(w.id)} alt={w.nome} loading="lazy" />
                <small>{w.nome}</small>
                {wallpaper === w.id && <motion.span className="tick" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 18 }}><IconCheck /></motion.span>}
              </motion.button>
            ))}
          </div>
        </div>

        <Press className="btn ghost" onClick={sair}>Sair da conta</Press>
      </div>
    </div>
  )
}

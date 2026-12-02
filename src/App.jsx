import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { configurado } from './lib/supabase'
import { useAuth } from './lib/useAuth'
import { PADRAO, WALLPAPERS } from './lib/wallpapers'
import Background from './components/Background'
import Splash from './components/Splash'
import BottomNav from './components/BottomNav'
import Auth from './screens/Auth'
import Inicio from './screens/Inicio'
import Perfil from './screens/Perfil'
import EmBreve from './screens/EmBreve'

const valido = (id) => WALLPAPERS.some((w) => w.id === id)

export default function App() {
  const { session, perfil, carregando, atualizarPerfil, sair } = useAuth()
  const [aba, setAba] = useState('inicio')
  const [splash, setSplash] = useState(true)
  const [local, setLocal] = useState(() => { const v = localStorage.getItem('entre:wallpaper'); return valido(v) ? v : PADRAO })

  useEffect(() => { const t = setTimeout(() => setSplash(false), 2100); return () => clearTimeout(t) }, [])
  // quando o perfil chega do Supabase, ele manda no plano de fundo
  useEffect(() => { if (perfil && valido(perfil.wallpaper)) setLocal(perfil.wallpaper) }, [perfil])

  const trocarWallpaper = (id) => {
    setLocal(id); localStorage.setItem('entre:wallpaper', id)
    if (session) atualizarPerfil({ wallpaper: id })
  }

  let tela
  if (!configurado) {
    tela = (
      <div className="screen"><div className="center"><div className="glass card stack">
        <h1>Falta colar a chave</h1>
        <p>Abra o arquivo <b>.env</b> na raiz do projeto e preencha <b>VITE_SUPABASE_URL</b> e <b>VITE_SUPABASE_ANON_KEY</b> (Supabase → Project Settings → API). Depois reinicie com <b>npm run dev</b>.</p>
      </div></div></div>
    )
  } else if (carregando) tela = null
  else if (!session) tela = <Auth />
  else {
    const abas = {
      inicio: <Inicio perfil={perfil} irPara={setAba} />,
      conexao: <EmBreve titulo="Conexão" texto="Convide a pessoa que divide o céu com você (casal, amigos, irmãos, família). Em construção." />,
      jogos: <EmBreve titulo="Jogos" texto="Damas, ludo, quiz e desafios para dois, com ranking. Em construção." />,
      memorias: <EmBreve titulo="Memórias" texto="Cartas, feed privado e cápsula do tempo. Em construção." />,
      perfil: <Perfil perfil={perfil} session={session} wallpaper={local} trocarWallpaper={trocarWallpaper} atualizarPerfil={atualizarPerfil} sair={sair} />,
    }
    tela = (
      <>
        <AnimatePresence mode="wait">
          <motion.div key={aba} style={{ display: 'contents' }} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
            {abas[aba]}
          </motion.div>
        </AnimatePresence>
        <BottomNav aba={aba} onChange={setAba} />
      </>
    )
  }

  return (
    <div className="app">
      <Background id={local} />
      {tela}
      <AnimatePresence>{splash && <Splash />}</AnimatePresence>
    </div>
  )
}

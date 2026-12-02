import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { supabase } from '../lib/supabase'
import Press from '../components/Press'

const traduz = (m = '') => {
  if (/Invalid login/i.test(m)) return 'E-mail ou senha incorretos.'
  if (/already registered/i.test(m)) return 'Este e-mail já tem conta. Entre com ela.'
  if (/at least 6/i.test(m)) return 'A senha precisa ter pelo menos 6 caracteres.'
  if (/rate limit/i.test(m)) return 'Muitas tentativas. Espere um pouco e tente de novo.'
  return 'Algo deu errado. Tente novamente.'
}

export default function Auth() {
  const [modo, setModo] = useState('entrar')
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [carregando, setCarregando] = useState(false)
  const [aviso, setAviso] = useState(null)
  const cadastro = modo === 'criar'

  const enviar = async (e) => {
    e.preventDefault()
    setCarregando(true); setAviso(null)
    const { data, error } = cadastro
      ? await supabase.auth.signUp({ email, password: senha, options: { data: { display_name: nome.trim() || email.split('@')[0] } } })
      : await supabase.auth.signInWithPassword({ email, password: senha })
    setCarregando(false)
    if (error) return setAviso({ t: 'err', m: traduz(error.message) })
    if (cadastro && !data.session) setAviso({ t: 'ok', m: 'Conta criada! Confirme pelo link enviado ao seu e-mail e depois entre.' })
  }

  return (
    <div className="screen">
      <div className="center">
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
          <div className="brand float">ENTRE</div>
          <h1 style={{ marginTop: 10 }}>{cadastro ? 'Crie seu cantinho' : 'Que bom te ver'}</h1>
          <p>Um lugar só de vocês, sob o mesmo céu.</p>
        </motion.div>

        <motion.form layout className="glass card stack" onSubmit={enviar}
          initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.7 }}>
          <AnimatePresence initial={false}>
            {cadastro && (
              <motion.div key="nome" className="field" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden' }}>
                <input id="nome" placeholder=" " value={nome} onChange={(e) => setNome(e.target.value)} autoComplete="nickname" />
                <label htmlFor="nome">Como quer ser chamado(a)</label>
              </motion.div>
            )}
          </AnimatePresence>
          <div className="field">
            <input id="email" type="email" placeholder=" " value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
            <label htmlFor="email">E-mail</label>
          </div>
          <div className="field">
            <input id="senha" type="password" placeholder=" " value={senha} onChange={(e) => setSenha(e.target.value)} required minLength={6} autoComplete={cadastro ? 'new-password' : 'current-password'} />
            <label htmlFor="senha">Senha</label>
          </div>
          <AnimatePresence>
            {aviso && <motion.div key={aviso.m} className={`msg ${aviso.t}`} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{aviso.m}</motion.div>}
          </AnimatePresence>
          <Press type="submit" disabled={carregando}>{carregando ? 'Um instante…' : cadastro ? 'Criar conta' : 'Entrar'}</Press>
          <Press type="button" className="btn ghost" onClick={() => { setModo(cadastro ? 'entrar' : 'criar'); setAviso(null) }}>
            {cadastro ? 'Já tenho conta' : 'Criar uma conta'}
          </Press>
        </motion.form>
      </div>
    </div>
  )
}

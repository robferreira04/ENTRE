import { useCallback, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { supabase } from '../lib/supabase'

const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

function gerarCodigoLocal() {
  const bytes = crypto.getRandomValues(new Uint8Array(6))
  return Array.from(bytes, (byte) => ALFABETO[byte % ALFABETO.length]).join('')
}

function mensagemErro(error, fallback) {
  if (!error) return fallback
  if (error.code === '23505') return 'Esse código acabou de ser usado. Tente gerar outro.'
  if (error.code === '42501') return 'O Supabase bloqueou esta ação pelas regras de segurança. Aplique a migration 002_connections.sql.'
  return error.message || fallback
}

export default function Conexao({ session }) {
  const userId = session?.user?.id
  const [conexao, setConexao] = useState(null)
  const [entrada, setEntrada] = useState('')
  const [carregando, setCarregando] = useState(true)
  const [enviando, setEnviando] = useState(false)
  const [copiado, setCopiado] = useState(false)
  const [mensagem, setMensagem] = useState('')
  const [erro, setErro] = useState('')

  const carregarConexao = useCallback(async () => {
    if (!supabase || !userId) return
    setCarregando(true)
    const { data, error } = await supabase
      .from('connections')
      .select('*')
      .or(`user1_id.eq.${userId},user2_id.eq.${userId}`)
      .in('status', ['waiting', 'connected'])
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (error) setErro(mensagemErro(error, 'Não foi possível carregar sua conexão.'))
    else setConexao(data)
    setCarregando(false)
  }, [userId])

  useEffect(() => {
    carregarConexao()
  }, [carregarConexao])

  useEffect(() => {
    if (!supabase || !userId) return undefined

    const canal = supabase
      .channel(`conexao:${userId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'connections', filter: `user1_id=eq.${userId}` }, ({ eventType, new: novo }) => {
        if (eventType === 'DELETE') setConexao(null)
        else if (novo?.user1_id === userId || novo?.user2_id === userId) setConexao(novo)
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'connections', filter: `user2_id=eq.${userId}` }, ({ eventType, new: novo }) => {
        if (eventType === 'DELETE') setConexao(null)
        else if (novo?.user1_id === userId || novo?.user2_id === userId) setConexao(novo)
      })
      .subscribe((status) => {
        if (status === 'CHANNEL_ERROR') setErro('Não foi possível ativar o Realtime. Confira se a tabela connections foi adicionada à publicação supabase_realtime.')
      })

    return () => { supabase.removeChannel(canal) }
  }, [userId])

  const gerarConvite = async () => {
    if (!supabase || !userId) return
    setEnviando(true); setMensagem(''); setErro('')

    for (let tentativa = 0; tentativa < 5; tentativa += 1) {
      const { data, error } = await supabase
        .from('connections')
        .insert({ invite_code: gerarCodigoLocal(), user1_id: userId, status: 'waiting' })
        .select('*')
        .single()

      if (!error) {
        setConexao(data)
        setMensagem('Código criado. Envie para a outra pessoa.')
        setEnviando(false)
        return
      }
      if (error.code !== '23505') {
        setErro(mensagemErro(error, 'Não foi possível gerar o código.'))
        setEnviando(false)
        return
      }
    }

    setErro('Não foi possível encontrar um código livre. Tente novamente.')
    setEnviando(false)
  }

  const copiarCodigo = async () => {
    if (!conexao?.invite_code) return
    setMensagem(''); setErro('')
    try {
      await navigator.clipboard.writeText(conexao.invite_code)
      setCopiado(true)
      setMensagem('Código copiado para a área de transferência.')
      setTimeout(() => setCopiado(false), 1800)
    } catch {
      setErro('Não foi possível copiar automaticamente. Pressione e segure o código para copiá-lo.')
    }
  }

  const entrarComCodigo = async (event) => {
    event.preventDefault()
    const codigo = entrada.trim().toUpperCase()
    if (!/^[A-Z0-9]{6}$/.test(codigo)) {
      setErro('Digite o código de 6 caracteres recebido.')
      setMensagem('')
      return
    }
    if (!supabase || !userId) return

    setEnviando(true); setMensagem(''); setErro('')
    const { data, error } = await supabase
      .from('connections')
      .update({ user2_id: userId, status: 'connected' })
      .eq('invite_code', codigo)
      .eq('status', 'waiting')
      .is('user2_id', null)
      .neq('user1_id', userId)
      .select('*')
      .maybeSingle()

    if (error) setErro(mensagemErro(error, 'Não foi possível conectar.'))
    else if (!data) setErro('Código inválido, expirado ou já conectado.')
    else {
      setConexao(data)
      setEntrada('')
      setMensagem('Conectados. A outra pessoa recebeu a atualização em tempo real.')
    }
    setEnviando(false)
  }

  const conectado = conexao?.status === 'connected'
  const souDonoDoConvite = conexao?.user1_id === userId

  return (
    <div className="screen">
      <motion.div className="stack" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
        <div>
          <div className="brand">CONEXÃO</div>
          <h1 style={{ marginTop: 10 }}>Divida o mesmo céu.</h1>
          <p>Crie um código ou use o convite que recebeu para aproximar os dois celulares.</p>
        </div>

        {carregando ? (
          <div className="glass card center-card"><p>Procurando uma conexão ativa…</p></div>
        ) : conexao ? (
          <div className="glass card stack">
            <div className="connection-status">
              <span className={`status-dot ${conectado ? 'connected' : ''}`} />
              <div>
                <h2>{conectado ? 'Vocês estão conectados' : 'Convite aguardando'}</h2>
                <p>{conectado ? 'As mudanças desta conexão chegam nos dois dispositivos pelo Realtime.' : 'Envie este código para a outra pessoa.'}</p>
              </div>
            </div>
            <div className="connection-code">
              <strong>{conexao.invite_code}</strong>
              <button className="btn ghost copy-btn" type="button" onClick={copiarCodigo}>{copiado ? 'Copiado' : 'Copiar'}</button>
            </div>
            <p className="code-hint">Código criado por {souDonoDoConvite ? 'você' : 'a outra pessoa'}.</p>
          </div>
        ) : (
          <div className="glass card stack">
            <div>
              <h2>Crie um convite</h2>
              <p>Gere um código único de 6 caracteres e compartilhe com quem vai entrar.</p>
            </div>
            <button className="btn" type="button" disabled={enviando} onClick={gerarConvite}>
              {enviando ? 'Gerando…' : 'Gerar Código de Convite'}
            </button>
          </div>
        )}

        {!conectado && (
          <>
            <div className="connection-divider"><span>ou</span></div>
            <form className="glass card stack" onSubmit={entrarComCodigo}>
              <div>
                <h2>Entrar com código</h2>
                <p>Digite o convite recebido para conectar as duas contas.</p>
              </div>
              <div className="field">
                <input
                  id="codigo-conexao"
                  value={entrada}
                  onChange={(event) => setEntrada(event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6))}
                  placeholder=" "
                  maxLength={6}
                  autoCapitalize="characters"
                  autoComplete="one-time-code"
                  spellCheck="false"
                  aria-label="Código de convite"
                />
                <label htmlFor="codigo-conexao">Código de 6 caracteres</label>
              </div>
              <button className="btn ghost" type="submit" disabled={enviando || entrada.length !== 6}>
                {enviando ? 'Conectando…' : 'Conectar'}
              </button>
            </form>
          </>
        )}

        {mensagem && <div className="msg ok">{mensagem}</div>}
        {erro && <div className="msg err">{erro}</div>}
      </motion.div>
    </div>
  )
}

import { useCallback, useEffect, useState } from 'react'
import { supabase } from './supabase'

export function useAuth() {
  const [session, setSession] = useState(null)
  const [perfil, setPerfil] = useState(null)
  const [carregando, setCarregando] = useState(true)

  const carregarPerfil = useCallback(async (uid) => {
    // o trigger cria o perfil no cadastro; se por algum motivo faltar, criamos aqui (RLS permite só o próprio id)
    let { data } = await supabase.from('profiles').select('*').eq('id', uid).maybeSingle()
    if (!data) {
      const r = await supabase.from('profiles').insert({ id: uid }).select().single()
      data = r.data
    }
    setPerfil(data)
  }, [])

  useEffect(() => {
    if (!supabase) { setCarregando(false); return }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      if (data.session) carregarPerfil(data.session.user.id)
      setCarregando(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s)
      if (s) setTimeout(() => carregarPerfil(s.user.id), 0)
      else setPerfil(null)
    })
    return () => sub.subscription.unsubscribe()
  }, [carregarPerfil])

  const atualizarPerfil = async (campos) => {
    const { data, error } = await supabase.from('profiles').update(campos).eq('id', session.user.id).select().single()
    if (!error) setPerfil(data)
    return { data, error }
  }

  return { session, perfil, carregando, atualizarPerfil, sair: () => supabase.auth.signOut() }
}

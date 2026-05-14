import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import type { Session } from '../types'

export function useSession() {
  const [session, setSession] = useState<Session | null>(null)
  const [checked, setChecked] = useState(false)

  useEffect(() => {
    const fetchSession = async (authSession: any) => {
      if (!authSession) {
        setSession(null)
        setChecked(true)
        return
      }
      const uid = authSession.user.id
      const [profRes, houseRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', uid).single(),
        supabase.from('house_users').select('*,houses(*)').eq('user_id', uid).eq('is_active', true).single()
      ])
      if (houseRes.data) {
        setSession({
          user: { id: uid, email: authSession.user.email ?? '', full_name: profRes.data?.full_name },
          house: houseRes.data.houses as any,
          role: houseRes.data.role,
        })
      } else {
        setSession(null)
      }
      setChecked(true)
    }

    supabase.auth.getSession().then(({ data }) => fetchSession(data.session))

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, authSession) => {
      fetchSession(authSession)
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  return { session, setSession, checked }
}

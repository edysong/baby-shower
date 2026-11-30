import { useState } from 'react'
import { supabase, supabaseReady } from '../lib/supabase'

type RSVPStatus = 'idle' | 'loading' | 'done' | 'error'

const RSVP_KEY = 'bs_rsvp_done'

export function useRSVP() {
  const [status, setStatus] = useState<RSVPStatus>(
    localStorage.getItem(RSVP_KEY) ? 'done' : 'idle'
  )

  const submit = async (name: string, companions: string) => {
    if (!supabaseReady) { setStatus('error'); return false }
    setStatus('loading')
    try {
      const { error } = await supabase.rpc('submit_rsvp', {
        p_name: name.trim(),
        p_companions: companions.trim(),
      })
      if (error) throw error
      localStorage.setItem(RSVP_KEY, '1')
      setStatus('done')
      return true
    } catch {
      setStatus('error')
      return false
    }
  }

  const reset = () => {
    localStorage.removeItem(RSVP_KEY)
    setStatus('idle')
  }

  return { status, submit, reset }
}

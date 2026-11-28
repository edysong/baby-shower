import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase, supabaseReady } from '../lib/supabase'
import { getToken } from '../lib/guest'

export interface Gift {
  id: string
  name: string
  note: string | null
  category: string
  sort: number
  claimed_by_name: string | null
  claimed_at: string | null
  mine: boolean
}

type GiftState = { status: 'loading' | 'error' | 'ok'; gifts: Gift[]; myIds: Set<string> }

export function useGifts() {
  const token = getToken()
  const [state, setState] = useState<GiftState>({ status: 'loading', gifts: [], myIds: new Set() })
  const [toast, setToast] = useState<string | null>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const fetchGifts = useCallback(async () => {
    try {
      const [giftsRes, myRes] = await Promise.all([
        supabase.from('gifts_public').select('*').order('sort'),
        supabase.rpc('my_gifts', { p_token: token }),
      ])

      if (giftsRes.error) throw giftsRes.error

      const myIds = new Set<string>((myRes.data ?? []) as string[])
      const gifts: Gift[] = (giftsRes.data ?? []).map((g: Omit<Gift, 'mine'>) => ({
        ...g,
        mine: myIds.has(g.id),
      }))

      setState({ status: 'ok', gifts, myIds })
    } catch {
      setState(s => s.status === 'loading' ? { ...s, status: 'error' } : s)
    }
  }, [token])

  const debouncedFetch = useCallback(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(fetchGifts, 300)
  }, [fetchGifts])

  useEffect(() => {
    if (!supabaseReady) {
      setState({ status: 'error', gifts: [], myIds: new Set() })
      return
    }
    fetchGifts()

    const channel = supabase
      .channel('gifts')
      .on('broadcast', { event: 'gifts_changed' }, debouncedFetch)
      .subscribe()

    // Fallback polling when page is visible
    let pollInterval: ReturnType<typeof setInterval> | null = null
    const startPoll = () => { pollInterval = setInterval(debouncedFetch, 15000) }
    const stopPoll = () => { if (pollInterval) clearInterval(pollInterval) }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopPoll(); else { debouncedFetch(); startPoll() }
    })
    startPoll()

    return () => {
      channel.unsubscribe()
      stopPoll()
    }
  }, [fetchGifts, debouncedFetch])

  const claim = useCallback(async (giftId: string, name: string) => {
    // Optimistic update
    setState(s => ({
      ...s,
      gifts: s.gifts.map(g =>
        g.id === giftId
          ? { ...g, claimed_by_name: name, claimed_at: new Date().toISOString(), mine: true }
          : g
      ),
      myIds: new Set([...s.myIds, giftId]),
    }))

    const { data, error } = await supabase.rpc('claim_gift', {
      p_gift: giftId,
      p_name: name.trim(),
      p_token: token,
    })

    if (error || data === false) {
      // Rollback
      setState(s => ({
        ...s,
        gifts: s.gifts.map(g =>
          g.id === giftId && s.myIds.has(giftId)
            ? { ...g, claimed_by_name: null, claimed_at: null, mine: false }
            : g
        ),
        myIds: new Set([...s.myIds].filter(id => id !== giftId)),
      }))
      setToast('Alguien acaba de escogerlo 😅')
      await fetchGifts()
      return false
    }

    return true
  }, [token, fetchGifts])

  const release = useCallback(async (giftId: string) => {
    // Optimistic
    setState(s => ({
      ...s,
      gifts: s.gifts.map(g =>
        g.id === giftId ? { ...g, claimed_by_name: null, claimed_at: null, mine: false } : g
      ),
      myIds: new Set([...s.myIds].filter(id => id !== giftId)),
    }))

    const { error } = await supabase.rpc('release_gift', {
      p_gift: giftId,
      p_token: token,
    })

    if (error) {
      await fetchGifts()
    }
  }, [token, fetchGifts])

  return {
    status: state.status,
    gifts: state.gifts,
    toast,
    clearToast: () => setToast(null),
    claim,
    release,
    retry: fetchGifts,
  }
}

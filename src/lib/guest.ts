const TOKEN_KEY = 'bs_guest_token'
const NAME_KEY = 'bs_guest_name'
const INTRO_KEY = 'bs_intro_seen'

export function getToken(): string {
  let t = localStorage.getItem(TOKEN_KEY)
  if (!t) {
    t = crypto.randomUUID()
    localStorage.setItem(TOKEN_KEY, t)
  }
  return t
}

export function getGuestName(): string {
  return localStorage.getItem(NAME_KEY) ?? ''
}

export function setGuestName(name: string): void {
  localStorage.setItem(NAME_KEY, name.trim())
}

export function hasSeenIntro(): boolean {
  return localStorage.getItem(INTRO_KEY) === '1'
}

export function markIntroSeen(): void {
  localStorage.setItem(INTRO_KEY, '1')
}

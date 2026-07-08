const TOKEN_KEY = (slug: string) => `counter_token_${slug}`

export function getToken(slug: string): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem(TOKEN_KEY(slug))
}

export function setToken(slug: string, token: string): void {
  localStorage.setItem(TOKEN_KEY(slug), token)
}

export function clearToken(slug: string): void {
  localStorage.removeItem(TOKEN_KEY(slug))
}

export function isTokenValid(slug: string): boolean {
  const token = getToken(slug)
  if (!token) return false
  try {
    // Decode JWT payload without verifying signature (client-side check only)
    const payload = JSON.parse(atob(token.split('.')[1]))
    return payload.exp * 1000 > Date.now()
  } catch {
    return false
  }
}

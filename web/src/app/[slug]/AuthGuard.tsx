'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { isTokenValid } from '@/lib/auth'

export default function AuthGuard({ slug, children }: { slug: string; children: React.ReactNode }) {
  const router = useRouter()

  useEffect(() => {
    if (!isTokenValid(slug)) {
      router.replace(`/${slug}/login`)
    }
  }, [slug, router])

  if (typeof window !== 'undefined' && !isTokenValid(slug)) {
    return null // prevent flash of content while redirect is in progress
  }

  return <>{children}</>
}

import { fetchRestaurant } from '@/lib/api'
import { CounterDisplay } from './CounterDisplay'
import AuthGuard from './AuthGuard'

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const restaurant = await fetchRestaurant(slug)
  return (
    <AuthGuard slug={slug}>
      <CounterDisplay restaurant={restaurant} slug={slug} />
    </AuthGuard>
  )
}
